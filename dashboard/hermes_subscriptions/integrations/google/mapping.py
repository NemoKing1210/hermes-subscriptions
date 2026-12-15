"""Mapping between subscription snapshots and Google Calendar events."""

from __future__ import annotations

import re
from datetime import date, timedelta

from ...constants import PERIODS
from ...models import normalize_stored_subscription, snapshot_of
from ...money import normalize_currency
from ...schedule import next_charge
from .. import events
from ..base import EventRecord, ImportCandidate, RemoteEvent

ALLOWED_REMINDER_MINUTES: set[int] = {
    0,
    1,
    5,
    10,
    15,
    30,
    60,
    120,
    180,
    240,
    300,
    360,
    420,
    480,
    540,
    600,
    660,
    720,
    780,
    840,
    900,
    960,
    1020,
    1080,
    1140,
    1200,
    1260,
    1320,
    1380,
    1440,
    2880,
    4320,
    5760,
    7200,
    8640,
    10080,
    20160,
    40320,
}

WEEKDAYS = ("MO", "TU", "WE", "TH", "FR", "SA", "SU")
DAY_CANDIDATES = {
    29: "28,29",
    30: "28,29,30",
    31: "28,29,30,31",
}
DAY_FROM_CANDIDATES = {
    (28, 29): 29,
    (28, 29, 30): 30,
    (28, 29, 30, 31): 31,
}
_UNMARKED_AMOUNT_RE = re.compile(r"^(.*?)\s*(?:—|–|-)?\s*([-+]?\d+(?:[.,]\d+)?)\s+([A-Za-z]{3}|[$€₽£¥₴₺])$")
_DESC_PRICE_RE = re.compile(r"^([-+]?\d+(?:[.,]\d+)?)\s+([^\s]+)$")
_LEADING_SYMBOLS_RE = re.compile(r"^[^\w]+", re.UNICODE)


def snapshot_from_fields(fields: dict, *, today: date | None = None) -> dict:
    entry = normalize_stored_subscription(fields if isinstance(fields, dict) else {}, today=today)
    return snapshot_of(entry)


def _parse_iso_date(raw) -> date:
    if not isinstance(raw, str):
        raise TypeError("missing date")
    text = raw.strip()
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        raise ValueError("invalid date")
    return date.fromisoformat(text)


def _reminder_days(minutes: list) -> list[int]:
    days: set[int] = set()
    for value in minutes or []:
        if isinstance(value, bool) or not isinstance(value, int):
            continue
        if value % 1440 != 0:
            continue
        day = value // 1440
        if 0 <= day <= 30:
            days.add(day)
    return sorted(days)


def _reminder_overrides(remind_days: list) -> list[dict]:
    overrides: list[dict] = []
    seen: set[int] = set()
    for value in remind_days or []:
        if isinstance(value, bool) or not isinstance(value, int):
            continue
        minutes = value * 1440
        if minutes in ALLOWED_REMINDER_MINUTES and minutes not in seen:
            seen.add(minutes)
            overrides.append({"method": "popup", "minutes": minutes})
    return overrides


def build_rrule(snapshot: dict, start: date) -> list[str] | None:
    period = str(snapshot.get("period") or "monthly").lower()
    if period not in PERIODS or period == "once":
        return None
    if period == "weekly":
        weekday = snapshot.get("weekday")
        weekday = weekday if isinstance(weekday, int) and 0 <= weekday <= 6 else 0
        return [f"RRULE:FREQ=WEEKLY;BYDAY={WEEKDAYS[weekday]}"]

    day = snapshot.get("day")
    day = day if isinstance(day, int) and 1 <= day <= 31 else 1
    candidates = DAY_CANDIDATES.get(day)
    day_part = f"BYMONTHDAY={candidates}" if candidates else f"BYMONTHDAY={day}"
    setpos = ";BYSETPOS=-1" if candidates else ""

    if period == "yearly":
        month = snapshot.get("month")
        month = month if isinstance(month, int) and 1 <= month <= 12 else 1
        if day <= 28:
            return [f"RRULE:FREQ=YEARLY;BYMONTH={month};BYMONTHDAY={day}"]
        if month == 2:
            month_part = "28,29"
        elif month in (4, 6, 9, 11):
            month_part = "28,29,30"
        else:
            month_part = "28,29,30,31"
        return [f"RRULE:FREQ=YEARLY;BYMONTH={month};BYMONTHDAY={month_part};BYSETPOS=-1"]

    interval = ";INTERVAL=3" if period == "quarterly" else ""
    return [f"RRULE:FREQ=MONTHLY{interval};{day_part}{setpos}"]


def _day_from_bymonthday(raw: str | None, bysetpos: int | None, fallback: int) -> int:
    if not raw:
        return fallback
    try:
        parts = tuple(int(part) for part in raw.split(",") if part.strip())
    except ValueError:
        raise ValueError("invalid BYMONTHDAY") from None
    if len(parts) == 1:
        if 1 <= parts[0] <= 31:
            return parts[0]
        raise ValueError("invalid BYMONTHDAY")
    if bysetpos == -1:
        inferred = DAY_FROM_CANDIDATES.get(tuple(sorted(parts)))
        if inferred is not None:
            return inferred
    raise ValueError("unsupported BYMONTHDAY")


def parse_rrule(recurrence: list[str] | None, start_date: date) -> dict:
    lines = [str(line).strip() for line in (recurrence or []) if str(line).strip()]
    if not lines:
        return {
            "period": "once",
            "day": None,
            "month": None,
            "weekday": None,
            "date": start_date.isoformat(),
        }
    rule_line = next((line for line in lines if line.upper().startswith("RRULE:")), None)
    if rule_line is None:
        raise ValueError("no RRULE")
    params: dict[str, str] = {}
    for part in rule_line.split(":", 1)[1].split(";"):
        if "=" in part:
            key, value = part.split("=", 1)
            params[key.strip().upper()] = value.strip().upper()
    freq = params.get("FREQ", "")
    bysetpos = None
    if "BYSETPOS" in params:
        try:
            bysetpos = int(params["BYSETPOS"])
        except ValueError:
            raise ValueError("invalid BYSETPOS") from None

    if freq == "WEEKLY":
        if params.get("INTERVAL", "1") not in ("1", ""):
            raise ValueError("unsupported weekly interval")
        byday = params.get("BYDAY")
        if byday:
            code = byday.split(",")[0].strip().rstrip("0123456789+-")
            if code not in WEEKDAYS:
                raise ValueError("invalid BYDAY")
            weekday = WEEKDAYS.index(code)
        else:
            weekday = start_date.weekday()
        return {"period": "weekly", "day": None, "month": None, "weekday": weekday, "date": None}

    if freq == "MONTHLY":
        interval = params.get("INTERVAL", "1")
        if interval == "1":
            period = "monthly"
        elif interval == "3":
            period = "quarterly"
        else:
            raise ValueError("unsupported monthly interval")
        day = _day_from_bymonthday(params.get("BYMONTHDAY"), bysetpos, start_date.day)
        return {
            "period": period,
            "day": day,
            "month": start_date.month if period == "quarterly" else None,
            "weekday": None,
            "date": None,
        }

    if freq == "YEARLY":
        if params.get("INTERVAL", "1") not in ("1", ""):
            raise ValueError("unsupported yearly interval")
        try:
            month = int(params.get("BYMONTH", start_date.month))
        except ValueError:
            raise ValueError("invalid BYMONTH") from None
        if not 1 <= month <= 12:
            raise ValueError("invalid BYMONTH")
        day = _day_from_bymonthday(params.get("BYMONTHDAY"), bysetpos, start_date.day)
        return {"period": "yearly", "day": day, "month": month, "weekday": None, "date": None}

    raise ValueError("unsupported frequency")


def encode_event(record: EventRecord, today: date) -> dict:
    snapshot = snapshot_from_fields(record.snapshot, today=today)
    start = next_charge(snapshot, today) or today
    end = start + timedelta(days=1)
    recurrence = build_rrule(snapshot, start)
    body: dict = {
        "summary": events.build_summary(snapshot),
        "description": events.build_description(snapshot.get("note", ""), record.subscription_id),
        "extendedProperties": {
            "private": {
                events.PRIVATE_MARKER_KEY: events.PRIVATE_MARKER_VALUE,
                events.PRIVATE_ID_KEY: record.subscription_id,
                events.PRIVATE_REVISION_KEY: str(record.revision),
                events.PRIVATE_SOURCE_KEY: events.PRIVATE_SOURCE_VALUE,
            }
        },
        "reminders": {
            "useDefault": False,
            "overrides": _reminder_overrides(snapshot.get("remind_days", [])),
        },
        "start": {"date": start.isoformat()},
        "end": {"date": end.isoformat()},
    }
    if recurrence:
        body["recurrence"] = recurrence
    return body


def _marker_id(remote: RemoteEvent) -> str | None:
    props = remote.private_props or {}
    direct = str(props.get(events.PRIVATE_ID_KEY) or "").strip()
    if direct:
        return direct
    _note, footer_id = events.parse_description(remote.description)
    return footer_id


def decode_event(remote: RemoteEvent) -> EventRecord | None:
    subscription_id = _marker_id(remote)
    if not subscription_id:
        return None
    props = remote.private_props or {}
    try:
        revision = max(0, int(str(props.get(events.PRIVATE_REVISION_KEY) or 0)))
    except ValueError:
        revision = 0

    def unparseable() -> EventRecord:
        return EventRecord(
            remote_id=remote.remote_id,
            subscription_id=subscription_id,
            revision=revision,
            snapshot={},
            parse_error="unparseable",
        )

    try:
        start_date = _parse_iso_date(remote.start_date)
        parsed = events.parse_summary(remote.summary)
        note, _ = events.parse_description(remote.description)
        schedule = parse_rrule(remote.recurrence, start_date)
        fields = {
            "name": parsed["name"],
            "amount": parsed["amount"],
            "currency": parsed["currency"] or "USD",
            "period": schedule["period"],
            "day": schedule["day"],
            "month": schedule["month"],
            "weekday": schedule["weekday"],
            "date": schedule["date"],
            "remind_days": _reminder_days(remote.reminder_minutes),
            "note": note,
        }
        snapshot = snapshot_from_fields(fields, today=start_date)
    except (ValueError, TypeError):
        return unparseable()
    return EventRecord(
        remote_id=remote.remote_id,
        subscription_id=subscription_id,
        revision=revision,
        snapshot=snapshot,
    )


def _legacy_detected(remote: RemoteEvent) -> bool:
    props = remote.private_props or {}
    if "hermes_sub" in props:
        return True
    description = remote.description or ""
    return "— создано Hermes" in description or "Подписка:" in description


def _legacy_note_and_labels(description: str) -> tuple[dict, str]:
    labels: dict = {}
    note_lines: list[str] = []
    for raw_line in (description or "").replace("\r\n", "\n").split("\n"):
        line = raw_line.strip()
        if not line:
            note_lines.append(raw_line)
            continue
        if line.startswith("Подписка:"):
            labels["name"] = line.split(":", 1)[1].strip()
        elif line.startswith("Стоимость:"):
            value = line.split(":", 1)[1].strip()
            if "не указана" not in value.lower():
                match = _DESC_PRICE_RE.match(value)
                if match:
                    labels["amount"] = round(float(match.group(1).replace(",", ".")), 2)
                    labels["currency"] = normalize_currency(match.group(2), default=match.group(2))
        elif line.startswith("Период:"):
            labels["period"] = line.split(":", 1)[1].strip().lower()
        elif line.startswith("День списания:"):
            try:
                labels["day"] = int(line.split(":", 1)[1].strip())
            except ValueError:
                pass
        elif "создано Hermes" in line:
            continue
        else:
            note_lines.append(raw_line)
    return labels, "\n".join(note_lines).strip()


def parse_legacy_event(remote: RemoteEvent) -> ImportCandidate | None:
    if not _legacy_detected(remote):
        return None
    labels, note = _legacy_note_and_labels(remote.description or "")
    name = None
    amount = None
    currency = None
    try:
        parsed = events.parse_summary(remote.summary)
        name, amount, currency = parsed["name"], parsed["amount"], parsed["currency"]
    except ValueError:
        text = str(remote.summary or "").strip()
        if text.startswith(events.SUMMARY_PREFIX):
            text = text[len(events.SUMMARY_PREFIX) :].strip()
        name = text or labels.get("name")
    if not name:
        name = labels.get("name")
    if not name:
        return None
    if amount is None and labels.get("amount") is not None:
        amount = labels["amount"]
    if not currency and labels.get("currency"):
        currency = labels["currency"]
    try:
        start_date = _parse_iso_date(remote.start_date)
    except ValueError:
        return None
    schedule: dict | None = None
    if remote.recurrence:
        try:
            schedule = parse_rrule(remote.recurrence, start_date)
        except ValueError:
            schedule = None
    if schedule is None:
        if not remote.recurrence:
            schedule = parse_rrule([], start_date)
        else:
            period_label = labels.get("period") if labels.get("period") in PERIODS else "monthly"
            day = labels.get("day") or start_date.day
            if period_label == "monthly":
                schedule = {"period": "monthly", "day": day, "month": None, "weekday": None, "date": None}
            elif period_label == "quarterly":
                schedule = {
                    "period": "quarterly",
                    "day": day,
                    "month": start_date.month,
                    "weekday": None,
                    "date": None,
                }
            elif period_label == "yearly":
                schedule = {
                    "period": "yearly",
                    "day": day,
                    "month": start_date.month,
                    "weekday": None,
                    "date": None,
                }
            elif period_label == "weekly":
                schedule = {
                    "period": "weekly",
                    "day": None,
                    "month": None,
                    "weekday": start_date.weekday(),
                    "date": None,
                }
            else:
                schedule = {
                    "period": "once",
                    "day": None,
                    "month": None,
                    "weekday": None,
                    "date": start_date.isoformat(),
                }
    remind_days = _reminder_days(remote.reminder_minutes) or [1, 3]
    fields = snapshot_from_fields(
        {
            "name": name,
            "amount": amount,
            "currency": currency or "USD",
            "period": schedule["period"],
            "day": schedule["day"],
            "month": schedule["month"],
            "weekday": schedule["weekday"],
            "date": schedule["date"],
            "remind_days": remind_days,
            "note": note,
        },
        today=start_date,
    )
    return ImportCandidate(
        remote_id=remote.remote_id,
        source="legacy",
        fields=fields,
        confidence="high",
        raw_summary=remote.summary,
    )


def parse_unmarked_event(remote: RemoteEvent) -> ImportCandidate | None:
    if remote.status == "cancelled":
        return None
    try:
        start_date = _parse_iso_date(remote.start_date)
    except ValueError:
        return None
    text = str(remote.summary or "").strip()
    cleaned = _LEADING_SYMBOLS_RE.sub("", text).strip() or text
    if not cleaned:
        return None
    match = _UNMARKED_AMOUNT_RE.match(cleaned)
    if match and match.group(1).strip():
        name = match.group(1).strip()
        amount = round(float(match.group(2).replace(",", ".")), 2)
        currency = normalize_currency(match.group(3), default=match.group(3))
    else:
        name = cleaned
        amount = None
        currency = None
    try:
        schedule = parse_rrule(remote.recurrence, start_date)
    except ValueError:
        return None
    remind_days = _reminder_days(remote.reminder_minutes) or [1, 3]
    fields = snapshot_from_fields(
        {
            "name": name,
            "amount": amount,
            "currency": currency or "USD",
            "period": schedule["period"],
            "day": schedule["day"],
            "month": schedule["month"],
            "weekday": schedule["weekday"],
            "date": schedule["date"],
            "remind_days": remind_days,
            "note": str(remote.description or "").strip(),
        },
        today=start_date,
    )
    confidence = "medium" if remote.recurrence else "low"
    return ImportCandidate(
        remote_id=remote.remote_id,
        source="unmarked",
        fields=fields,
        confidence=confidence,
        raw_summary=remote.summary,
    )


def parse_candidate(remote: RemoteEvent, include_unmarked: bool = False) -> ImportCandidate | None:
    if remote.status == "cancelled":
        return None
    if _marker_id(remote):
        record = decode_event(remote)
        if record is None:
            return None
        if record.parse_error:
            return ImportCandidate(
                remote_id=remote.remote_id,
                source="managed",
                fields={},
                confidence="low",
                raw_summary=remote.summary,
                parse_note=record.parse_error,
            )
        fields = dict(record.snapshot)
        fields["id"] = record.subscription_id
        return ImportCandidate(
            remote_id=remote.remote_id,
            source="managed",
            fields=fields,
            confidence="high",
            raw_summary=remote.summary,
        )
    legacy = parse_legacy_event(remote)
    if legacy is not None:
        return legacy
    if include_unmarked:
        return parse_unmarked_event(remote)
    return None
