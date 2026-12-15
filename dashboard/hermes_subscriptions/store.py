"""Subscription, config and state storage with atomic writes and healing."""

from __future__ import annotations

import calendar
from datetime import date
from pathlib import Path

from . import config as config_module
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
from .storage import JsonStore


def _resolve_month(raw) -> str:
    text = str(raw or "current").strip()[:7]
    if text in ("", "current"):
        return month_key(date.today())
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

    # -- subscriptions ------------------------------------------------------

    def load_subscriptions(self) -> list[dict]:
        raw = self.subscriptions_store.read(None)
        if raw is None:
            if self.subscriptions_store.last_error:
                self.subscriptions_store.quarantine()
            return []
        if isinstance(raw, dict):
            items = raw.get("subscriptions")
            if not isinstance(items, list):
                self.subscriptions_store.quarantine()
                return []
        elif isinstance(raw, list):
            items = raw
        else:
            self.subscriptions_store.quarantine()
            return []

        entries: list[dict] = []
        seen: set[str] = set()
        changed = False
        for item in items:
            if not isinstance(item, dict):
                changed = True
                continue
            entry = normalize_stored_subscription(item)
            if not entry["name"]:
                changed = True
                continue
            if entry["id"] in seen:
                entry["id"] = new_id()
                changed = True
            seen.add(entry["id"])
            if entry != item:
                changed = True
            entries.append(entry)
        if changed:
            self.save_subscriptions(entries)
        return entries

    def save_subscriptions(self, entries: list[dict]) -> None:
        self.subscriptions_store.write({"version": STORE_VERSION, "subscriptions": list(entries)})

    def get_subscription(self, sub_id: str) -> dict:
        for entry in self.load_subscriptions():
            if entry["id"] == sub_id:
                return entry
        raise error("subscription_not_found", status=404, id=sub_id)

    def upsert_subscription(self, payload: dict) -> tuple[str, dict]:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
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
        else:
            name = str(payload.get("name") or "").strip().lower()
            if name:
                for index, entry in enumerate(entries):
                    if entry["name"].strip().lower() == name:
                        existing_index = index
                        existing = entry
                        break
        entry = build_subscription(payload, existing)
        if existing_index is None:
            entries.append(entry)
            action = "created"
        else:
            entries[existing_index] = entry
            action = "updated"
        self.save_subscriptions(entries)
        return action, entry

    def delete_subscription(self, sub_id: str) -> dict:
        entries = self.load_subscriptions()
        for index, entry in enumerate(entries):
            if entry["id"] == sub_id:
                removed = entries.pop(index)
                self.save_subscriptions(entries)
                return removed
        raise error("subscription_not_found", status=404, id=sub_id)

    # -- paid / frozen ------------------------------------------------------

    def set_paid(self, sub_id: str, month: str, paid: bool) -> dict:
        target = _resolve_month(month)
        entries = self.load_subscriptions()
        for index, entry in enumerate(entries):
            if entry["id"] == sub_id:
                _apply_paid(entry, target, bool(paid))
                _touch(entry)
                entries[index] = entry
                self.save_subscriptions(entries)
                return entry
        raise error("subscription_not_found", status=404, id=sub_id)

    def set_paid_bulk(self, month: str, paid: bool, today: date | None = None) -> list[str]:
        target = _resolve_month(month)
        year, number = int(target[:4]), int(target[5:7])
        start = date(year, number, 1)
        end = date(year, number, calendar.monthrange(year, number)[1])
        _ = today or date.today()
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
        raise error("subscription_not_found", status=404, id=sub_id)

    # -- config / state -----------------------------------------------------

    def load_config(self) -> dict:
        return config_module.load_config(self.data_dir / "config.json")

    def update_config(self, patch: dict) -> dict:
        return config_module.save_config(self.data_dir / "config.json", patch)

    def load_state(self) -> dict:
        raw = self.state_store.read({})
        return raw if isinstance(raw, dict) else {}

    def save_state(self, state: dict) -> None:
        self.state_store.write(state)

    def update_state(self, patch: dict) -> dict:
        if not isinstance(patch, dict):
            raise error("bad_request", status=400)
        current = self.load_state()
        current.update(patch)
        self.save_state(current)
        return current
