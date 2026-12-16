"""Shared subscription resolution and mutation helpers for chat and agent tools."""

from __future__ import annotations

from .constants import PERIODS
from .currency import resolve_base_currency
from .errors import PluginError, error

_SCHEDULE_MONTHLY = {"monthly", "quarterly", "yearly"}


def _ambiguous(query: str, matches: list[dict]) -> PluginError:
    return error(
        "subscription_ambiguous",
        status=409,
        query=query,
        names=", ".join(str(entry.get("name") or "") for entry in matches),
        candidates=[{"id": entry["id"], "name": entry.get("name")} for entry in matches],
    )


def resolve_subscription(entries: list[dict], query: str) -> dict:
    """Find one subscription by id, exact name, or unique case-insensitive substring."""
    text = str(query or "").strip()
    if not text:
        raise error("subscription_not_found", status=404, query=text)
    for entry in entries:
        if entry.get("id") == text:
            return entry
    folded = text.casefold()
    exact = [entry for entry in entries if str(entry.get("name") or "").strip().casefold() == folded]
    if len(exact) == 1:
        return exact[0]
    if len(exact) > 1:
        raise _ambiguous(text, exact)
    partial = [entry for entry in entries if folded in str(entry.get("name") or "").casefold()]
    if len(partial) == 1:
        return partial[0]
    if len(partial) > 1:
        raise _ambiguous(text, partial)
    raise error("subscription_not_found", status=404, query=text)


def base_currency(service) -> str:
    config = service.get_config()
    setting = (config.get("general") or {}).get("baseCurrency", "auto")
    state = service.store.load_state()
    return resolve_base_currency(setting, state.get("client_locale") or "en")


def _schedule_defaults(payload: dict, existing: dict | None, today) -> dict:
    out = dict(payload)
    raw_period = out.get("period")
    if raw_period in (None, ""):
        raw_period = existing.get("period") if existing else None
    period = str(raw_period or "monthly").strip().lower()
    if period not in PERIODS:
        return out
    if period in _SCHEDULE_MONTHLY:
        if "day" not in out:
            inherited = existing.get("day") if existing else None
            out["day"] = inherited if inherited not in (None, "") else today.day
        if period in ("yearly", "quarterly") and "month" not in out:
            inherited = existing.get("month") if existing else None
            out["month"] = inherited if inherited not in (None, "") else today.month
    elif period == "weekly" and "weekday" not in out:
        inherited = existing.get("weekday") if existing else None
        out["weekday"] = inherited if inherited not in (None, "") else 0
    return out


def _default_remind_days(service) -> list[int] | None:
    config = service.get_config()
    general = config.get("general") if isinstance(config, dict) else None
    days = general.get("defaultRemindDays") if isinstance(general, dict) else None
    if not isinstance(days, list):
        return None
    return [int(day) for day in days]


def create_subscription(service, payload: dict) -> dict:
    """Create a subscription, rejecting an existing name instead of upserting it."""
    if not isinstance(payload, dict):
        raise error("bad_request")
    out = dict(payload)
    out.pop("id", None)
    name = str(out.get("name") or "").strip()
    if name:
        folded = name.casefold()
        if any(
            str(entry.get("name") or "").strip().casefold() == folded
            for entry in service.list_subscriptions()
        ):
            raise error("subscription_exists", status=409, name=name)
    if out.get("currency") in (None, ""):
        out["currency"] = base_currency(service)
    if "remind_days" not in out:
        default_days = _default_remind_days(service)
        if default_days is not None:
            out["remind_days"] = default_days
    out = _schedule_defaults(out, None, service._today())
    return service.save_subscription(out)


def update_subscription(service, query: str, patch: dict) -> dict:
    """Resolve and patch one subscription, preserving schedule fields on period changes."""
    if not isinstance(patch, dict) or not patch:
        raise error("validation_error", field="patch")
    out = dict(patch)
    out.pop("id", None)
    entries = service.list_subscriptions()
    existing = resolve_subscription(entries, query)
    new_name = str(out.get("name") or "").strip()
    if new_name:
        folded = new_name.casefold()
        collision = any(
            entry.get("id") != existing.get("id")
            and str(entry.get("name") or "").strip().casefold() == folded
            for entry in entries
        )
        if collision:
            raise error("subscription_exists", status=409, name=new_name)
    out = _schedule_defaults(out, existing, service._today())
    out["id"] = existing["id"]
    return service.save_subscription(out)


def delete_subscription(service, query: str) -> dict:
    existing = resolve_subscription(service.list_subscriptions(), query)
    return service.delete_subscription(existing["id"])


def set_paid(service, query: str, month: str, paid: bool) -> dict:
    existing = resolve_subscription(service.list_subscriptions(), query)
    return service.set_paid(existing["id"], month or "", paid)


def set_frozen(service, query: str, frozen: bool, note: str | None = None) -> dict:
    existing = resolve_subscription(service.list_subscriptions(), query)
    return service.freeze_subscription(existing["id"], frozen, note=note)


__all__ = [
    "base_currency",
    "create_subscription",
    "delete_subscription",
    "resolve_subscription",
    "set_frozen",
    "set_paid",
    "update_subscription",
]
