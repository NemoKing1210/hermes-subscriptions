"""Planning for JSON subscription imports (preview and merge/replace)."""

from __future__ import annotations

import csv
import io
import json
import re
from datetime import date

from .errors import PluginError, error
from .models import build_subscription

MAX_IMPORT_ENTRIES = 5000
MAX_IMPORT_CHARS = 5_000_000
_FORMULA_CHARS = "=+-@\t\r"


def _unprotect_cell(value: str) -> str:
    if len(value) > 1 and value[0] == "'" and value[1] in _FORMULA_CHARS:
        return value[1:]
    return value


def _parse_csv(raw_text: str, today: date) -> list[dict]:
    reader = csv.DictReader(io.StringIO(raw_text))
    if not reader.fieldnames:
        raise error("import_invalid_csv", status=400)
    headers = [str(name or "").strip().lower() for name in reader.fieldnames]
    if "name" not in headers:
        raise error("import_invalid_csv", status=400)
    items: list[dict] = []
    for row in reader:
        values = {
            str(key or "").strip().lower(): (value if isinstance(value, str) else "")
            for key, value in row.items()
            if key is not None
        }
        if not any(value.strip() for value in values.values()):
            continue
        if len(items) >= MAX_IMPORT_ENTRIES:
            raise error(
                "import_too_many",
                status=400,
                count=MAX_IMPORT_ENTRIES + 1,
                limit=MAX_IMPORT_ENTRIES,
            )
        item: dict = {"name": _unprotect_cell(values.get("name", "").strip())}
        for key in ("id", "currency", "note", "category"):
            text = _unprotect_cell(values.get(key, "").strip())
            if text:
                item[key] = text
        period = values.get("period", "").strip().lower()
        item["period"] = period or "monthly"
        amount_text = values.get("amount", "").strip()
        if "," in amount_text and "." not in amount_text:
            amount_text = amount_text.replace(",", ".")
        if amount_text:
            item["amount"] = amount_text
        for key in ("day", "month", "weekday"):
            text = values.get(key, "").strip()
            if text:
                item[key] = text
        date_text = values.get("date", "").strip()
        if date_text:
            item["date"] = date_text
        remind_text = values.get("remind_days", "").strip()
        if remind_text:
            item["remind_days"] = [part for part in re.split(r"[;,\s]+", remind_text) if part]
        paid_text = values.get("paid_months", "").strip()
        if paid_text:
            item["paid_months"] = [part for part in re.split(r"[;,\s]+", paid_text) if part]
        frozen_text = values.get("frozen", "").strip().lower()
        if frozen_text:
            item["frozen"] = frozen_text in ("true", "1", "yes", "y", "да")
        if item["period"] in ("monthly", "quarterly", "yearly"):
            if "day" not in item:
                item["day"] = today.day
            if item["period"] in ("yearly", "quarterly") and "month" not in item:
                item["month"] = today.month
        elif item["period"] == "weekly" and "weekday" not in item:
            item["weekday"] = 0
        items.append(item)
    return items


def parse_import_payload(raw, *, format: str = "auto", today: date | None = None) -> list:
    """Accept an exported JSON/CSV document, a bare list, or raw file text."""
    if format not in ("auto", "json", "csv"):
        raise error("bad_request", status=400, field="format")
    today = today or date.today()
    if format == "csv":
        if not isinstance(raw, str):
            raise error("import_invalid_csv", status=400)
        if len(raw) > MAX_IMPORT_CHARS:
            raise error("import_too_large", status=400, actual=len(raw), limit=MAX_IMPORT_CHARS)
        return _parse_csv(raw, today)
    if format == "auto" and isinstance(raw, str):
        if len(raw) > MAX_IMPORT_CHARS:
            raise error("import_too_large", status=400, actual=len(raw), limit=MAX_IMPORT_CHARS)
        stripped = raw.lstrip()
        if not stripped.startswith(("{", "[")) and ("," in raw or "\n" in raw):
            return _parse_csv(raw, today)
    if isinstance(raw, str):
        if len(raw) > MAX_IMPORT_CHARS:
            raise error("import_too_large", status=400, actual=len(raw), limit=MAX_IMPORT_CHARS)
        try:
            raw = json.loads(raw)
        except ValueError:
            raise error("import_invalid_json", status=400) from None
    if isinstance(raw, dict):
        items = raw.get("subscriptions")
        if not isinstance(items, list):
            raise error("import_invalid_shape", status=400)
    elif isinstance(raw, list):
        items = raw
    else:
        raise error("import_invalid_shape", status=400)
    if len(items) > MAX_IMPORT_ENTRIES:
        raise error("import_too_many", status=400, count=len(items), limit=MAX_IMPORT_ENTRIES)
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
                new_folded = updated_entry["name"].strip().casefold()
                if any(
                    position != target_index and str(other.get("name") or "").strip().casefold() == new_folded
                    for position, other in enumerate(result)
                ):
                    errors.append(
                        _issue(
                            index,
                            updated_entry["name"],
                            "subscription_exists",
                            {"name": updated_entry["name"]},
                        )
                    )
                    continue
                old_folded = str(existing_entry.get("name") or "").strip().casefold()
                if old_folded != new_folded and by_name.get(old_folded) == target_index:
                    by_name.pop(old_folded, None)
                if new_folded not in by_name:
                    by_name[new_folded] = target_index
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
