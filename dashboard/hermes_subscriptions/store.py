"""Subscription, config and state storage with atomic writes and healing."""

from __future__ import annotations

import calendar
import threading
from datetime import date
from pathlib import Path

from . import config as config_module
from . import importer
from .constants import STORE_VERSION
from .errors import error
from .models import (
    MONTH_RE,
    build_subscription,
    new_id,
    normalize_stored_subscription,
    utc_now,
)
from .schedule import charges_between, month_key
from .storage import JsonStore, file_lock, write_json_atomic

MAX_TRASH_ENTRIES = 50


def _resolve_month(raw, today: date | None = None) -> str:
    text = str(raw or "current").strip()[:7]
    if text in ("", "current"):
        return month_key(today or date.today())
    if not MONTH_RE.match(text):
        raise error("bad_request", status=400, field="month")
    return text


def _apply_paid(entry: dict, target: str, paid: bool) -> dict:
    months = {
        str(value).strip()[:7]
        for value in (entry.get("paid_months") or [])
        if MONTH_RE.match(str(value).strip()[:7])
    }
    if paid:
        months.add(target)
    else:
        months.discard(target)
    if months:
        entry["paid_months"] = sorted(months)
    else:
        entry.pop("paid_months", None)
    return entry


def _touch(entry: dict) -> dict:
    entry["updated_at"] = utc_now()
    try:
        current = int(entry.get("revision") or 1)
    except (TypeError, ValueError):
        current = 1
    entry["revision"] = current + 1
    return entry


class SubscriptionStore:
    """Atomic JSON store for subscriptions, settings and runtime state."""

    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.subscriptions_store = JsonStore(self.data_dir / "subscriptions.json")
        self.config_store = JsonStore(self.data_dir / "config.json")
        self.state_store = JsonStore(self.data_dir / "state.json")
        self.trash_store = JsonStore(self.data_dir / "trash.json")
        self._lock = threading.RLock()
        self.last_load_error: str | None = None
        self.last_config_error: str | None = None
        self.last_state_error: str | None = None
        self.quarantined: list[str] = []

    def _quarantine(self, store: JsonStore) -> None:
        store.quarantine()
        if store.last_error and store.last_error.startswith("Quarantined to "):
            self.quarantined.append(store.last_error.removeprefix("Quarantined to "))

    # -- subscriptions ------------------------------------------------------

    def load_subscriptions(self) -> list[dict]:
        with self._lock, file_lock(self.subscriptions_store.path):
            raw = self.subscriptions_store.read(None)
            if raw is None:
                if self.subscriptions_store.last_error:
                    self._quarantine(self.subscriptions_store)
                    self.last_load_error = "storage_corrupt"
                return []
            if isinstance(raw, dict):
                items = raw.get("subscriptions")
                if not isinstance(items, list):
                    self._quarantine(self.subscriptions_store)
                    self.last_load_error = "storage_corrupt"
                    return []
            elif isinstance(raw, list):
                items = raw
            else:
                self._quarantine(self.subscriptions_store)
                self.last_load_error = "storage_corrupt"
                return []

            entries: list[dict] = []
            seen: set[str] = set()
            changed = False
            dropped = False
            for item in items:
                if not isinstance(item, dict):
                    changed = True
                    dropped = True
                    continue
                entry = normalize_stored_subscription(item)
                if not entry["name"]:
                    changed = True
                    dropped = True
                    continue
                if entry["id"] in seen:
                    entry["id"] = new_id()
                    changed = True
                seen.add(entry["id"])
                if entry != item:
                    changed = True
                entries.append(entry)
            if dropped:
                self._quarantine(self.subscriptions_store)
                self.last_load_error = "storage_corrupt"
            if changed:
                if entries:
                    self.save_subscriptions(entries)
                elif not dropped:
                    self.save_subscriptions([])
            return entries

    def save_subscriptions(self, entries: list[dict]) -> None:
        with self._lock, file_lock(self.subscriptions_store.path):
            self.subscriptions_store.write({"version": STORE_VERSION, "subscriptions": list(entries)})
            self.last_load_error = None

    def get_subscription(self, sub_id: str) -> dict:
        with self._lock, file_lock(self.subscriptions_store.path):
            for entry in self.load_subscriptions():
                if entry["id"] == sub_id:
                    return entry
        raise error("subscription_not_found", status=404, id=sub_id, query=sub_id)

    def upsert_subscription(self, payload: dict, *, create_only: bool = False) -> tuple[str, dict]:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        with self._lock, file_lock(self.subscriptions_store.path):
            entries = self.load_subscriptions()
            existing_index = None
            existing = None
            payload_id = str(payload.get("id") or "").strip()
            if payload_id:
                for index, entry in enumerate(entries):
                    if entry["id"] == payload_id:
                        existing_index = index
                        existing = entry
                        break
            elif not create_only:
                name = str(payload.get("name") or "").strip().casefold()
                if name:
                    for index, entry in enumerate(entries):
                        if entry["name"].strip().casefold() == name:
                            existing_index = index
                            existing = entry
                            break
            entry = build_subscription(payload, existing)
            folded = entry["name"].strip().casefold()
            if any(
                index != existing_index and str(other.get("name") or "").strip().casefold() == folded
                for index, other in enumerate(entries)
            ):
                raise error("subscription_exists", status=409, name=entry["name"])
            if existing_index is None:
                entries.append(entry)
                action = "created"
            else:
                entries[existing_index] = entry
                action = "updated"
            self.save_subscriptions(entries)
            return action, entry

    def delete_subscription(self, sub_id: str) -> dict:
        with self._lock, file_lock(self.subscriptions_store.path):
            entries = self.load_subscriptions()
            for index, entry in enumerate(entries):
                if entry["id"] == sub_id:
                    removed = entries.pop(index)
                    self.save_subscriptions(entries)
                    return removed
        raise error("subscription_not_found", status=404, id=sub_id, query=sub_id)

    def apply_changes(
        self,
        deletes: list[str],
        patches: dict[str, dict],
        *,
        now: str,
        today: date,
    ) -> dict[str, dict]:
        """Apply sync patches/deletes under the store lock without clobbering concurrent edits."""
        with self._lock, file_lock(self.subscriptions_store.path):
            entries = self.load_subscriptions()
            by_id = {entry["id"]: entry for entry in entries}
            order = [entry["id"] for entry in entries]
            touched = bool(deletes) or bool(patches)
            for sub_id in deletes or []:
                if sub_id in by_id:
                    by_id.pop(sub_id)
                    order = [item for item in order if item != sub_id]
            for sub_id, patch in (patches or {}).items():
                if sub_id in by_id:
                    by_id[sub_id] = build_subscription(patch, existing=by_id[sub_id], now=now, today=today)
                else:
                    restored = normalize_stored_subscription({**patch, "id": sub_id}, now=now, today=today)
                    restored["id"] = sub_id
                    by_id[sub_id] = restored
                    order.append(sub_id)
            if touched:
                self.save_subscriptions([by_id[item] for item in order if item in by_id])
            return by_id

    # -- paid / frozen ------------------------------------------------------

    def set_paid(self, sub_id: str, month: str, paid: bool, today: date | None = None) -> dict:
        with self._lock, file_lock(self.subscriptions_store.path):
            target = _resolve_month(month, today)
            entries = self.load_subscriptions()
            for index, entry in enumerate(entries):
                if entry["id"] == sub_id:
                    _apply_paid(entry, target, bool(paid))
                    _touch(entry)
                    entries[index] = entry
                    self.save_subscriptions(entries)
                    return entry
        raise error("subscription_not_found", status=404, id=sub_id, query=sub_id)

    def set_paid_bulk(self, month: str, paid: bool, today: date | None = None) -> list[str]:
        with self._lock, file_lock(self.subscriptions_store.path):
            target = _resolve_month(month, today)
            year, number = int(target[:4]), int(target[5:7])
            start = date(year, number, 1)
            end = date(year, number, calendar.monthrange(year, number)[1])
            entries = self.load_subscriptions()
            touched: list[str] = []
            for index, entry in enumerate(entries):
                if not charges_between(entry, start, end):
                    continue
                _apply_paid(entry, target, bool(paid))
                _touch(entry)
                entries[index] = entry
                touched.append(entry["id"])
            if touched:
                self.save_subscriptions(entries)
            return touched

    def set_frozen(
        self,
        sub_id: str,
        frozen: bool,
        note: str | None = None,
        today: date | None = None,
    ) -> dict:
        with self._lock, file_lock(self.subscriptions_store.path):
            today = today or date.today()
            entries = self.load_subscriptions()
            for index, entry in enumerate(entries):
                if entry["id"] != sub_id:
                    continue
                if frozen:
                    was_frozen = bool(entry.get("frozen"))
                    entry["frozen"] = True
                    if not was_frozen or not entry.get("frozen_since"):
                        entry["frozen_since"] = today.isoformat()
                    if note is not None:
                        cleaned = str(note).strip()
                        if cleaned:
                            entry["frozen_note"] = cleaned
                        else:
                            entry.pop("frozen_note", None)
                else:
                    entry["frozen"] = False
                    entry.pop("frozen_since", None)
                    entry.pop("frozen_note", None)
                _touch(entry)
                entries[index] = entry
                self.save_subscriptions(entries)
                return entry
        raise error("subscription_not_found", status=404, id=sub_id, query=sub_id)

    def import_subscriptions(
        self,
        raw_items: list,
        *,
        mode: str,
        now: str,
        today: date,
        preview: bool = False,
        backup_path: Path | None = None,
    ) -> dict:
        with self._lock, file_lock(self.subscriptions_store.path):
            existing = self.load_subscriptions()
            plan = importer.plan_import(existing, raw_items, mode=mode, now=now, today=today)
            result = {
                "mode": mode,
                "preview": preview,
                "ok": not plan["errors"],
                "applied": False,
                "backup": None,
                "counts": plan["counts"],
                "changes": plan["changes"],
                "errors": plan["errors"],
            }
            if plan["errors"] or preview:
                return result
            if backup_path is not None:
                write_json_atomic(
                    backup_path,
                    {"version": STORE_VERSION, "exported_at": now, "subscriptions": existing},
                )
                result["backup"] = backup_path.name
            self.save_subscriptions(plan["entries"])
            result["applied"] = True
            return result

    # -- trash --------------------------------------------------------------

    def load_trash(self) -> list[dict]:
        with self._lock, file_lock(self.trash_store.path):
            raw = self.trash_store.read(None)
            if raw is None:
                if self.trash_store.last_error:
                    self._quarantine(self.trash_store)
                return []
            items = raw.get("items") if isinstance(raw, dict) else raw if isinstance(raw, list) else []
            result: list[dict] = []
            for item in items or []:
                if not isinstance(item, dict):
                    continue
                entry = item.get("entry")
                if not isinstance(entry, dict):
                    continue
                trash_id = str(item.get("trash_id") or "").strip() or new_id()
                deleted_at = str(item.get("deleted_at") or "").strip()
                result.append(
                    {
                        "trash_id": trash_id,
                        "deleted_at": deleted_at,
                        "entry": normalize_stored_subscription(entry),
                    }
                )
            return result[:MAX_TRASH_ENTRIES]

    def _save_trash(self, items: list[dict]) -> None:
        self.trash_store.write({"version": 1, "items": list(items)[:MAX_TRASH_ENTRIES]})

    def add_trash(self, entry: dict, deleted_at: str) -> dict:
        with self._lock, file_lock(self.trash_store.path):
            items = self.load_trash()
            item = {
                "trash_id": new_id(),
                "deleted_at": deleted_at,
                "entry": normalize_stored_subscription(entry),
            }
            items.insert(0, item)
            self._save_trash(items)
            return item

    def remove_trash(self, trash_id: str) -> dict:
        with self._lock, file_lock(self.trash_store.path):
            items = self.load_trash()
            removed = None
            kept: list[dict] = []
            for item in items:
                if item["trash_id"] == trash_id and removed is None:
                    removed = item
                else:
                    kept.append(item)
            if removed is None:
                raise error("not_found", status=404, id=trash_id)
            self._save_trash(kept)
            return removed

    # -- config / state -----------------------------------------------------

    def load_config(self) -> dict:
        with self._lock, file_lock(self.config_store.path):
            config, load_error = config_module.load_config_result(self.data_dir / "config.json")
            self.last_config_error = load_error
            return config

    def update_config(self, patch: dict) -> dict:
        with self._lock, file_lock(self.config_store.path):
            return config_module.save_config(self.data_dir / "config.json", patch)

    def load_state(self) -> dict:
        with self._lock, file_lock(self.state_store.path):
            raw = self.state_store.read({})
            if self.state_store.last_error:
                self._quarantine(self.state_store)
                self.last_state_error = "storage_corrupt"
                return {}
            return raw if isinstance(raw, dict) else {}

    def save_state(self, state: dict) -> None:
        with self._lock, file_lock(self.state_store.path):
            self.state_store.write(state)

    def update_state(self, patch: dict) -> dict:
        if not isinstance(patch, dict):
            raise error("bad_request", status=400)
        with self._lock, file_lock(self.state_store.path):
            state_file = self.data_dir / "state.json"
            store = JsonStore(state_file)
            raw = store.read({})
            if store.last_error:
                self._quarantine(store)
                self.last_state_error = "storage_corrupt"
                raw = {}
            current = raw if isinstance(raw, dict) else {}
            current.update(patch)
            self.state_store.write(current)
            return current
