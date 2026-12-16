"""HTTP API for the hermes-subscriptions plugin, mounted at /api/plugins/hermes-subscriptions."""

from __future__ import annotations

import asyncio
import hashlib
import logging
import sys
from pathlib import Path

_DASHBOARD_DIR = Path(__file__).resolve().parent
if str(_DASHBOARD_DIR) not in sys.path:
    sys.path.insert(0, str(_DASHBOARD_DIR))

_PACKAGE_NAME = "hermes_subscriptions"
_PACKAGE_DIR = _DASHBOARD_DIR / _PACKAGE_NAME


def _package_source_stamp(package_dir: Path) -> str:
    digest = hashlib.sha256()
    root = Path(package_dir)
    for path in sorted(root.rglob("*.py"), key=lambda item: item.relative_to(root).as_posix()):
        digest.update(path.relative_to(root).as_posix().encode("utf-8"))
        digest.update(b"\0")
        digest.update(path.read_bytes())
    return digest.hexdigest()


def _drop_stale_package(package_dir: Path | None = None) -> None:
    """Forget cached package modules after Hermes remounts updated plugin files.

    Hermes reloads ``plugin_api.py`` on a plugin update but leaves this plugin's own
    package in ``sys.modules``, so new routes would otherwise call the previous
    release's ``Service`` and fail with a missing-method error until a restart.
    """
    package = sys.modules.get(_PACKAGE_NAME)
    root = _PACKAGE_DIR if package_dir is None else Path(package_dir)
    if package is None or getattr(package, "SOURCE_STAMP", None) == _package_source_stamp(root):
        return
    for name in [
        name for name in list(sys.modules) if name == _PACKAGE_NAME or name.startswith(_PACKAGE_NAME + ".")
    ]:
        sys.modules.pop(name, None)


_drop_stale_package()

from fastapi import APIRouter, Body, Query
from fastapi.responses import JSONResponse, Response

from hermes_subscriptions.errors import PluginError, error, short_reason
from hermes_subscriptions.service import get_service

router = APIRouter()
logger = logging.getLogger(__name__)


async def _run(fn):
    try:
        return await asyncio.to_thread(fn)
    except PluginError as exc:
        return JSONResponse(status_code=exc.status, content=exc.to_payload())
    except OSError as exc:
        logger.exception("Plugin API route failed to access storage")
        failure = error("storage_error", status=500, reason=short_reason(exc))
        return JSONResponse(status_code=failure.status, content=failure.to_payload())
    except Exception:
        logger.exception("Unhandled error in plugin API route")
        failure = error("unknown", status=500)
        return JSONResponse(status_code=failure.status, content=failure.to_payload())


def _require_dict(body) -> dict:
    if not isinstance(body, dict):
        raise error("bad_request", status=400)
    return body


@router.get("/health")
async def health():
    return await _run(lambda: get_service().health())


@router.get("/config")
async def get_config():
    return await _run(lambda: get_service().get_config())


@router.put("/config")
async def put_config(body: dict = Body(default_factory=dict)):
    def apply():
        patch = _require_dict(body).get("patch")
        if not isinstance(patch, dict):
            raise error("bad_request", status=400, field="patch")
        return get_service().update_config(patch)

    return await _run(apply)


@router.post("/client-locale")
async def client_locale(body: dict = Body(default_factory=dict)):
    def apply():
        locale = _require_dict(body).get("locale")
        if not isinstance(locale, str):
            raise error("bad_request", status=400, field="locale")
        return get_service().set_client_locale(locale)

    return await _run(apply)


@router.get("/overview")
async def overview(days: int = Query(30), months: int = Query(12), history: int = Query(12)):
    return await _run(lambda: get_service().overview(days=days, months=months, history=history))


@router.get("/subscriptions")
async def list_subscriptions():
    return await _run(lambda: {"items": get_service().list_subscriptions()})


@router.post("/subscriptions")
async def save_subscription(body: dict = Body(default_factory=dict)):
    def apply():
        entry = get_service().save_subscription(_require_dict(body))
        return {"ok": True, "entry": entry}

    return await _run(apply)


@router.delete("/subscriptions/{sub_id}")
async def delete_subscription(sub_id: str, confirm: bool = Query(False)):
    def apply():
        if not confirm:
            raise error("bad_request", status=400, field="confirm")
        get_service().delete_subscription(sub_id)
        return {"ok": True, "removed": sub_id}

    return await _run(apply)


@router.post("/subscriptions/{sub_id}/freeze")
async def freeze_subscription(sub_id: str, body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        entry = get_service().freeze_subscription(
            sub_id,
            bool(data.get("frozen", True)),
            data.get("note"),
        )
        return {"ok": True, "entry": entry}

    return await _run(apply)


@router.post("/paid")
async def set_paid(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        sub_id = data.get("id")
        if not isinstance(sub_id, str) or not sub_id.strip():
            raise error("bad_request", status=400, field="id")
        entry = get_service().set_paid(
            sub_id, str(data.get("month") or "current"), bool(data.get("paid", True))
        )
        return {"ok": True, "entry": entry}

    return await _run(apply)


@router.post("/paid/bulk")
async def set_paid_bulk(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        touched = get_service().set_paid_bulk(
            str(data.get("month") or "current"), bool(data.get("paid", True))
        )
        return {"ok": True, "touched": touched}

    return await _run(apply)


@router.post("/import")
async def import_data(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().import_data(_require_dict(body)))


@router.get("/backups")
async def list_backups():
    return await _run(lambda: get_service().list_backups())


@router.post("/backups/{name}/restore")
async def restore_backup(name: str):
    return await _run(lambda: get_service().restore_backup(name))


@router.delete("/backups/{name}")
async def delete_backup(name: str):
    return await _run(lambda: get_service().delete_backup(name))


@router.get("/trash")
async def list_trash():
    return await _run(lambda: get_service().list_trash())


@router.post("/trash/{trash_id}/restore")
async def restore_trash(trash_id: str):
    return await _run(lambda: get_service().restore_trash(trash_id))


@router.delete("/trash/{trash_id}")
async def delete_trash(trash_id: str):
    return await _run(lambda: get_service().delete_trash(trash_id))


@router.post("/cache/clear")
async def clear_cache(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        kind = data.get("kind")
        if not isinstance(kind, str):
            raise error("bad_request", status=400, field="kind")
        return get_service().clear_cache(kind)

    return await _run(apply)


@router.get("/export")
async def export(format: str = "json"):
    def run():
        body, media, name = get_service().export(format)
        return Response(
            content=body,
            media_type=media,
            headers={"Content-Disposition": f'attachment; filename="{name}"'},
        )

    return await _run(run)


@router.get("/diagnostics")
async def diagnostics():
    return await _run(lambda: get_service().diagnostics())


# -- Telegram notification routes -------------------------------------------


@router.get("/integrations/telegram")
async def telegram_status():
    return await _run(lambda: get_service().telegram_status())


@router.post("/integrations/telegram")
async def telegram_update(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().update_telegram(_require_dict(body)))


@router.post("/integrations/telegram/test")
async def telegram_test():
    return await _run(lambda: get_service().send_telegram_test())


# -- Google Calendar integration routes --------------------------------------


@router.get("/integrations")
async def integrations():
    return await _run(lambda: {"items": [get_service().google_status(), get_service().telegram_status()]})


@router.get("/integrations/google")
async def google_integration_status():
    return await _run(lambda: get_service().google_status())


@router.post("/integrations/google/client")
async def google_client(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().save_google_client(_require_dict(body)))


@router.post("/integrations/google/token")
async def google_token(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().save_google_token(_require_dict(body)))


@router.post("/integrations/google/auth/start")
async def google_auth_start():
    return await _run(lambda: get_service().google_auth_start())


@router.get("/integrations/google/auth/status")
async def google_auth_status():
    return await _run(lambda: get_service().google_auth_status())


@router.post("/integrations/google/auth/code")
async def google_auth_code(body: dict = Body(default_factory=dict)):
    def apply():
        code = _require_dict(body).get("code")
        if not isinstance(code, str):
            raise error("bad_request", status=400, field="code")
        return get_service().google_auth_code(code)

    return await _run(apply)


@router.post("/integrations/google/auth/cancel")
async def google_auth_cancel():
    return await _run(lambda: get_service().google_auth_cancel())


@router.get("/integrations/google/calendars")
async def google_calendars():
    return await _run(lambda: get_service().google_calendars())


@router.post("/integrations/google/calendar")
async def google_calendar(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().google_change_calendar(_require_dict(body)))


@router.post("/integrations/google/policy")
async def google_policy(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().update_google_policy(_require_dict(body)))


@router.post("/integrations/google/import/preview")
async def google_import_preview(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        include = data.get("includeUnmarked", data.get("include_unmarked", False))
        return get_service().google_import_preview(include_unmarked=bool(include))

    return await _run(apply)


@router.post("/integrations/google/import/apply")
async def google_import_apply(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().google_import_apply(_require_dict(body)))


@router.post("/integrations/google/import/skip")
async def google_import_skip():
    return await _run(lambda: get_service().google_skip_import())


@router.post("/integrations/google/sync")
async def google_sync(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        force_full = bool(data.get("forceFull", data.get("force_full", False)))
        return get_service().start_sync(force_full=force_full)

    return await _run(apply)


@router.get("/integrations/google/sync/status")
async def google_sync_status():
    return await _run(lambda: get_service().sync_status())


@router.post("/integrations/google/sync/cancel")
async def google_sync_cancel():
    return await _run(lambda: get_service().cancel_sync())


@router.get("/integrations/google/conflicts")
async def google_conflicts():
    return await _run(lambda: get_service().google_conflicts())


@router.post("/integrations/google/conflicts/{conflict_id}/resolve")
async def google_conflict_resolve(conflict_id: str, body: dict = Body(default_factory=dict)):
    def apply():
        payload = _require_dict(body)
        return get_service().resolve_google_conflict(conflict_id, payload)

    return await _run(apply)


@router.post("/integrations/google/disconnect")
async def google_disconnect(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        remove_events = data.get("removeEvents", data.get("remove_events", True))
        revoke = data.get("revoke", True)
        return get_service().disconnect_google(
            confirm=bool(data.get("confirm")),
            remove_events=bool(remove_events),
            revoke=bool(revoke),
        )

    return await _run(apply)
