from datetime import UTC, date, datetime

from hermes_subscriptions.ical import generate_ics
from hermes_subscriptions.models import build_subscription

TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"


def entry(**overrides):
    payload = {
        "name": "Streaming",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
        "remind_days": [3, 1],
    }
    payload.update(overrides)
    return build_subscription(payload, now=NOW, today=TODAY)


def test_generate_ics_contains_events_rrules_and_alarms():
    entries = [
        entry(),
        entry(name="Gym", period="weekly", weekday=4, day=None, remind_days=[0]),
        entry(name="Domain", period="yearly", month=3, day=1, remind_days=[]),
        entry(name="Insurance", period="quarterly", month=2, day=10, remind_days=[1]),
        entry(name="Laptop", period="once", date="2027-01-05", remind_days=[]),
        entry(name="Frozen", frozen=True),
    ]
    text = generate_ics(entries, today=TODAY, now=datetime(2026, 12, 15, 10, 0, tzinfo=UTC))
    assert text.endswith("\r\n")
    assert text.count("BEGIN:VEVENT") == 5
    assert "Frozen" not in text
    assert "DTSTART;VALUE=DATE:20261215" in text
    assert "RRULE:FREQ=MONTHLY;BYMONTHDAY=15" in text
    assert "RRULE:FREQ=WEEKLY;BYDAY=FR" in text
    assert "RRULE:FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=1" in text
    assert "RRULE:FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=10" in text
    assert "DTSTART;VALUE=DATE:20270105" in text
    assert "TRIGGER:-P3D" in text and "TRIGGER:-P1D" in text and "TRIGGER:PT0S" in text
    assert "DESCRIPTION:" in text and "[hermes-subscriptions:v1:" in text


def test_generate_ics_escapes_and_folds_long_lines():
    long_note = "line one, with; specials \\ " + ("long text " * 15)
    entries = [
        entry(name="A,B;C\\D", note=long_note + "\nsecond line", amount=10),
    ]
    text = generate_ics(entries, today=TODAY, now=datetime(2026, 12, 15, 10, 0, tzinfo=UTC))
    assert "SUMMARY:💳 A\\,B\\;C\\\\D — 10 USD" in text
    assert "line one\\, with\\; specials" in text
    lines = text.split("\r\n")
    assert all(len(line.encode("utf-8")) <= 75 for line in lines if line)
    assert any(line.startswith(" ") for line in lines)


def test_generate_ics_empty_entries():
    text = generate_ics([], today=TODAY, now=datetime(2026, 12, 15, 10, 0, tzinfo=UTC))
    assert "BEGIN:VCALENDAR" in text
    assert "BEGIN:VEVENT" not in text
