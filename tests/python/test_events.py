import pytest

from hermes_subscriptions.integrations import events
from hermes_subscriptions.integrations.base import (
    CalendarInfo,
    EventRecord,
    FetchResult,
    ImportCandidate,
    RemoteEvent,
)


def test_marker_constants():
    assert events.MARKER_VERSION == "v1"
    assert events.MARKER_PREFIX == "[hermes-subscriptions:v1:"
    assert events.PRIVATE_MARKER_KEY == "hermesSubscriptions"
    assert events.PRIVATE_MARKER_VALUE == "v1"
    assert events.PRIVATE_ID_KEY == "hermesSubscriptionId"
    assert events.PRIVATE_REVISION_KEY == "hermesSubscriptionRevision"
    assert events.PRIVATE_SOURCE_KEY == "hermesSubscriptionSource"
    assert events.PRIVATE_SOURCE_VALUE == "hermes-subscriptions"
    assert events.SUMMARY_PREFIX == "💳"


def test_format_amount():
    assert events.format_amount(4.08) == "4.08"
    assert events.format_amount(649.0) == "649"
    assert events.format_amount(649) == "649"
    assert events.format_amount(0) == "0"
    assert events.format_amount(4.5) == "4.5"
    assert events.format_amount(10.999) == "11"


def test_build_and_parse_summary_with_amount():
    snapshot = {"name": "Netflix", "amount": 15.99, "currency": "USD"}
    summary = events.build_summary(snapshot)
    assert summary == "💳 Netflix — 15.99 USD"
    parsed = events.parse_summary(summary)
    assert parsed == {"name": "Netflix", "amount": 15.99, "currency": "USD"}


def test_build_and_parse_summary_without_amount():
    summary = events.build_summary({"name": "Reminder", "amount": None, "currency": "USD"})
    assert summary == "💳 Reminder"
    assert events.parse_summary(summary) == {"name": "Reminder", "amount": None, "currency": None}
    no_currency = events.build_summary({"name": "NoCurrency", "amount": 5})
    assert no_currency == "💳 NoCurrency — 5 USD"


def test_parse_summary_names_with_em_dash_and_unicode():
    snapshot = {"name": "Twitch — подписка на Jeens", "amount": 650, "currency": "RUB"}
    summary = events.build_summary(snapshot)
    parsed = events.parse_summary(summary)
    assert parsed["name"] == "Twitch — подписка на Jeens"
    assert parsed["amount"] == 650
    assert parsed["currency"] == "RUB"
    plain = events.parse_summary("💳 A — B")
    assert plain == {"name": "A — B", "amount": None, "currency": None}


def test_parse_summary_normalizes_symbol_currency():
    parsed = events.parse_summary("💳 Music — 4.08 $")
    assert parsed == {"name": "Music", "amount": 4.08, "currency": "USD"}
    parsed_rub = events.parse_summary("💳 Twitch — 650 ₽")
    assert parsed_rub["currency"] == "RUB"
    parsed_comma = events.parse_summary("💳 Music — 4,08 EUR")
    assert parsed_comma["amount"] == 4.08
    assert parsed_comma["currency"] == "EUR"


@pytest.mark.parametrize("bad", ["Netflix", "💳 ", "  ", "", "✅ Netflix — 10 USD"])
def test_parse_summary_rejects_invalid(bad):
    with pytest.raises(ValueError):
        events.parse_summary(bad)


def test_build_description_roundtrip():
    description = events.build_description("line1\nline2", "id-1")
    assert description.endswith("[hermes-subscriptions:v1:id-1]")
    assert events.parse_description(description) == ("line1\nline2", "id-1")
    assert events.parse_description(events.build_description("", "id-1")) == ("", "id-1")
    assert events.parse_description(events.build_description("   note   ", "abc")) == ("note", "abc")


def test_parse_description_keeps_last_valid_marker_line():
    note = "Mention [hermes-subscriptions:v1:fake] inline\nSecond line"
    description = events.build_description(note, "real-id")
    assert events.parse_description(description) == (note, "real-id")
    decoy = "[hermes-subscriptions:v1:decoy]"
    parsed = events.parse_description(f"{decoy}\n{description}")
    assert parsed == (f"{decoy}\n{note}", "real-id")


def test_parse_description_tolerates_missing_footer():
    assert events.parse_description("just a note\n") == ("just a note", None)
    assert events.parse_description("") == ("", None)
    assert events.parse_description(None) == ("", None)
    assert events.parse_description("note\n\n[hermes-subscriptions:v1:]\n") == (
        "note\n\n[hermes-subscriptions:v1:]",
        None,
    )


def test_base_dataclasses():
    info = CalendarInfo(id="c1", summary="Subs", primary=False, time_zone="UTC", access_role="owner")
    assert info.id == "c1"
    remote = RemoteEvent(
        remote_id="e1",
        etag="etag",
        updated="2026-12-15T00:00:00Z",
        status="confirmed",
        summary="💳 X",
        description="",
        start_date="2026-12-15",
        end_date="2026-12-16",
        recurrence=[],
        reminder_minutes=[],
        private_props={},
    )
    record = EventRecord(remote_id="e1", subscription_id="s1", revision=1, snapshot={"name": "X"})
    assert record.parse_error is None
    result = FetchResult(events=[remote], next_sync_token="tok")
    assert result.full_resync is False
    candidate = ImportCandidate(
        remote_id="e1", source="unmarked", fields={"name": "X"}, confidence="high", raw_summary="💳 X"
    )
    assert candidate.matched_subscription_id is None
    assert candidate.duplicate_of is None
    assert candidate.parse_note is None
