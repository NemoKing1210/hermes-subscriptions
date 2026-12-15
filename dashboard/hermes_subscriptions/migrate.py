"""Non-destructive import of the old personal plugin's subscriptions.json."""

from __future__ import annotations

import copy
import json
from datetime import date
from pathlib import Path

from .errors import PluginError, error
from .models import build_subscription, new_id, schedule_signature
from .schedule import safe_date, shift_month
from .store import SubscriptionStore

FIELD_KEYS = (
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
    "frozen_since",
    "frozen_note",
    "paid_months",
)


def _read_legacy(path: Path) -> list:
    if not path.is_file():
        raise error("legacy_not_found", status=404, path=str(path))
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise PluginError("legacy_corrupt", {"path": str(path)}, 500) from exc
    if isinstance(payload, dict):
        items = payload.get("subscriptions")
        if not isinstance(items, list):
            raise error("legacy_corrupt", status=500, path=str(path))
        return items
    if isinstance(payload, list):
        return payload
    raise error("legacy_corrupt", status=500, path=str(path))


def _quarter_anchor(day: int, today: date) -> int:
    for offset in range(0, 25, 3):
        year, month = shift_month(today.year, today.month, offset)
        if safe_date(year, month, day) >= today:
            return month
    return today.month


def _map_entry(raw: dict, *, today: date, now: str | None) -> dict:
    payload = {key: raw[key] for key in FIELD_KEYS if key in raw and raw[key] is not None}
    period = str(payload.get("period") or "monthly").strip().lower()
    payload["period"] = period
    if period == "monthly":
        payload.setdefault("day", 1)
    elif period == "quarterly":
        day = payload.get("day", 1)
        try:
            day = int(day)
        except (TypeError, ValueError):
            day = 1
        payload["day"] = day
        if payload.get("month") in (None, ""):
            payload["month"] = _quarter_anchor(max(1, min(day, 31)), today)
    elif period == "yearly":
        payload.setdefault("day", 1)
        if payload.get("month") in (None, ""):
            payload["month"] = 1
    elif period == "weekly":
        if payload.get("weekday") in (None, ""):
            payload["weekday"] = 0
    elif period == "once":
        payload.pop("day", None)
        payload.pop("month", None)
    return build_subscription(payload, now=now, today=today)


def preview_legacy(
    path: Path,
    existing: list[dict],
    *,
    today: date | None = None,
    now: str | None = None,
) -> dict:
    today = today or date.today()
    path = Path(path)
    raw_items = _read_legacy(path)
    signatures: dict[str, str] = {}
    for entry in existing or []:
        if isinstance(entry, dict) and entry.get("id"):
            signatures.setdefault(schedule_signature(entry), entry["id"])
    items: list[dict] = []
    warnings: list[dict] = []
    duplicates = 0
    for index, raw in enumerate(raw_items):
        if not isinstance(raw, dict) or not str(raw.get("name") or "").strip():
            warnings.append({"code": "legacy_skipped_entry", "params": {"index": index}})
            continue
        try:
            entry = _map_entry(raw, today=today, now=now)
        except PluginError as exc:
            warnings.append({"code": "legacy_skipped_entry", "params": {"index": index, "reason": exc.code}})
            continue
        duplicate_of = signatures.get(schedule_signature(entry))
        if duplicate_of:
            duplicates += 1
        items.append({"legacyIndex": index, "entry": entry, "duplicateOf": duplicate_of})
    return {
        "found": True,
        "path": str(path),
        "total": len(raw_items),
        "items": items,
        "warnings": warnings,
        "duplicates": duplicates,
    }


def apply_legacy(
    store: SubscriptionStore,
    items: list[dict],
    *,
    selected_indices: list[int] | None = None,
    create_duplicates: bool = False,
) -> dict:
    entries = store.load_subscriptions()
    existing_ids = {entry["id"] for entry in entries}
    selected = set(selected_indices) if selected_indices is not None else None
    imported = 0
    skipped = 0
    ids: list[str] = []
    for item in items or []:
        if selected is not None and item.get("legacyIndex") not in selected:
            continue
        if item.get("duplicateOf") and not create_duplicates:
            skipped += 1
            continue
        entry = copy.deepcopy(item.get("entry"))
        if not isinstance(entry, dict):
            skipped += 1
            continue
        if not entry.get("id") or entry["id"] in existing_ids:
            entry["id"] = new_id()
        entries.append(entry)
        existing_ids.add(entry["id"])
        ids.append(entry["id"])
        imported += 1
    if imported:
        store.save_subscriptions(entries)
    return {"imported": imported, "skipped": skipped, "ids": ids}
