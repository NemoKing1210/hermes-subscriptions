"""Hermes gateway bridge for Telegram subscription reminders.

Delivery and scheduling stay inside Hermes: the plugin writes a small cron script
shim under ``$HERMES_HOME/scripts/`` and registers a no-agent cron job whose stdout
the gateway delivers to the configured Telegram chat. No bot token is stored or
read by the plugin.
"""

from __future__ import annotations

import contextlib
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from . import notifications, paths
from .errors import PluginError, error, short_reason

JOB_NAME = "hermes-subscriptions-telegram"
SCRIPT_NAME = "hermes-subscriptions-reminders.py"

_SUMMARY_FIELDS = (
    "id",
    "name",
    "enabled",
    "state",
    "schedule_display",
    "deliver",
    "next_run_at",
    "last_run_at",
    "last_status",
    "last_error",
    "last_delivery_error",
    "failure_streak",
)


def _summarize(job) -> dict | None:
    if not isinstance(job, dict):
        return None
    result = {key: job.get(key) for key in _SUMMARY_FIELDS}
    schedule = job.get("schedule")
    if isinstance(schedule, dict):
        result["schedule"] = schedule.get("expr") or schedule.get("display") or schedule.get("value")
    elif isinstance(schedule, str):
        result["schedule"] = schedule
    return result


class _HermesCronApi:
    """Thin wrapper over the Hermes cron store, scoped to one profile home."""

    def __init__(self, home: Path):
        try:
            from cron import jobs as cron_jobs
            from cron.scheduler import create_job_with_scheduler_registration
        except Exception as exc:
            raise error(
                "telegram_unavailable", status=503, reason=short_reason(exc) or type(exc).__name__
            ) from exc
        self._jobs = cron_jobs
        self._create_job = create_job_with_scheduler_registration
        self._home = home

    def _scope(self):
        use_store = getattr(self._jobs, "use_cron_store", None)
        if callable(use_store):
            return use_store(self._home)
        return contextlib.nullcontext()

    def list_jobs(self):
        with self._scope():
            return self._jobs.list_jobs(include_disabled=True)

    def create_job(self, **kwargs):
        with self._scope():
            return self._create_job(**kwargs)

    def update_job(self, job_id, updates):
        with self._scope():
            return self._jobs.update_job(job_id, updates)

    def resume_job(self, job_id):
        with self._scope():
            return self._jobs.resume_job(job_id)

    def remove_job(self, job_id):
        with self._scope():
            return self._jobs.remove_job(job_id)


def _load_real_cron_api(home: Path):
    return _HermesCronApi(home)


def _write_text_atomic(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        if path.read_text(encoding="utf-8") == text:
            return
    except OSError:
        pass
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(text)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp_name, path)
    except Exception:
        with contextlib.suppress(OSError):
            os.unlink(tmp_name)
        raise


def _normalize_send_result(result) -> dict:
    if isinstance(result, str):
        try:
            result = json.loads(result) if result.strip() else {}
        except ValueError as exc:
            raise error(
                "telegram_failed", status=502, reason="Hermes returned an unexpected response"
            ) from exc
    if not isinstance(result, dict):
        raise error("telegram_failed", status=502, reason="Hermes returned an unexpected response")
    if result.get("error"):
        raise error("telegram_failed", status=502, reason=short_reason(result.get("error")))
    if result.get("success") is False:
        raise error(
            "telegram_failed",
            status=502,
            reason=short_reason(result.get("detail") or result.get("message"))
            or "Hermes reported delivery failure",
        )
    return {"ok": True}


class HermesTelegramBridge:
    def __init__(
        self,
        hermes_home: Path | str | None = None,
        plugin_root: Path | str | None = None,
        cron_api=None,
        sender=None,
    ):
        self._hermes_home = Path(hermes_home) if hermes_home is not None else None
        self._plugin_root = (
            Path(plugin_root) if plugin_root is not None else Path(__file__).resolve().parents[2]
        )
        self._cron_api = cron_api
        self._sender = sender

    def _home(self) -> Path:
        return self._hermes_home if self._hermes_home is not None else paths.hermes_home()

    def _cron(self):
        if self._cron_api is not None:
            return self._cron_api
        return _load_real_cron_api(self._home())

    def script_path(self) -> Path:
        return self._home() / "scripts" / SCRIPT_NAME

    def _script_text(self) -> str:
        dashboard = str((self._plugin_root / "dashboard").resolve())
        return (
            "#!/usr/bin/env python3\n"
            '"""Generated by hermes-subscriptions. Do not edit."""\n'
            "import sys\n\n"
            f"sys.path.insert(0, {dashboard!r})\n\n"
            "from hermes_subscriptions.notifications_cli import main\n\n"
            "raise SystemExit(main())\n"
        )

    def ensure_script(self) -> Path:
        path = self.script_path()
        _write_text_atomic(path, self._script_text())
        return path

    def _matching_jobs(self, api) -> list[dict]:
        jobs = api.list_jobs()
        return [job for job in jobs or [] if isinstance(job, dict) and job.get("name") == JOB_NAME]

    def sync_job(self, time_value: str, target: str, schedule: str = "daily", weekday: int = 0) -> dict:
        try:
            api = self._cron()
            expression = notifications.schedule_expression(
                time_value, None if schedule == "daily" else int(weekday)
            )
            self.ensure_script()
            matches = self._matching_jobs(api)
            if matches:
                job_id = matches[0].get("id")
                job = api.update_job(
                    job_id,
                    {
                        "schedule": expression,
                        "deliver": target,
                        "script": SCRIPT_NAME,
                        "no_agent": True,
                        "name": JOB_NAME,
                    },
                )
                if job is None:
                    raise error("telegram_failed", status=502, reason="Hermes cron returned no job")
                if not job.get("enabled") or job.get("state") == "paused":
                    job = api.resume_job(job.get("id") or job_id) or job
                for extra in matches[1:]:
                    extra_id = extra.get("id")
                    if extra_id and extra_id != (job.get("id") or job_id):
                        api.remove_job(extra_id)
            else:
                job = api.create_job(
                    prompt="",
                    schedule=expression,
                    name=JOB_NAME,
                    deliver=target,
                    script=SCRIPT_NAME,
                    no_agent=True,
                )
        except PluginError:
            raise
        except Exception as exc:
            raise error(
                "telegram_failed", status=502, reason=short_reason(exc) or type(exc).__name__
            ) from exc
        if job is None:
            raise error("telegram_failed", status=502, reason="Hermes cron returned no job")
        return _summarize(job) or {}

    def remove_job(self) -> bool:
        api = self._cron()
        removed = False
        try:
            for job in self._matching_jobs(api):
                job_id = job.get("id")
                if job_id:
                    removed = bool(api.remove_job(job_id)) or removed
        except PluginError:
            raise
        except Exception as exc:
            raise error(
                "telegram_failed", status=502, reason=short_reason(exc) or type(exc).__name__
            ) from exc
        with contextlib.suppress(OSError):
            self.script_path().unlink()
        return removed

    def targets(self) -> list[dict]:
        try:
            data = json.loads((self._home() / "channel_directory.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return []
        platforms = data.get("platforms") if isinstance(data, dict) else None
        if not isinstance(platforms, dict):
            return []
        result: list[dict] = []
        seen: set[str] = set()
        for platform, entries in platforms.items():
            if not isinstance(platform, str) or not platform.strip():
                continue
            platform = platform.strip().lower()
            for item in entries or []:
                if not isinstance(item, dict):
                    continue
                raw_id = item.get("id")
                if raw_id is None or str(raw_id).strip() == "":
                    continue
                chat_id = str(raw_id).strip()
                thread_id = item.get("thread_id")
                target = f"{platform}:{chat_id}"
                if thread_id is not None and str(thread_id).strip() != "":
                    target = f"{target}:{str(thread_id).strip()}"
                if target in seen:
                    continue
                seen.add(target)
                result.append(
                    {
                        "id": target,
                        "name": str(item.get("name") or chat_id),
                        "type": str(item.get("type") or "dm"),
                        "platform": platform,
                    }
                )
        return result

    def gateway(self) -> dict:
        try:
            data = json.loads((self._home() / "gateway_state.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {"running": False, "connected": False, "state": None}
        platforms = data.get("platforms") if isinstance(data, dict) else None
        telegram = platforms.get("telegram") if isinstance(platforms, dict) else None
        state = telegram.get("state") if isinstance(telegram, dict) else None
        return {
            "running": isinstance(data, dict) and data.get("gateway_state") == "running",
            "connected": state == "connected",
            "state": state,
        }

    def status(self) -> dict:
        job = None
        available = True
        failure = None
        try:
            api = self._cron()
            matches = self._matching_jobs(api)
            job = _summarize(matches[0]) if matches else None
        except PluginError as exc:
            available = False
            failure = {"code": exc.code, "params": dict(exc.params)}
        except Exception as exc:  # noqa: BLE001 — status must always render
            available = False
            failure = {
                "code": "telegram_unavailable",
                "params": {"reason": short_reason(exc) or type(exc).__name__},
            }
        return {
            "provider": "telegram",
            "available": available,
            "error": failure,
            "job": job,
            "targets": self.targets(),
            "gateway": self.gateway(),
            "script": SCRIPT_NAME,
        }

    def _send_via_hermes(self, target: str, message: str) -> dict:
        try:
            from tools.send_message_tool import send_message_tool
        except Exception:  # noqa: BLE001 — fall back to the CLI when the module is unavailable
            return self._send_via_cli(target, message)
        try:
            raw = send_message_tool({"action": "send", "target": target, "message": message})
        except PluginError:
            raise
        except Exception as exc:
            raise error(
                "telegram_failed", status=502, reason=short_reason(exc) or type(exc).__name__
            ) from exc
        return _normalize_send_result(raw)

    def _send_via_cli(self, target: str, message: str) -> dict:
        executable = shutil.which("hermes") or shutil.which("hermes.exe")
        if not executable:
            raise error("telegram_unavailable", status=503, reason="Hermes CLI was not found in PATH")
        try:
            completed = subprocess.run(
                [executable, "send", "--to", target, message],
                capture_output=True,
                check=False,
                text=True,
                timeout=30,
            )
        except (OSError, subprocess.SubprocessError) as exc:
            raise error(
                "telegram_failed", status=502, reason=short_reason(exc) or type(exc).__name__
            ) from exc
        if completed.returncode != 0:
            raise error(
                "telegram_failed",
                status=502,
                reason=f"Hermes CLI exited with status {completed.returncode}",
            )
        return {"ok": True}

    def send(self, target: str, message: str) -> dict:
        if self._sender is not None:
            try:
                result = self._sender(target, message)
            except PluginError:
                raise
            except Exception as exc:
                raise error(
                    "telegram_failed", status=502, reason=short_reason(exc) or type(exc).__name__
                ) from exc
            return _normalize_send_result(result)
        return self._send_via_hermes(target, message)


__all__ = [
    "JOB_NAME",
    "SCRIPT_NAME",
    "HermesTelegramBridge",
    "_load_real_cron_api",
]
