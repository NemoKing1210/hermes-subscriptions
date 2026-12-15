"""HTTP API for the hermes-subscriptions plugin, mounted at /api/plugins/hermes-subscriptions."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from fastapi import APIRouter, Body, Query
from fastapi.responses import JSONResponse, Response

from hermes_subscriptions.errors import PluginError, error
from hermes_subscriptions.service import get_service

router = APIRouter()


async def _run(fn):
    try:
        return await asyncio.to_thread(fn)
    except PluginError as exc:
        return JSONResponse(status_code=exc.status, content=exc.to_payload())
    except Exception:  # noqa: BLE001 — unexpected failures must still reach the UI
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
async def overview(days: int = Query(30), months: int = Query(12)):
    return await _run(lambda: get_service().overview(days=days, months=months))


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


@router.get("/legacy/preview")
async def legacy_preview():
    return await _run(lambda: get_service().legacy_preview())


@router.post("/legacy/import")
async def legacy_import(body: dict = Body(default_factory=dict)):
    def apply():
        data = _require_dict(body)
        selected = data.get("selectedIndices")
        if selected is not None and not isinstance(selected, list):
            raise error("bad_request", status=400, field="selectedIndices")
        return get_service().legacy_import(
            confirm=bool(data.get("confirm")),
            selected_indices=selected,
            create_duplicates=bool(data.get("createDuplicates")),
        )

    return await _run(apply)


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
