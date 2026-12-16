"""Portable iCalendar (.ics) export for subscriptions."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta

from .integrations.events import build_description, build_summary
from .models import snapshot_of
from .schedule import next_charge

_WEEKDAYS = ("MO", "TU", "WE", "TH", "FR", "SA", "SU")
_MONTHLY_PERIODS = ("monthly", "quarterly", "yearly")


def _escape(text) -> str:
    value = str(text or "")
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    value = value.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,")
    return value.replace("\n", "\\n")


def _fold(line: str) -> list[str]:
    if len(line.encode("utf-8")) <= 75:
        return [line]
    chunks: list[str] = []
    current = ""
    size = 0
    limit = 75
    for char in line:
        char_size = len(char.encode("utf-8"))
        if size + char_size > limit:
            chunks.append(current)
            current = " " + char
            size = 1 + char_size
        else:
            current += char
            size += char_size
    if current:
        chunks.append(current)
    return chunks


def _date_value(value: date) -> str:
    return value.strftime("%Y%m%d")


def _rrule(entry: dict, start: date) -> str | None:
    period = str(entry.get("period") or "monthly")
    if period == "monthly":
        return f"FREQ=MONTHLY;BYMONTHDAY={start.day}"
    if period == "quarterly":
        return f"FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY={start.day}"
    if period == "yearly":
        return f"FREQ=YEARLY;BYMONTH={start.month};BYMONTHDAY={start.day}"
    if period == "weekly":
        weekday = int(entry.get("weekday") if entry.get("weekday") is not None else 0)
        return f"FREQ=WEEKLY;BYDAY={_WEEKDAYS[max(0, min(6, weekday))]}"
    return None


def _event_lines(entry: dict, today: date, dtstamp: str) -> list[str]:
    name = str(entry.get("name") or "").strip()
    if not name or entry.get("frozen"):
        return []
    period = str(entry.get("period") or "monthly")
    if period == "once":
        raw = entry.get("date")
        try:
            start = date.fromisoformat(str(raw)[:10])
        except (TypeError, ValueError):
            return []
    else:
        start = next_charge(entry, today)
        if start is None:
            return []
    sub_id = str(entry.get("id") or "")
    snapshot = snapshot_of(entry)
    summary = _escape(build_summary(snapshot))
    description = _escape(build_description(str(entry.get("note") or ""), sub_id))
    lines = [
        "BEGIN:VEVENT",
        f"UID:{_escape(sub_id)}@hermes-subscriptions",
        f"DTSTAMP:{dtstamp}",
        f"DTSTART;VALUE=DATE:{_date_value(start)}",
        f"DTEND;VALUE=DATE:{_date_value(start + timedelta(days=1))}",
        f"SUMMARY:{summary}",
        f"DESCRIPTION:{description}",
    ]
    if not isinstance(entry.get("revision"), bool):
        try:
            revision = max(0, int(entry.get("revision") or 1) - 1)
        except (TypeError, ValueError):
            revision = 0
        lines.append(f"SEQUENCE:{revision}")
    rrule = _rrule(entry, start)
    if rrule:
        lines.append(f"RRULE:{rrule}")
    remind_days: set[int] = {0}
    for raw_day in entry.get("remind_days") or []:
        if isinstance(raw_day, bool):
            continue
        try:
            number = int(raw_day)
        except (TypeError, ValueError):
            continue
        if 0 <= number <= 30:
            remind_days.add(number)
    for days in sorted(remind_days):
        trigger = "PT0S" if days == 0 else f"-P{days}D"
        lines.extend(
            [
                "BEGIN:VALARM",
                "ACTION:DISPLAY",
                f"DESCRIPTION:{summary}",
                f"TRIGGER:{trigger}",
                "END:VALARM",
            ]
        )
    lines.append("END:VEVENT")
    return lines


def generate_ics(
    entries: list[dict],
    *,
    today: date | None = None,
    now: datetime | None = None,
) -> str:
    today = today or date.today()
    moment = now or datetime.now(UTC)
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=UTC)
    dtstamp = moment.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ")
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//hermes-subscriptions//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "X-WR-CALNAME:Subscriptions",
    ]
    for entry in entries or []:
        if isinstance(entry, dict):
            lines.extend(_event_lines(entry, today, dtstamp))
    lines.append("END:VCALENDAR")
    folded: list[str] = []
    for line in lines:
        folded.extend(_fold(line))
    return "\r\n".join(folded) + "\r\n"


__all__ = ["generate_ics"]
