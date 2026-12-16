"""Subscription model normalization, validation and snapshots."""

from __future__ import annotations

import math
import re
import uuid
from datetime import UTC, date, datetime

from .constants import (
    DEFAULT_REMIND_DAYS,
    MAX_CATEGORY_LEN,
    MAX_NAME_LEN,
    MAX_NOTE_LEN,
    MAX_REMIND_DAY,
    PERIODS,
    SYNC_FIELDS,
)
from .errors import error
from .money import normalize_currency

MONTH_RE = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_MAX_PRICE_HISTORY = 50


def _clean_price_history(value) -> list[dict]:
    if not isinstance(value, list):
        return []
    result: list[dict] = []
    for item in value:
        if not isinstance(item, dict):
            continue
        at = item.get("at")
        amount = _tolerant_amount(item.get("amount"))
        if not isinstance(at, str) or not at.strip() or amount is None:
            continue
        result.append(
            {
                "at": at.strip()[:40],
                "amount": amount,
                "currency": normalize_currency(item.get("currency"), default="USD"),
            }
        )
    return result[-_MAX_PRICE_HISTORY:]


def new_id() -> str:
    return str(uuid.uuid4())


def utc_now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z")


def _parse_amount(value):
    """Return a normalized amount, or raise ValueError for invalid input."""
    if isinstance(value, bool):
        raise TypeError("bool is not an amount")
    if isinstance(value, (int, float)):
        number = float(value)
    else:
        text = str(value).strip().replace(",", ".")
        if not text:
            raise ValueError("empty amount")
        number = float(text)
    if not math.isfinite(number) or number < 0:
        raise ValueError("amount out of range")
    rounded = round(number, 2)
    if abs(rounded - round(rounded)) < 1e-9:
        return round(rounded)
    return rounded


def _tolerant_amount(value):
    if value is None or value == "":
        return None
    try:
        parsed = _parse_amount(value)
    except (TypeError, ValueError):
        return None
    return max(parsed, 0)


def _tolerant_bool(value) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return value != 0
    if isinstance(value, str):
        text = value.strip().lower()
        if text in ("1", "true", "yes", "y", "on", "да", "так"):
            return True
        if text in ("0", "false", "no", "n", "off", "нет", "ні", ""):
            return False
    return bool(value)


def _int_in_range(value, lo: int, hi: int) -> int | None:
    if value is None or value == "" or isinstance(value, bool):
        return None
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    if isinstance(value, float) and not value.is_integer():
        return None
    return max(lo, min(hi, number))


def _strict_int(value, lo: int, hi: int) -> int | None:
    """Parse an integer without clamping; out-of-range or non-integer -> None."""
    if value is None or value == "" or isinstance(value, bool):
        return None
    if isinstance(value, float) and not value.is_integer():
        return None
    if isinstance(value, str) and not value.strip().lstrip("-").isdigit():
        return None
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    return number if lo <= number <= hi else None


def _parse_remind_days(value) -> list[int]:
    if value is None or (isinstance(value, str) and not value.strip()):
        return list(DEFAULT_REMIND_DAYS)
    if isinstance(value, str):
        items = [part for part in re.split(r"[,\s]+", value.strip()) if part]
    elif isinstance(value, (list, tuple)):
        items = list(value)
    else:
        raise error("invalid_remind_days")
    result: set[int] = set()
    for item in items:
        if isinstance(item, bool):
            raise error("invalid_remind_days")
        try:
            if isinstance(item, float) and not item.is_integer():
                raise ValueError
            number = int(item)
        except (TypeError, ValueError):
            raise error("invalid_remind_days") from None
        if number < 0 or number > MAX_REMIND_DAY:
            raise error("invalid_remind_days")
        result.add(number)
    return sorted(result)


def normalize_remind_days(value, default=DEFAULT_REMIND_DAYS) -> list[int]:
    if value is None or (isinstance(value, str) and not value.strip()):
        return sorted({int(day) for day in default})
    return _parse_remind_days(value)


def _tolerant_remind_days(value) -> list[int]:
    default_days = sorted({int(day) for day in DEFAULT_REMIND_DAYS})
    if value is None or value == "":
        return default_days
    if isinstance(value, str):
        items = [part for part in re.split(r"[,\s]+", value.strip()) if part]
        if not items:
            return default_days
    elif isinstance(value, (list, tuple)):
        items = list(value)
    else:
        return default_days
    result: set[int] = set()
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
            result.add(number)
    if not result and value not in ([], ()):
        return default_days
    return sorted(result)


def _paid_months(value) -> list[str]:
    if not isinstance(value, list):
        return []
    return sorted({str(item).strip()[:7] for item in value if MONTH_RE.match(str(item).strip()[:7])})


def _valid_date(value) -> str | None:
    if not isinstance(value, str) or not DATE_RE.match(value.strip()):
        return None
    try:
        date.fromisoformat(value.strip())
    except ValueError:
        return None
    return value.strip()


def _apply_schedule(payload: dict, existing: dict | None, period: str, today: date) -> dict:
    existing_period = existing.get("period") if existing else None
    same = existing_period == period
    out: dict = {}
    if period == "once":
        raw = payload["date"] if "date" in payload else (existing.get("date") if same else None)
        cleaned = _valid_date(raw)
        if cleaned is None:
            raise error("invalid_date")
        out["date"] = cleaned
        return out
    if period == "weekly":
        raw = payload.get("weekday")
        if raw is None or raw == "":
            raw = existing.get("weekday") if same else 0
        weekday = _strict_int(raw, 0, 6)
        if weekday is None:
            raise error("invalid_weekday")
        out["weekday"] = weekday
        return out
    raw_day = payload["day"] if "day" in payload else (existing.get("day") if same else None)
    if raw_day is None or raw_day == "":
        raise error("invalid_day")
    day = _strict_int(raw_day, 1, 31)
    if day is None:
        raise error("invalid_day")
    out["day"] = day
    if period == "yearly":
        raw_month = payload["month"] if "month" in payload else (existing.get("month") if same else None)
        if raw_month is None or raw_month == "":
            raise error("invalid_month")
        month = _strict_int(raw_month, 1, 12)
        if month is None:
            raise error("invalid_month")
        out["month"] = month
    elif period == "quarterly":
        raw_month = payload.get("month")
        if raw_month is None or raw_month == "":
            raw_month = existing.get("month") if same else None
        if raw_month is None or raw_month == "":
            raw_month = today.month
        month = _strict_int(raw_month, 1, 12)
        if month is None:
            raise error("invalid_month")
        out["month"] = month
    return out


def _core(entry: dict) -> dict:
    keys = [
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
    ]
    return {key: entry[key] for key in keys if key in entry}


def build_subscription(
    payload: dict,
    existing: dict | None = None,
    *,
    now: str | None = None,
    today: date | None = None,
) -> dict:
    """Validate a create/edit payload and return a canonical subscription entry."""
    if not isinstance(payload, dict):
        raise error("bad_request")
    now = now or utc_now()
    today = today or date.today()
    base = normalize_stored_subscription(existing, now=now, today=today) if existing else None

    def pick(key, fallback=None):
        if key in payload:
            return payload[key]
        if base is not None and key in base:
            return base[key]
        return fallback

    raw_name = pick("name", base["name"] if base else "")
    name = str(raw_name or "").strip()
    if not name or len(name) > MAX_NAME_LEN:
        raise error("invalid_name")

    raw_currency = pick("currency", "USD")
    currency = normalize_currency(raw_currency, default="")
    if not currency:
        raise error("invalid_currency")

    raw_period = pick("period", "monthly")
    period = str(raw_period or "").strip().lower()
    if period not in PERIODS:
        raise error("invalid_period")

    entry: dict = {"id": base["id"] if base else str(payload.get("id") or "").strip() or new_id()}
    entry["name"] = name

    if "amount" in payload:
        raw_amount = payload.get("amount")
        if raw_amount is None or raw_amount == "":
            amount = None
        else:
            try:
                amount = _parse_amount(raw_amount)
            except (TypeError, ValueError):
                raise error("invalid_amount") from None
    else:
        amount = base.get("amount") if base else None
    if amount is not None:
        entry["amount"] = amount

    entry["currency"] = currency
    entry["period"] = period
    if base is None:
        history = _clean_price_history(payload.get("price_history"))
        if not history and amount is not None:
            history = [{"at": now, "amount": amount, "currency": currency}]
    else:
        history = _clean_price_history(base.get("price_history"))
        previous_amount = base.get("amount")
        previous_currency = base.get("currency")
        if (previous_amount, previous_currency) != (amount, currency):
            if not history and previous_amount is not None:
                history.append(
                    {
                        "at": base.get("created_at") or now,
                        "amount": previous_amount,
                        "currency": previous_currency,
                    }
                )
            if amount is not None:
                history.append({"at": now, "amount": amount, "currency": currency})
            history = history[-_MAX_PRICE_HISTORY:]
    if history:
        entry["price_history"] = history
    entry.update(_apply_schedule(payload, base, period, today))

    if "remind_days" in payload:
        entry["remind_days"] = normalize_remind_days(payload.get("remind_days"))
    else:
        entry["remind_days"] = (
            list(base.get("remind_days", DEFAULT_REMIND_DAYS))
            if base
            else sorted({int(day) for day in DEFAULT_REMIND_DAYS})
        )

    entry["note"] = str(pick("note", "") or "").strip()[:MAX_NOTE_LEN]
    entry["category"] = str(pick("category", "") or "").strip()[:MAX_CATEGORY_LEN]

    frozen = (
        _tolerant_bool(payload["frozen"])
        if "frozen" in payload
        else bool(base.get("frozen", False) if base else False)
    )
    entry["frozen"] = frozen
    if frozen:
        if payload.get("frozen_since"):
            entry["frozen_since"] = str(payload["frozen_since"])[:10]
        elif base and base.get("frozen_since"):
            entry["frozen_since"] = base["frozen_since"]
        else:
            entry["frozen_since"] = today.isoformat()
        frozen_note = (
            payload.get("frozen_note")
            if "frozen_note" in payload
            else (base.get("frozen_note") if base else None)
        )
        if frozen_note:
            entry["frozen_note"] = str(frozen_note).strip()

    if "paid_months" in payload:
        paid = _paid_months(payload.get("paid_months"))
        if payload.get("paid_months") and not isinstance(payload.get("paid_months"), list):
            raise error("validation_error", field="paid_months")
    else:
        paid = _paid_months(base.get("paid_months")) if base else []
    if paid:
        entry["paid_months"] = paid

    if base is None:
        entry["created_at"] = now
        entry["updated_at"] = now
        entry["revision"] = 1
        return entry

    if _core(entry) == _core(base):
        entry["created_at"] = base["created_at"]
        entry["updated_at"] = base["updated_at"]
        entry["revision"] = base["revision"]
    else:
        entry["created_at"] = base["created_at"]
        entry["updated_at"] = now
        entry["revision"] = base["revision"] + 1
    return entry


def normalize_stored_subscription(
    raw: dict,
    *,
    now: str | None = None,
    today: date | None = None,
) -> dict:
    """Tolerant normalization of a stored entry; never raises on bad field values."""
    raw = raw if isinstance(raw, dict) else {}
    now = now or utc_now()
    today = today or date.today()
    name = str(raw.get("name") or "").strip()[:MAX_NAME_LEN]
    entry: dict = {"id": str(raw.get("id") or "").strip() or new_id(), "name": name}
    amount = _tolerant_amount(raw.get("amount"))
    if amount is not None:
        entry["amount"] = amount
    entry["currency"] = normalize_currency(raw.get("currency"), default="USD")
    period = str(raw.get("period") or "monthly").strip().lower()
    if period not in PERIODS:
        period = "monthly"
    entry["period"] = period
    if period == "once":
        cleaned = _valid_date(raw.get("date"))
        entry["date"] = cleaned or today.isoformat()
    elif period == "weekly":
        weekday = _int_in_range(raw.get("weekday"), 0, 6)
        entry["weekday"] = 0 if weekday is None else weekday
    else:
        day = _int_in_range(raw.get("day"), 1, 31)
        entry["day"] = 1 if day is None else day
        if period in ("yearly", "quarterly"):
            month = _int_in_range(raw.get("month"), 1, 12)
            entry["month"] = (today.month if period == "quarterly" else 1) if month is None else month
    entry["remind_days"] = _tolerant_remind_days(raw.get("remind_days"))
    entry["note"] = str(raw.get("note") or "").strip()[:MAX_NOTE_LEN]
    entry["category"] = str(raw.get("category") or "").strip()[:MAX_CATEGORY_LEN]
    frozen = _tolerant_bool(raw.get("frozen"))
    entry["frozen"] = frozen
    if frozen:
        since = _valid_date(raw.get("frozen_since"))
        entry["frozen_since"] = since or today.isoformat()
        if raw.get("frozen_note"):
            entry["frozen_note"] = str(raw["frozen_note"]).strip()
    paid = _paid_months(raw.get("paid_months"))
    if paid:
        entry["paid_months"] = paid
    history = _clean_price_history(raw.get("price_history"))
    if history:
        entry["price_history"] = history
    created = (
        raw.get("created_at") if isinstance(raw.get("created_at"), str) and raw.get("created_at") else now
    )
    updated = (
        raw.get("updated_at") if isinstance(raw.get("updated_at"), str) and raw.get("updated_at") else created
    )
    entry["created_at"] = created
    entry["updated_at"] = updated
    try:
        revision = int(raw.get("revision") or 1)
    except (TypeError, ValueError):
        revision = 1
    entry["revision"] = max(1, revision)
    return entry


def snapshot_of(entry: dict) -> dict:
    """Return the calendar-shared fields in canonical form (all SYNC_FIELDS keys)."""
    entry = entry if isinstance(entry, dict) else {}
    period = str(entry.get("period") or "monthly").strip().lower()
    if period not in PERIODS:
        period = "monthly"
    snap = {
        "name": str(entry.get("name") or "").strip(),
        "amount": _tolerant_amount(entry.get("amount")),
        "currency": normalize_currency(entry.get("currency"), default="USD"),
        "period": period,
        "day": None,
        "month": None,
        "weekday": None,
        "date": None,
        "remind_days": _tolerant_remind_days(entry.get("remind_days")),
        "note": str(entry.get("note") or "").strip(),
    }
    if period in ("monthly", "quarterly", "yearly"):
        raw_day = _int_in_range(entry.get("day"), 1, 31)
        snap["day"] = raw_day if raw_day is not None else 1
    if period in ("yearly", "quarterly"):
        raw_month = _int_in_range(entry.get("month"), 1, 12)
        snap["month"] = raw_month if raw_month is not None else 1
    if period == "weekly":
        raw_weekday = _int_in_range(entry.get("weekday"), 0, 6)
        snap["weekday"] = raw_weekday if raw_weekday is not None else 0
    if period == "once":
        snap["date"] = _valid_date(entry.get("date"))
    return {field: snap[field] for field in SYNC_FIELDS}


def schedule_signature(entry: dict) -> str:
    snap = snapshot_of(entry)
    return "|".join(
        [
            snap["name"].strip().lower(),
            snap["period"],
            "" if snap["day"] is None else str(snap["day"]),
            "" if snap["month"] is None else str(snap["month"]),
            "" if snap["weekday"] is None else str(snap["weekday"]),
            "" if not snap["date"] else str(snap["date"]),
        ]
    )
