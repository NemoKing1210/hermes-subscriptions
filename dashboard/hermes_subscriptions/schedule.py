"""Schedule arithmetic for subscriptions (pure, date-based)."""

from __future__ import annotations

import calendar
import math
from datetime import date, timedelta

from .constants import PERIODS

PER_YEAR_FACTORS = {
    "monthly": 12,
    "quarterly": 4,
    "yearly": 1,
    "weekly": 52,
    "once": 0,
}


def safe_date(year: int, month: int, day: int) -> date:
    """Build a date, clamping day to the last day of the month."""
    last = calendar.monthrange(year, month)[1]
    return date(year, month, max(1, min(day, last)))


def shift_month(year: int, month: int, delta: int) -> tuple[int, int]:
    index = year * 12 + (month - 1) + delta
    return index // 12, index % 12 + 1


def month_key(when: date) -> str:
    return f"{when.year:04d}-{when.month:02d}"


def _period(entry: dict) -> str:
    value = str(entry.get("period") or "monthly").strip().lower()
    return value if value in PERIODS else "monthly"


def _int_field(entry: dict, key: str, lo: int, hi: int, default: int) -> int:
    value = entry.get(key)
    if value is None or value == "" or isinstance(value, bool):
        return default
    try:
        if isinstance(value, float) and not value.is_integer():
            return default
        number = int(value)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, number))


def _once_date(entry: dict) -> date | None:
    raw = entry.get("date")
    if not isinstance(raw, str) or not raw.strip():
        return None
    try:
        return date.fromisoformat(raw.strip()[:10])
    except ValueError:
        return None


def _monthly_fields(entry: dict) -> tuple[int, int, int]:
    return (
        _int_field(entry, "day", 1, 31, 1),
        _int_field(entry, "month", 1, 12, 1),
        _int_field(entry, "weekday", 0, 6, 0),
    )


def _matches_anchor(period: str, month: int, anchor_month: int) -> bool:
    if period == "monthly":
        return True
    if period == "quarterly":
        return (month - anchor_month) % 3 == 0
    if period == "yearly":
        return month == anchor_month
    return False


def next_charge(entry: dict, today: date) -> date | None:
    period = _period(entry)
    if period == "once":
        due = _once_date(entry)
        return due if due is not None and due >= today else None
    if period == "weekly":
        weekday = _int_field(entry, "weekday", 0, 6, 0)
        return today + timedelta(days=(weekday - today.weekday()) % 7)

    day, anchor_month, _weekday = _monthly_fields(entry)
    for offset in range(121):
        year, month = shift_month(today.year, today.month, offset)
        if not _matches_anchor(period, month, anchor_month):
            continue
        candidate = safe_date(year, month, day)
        if candidate >= today:
            return candidate
    return None


def charges_between(entry: dict, start: date, end: date) -> list[date]:
    if start > end:
        return []
    period = _period(entry)
    if period == "once":
        due = _once_date(entry)
        return [due] if due is not None and start <= due <= end else []
    if period == "weekly":
        weekday = _int_field(entry, "weekday", 0, 6, 0)
        cursor = start + timedelta(days=(weekday - start.weekday()) % 7)
        result: list[date] = []
        while cursor <= end:
            result.append(cursor)
            cursor += timedelta(days=7)
        return result

    day, anchor_month, _weekday = _monthly_fields(entry)
    span = (end.year * 12 + end.month) - (start.year * 12 + start.month)
    result = []
    for offset in range(max(span, 0) + 1):
        year, month = shift_month(start.year, start.month, offset)
        if not _matches_anchor(period, month, anchor_month):
            continue
        candidate = safe_date(year, month, day)
        if start <= candidate <= end:
            result.append(candidate)
    return result


def per_year(entry: dict) -> float | None:
    if entry.get("amount") is None or entry.get("amount") == "":
        return None
    if isinstance(entry.get("amount"), bool):
        return None
    try:
        amount = float(str(entry.get("amount")).strip().replace(",", "."))
    except (TypeError, ValueError):
        return None
    if not math.isfinite(amount):
        return None
    factor = PER_YEAR_FACTORS.get(_period(entry))
    if factor is None:
        return None
    return round(amount * factor, 2)


def is_paid(entry: dict, when: date) -> bool:
    months = entry.get("paid_months") or []
    if not isinstance(months, list):
        return False
    return month_key(when) in {str(item).strip()[:7] for item in months}
