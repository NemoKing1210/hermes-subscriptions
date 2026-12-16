"""Pure subscription reminder computation for Telegram notifications."""

from __future__ import annotations

from datetime import date, datetime, timedelta

from . import i18n
from .config import is_valid_target, is_valid_time
from .constants import MAX_REMIND_DAY
from .schedule import charges_between, is_paid


def _num(value) -> str:
    if value is None:
        return "—"
    try:
        number = float(value)
    except (TypeError, ValueError):
        return str(value)
    if number.is_integer():
        return str(int(number))
    return f"{number:.2f}".rstrip("0").rstrip(".")


def format_money(amount, currency) -> str:
    if amount is None or amount == "":
        return "—"
    return f"{_num(amount)} {currency}".strip() if currency else _num(amount)


def local_today() -> date:
    """Today in the configured Hermes timezone (falls back to the host timezone)."""
    try:
        from hermes_time import now as hermes_now

        moment = hermes_now()
        if isinstance(moment, datetime):
            return moment.date()
    except Exception:  # noqa: BLE001 — notifications must still work outside Hermes
        return datetime.now().astimezone().date()
    return datetime.now().astimezone().date()


def schedule_expression(time_value: str, weekday: int | None = None) -> str:
    hour_text, minute_text = time_value.strip().split(":", 1)
    if weekday is None:
        return f"{int(minute_text)} {int(hour_text)} * * *"
    cron_day = (int(weekday) + 1) % 7
    return f"{int(minute_text)} {int(hour_text)} * * {cron_day}"


def _lead_days(entry: dict, include_charge_day: bool = True) -> set[int]:
    raw = entry.get("remind_days")
    if isinstance(raw, str):
        items = [part for part in raw.replace(",", " ").split() if part]
    elif isinstance(raw, (list, tuple)):
        items = list(raw)
    else:
        items = []
    days: set[int] = set()
    for item in items:
        if isinstance(item, bool):
            continue
        try:
            if isinstance(item, float) and not item.is_integer():
                continue
            number = int(item)
        except (TypeError, ValueError):
            continue
        if 0 <= number <= MAX_REMIND_DAY:
            days.add(number)
    if include_charge_day:
        days.add(0)
    return days


def collect_reminders(entries: list[dict], today: date, include_charge_day: bool = True) -> list[dict]:
    """Charges that should be reminded about on ``today``."""
    reminders: list[dict] = []
    for entry in entries or []:
        if not isinstance(entry, dict) or entry.get("frozen"):
            continue
        lead_days = _lead_days(entry, include_charge_day)
        if not lead_days:
            continue
        horizon = today + timedelta(days=max(lead_days))
        for charge in charges_between(entry, today, horizon):
            delta = (charge - today).days
            if delta not in lead_days:
                continue
            if is_paid(entry, charge):
                continue
            reminders.append(
                {
                    "id": entry.get("id"),
                    "name": str(entry.get("name") or ""),
                    "amount": entry.get("amount"),
                    "currency": entry.get("currency") or "",
                    "date": charge.isoformat(),
                    "days": delta,
                }
            )
    reminders.sort(key=lambda item: (item["date"], item["name"].casefold()))
    return reminders


def _relative_label(days: int, locale: str) -> str:
    if days <= 0:
        return i18n.translate("labels.today", locale)
    if days == 1:
        return i18n.translate("labels.tomorrow", locale)
    return i18n.t_plural("labels.days_in", locale, days)


def reminder_message(
    entries: list[dict], today: date, locale: str = "en", include_charge_day: bool = True
) -> str:
    reminders = collect_reminders(entries, today, include_charge_day=include_charge_day)
    if not reminders:
        return ""
    lines = [i18n.translate("chat.upcoming_header", locale)]
    for item in reminders:
        amount = format_money(item.get("amount"), item.get("currency"))
        lines.append(f"• {_relative_label(item['days'], locale)} — {item['name']} — {amount}")
    return "\n".join(lines)


def test_message(locale: str = "en") -> str:
    return i18n.translate("notify_test_message", locale)


__all__ = [
    "collect_reminders",
    "format_money",
    "is_valid_target",
    "is_valid_time",
    "local_today",
    "reminder_message",
    "schedule_expression",
    "test_message",
]
