from datetime import date

from hermes_subscriptions.integrations import events
from hermes_subscriptions.integrations.base import EventRecord, RemoteEvent
from hermes_subscriptions.integrations.google import mapping
from hermes_subscriptions.models import build_subscription, snapshot_of

TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"


def entry_for(**payload):
    base = {
        "name": "Service",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
        "remind_days": [3, 1],
    }
    base.update(payload)
    return build_subscription(base, now=NOW, today=TODAY)


def record_for(entry, revision=None):
    return EventRecord(
        remote_id="remote-1",
        subscription_id=entry["id"],
        revision=entry["revision"] if revision is None else revision,
        snapshot=snapshot_of(entry),
    )


def remote_from_body(body, remote_id="remote-1", status="confirmed"):
    overrides = body.get("reminders", {}).get("overrides", [])
    return RemoteEvent(
        remote_id=remote_id,
        etag="etag-1",
        updated="2026-12-15T00:00:00Z",
        status=status,
        summary=body.get("summary", ""),
        description=body.get("description", ""),
        start_date=body.get("start", {}).get("date", ""),
        end_date=body.get("end", {}).get("date", ""),
        recurrence=list(body.get("recurrence", [])),
        reminder_minutes=[item["minutes"] for item in overrides],
        private_props=dict(body.get("extendedProperties", {}).get("private", {})),
    )


def remote(**overrides):
    base = {
        "remote_id": "r-1",
        "etag": "",
        "updated": "",
        "status": "confirmed",
        "summary": "💳 Netflix — 15.99 USD",
        "description": "[hermes-subscriptions:v1:s-1]",
        "start_date": "2026-12-15",
        "end_date": "2026-12-16",
        "recurrence": ["RRULE:FREQ=MONTHLY;BYMONTHDAY=15"],
        "reminder_minutes": [4320, 1440],
        "private_props": {
            events.PRIVATE_MARKER_KEY: events.PRIVATE_MARKER_VALUE,
            events.PRIVATE_ID_KEY: "s-1",
            events.PRIVATE_REVISION_KEY: "2",
            events.PRIVATE_SOURCE_KEY: events.PRIVATE_SOURCE_VALUE,
        },
    }
    base.update(overrides)
    return RemoteEvent(**base)


def test_monthly_31_uses_bysetpos_last_day():
    snapshot = snapshot_of(entry_for(day=31))
    assert mapping.build_rrule(snapshot, date(2026, 12, 31)) == [
        "RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1"
    ]


def test_day_29_and_30_candidates_and_plain_day():
    assert mapping.build_rrule(snapshot_of(entry_for(day=29)), date(2026, 12, 29)) == [
        "RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29;BYSETPOS=-1"
    ]
    assert mapping.build_rrule(snapshot_of(entry_for(day=30)), date(2026, 12, 30)) == [
        "RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30;BYSETPOS=-1"
    ]
    assert mapping.build_rrule(snapshot_of(entry_for(day=28)), date(2026, 12, 28)) == [
        "RRULE:FREQ=MONTHLY;BYMONTHDAY=28"
    ]


def test_quarterly_interval_3_and_anchor_start():
    entry = entry_for(period="quarterly", month=2, day=10)
    body = mapping.encode_event(record_for(entry), TODAY)
    assert body["recurrence"] == ["RRULE:FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=10"]
    assert body["start"]["date"] == "2027-02-10"


def test_yearly_feb_clamps_to_28_29():
    entry = entry_for(period="yearly", month=2, day=29)
    body = mapping.encode_event(record_for(entry), TODAY)
    assert body["recurrence"] == ["RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1"]
    assert body["start"]["date"] == "2027-02-28"
    plain = entry_for(period="yearly", month=3, day=1)
    plain_body = mapping.encode_event(record_for(plain), TODAY)
    assert plain_body["recurrence"] == ["RRULE:FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=1"]


def test_weekly_byday_and_once_no_recurrence():
    weekly = entry_for(period="weekly", weekday=0)
    weekly_body = mapping.encode_event(record_for(weekly), TODAY)
    assert weekly_body["recurrence"] == ["RRULE:FREQ=WEEKLY;BYDAY=MO"]
    assert weekly_body["start"]["date"] == "2026-12-21"
    once = entry_for(period="once", date="2027-06-23")
    once_body = mapping.encode_event(record_for(once), TODAY)
    assert "recurrence" not in once_body
    assert once_body["start"]["date"] == "2027-06-23"
    assert once_body["end"]["date"] == "2027-06-24"


def test_encode_decode_roundtrip_for_all_periods():
    cases = [
        entry_for(period="monthly", day=15, note="Family plan"),
        entry_for(period="quarterly", month=2, day=31, note=""),
        entry_for(period="yearly", month=2, day=29, note="line1\nline2"),
        entry_for(period="weekly", weekday=4, note="gym"),
        entry_for(period="once", date="2027-06-23"),
        entry_for(period="monthly", day=5, amount=None, note=""),
    ]
    for entry in cases:
        record = record_for(entry)
        body = mapping.encode_event(record, TODAY)
        assert body["extendedProperties"]["private"][events.PRIVATE_ID_KEY] == entry["id"]
        assert body["extendedProperties"]["private"][events.PRIVATE_MARKER_KEY] == "v1"
        assert body["extendedProperties"]["private"][events.PRIVATE_SOURCE_KEY] == "hermes-subscriptions"
        decoded = mapping.decode_event(remote_from_body(body))
        assert decoded is not None
        assert decoded.parse_error is None
        assert decoded.subscription_id == entry["id"]
        assert decoded.revision == entry["revision"]
        assert decoded.snapshot == snapshot_of(entry)


def test_reminders_filtered_to_google_allowlist():
    entry = entry_for(remind_days=[1, 3, 20])
    body = mapping.encode_event(record_for(entry), TODAY)
    overrides = body["reminders"]["overrides"]
    assert overrides == [
        {"method": "popup", "minutes": 1440},
        {"method": "popup", "minutes": 4320},
    ]
    assert body["reminders"]["useDefault"] is False
    entry_day = entry_for(remind_days=[7])
    body_day = mapping.encode_event(record_for(entry_day), TODAY)
    assert body_day["reminders"]["overrides"] == [{"method": "popup", "minutes": 10080}]


def test_decode_malformed_summary_returns_parse_error():
    bad = remote(summary="Netflix without prefix")
    decoded = mapping.decode_event(bad)
    assert decoded is not None
    assert decoded.subscription_id == "s-1"
    assert decoded.parse_error == "unparseable"
    assert decoded.snapshot == {}
    assert mapping.decode_event(remote(private_props={}, description="plain note")) is None


def test_decode_timed_event_returns_parse_error_and_marker_fallback():
    timed = remote(start_date="")
    decoded = mapping.decode_event(timed)
    assert decoded is not None
    assert decoded.parse_error == "unparseable"
    footer_only = remote(
        private_props={},
        description="Some note\n\n[hermes-subscriptions:v1:footer-id]",
    )
    decoded_footer = mapping.decode_event(footer_only)
    assert decoded_footer is not None
    assert decoded_footer.subscription_id == "footer-id"
    assert decoded_footer.revision == 0
    assert decoded_footer.snapshot["name"] == "Netflix"


def test_note_with_footer_roundtrip():
    entry = entry_for(note="Line 1\nLine 2 [not a marker]")
    body = mapping.encode_event(record_for(entry), TODAY)
    assert body["description"].endswith(f"[hermes-subscriptions:v1:{entry['id']}]")
    decoded = mapping.decode_event(remote_from_body(body))
    assert decoded is not None
    assert decoded.snapshot["note"] == "Line 1\nLine 2 [not a marker]"


def test_parse_rrule_candidates_and_errors():
    assert (
        mapping.parse_rrule(["RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1"], date(2026, 1, 31))[
            "day"
        ]
        == 31
    )
    assert (
        mapping.parse_rrule(["RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29;BYSETPOS=-1"], date(2026, 1, 29))["day"]
        == 29
    )
    quarterly = mapping.parse_rrule(["RRULE:FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=10"], date(2026, 2, 10))
    assert quarterly["period"] == "quarterly"
    assert quarterly["month"] == 2
    weekly = mapping.parse_rrule(["RRULE:FREQ=WEEKLY;BYDAY=FR"], date(2026, 12, 15))
    assert weekly["period"] == "weekly"
    assert weekly["weekday"] == 4
    once = mapping.parse_rrule([], date(2027, 1, 5))
    assert once["period"] == "once"
    assert once["date"] == "2027-01-05"
    import pytest

    with pytest.raises(ValueError):
        mapping.parse_rrule(["RRULE:FREQ=DAILY"], date(2026, 12, 15))


def test_parse_legacy_russian_event():
    legacy = RemoteEvent(
        remote_id="legacy-1",
        etag="",
        updated="",
        status="confirmed",
        summary="💳 1Password — 4.08 $",
        description=(
            "Подписка: 1Password\n"
            "Стоимость: 4.08 $\n"
            "Период: monthly\n"
            "День списания: 21\n"
            "Discount until 2027\n"
            "— создано Hermes"
        ),
        start_date="2026-12-21",
        end_date="2026-12-22",
        recurrence=["RRULE:FREQ=MONTHLY;BYMONTHDAY=21"],
        reminder_minutes=[4320, 1440],
        private_props={"hermes_sub": "1password-21"},
    )
    candidate = mapping.parse_legacy_event(legacy)
    assert candidate is not None
    assert candidate.source == "legacy"
    assert candidate.confidence == "high"
    assert candidate.raw_summary == "💳 1Password — 4.08 $"
    fields = candidate.fields
    assert fields["name"] == "1Password"
    assert fields["amount"] == 4.08
    assert fields["currency"] == "USD"
    assert fields["period"] == "monthly"
    assert fields["day"] == 21
    assert fields["remind_days"] == [1, 3]
    assert "Discount until 2027" in fields["note"]
    assert "создано Hermes" not in fields["note"]


def test_parse_unmarked_recurring_event():
    unmarked = RemoteEvent(
        remote_id="u-1",
        etag="",
        updated="",
        status="confirmed",
        summary="Netflix 15.99 USD",
        description="Family plan",
        start_date="2026-12-15",
        end_date="2026-12-16",
        recurrence=["RRULE:FREQ=MONTHLY;BYMONTHDAY=15"],
        reminder_minutes=[1440],
        private_props={},
    )
    assert mapping.parse_candidate(unmarked, include_unmarked=False) is None
    candidate = mapping.parse_candidate(unmarked, include_unmarked=True)
    assert candidate is not None
    assert candidate.source == "unmarked"
    assert candidate.confidence == "medium"
    assert candidate.fields["name"] == "Netflix"
    assert candidate.fields["amount"] == 15.99
    assert candidate.fields["currency"] == "USD"
    assert candidate.fields["period"] == "monthly"
    assert candidate.fields["day"] == 15
    assert candidate.fields["note"] == "Family plan"
    assert candidate.fields["remind_days"] == [1]


def test_parse_candidate_managed_includes_id_and_handles_parse_error():
    managed = remote()
    candidate = mapping.parse_candidate(managed)
    assert candidate is not None
    assert candidate.source == "managed"
    assert candidate.confidence == "high"
    assert candidate.fields["name"] == "Netflix"
    assert candidate.fields["id"] == "s-1"
    broken = mapping.parse_candidate(remote(summary="broken"))
    assert broken is not None
    assert broken.source == "managed"
    assert broken.confidence == "low"
    assert broken.parse_note == "unparseable"


def test_snapshot_from_fields_normalizes_defaults():
    snap = mapping.snapshot_from_fields(
        {"name": "X", "amount": "4,50", "currency": "₽", "period": "monthly", "day": 5}
    )
    assert snap == {
        "name": "X",
        "amount": 4.5,
        "currency": "RUB",
        "period": "monthly",
        "day": 5,
        "month": None,
        "weekday": None,
        "date": None,
        "remind_days": [1, 3],
        "note": "",
    }
