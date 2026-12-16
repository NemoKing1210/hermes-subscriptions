"""Planning for JSON subscription imports (preview and merge/replace)."""

from __future__ import annotations

import json
from datetime import date

from .errors import PluginError, error
from .models import build_subscription

MAX_IMPORT_ENTRIES = 5000
MAX_IMPORT_CHARS = 5_000_000


def parse_import_payload(raw) -> list:
    """Accept an exported JSON document, a bare list, or the raw JSON text."""
    if isinstance(raw, str):
        if len(raw) > MAX_IMPORT_CHARS:
            raise error("bad_request", status=400, field="data")
        try:
            raw = json.loads(raw)
        except ValueError:
            raise error("bad_request", status=400, field="data") from None
    if isinstance(raw, dict):
        items = raw.get("subscriptions")
        if not isinstance(items, list):
            raise error("bad_request", status=400, field="data")
    elif isinstance(raw, list):
        items = raw
    else:
        raise error("bad_request", status=400, field="data")
    if len(items) > MAX_IMPORT_ENTRIES:
        raise error("bad_request", status=400, field="data")
    return items


def _preserve_metadata(entry: dict, raw: dict, now: str) -> dict:
    created = raw.get("created_at")
    updated = raw.get("updated_at")
    revision = raw.get("revision")
    created_value = created.strip() if isinstance(created, str) and created.strip() else now
    if isinstance(updated, str) and updated.strip():
        updated_value = updated.strip()
    else:
        updated_value = created_value
    if isinstance(revision, int) and not isinstance(revision, bool) and revision >= 1:
        revision_value = revision
    else:
        revision_value = int(entry.get("revision") or 1)
    entry["created_at"] = created_value
    entry["updated_at"] = updated_value
    entry["revision"] = revision_value
    return entry


def _issue(index: int, name: str, code: str, params: dict | None = None) -> dict:
    return {"index": index, "name": name, "code": code, "params": dict(params or {})}


def plan_import(
    existing: list[dict],
    raw_items: list,
    *,
    mode: str,
    now: str,
    today: date,
) -> dict:
    """Return the resulting list, change summary and per-entry validation errors."""
    result = [dict(entry) for entry in existing] if mode == "merge" else []
    by_id = {entry["id"]: index for index, entry in enumerate(result)}
    by_name: dict[str, int] = {}
    for index, entry in enumerate(result):
        folded = str(entry.get("name") or "").strip().casefold()
        if folded and folded not in by_name:
            by_name[folded] = index

    claimed: set[int] = set()
    seen_ids: set[str] = set()
    seen_names: set[str] = set()
    changes: list[dict] = []
    errors: list[dict] = []
    created = 0
    updated = 0

    for index, raw in enumerate(raw_items):
        if not isinstance(raw, dict):
            errors.append(_issue(index, "", "bad_request", {"field": "subscriptions"}))
            continue
        name_hint = str(raw.get("name") or "").strip()
        try:
            normalized = build_subscription(raw, now=now, today=today)
        except PluginError as exc:
            errors.append(_issue(index, name_hint, exc.code, exc.params))
            continue
        folded = normalized["name"].strip().casefold()

        if mode == "merge":
            target_index = by_id.get(normalized["id"])
            if target_index is None:
                target_index = by_name.get(folded)
            if target_index is not None:
                if target_index in claimed:
                    errors.append(
                        _issue(index, normalized["name"], "subscription_exists", {"name": normalized["name"]})
                    )
                    continue
                existing_entry = result[target_index]
                try:
                    updated_entry = build_subscription(raw, existing=existing_entry, now=now, today=today)
                except PluginError as exc:
                    errors.append(_issue(index, normalized["name"], exc.code, exc.params))
                    continue
                result[target_index] = updated_entry
                claimed.add(target_index)
                updated += 1
                changes.append(
                    {
                        "index": index,
                        "action": "update",
                        "id": updated_entry["id"],
                        "name": updated_entry["name"],
                    }
                )
                continue
            entry = _preserve_metadata(normalized, raw, now)
            result.append(entry)
            new_index = len(result) - 1
            by_id[entry["id"]] = new_index
            if folded and folded not in by_name:
                by_name[folded] = new_index
            claimed.add(new_index)
            created += 1
            changes.append({"index": index, "action": "create", "id": entry["id"], "name": entry["name"]})
            continue

        if normalized["id"] in seen_ids:
            errors.append(_issue(index, normalized["name"], "validation_error", {"field": "id"}))
            continue
        if folded in seen_names:
            errors.append(
                _issue(index, normalized["name"], "subscription_exists", {"name": normalized["name"]})
            )
            continue
        entry = _preserve_metadata(normalized, raw, now)
        seen_ids.add(entry["id"])
        seen_names.add(folded)
        result.append(entry)
        created += 1
        changes.append({"index": index, "action": "create", "id": entry["id"], "name": entry["name"]})

    return {
        "entries": result,
        "counts": {"created": created, "updated": updated, "skipped": len(errors)},
        "changes": changes,
        "errors": errors,
    }


__all__ = ["MAX_IMPORT_CHARS", "MAX_IMPORT_ENTRIES", "parse_import_payload", "plan_import"]
