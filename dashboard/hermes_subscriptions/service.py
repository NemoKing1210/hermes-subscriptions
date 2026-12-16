"""Service facade over storage, overview, chat and integrations."""

from __future__ import annotations

import copy
import csv
import io
import json
import logging
import re
import threading
from collections.abc import Callable
from datetime import UTC, datetime
from pathlib import Path

from . import chat, i18n, ical, importer, notifications, paths
from . import config as config_module
from . import overview as overview_module
from .auto_sync import auto_sync_due
from .constants import AUTO_SYNC, CONFLICT_POLICIES, STORE_VERSION
from .currency import RatesService, resolve_base_currency
from .errors import PluginError, error, localized_message, short_reason
from .http import HttpClient
from .integrations import engine as engine_module
from .integrations.engine import SyncStateStore
from .store import SubscriptionStore
from .telegram import HermesTelegramBridge

VERSION = "1.2.5"
logger = logging.getLogger(__name__)
MAX_BACKUP_COPIES = 5
_BACKUP_RE = re.compile(r"^subscriptions\.backup-(\d{8}-\d{6})(?:-(\d+))?\.json$")

CSV_HEADER = [
    "id",
    "name",
    "amount",
    "currency",
    "period",
    "day",
    "month",
    "weekday",
    "date",
    "remind_days",
    "note",
    "category",
    "frozen",
    "paid_months",
]

_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def _csv_cell(value):
    """Neutralize spreadsheet formula injection in exported text cells."""
    if isinstance(value, str) and value.startswith(_FORMULA_PREFIXES):
        return "'" + value
    return value


def _idle_sync_status() -> dict:
    return {
        "running": False,
        "phase": "idle",
        "total": 0,
        "processed": 0,
        "created": 0,
        "updated": 0,
        "deleted": 0,
        "pulled": 0,
        "conflicts": 0,
        "warnings": [],
        "started_at": None,
        "finished_at": None,
        "error": None,
        "cancel_requested": False,
        "rerun_requested": False,
    }


def _strip_converted(node):
    if isinstance(node, dict):
        if {"value", "complete", "missing"} <= set(node):
            return {
                "value": None,
                "complete": False,
                "missing": sorted(node.get("missing") or []),
            }
        out = {}
        for key, value in node.items():
            if key in (
                "base_year",
                "base_next",
                "per_day",
                "per_month",
                "frozen_per_month",
                "frozen_per_year",
                "total_all",
                "spent",
                "remaining",
                "percent",
                "average_month",
            ):
                out[key] = None
            elif key == "currency_share":
                out[key] = {}
            else:
                out[key] = _strip_converted(value)
        return out
    if isinstance(node, list):
        return [_strip_converted(item) for item in node]
    return node


class Service:
    def __init__(
        self,
        data_dir: Path | None = None,
        *,
        http_client: HttpClient | None = None,
        provider_factory: Callable[[Service], object] | None = None,
        now_fn: Callable[[], datetime] | None = None,
        telegram_bridge: object | None = None,
        auto_sync_worker: bool = False,
        auto_sync_interval: float = 60.0,
    ) -> None:
        self.data_dir = Path(data_dir) if data_dir is not None else paths.data_dir()
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.store = SubscriptionStore(self.data_dir)
        self.state_store = self.store.state_store
        self._http_client = http_client
        self._provider_factory = provider_factory
        self._provider_instance = None
        self._telegram_bridge = telegram_bridge
        self._now_fn = now_fn
        self._lock = threading.Lock()
        self._sync_thread: threading.Thread | None = None
        self._sync_cancel = threading.Event()
        self._sync_rerun_requested = False
        self._sync_lock = threading.Lock()
        self._sync_status_lock = threading.Lock()
        self._sync_status = _idle_sync_status()
        self._sync_debounce_timer: threading.Timer | None = None
        self._auto_sync_interval = max(1.0, float(auto_sync_interval))
        self._auto_sync_stop = threading.Event()
        self._auto_sync_thread: threading.Thread | None = None
        self._reset_stale_sync()
        if auto_sync_worker:
            self.start_auto_sync_worker()

    def _reset_stale_sync(self) -> None:
        state = self.store.load_state()
        current = state.get("sync")
        if not isinstance(current, dict):
            return
        fresh = _idle_sync_status()
        for key in fresh:
            if key in current:
                fresh[key] = current[key]
        if current.get("running"):
            fresh["running"] = False
            fresh["phase"] = "idle"
            state["sync"] = fresh
            self.store.save_state(state)
        self._sync_status = fresh

    # -- helpers ------------------------------------------------------------

    def _now(self) -> datetime:
        moment = self._now_fn() if self._now_fn is not None else datetime.now(UTC)
        if moment.tzinfo is None:
            moment = moment.replace(tzinfo=UTC)
        return moment.astimezone(UTC)

    def _today(self):
        if self._now_fn is not None:
            return self._now().date()
        return notifications.local_today()

    def _iso_now(self) -> str:
        return self._now().strftime("%Y-%m-%dT%H:%M:%SZ")

    def _http(self) -> HttpClient:
        if self._http_client is None:
            self._http_client = HttpClient()
        return self._http_client

    def _rates_service(self) -> RatesService:
        return RatesService(
            self._http(),
            self.data_dir / "cache" / "rates.json",
            now_fn=lambda: self._now().timestamp(),
        )

    def _provider(self):
        if self._provider_instance is None:
            with self._lock:
                if self._provider_instance is None:
                    if self._provider_factory is not None:
                        self._provider_instance = self._provider_factory(self)
                    else:
                        from .integrations.google.provider import GoogleProvider

                        self._provider_instance = GoogleProvider(self.data_dir, self._http())
        return self._provider_instance

    def _google_state_store(self) -> SyncStateStore:
        return SyncStateStore(self.data_dir / "integrations" / "google" / "state.json")

    def _telegram(self):
        if self._telegram_bridge is None:
            self._telegram_bridge = HermesTelegramBridge()
        return self._telegram_bridge

    def _after_local_mutation(self) -> None:
        try:
            provider_status = self._provider().status()
        except Exception:  # noqa: BLE001 — local edits must succeed without the provider
            return
        if not provider_status.get("connected"):
            return
        try:
            google_state = self._google_state_store().load()
        except Exception:  # noqa: BLE001
            return
        policy = google_state.get("policy") or {}
        if not policy.get("syncOnChange", True):
            return
        if google_state.get("needsImportReview"):
            return
        try:
            self.start_sync(debounce=True)
        except PluginError:
            return

    # -- config / health / overview ----------------------------------------

    def get_config(self) -> dict:
        return self.store.load_config()

    def update_config(self, patch: dict) -> dict:
        return self.store.update_config(patch)

    def set_client_locale(self, locale: str) -> dict:
        resolved = i18n.resolve(locale)
        self.store.update_state({"client_locale": resolved})
        return {"locale": resolved}

    def integration_status(self) -> dict:
        state = self._google_state_store().load()
        provider_status: dict = {}
        try:
            provider_status = self._provider().status()
        except Exception:  # noqa: BLE001 — overview/health must survive provider errors
            provider_status = {}
        calendar = provider_status.get("calendar") or state.get("calendar")
        return {
            "connected": bool(provider_status.get("connected")),
            "state": provider_status.get("state"),
            "calendar": calendar,
            "last_sync": state.get("lastSync"),
            "conflicts": len(state.get("conflicts") or []),
            "needs_import_review": bool(state.get("needsImportReview")),
        }

    def health(self) -> dict:
        entries = self.store.load_subscriptions()
        summary = self.integration_status()
        return {
            "version": VERSION,
            "subscriptions": len(entries),
            "frozen": sum(1 for entry in entries if entry.get("frozen")),
            "connected": summary["connected"],
            "conflicts": summary["conflicts"],
            "storage_corrupt": getattr(self.store, "last_load_error", None) == "storage_corrupt",
        }

    def overview(self, days: int = 30, months: int = 12, history: int = 12) -> dict:
        config = self.get_config()
        state = self.store.load_state()
        client_locale = state.get("client_locale") or "en"
        base = resolve_base_currency(config["general"]["baseCurrency"], client_locale)
        convert_enabled = bool(config["general"].get("convert", True))
        if convert_enabled:
            rates_result = self._rates_service().get_rates(base)
        else:
            rates_result = {
                "base": base,
                "date": "",
                "source": "open.er-api.com",
                "rates": {},
                "error": None,
                "stale": False,
            }
        rates = rates_result.get("rates") or {}
        entries = self.store.load_subscriptions()
        data = overview_module.build_overview(
            entries,
            today=self._today(),
            rates=rates,
            base=base,
            days_horizon=days,
            months_ahead=months,
            history_months=history,
            budgets=config.get("budgets"),
        )
        data["generated_at"] = self._iso_now()
        data["base_currency"] = base
        data["convert"] = convert_enabled
        if not convert_enabled:
            data = _strip_converted(data)
            data["generated_at"] = self._iso_now()
            data["base_currency"] = base
            data["convert"] = False
        data["rates"] = rates_result
        data["integration"] = self.integration_status()
        if getattr(self.store, "last_load_error", None) == "storage_corrupt":
            data.setdefault("warnings", []).append({"code": "storage_corrupt", "params": {}})
        if getattr(self.store, "last_config_error", None) == "storage_corrupt":
            data.setdefault("warnings", []).append({"code": "storage_corrupt", "params": {"file": "config"}})
        return data

    # -- subscriptions ------------------------------------------------------

    def list_subscriptions(self) -> list[dict]:
        return self.store.load_subscriptions()

    def save_subscription(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400, field="subscription")
        has_id = bool(str(payload.get("id") or "").strip())
        _action, entry = self.store.upsert_subscription(payload, create_only=not has_id)
        self._after_local_mutation()
        return entry

    def delete_subscription(self, sub_id: str) -> dict:
        removed = self.store.delete_subscription(sub_id)
        self.store.add_trash(removed, self._iso_now())
        state_store = self._google_state_store()
        state = state_store.load()
        links = state.get("links") if isinstance(state.get("links"), dict) else {}
        link = links.pop(sub_id, None)
        if isinstance(link, dict):
            if link.get("eventId") and not link.get("ignored"):
                tombstones = list(state.get("tombstones") or [])
                if not any((item.get("id") or item.get("subscriptionId")) == sub_id for item in tombstones):
                    tombstones.append(
                        {
                            "id": sub_id,
                            "eventId": link.get("eventId"),
                            "base": link.get("base") or {},
                            "removedAt": self._iso_now(),
                        }
                    )
                state["tombstones"] = tombstones
            state["links"] = links
            state_store.save(state)
        self._after_local_mutation()
        return removed

    def freeze_subscription(self, sub_id: str, frozen: bool, note: str | None = None) -> dict:
        entry = self.store.set_frozen(sub_id, frozen, note=note, today=self._today())
        self._after_local_mutation()
        return entry

    def set_paid(self, sub_id: str, month: str, paid: bool) -> dict:
        entry = self.store.set_paid(sub_id, month, paid, today=self._today())
        self._after_local_mutation()
        return entry

    def set_paid_bulk(self, month: str, paid: bool) -> list[str]:
        touched = self.store.set_paid_bulk(month, paid, today=self._today())
        self._after_local_mutation()
        return touched

    def import_data(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        mode = str(payload.get("mode") or "merge").strip().lower()
        if mode not in ("merge", "replace"):
            raise error("bad_request", status=400, field="mode")
        preview = payload.get("preview", False)
        if not isinstance(preview, bool):
            raise error("bad_request", status=400, field="preview")
        format_value = str(payload.get("format") or "auto").strip().lower()
        if format_value not in ("auto", "json", "csv"):
            raise error("bad_request", status=400, field="format")
        raw_items = importer.parse_import_payload(
            payload.get("data"), format=format_value, today=self._today()
        )
        backup_path = None
        if mode == "replace" and not preview:
            stamp = self._now().strftime("%Y%m%d-%H%M%S")
            backup_path = self._next_backup_path(stamp)
        result = self.store.import_subscriptions(
            raw_items,
            mode=mode,
            now=self._iso_now(),
            today=self._today(),
            preview=preview,
            backup_path=backup_path,
        )
        if result.get("applied"):
            if backup_path is not None:
                self._prune_backups()
            self._after_local_mutation()
        return result

    def _next_backup_path(self, stamp: str) -> Path:
        counters: list[int] = []
        try:
            for path in self.data_dir.iterdir():
                match = _BACKUP_RE.match(path.name)
                if match and match.group(1) == stamp:
                    counters.append(int(match.group(2) or 0))
        except OSError:
            counters = []
        counter = (max(counters) + 1) if counters else 0
        name = (
            f"subscriptions.backup-{stamp}.json"
            if counter == 0
            else f"subscriptions.backup-{stamp}-{counter}.json"
        )
        return self.data_dir / name

    def _backup_path(self, name: str) -> Path:
        text = str(name or "").strip()
        if not _BACKUP_RE.match(text):
            raise error("bad_request", status=400, field="name")
        return self.data_dir / text

    @staticmethod
    def _backup_key(name: str) -> tuple[str, int]:
        match = _BACKUP_RE.match(str(name or ""))
        if not match:
            return ("", -1)
        return (match.group(1), int(match.group(2) or 0))

    def _prune_backups(self) -> None:
        try:
            names = [
                path.name
                for path in self.data_dir.iterdir()
                if path.is_file() and _BACKUP_RE.match(path.name)
            ]
        except OSError:
            return
        names.sort(key=self._backup_key, reverse=True)
        for stale in names[MAX_BACKUP_COPIES:]:
            try:
                (self.data_dir / stale).unlink()
            except OSError:
                pass

    def list_backups(self) -> dict:
        items = []
        try:
            names = [
                path.name
                for path in self.data_dir.iterdir()
                if path.is_file() and _BACKUP_RE.match(path.name)
            ]
        except OSError:
            names = []
        names.sort(key=self._backup_key, reverse=True)
        for name in names:
            path = self.data_dir / name
            count = None
            try:
                document = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(document, dict) and isinstance(document.get("subscriptions"), list):
                    count = len(document["subscriptions"])
            except (OSError, ValueError):
                count = None
            try:
                size = path.stat().st_size
            except OSError:
                size = 0
            items.append({"name": name, "size": size, "subscriptions": count})
        return {"items": items}

    def restore_backup(self, name: str) -> dict:
        path = self._backup_path(name)
        if not path.is_file():
            raise error("not_found", status=404, field="backup")
        try:
            document = json.loads(path.read_text(encoding="utf-8"))
        except OSError as exc:
            raise error("storage_error", status=500, field="backup", reason=short_reason(exc)) from exc
        except ValueError:
            raise error("storage_corrupt", status=400, field="backup") from None
        if not isinstance(document, dict) or not isinstance(document.get("subscriptions"), list):
            raise error("storage_corrupt", status=400, field="backup")
        result = self.import_data({"data": document, "mode": "replace", "format": "json"})
        result["restored"] = path.name
        return result

    def delete_backup(self, name: str) -> dict:
        path = self._backup_path(name)
        if not path.is_file():
            raise error("not_found", status=404, field="backup")
        try:
            path.unlink()
        except FileNotFoundError:
            raise error("not_found", status=404, field="backup") from None
        except OSError as exc:
            raise error("storage_error", status=500, field="backup", reason=short_reason(exc)) from exc
        return {"ok": True, "removed": path.name}

    # -- trash --------------------------------------------------------------

    def list_trash(self) -> dict:
        return {"items": self.store.load_trash()}

    def restore_trash(self, trash_id: str) -> dict:
        items = self.store.load_trash()
        match = next((item for item in items if item["trash_id"] == trash_id), None)
        if match is None:
            raise error("not_found", status=404, id=trash_id)
        entry = match["entry"]
        folded = str(entry.get("name") or "").strip().casefold()
        collision = any(
            existing.get("id") == entry.get("id")
            or str(existing.get("name") or "").strip().casefold() == folded
            for existing in self.store.load_subscriptions()
        )
        if collision:
            raise error("subscription_exists", status=409, name=entry.get("name") or "")
        restored = self.save_subscription(entry)
        self.store.remove_trash(trash_id)
        return {"ok": True, "entry": restored, "trash_id": trash_id}

    def delete_trash(self, trash_id: str) -> dict:
        self.store.remove_trash(trash_id)
        return {"ok": True, "removed": trash_id}

    # -- cache / export / diagnostics ---------------------------------------

    def clear_cache(self, kind: str) -> dict:
        if kind != "rates":
            raise error("bad_request", status=400, field="kind")
        try:
            (self.data_dir / "cache" / "rates.json").unlink()
        except FileNotFoundError:
            pass
        except OSError as exc:
            raise error("storage_error", status=500, field="cache", reason=short_reason(exc)) from exc
        return {"cleared": ["rates"]}

    def export(self, format: str = "json") -> tuple[bytes, str, str]:
        if format not in ("json", "csv", "ics"):
            raise error("bad_request", status=400, field="format")
        entries = self.store.load_subscriptions()
        today = self._today().isoformat()
        if format == "ics":
            body = ical.generate_ics(entries, today=self._today(), now=self._now()).encode("utf-8")
            return body, "text/calendar; charset=utf-8", f"subscriptions-{today}.ics"
        if format == "json":
            payload = {
                "version": STORE_VERSION,
                "exported_at": self._iso_now(),
                "subscriptions": entries,
            }
            body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
            return body, "application/json", f"subscriptions-{today}.json"
        buffer = io.StringIO(newline="")
        writer = csv.writer(buffer)
        writer.writerow(CSV_HEADER)
        for entry in entries:
            writer.writerow(
                [
                    _csv_cell(entry.get("id", "")),
                    _csv_cell(entry.get("name", "")),
                    "" if entry.get("amount") is None else entry.get("amount"),
                    _csv_cell(entry.get("currency", "")),
                    _csv_cell(entry.get("period", "")),
                    entry.get("day", ""),
                    entry.get("month", ""),
                    entry.get("weekday", ""),
                    _csv_cell(entry.get("date", "")),
                    ";".join(str(day) for day in entry.get("remind_days") or []),
                    _csv_cell(entry.get("note", "")),
                    _csv_cell(entry.get("category", "")),
                    "true" if entry.get("frozen") else "false",
                    ";".join(entry.get("paid_months") or []),
                ]
            )
        return buffer.getvalue().encode("utf-8"), "text/csv; charset=utf-8", f"subscriptions-{today}.csv"

    def _google_diagnostics(self) -> dict:
        try:
            status = self._provider().status()
        except Exception:  # noqa: BLE001 — diagnostics should not fail on provider errors
            status = {}
        state = self._google_state_store().load()
        return {
            "state": status.get("state"),
            "connected": bool(status.get("connected")),
            "has_client": bool(status.get("has_client")),
            "has_token": bool(status.get("has_token")),
            "calendar": status.get("calendar"),
            "last_sync": state.get("lastSync"),
            "conflicts": len(state.get("conflicts") or []),
            "needs_import_review": bool(state.get("needsImportReview")),
        }

    def diagnostics(self) -> dict:
        paths_map = {
            "subscriptions": self.store.subscriptions_store.path,
            "config": self.store.config_store.path,
            "state": self.store.state_store.path,
            "rates": self.data_dir / "cache" / "rates.json",
            "google_credentials": self.data_dir / "integrations" / "google" / "credentials.json",
            "google_state": self.data_dir / "integrations" / "google" / "state.json",
            "google_settings": self.data_dir / "integrations" / "google" / "settings.json",
        }
        return {
            "version": VERSION,
            "data_dir": str(self.data_dir),
            "paths": {key: str(value) for key, value in paths_map.items()},
            "files": {
                key: value.stat().st_size if value.is_file() else 0 for key, value in paths_map.items()
            },
            "google": self._google_diagnostics(),
            "storage": {
                "subscriptions_error": getattr(self.store, "last_load_error", None),
                "config_error": getattr(self.store, "last_config_error", None),
                "state_error": getattr(self.store, "last_state_error", None),
                "quarantined": list(getattr(self.store, "quarantined", []) or []),
            },
        }

    # -- chat / sync hooks --------------------------------------------------

    def chat_reply(self, raw_args: str, locale: str = "en") -> str:
        state = self.store.load_state()
        active = i18n.resolve(state.get("chat_locale") or state.get("client_locale") or locale)
        try:
            return chat.render_chat(self, raw_args or "", active)
        except PluginError as exc:
            return localized_message(exc.code, exc.params, active)
        except OSError as exc:
            return localized_message("storage_error", {"reason": short_reason(exc)}, active)

    # -- Google integration -------------------------------------------------

    def google_status(self) -> dict:
        state = self._google_state_store().load()
        try:
            provider_status = self._provider().status()
        except PluginError as exc:
            provider_status = {"state": "error", "connected": False, "error": exc.code}
        except Exception:  # noqa: BLE001 — status must survive provider failures
            provider_status = {"state": "error", "connected": False, "error": "unknown"}
        scopes = provider_status.get("scopes")
        auth = {
            "state": provider_status.get("state"),
            "has_client": bool(provider_status.get("has_client")),
            "has_token": bool(provider_status.get("has_token")),
            "has_refresh": bool(provider_status.get("has_refresh")),
            "scopes": [str(scope) for scope in scopes] if isinstance(scopes, list) else [],
            "expiry": provider_status.get("expiry"),
            "client_id": provider_status.get("client_id"),
            "token_path": provider_status.get("token_path"),
            "error": provider_status.get("error"),
        }
        return {
            "provider": "google",
            "state": provider_status.get("state"),
            "connected": bool(provider_status.get("connected")),
            "calendar": provider_status.get("calendar") or state.get("calendar"),
            "policies": state.get("policy") or {},
            "last_sync": state.get("lastSync"),
            "conflicts_count": len(state.get("conflicts") or []),
            "needs_import_review": bool(state.get("needsImportReview")),
            "auth": auth,
        }

    def save_google_client(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        self._provider().save_client(payload)
        return self.google_status()

    def save_google_token(self, payload: dict) -> dict:
        if not isinstance(payload, dict) or "token" not in payload:
            raise error("bad_request", status=400, field="token")
        self._provider().install_token({"token": payload.get("token")})
        return self.google_status()

    def google_auth_start(self) -> dict:
        return self._provider().auth_start()

    def google_auth_status(self) -> dict:
        return self._provider().auth_status()

    def google_auth_code(self, code: str) -> dict:
        if not isinstance(code, str) or not code.strip():
            raise error("bad_request", status=400, field="code")
        return self._provider().auth_code(code.strip())

    def google_auth_cancel(self) -> dict:
        self._provider().auth_cancel()
        return {"ok": True}

    def google_calendars(self) -> dict:
        calendars = self._provider().list_calendars()
        return {
            "items": [
                {
                    "id": info.id,
                    "summary": info.summary,
                    "primary": info.primary,
                    "timeZone": info.time_zone,
                    "accessRole": info.access_role,
                }
                for info in calendars
            ]
        }

    def google_change_calendar(self, body: dict) -> dict:
        if not isinstance(body, dict):
            raise error("bad_request", status=400)
        action = str(body.get("action") or "select").strip().lower()
        if action not in ("select", "create"):
            raise error("bad_request", status=400, field="action")
        provider = self._provider()
        state_store = self._google_state_store()
        state = state_store.load()
        current = state.get("calendar") if isinstance(state.get("calendar"), dict) else None
        if action == "create":
            summary = str(body.get("summary") or "Subscriptions").strip() or "Subscriptions"
            time_zone = str(body.get("timeZone") or body.get("time_zone") or "UTC")
            info = provider.create_calendar(summary, time_zone)
            calendar_id = info.id
        else:
            calendar_id = str(
                body.get("calendarId") or body.get("calendar_id") or body.get("id") or ""
            ).strip()
            if not calendar_id:
                raise error("bad_request", status=400, field="calendarId")
        if current and current.get("id") and current.get("id") != calendar_id:
            mode = str(body.get("switchMode") or body.get("switch_mode") or "move").strip().lower()
            if mode not in ("move", "leave"):
                raise error("bad_request", status=400, field="switchMode")
            result = engine_module.switch_calendar(
                provider,
                self.store,
                state_store,
                calendar_id,
                mode=mode,
                now=self._iso_now(),
                today=self._today(),
            )
            return {"ok": True, **result}
        calendar = provider.select_calendar(calendar_id)
        state = state_store.load()
        state["calendar"] = calendar
        state["needsImportReview"] = engine_module.calendar_has_candidates(provider, self.store)
        state_store.save(state)
        return {
            "ok": True,
            "calendar": calendar,
            "mode": "select",
            "needsImportReview": state["needsImportReview"],
        }

    def update_google_policy(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        state_store = self._google_state_store()
        state = state_store.load()
        policy = dict(state.get("policy") or {})
        if "conflictPolicy" in payload:
            value = payload.get("conflictPolicy")
            if value not in CONFLICT_POLICIES:
                raise error("bad_request", status=400, field="conflictPolicy")
            policy["conflictPolicy"] = value
        if "syncOnChange" in payload:
            value = payload.get("syncOnChange")
            if not isinstance(value, bool):
                raise error("bad_request", status=400, field="syncOnChange")
            policy["syncOnChange"] = value
        if "autoSync" in payload:
            value = payload.get("autoSync")
            if value not in AUTO_SYNC:
                raise error("bad_request", status=400, field="autoSync")
            policy["autoSync"] = value
        if "syncDebounceMs" in payload:
            try:
                value = int(payload.get("syncDebounceMs"))
            except (TypeError, ValueError):
                raise error("bad_request", status=400, field="syncDebounceMs") from None
            policy["syncDebounceMs"] = max(0, min(10000, value))
        state["policy"] = policy
        state_store.save(state)
        return policy

    def google_import_preview(self, include_unmarked: bool = False) -> dict:
        return engine_module.import_preview(
            self._provider(),
            self.store,
            self._google_state_store(),
            include_unmarked=include_unmarked,
            today=self._today(),
        )

    def google_import_apply(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        if payload.get("skip"):
            return self.google_skip_import()
        event_ids = payload.get("eventIds")
        if event_ids is None:
            event_ids = payload.get("event_ids")
        if event_ids is not None and not isinstance(event_ids, list):
            raise error("bad_request", status=400, field="eventIds")
        actions = payload.get("actions") if isinstance(payload.get("actions"), dict) else {}
        return engine_module.import_apply(
            self._provider(),
            self.store,
            self._google_state_store(),
            event_ids=event_ids or [],
            actions=actions,
            now=self._iso_now(),
            today=self._today(),
        )

    def google_skip_import(self) -> dict:
        return engine_module.import_apply(self._provider(), self.store, self._google_state_store(), skip=True)

    def google_conflicts(self) -> dict:
        state = self._google_state_store().load()
        return {"items": state.get("conflicts") or []}

    def resolve_google_conflict(self, conflict_id: str, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        return engine_module.resolve_conflict(
            self.store,
            self._provider(),
            self._google_state_store(),
            conflict_id,
            payload,
            today=self._today(),
            now=self._iso_now(),
        )

    def disconnect_google(self, confirm: bool, remove_events: bool = True, revoke: bool = True) -> dict:
        if not confirm:
            raise error("bad_request", status=400, field="confirm")
        provider = self._provider()
        deleted = 0
        failure: str | None = None
        if remove_events:
            try:
                fetched = provider.fetch_events(sync_token=None)
                for remote in fetched.events:
                    if getattr(remote, "status", "confirmed") == "cancelled":
                        continue
                    if provider.decode_event(remote) is None:
                        continue
                    try:
                        provider.delete_event(remote.remote_id)
                    except PluginError as exc:
                        if exc.code != "event_not_found":
                            raise
                    deleted += 1
            except PluginError as exc:
                failure = exc.code
        if revoke:
            try:
                provider.revoke()
            except PluginError as exc:
                failure = failure or exc.code
        if hasattr(provider, "clear_local"):
            provider.clear_local()
        else:
            try:
                provider.revoke()
            except PluginError:
                pass
        self._sync_cancel.set()
        state_store = self._google_state_store()
        state = state_store.load()
        state["calendar"] = None
        state["syncToken"] = None
        state["links"] = {}
        state["tombstones"] = []
        state["conflicts"] = []
        state["needsImportReview"] = False
        state["lastSync"] = None
        state_store.save(state)
        result = {"ok": True, "disconnected": True, "deleted": deleted}
        if failure:
            result["warning"] = failure
        return result

    # -- Telegram notifications ---------------------------------------------

    def telegram_status(self) -> dict:
        config = self.get_config()["notifications"]
        telegram = config["telegram"]
        status = dict(self._telegram().status())
        entries = self.store.load_subscriptions()
        today = self._today()
        include_charge_day = config.get("remind_on_day", True) is not False
        reminders = notifications.collect_reminders(entries, today, include_charge_day=include_charge_day)
        state = self.store.load_state()
        locale = i18n.resolve(state.get("chat_locale") or state.get("client_locale") or "en")
        status.update(
            {
                "provider": "telegram",
                "enabled": telegram["enabled"],
                "time": telegram["time"],
                "target": telegram["target"],
                "schedule": config.get("schedule", "daily"),
                "weekday": config.get("weekday", 0),
                "remind_on_day": include_charge_day,
                "today_count": len(reminders),
                "preview": notifications.reminder_message(
                    entries, today, locale, include_charge_day=include_charge_day
                ),
            }
        )
        return status

    def update_telegram(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        notifications_config = self.get_config()["notifications"]
        current = notifications_config["telegram"]
        enabled = payload.get("enabled", current["enabled"])
        time_value = payload.get("time", current["time"])
        target = payload.get("target", current["target"])
        schedule = payload.get("schedule", notifications_config.get("schedule", "daily"))
        weekday = payload.get("weekday", notifications_config.get("weekday", 0))
        remind_on_day = payload.get("remind_on_day", notifications_config.get("remind_on_day", True))
        if not isinstance(enabled, bool):
            raise error("bad_request", status=400, field="enabled")
        if not notifications.is_valid_time(time_value):
            raise error("invalid_time", status=400, value=short_reason(time_value) or "")
        if not notifications.is_valid_target(target):
            raise error("invalid_target", status=400, value=short_reason(target) or "")
        if schedule not in config_module.NOTIFY_SCHEDULES:
            raise error("bad_request", status=400, field="schedule")
        if isinstance(weekday, bool) or not isinstance(weekday, int) or not 0 <= weekday <= 6:
            raise error("bad_request", status=400, field="weekday")
        if not isinstance(remind_on_day, bool):
            raise error("bad_request", status=400, field="remind_on_day")
        time_value = time_value.strip()
        target = target.strip()
        bridge = self._telegram()
        if enabled:
            bridge.sync_job(time_value, target, schedule=schedule, weekday=weekday)
        else:
            try:
                bridge.remove_job()
            except PluginError as exc:
                if exc.code != "telegram_unavailable":
                    raise
        self.store.update_config(
            {
                "notifications": {
                    "telegram": {
                        "enabled": enabled,
                        "time": time_value,
                        "target": target,
                    },
                    "schedule": schedule,
                    "weekday": weekday,
                    "remind_on_day": remind_on_day,
                }
            }
        )
        return self.telegram_status()

    def send_telegram_test(self) -> dict:
        config = self.get_config()["notifications"]["telegram"]
        state = self.store.load_state()
        locale = i18n.resolve(state.get("chat_locale") or state.get("client_locale") or "en")
        self._telegram().send(config["target"], notifications.test_message(locale))
        return {"ok": True}

    # -- sync worker --------------------------------------------------------

    def sync_status(self) -> dict:
        with self._sync_status_lock:
            return copy.deepcopy(self._sync_status)

    def _update_sync_status(self, **fields) -> dict:
        with self._sync_status_lock:
            status = copy.deepcopy(self._sync_status)
            status.update(fields)
            self.store.update_state({"sync": status})
            self._sync_status = status
            return copy.deepcopy(status)

    def _sync_loop(self, force_full: bool) -> None:
        provider = self._provider()
        state_store = self._google_state_store()
        run_force_full = force_full
        while True:
            google_state = state_store.load()
            policy = (google_state.get("policy") or {}).get("conflictPolicy") or "ask"
            self._update_sync_status(
                running=True,
                phase="auth",
                total=0,
                processed=0,
                started_at=self._iso_now(),
                finished_at=None,
                error=None,
                cancel_requested=False,
                rerun_requested=False,
            )

            def on_progress(payload: dict) -> None:
                updates: dict = {}
                if "phase" in payload:
                    updates["phase"] = payload["phase"]
                if "total" in payload:
                    updates["total"] = payload["total"]
                if "processed" in payload:
                    updates["processed"] = payload["processed"]
                if updates:
                    self._update_sync_status(**updates)

            def on_cancel() -> bool:
                return self._sync_cancel.is_set()

            error_code = None
            result = None
            try:
                result = engine_module.run_sync(
                    provider,
                    self.store,
                    state_store,
                    policy=policy,
                    force_full=run_force_full,
                    today=self._today(),
                    now=self._iso_now(),
                    progress=on_progress,
                    cancel=on_cancel,
                )
            except PluginError as exc:
                error_code = exc.code
            except OSError:
                logger.exception("hermes-subscriptions sync failed to access storage")
                error_code = "storage_error"
            except Exception:
                logger.exception("hermes-subscriptions sync failed unexpectedly")
                error_code = "unknown"
            with self._sync_lock:
                if self._sync_rerun_requested:
                    self._sync_rerun_requested = False
                    run_force_full = False
                    self._sync_cancel.clear()
                    continue
                if error_code is not None:
                    self._update_sync_status(
                        running=False,
                        phase="idle",
                        finished_at=self._iso_now(),
                        error=error_code,
                        cancel_requested=False,
                        rerun_requested=False,
                    )
                else:
                    counts = (result or {}).get("counts") or {}
                    self._update_sync_status(
                        running=False,
                        phase="done",
                        finished_at=self._iso_now(),
                        error=None,
                        cancel_requested=False,
                        rerun_requested=False,
                        created=counts.get("created", 0),
                        updated=counts.get("updated", 0),
                        deleted=counts.get("deleted", 0),
                        pulled=counts.get("pulled", 0),
                        conflicts=counts.get("conflicts", 0),
                        warnings=(result or {}).get("warnings") or [],
                    )
                self._sync_thread = None
            return

    def _start_sync_thread(self, force_full: bool) -> dict:
        with self._sync_lock:
            if self._sync_thread is not None and self._sync_thread.is_alive():
                self._sync_rerun_requested = True
                self._update_sync_status(rerun_requested=True)
                return self.sync_status()
            self._sync_cancel.clear()
            self._sync_rerun_requested = False
            self._update_sync_status(
                running=True,
                phase="auth",
                total=0,
                processed=0,
                created=0,
                updated=0,
                deleted=0,
                pulled=0,
                conflicts=0,
                warnings=[],
                started_at=self._iso_now(),
                finished_at=None,
                error=None,
                cancel_requested=False,
                rerun_requested=False,
            )
            thread = threading.Thread(target=self._sync_loop, args=(force_full,), daemon=True)
            self._sync_thread = thread
            thread.start()
            return self.sync_status()

    def _debounced_sync(self) -> None:
        self._sync_debounce_timer = None
        try:
            self.start_sync()
        except PluginError:
            return

    def start_sync(self, force_full: bool = False, debounce: bool = False) -> dict:
        provider_status = self._provider().status()
        if not provider_status.get("connected"):
            raise error("google_not_configured", status=400)
        google_state = self._google_state_store().load()
        if google_state.get("needsImportReview"):
            raise error("import_review_required", status=409)
        if debounce:
            policy = google_state.get("policy") or {}
            try:
                debounce_ms = int(policy.get("syncDebounceMs", 1500))
            except (TypeError, ValueError):
                debounce_ms = 1500
            debounce_ms = max(0, min(debounce_ms, 10_000))
            with self._sync_lock:
                if self._sync_debounce_timer is not None:
                    self._sync_debounce_timer.cancel()
                timer = threading.Timer(debounce_ms / 1000.0, self._debounced_sync)
                timer.daemon = True
                self._sync_debounce_timer = timer
                timer.start()
            return self.sync_status()
        return self._start_sync_thread(force_full)

    def cancel_sync(self) -> dict:
        self._sync_cancel.set()
        return self._update_sync_status(cancel_requested=True)

    # -- background auto-sync ----------------------------------------------

    def maybe_run_scheduled_sync(self, now: datetime | None = None) -> bool:
        google_state = self._google_state_store().load()
        policy = google_state.get("policy") or {}
        last_sync = google_state.get("lastSync")
        last_at = last_sync.get("at") if isinstance(last_sync, dict) else None
        current = now if now is not None else self._now()
        if not auto_sync_due(policy.get("autoSync") or "off", last_at, current):
            return False
        if google_state.get("needsImportReview"):
            return False
        if self._sync_thread is not None and self._sync_thread.is_alive():
            return False
        try:
            provider_status = self._provider().status()
        except Exception:  # noqa: BLE001 — background check must survive provider errors
            return False
        if not provider_status.get("connected"):
            return False
        try:
            self.start_sync(force_full=False)
        except PluginError:
            return False
        return True

    def _auto_sync_loop(self) -> None:
        while not self._auto_sync_stop.wait(self._auto_sync_interval):
            try:
                self.maybe_run_scheduled_sync()
            except Exception:
                logger.exception("hermes-subscriptions auto-sync tick failed")

    def start_auto_sync_worker(self) -> None:
        if self._auto_sync_thread is not None and self._auto_sync_thread.is_alive():
            return
        self._auto_sync_stop.clear()
        thread = threading.Thread(
            target=self._auto_sync_loop, name="hermes-subscriptions-auto-sync", daemon=True
        )
        self._auto_sync_thread = thread
        thread.start()

    def stop_auto_sync_worker(self) -> None:
        self._auto_sync_stop.set()
        thread = self._auto_sync_thread
        if thread is not None and thread.is_alive():
            thread.join(timeout=2.0)
        self._auto_sync_thread = None


_SERVICE: Service | None = None
_SERVICE_LOCK = threading.Lock()


def get_service(data_dir: Path | None = None) -> Service:
    global _SERVICE
    target = Path(data_dir) if data_dir is not None else paths.data_dir()
    with _SERVICE_LOCK:
        if _SERVICE is not None and _SERVICE.data_dir != target:
            previous = _SERVICE
            _SERVICE = None
            stop_worker = getattr(previous, "stop_auto_sync_worker", None)
            if callable(stop_worker):
                stop_worker()
        if _SERVICE is None:
            _SERVICE = Service(target, auto_sync_worker=True)
        return _SERVICE


__all__ = ["VERSION", "Service", "get_service"]
