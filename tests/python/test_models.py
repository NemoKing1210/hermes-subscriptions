from datetime import date

import pytest

from hermes_subscriptions.constants import SYNC_FIELDS
from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.models import (
    build_subscription,
    new_id,
    normalize_remind_days,
    normalize_stored_subscription,
    schedule_signature,
    snapshot_of,
    utc_now,
)
from hermes_subscriptions.money import normalize_currency

NOW = "2026-12-15T10:00:00Z"
TODAY = date(2026, 12, 15)


def make_payload(**overrides):
    payload = {
        "name": "Netflix",
        "amount": 15.99,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
    }
    payload.update(overrides)
    return payload


def assert_error(payload, code, **kwargs):
    with pytest.raises(PluginError) as caught:
        build_subscription(payload, now=NOW, today=TODAY, **kwargs)
    assert caught.value.code == code


def test_money_aliases_and_iso_codes():
    assert normalize_currency("₽") == "RUB"
    assert normalize_currency("руб.") == "RUB"
    assert normalize_currency("$") == "USD"
    assert normalize_currency("eur") == "EUR"
    assert normalize_currency("GBP") == "GBP"
    assert normalize_currency("???", default="EUR") == "EUR"
    assert normalize_currency("", default="USD") == "USD"


def test_new_id_and_utc_now_shape():
    assert len(new_id()) == 36
    assert new_id() != new_id()
    assert utc_now().endswith("Z")


def test_build_requires_name():
    assert_error(make_payload(name="   "), "invalid_name")
    assert_error({k: v for k, v in make_payload().items() if k != "name"}, "invalid_name")


def test_build_rejects_negative_amount():
    assert_error(make_payload(amount=-1), "invalid_amount")


def test_build_rejects_non_numeric_amount():
    for bad in ("abc", float("nan"), float("inf"), True):
        assert_error(make_payload(amount=bad), "invalid_amount")


def test_build_accepts_comma_decimal_and_strings():
    entry = build_subscription(make_payload(amount="4,08"), now=NOW, today=TODAY)
    assert entry["amount"] == 4.08
    whole = build_subscription(make_payload(amount="649"), now=NOW, today=TODAY)
    assert whole["amount"] == 649 and isinstance(whole["amount"], int)


def test_build_normalizes_symbol_currency():
    entry = build_subscription(make_payload(currency="₽"), now=NOW, today=TODAY)
    assert entry["currency"] == "RUB"


def test_build_rejects_invalid_currency():
    assert_error(make_payload(currency="rubles"), "invalid_currency")


def test_build_rejects_invalid_period():
    assert_error(make_payload(period="daily"), "invalid_period")


def test_quarterly_defaults_anchor_month_to_today_month():
    entry = build_subscription(make_payload(period="quarterly", day=10), now=NOW, today=date(2026, 12, 1))
    assert entry["month"] == 12


def test_quarterly_requires_valid_day_and_month():
    assert_error(make_payload(period="quarterly", day=32), "invalid_day")
    assert_error(make_payload(period="quarterly", day=10, month=13), "invalid_month")


def test_yearly_requires_month():
    assert_error(make_payload(period="yearly", day=1), "invalid_month")
    entry = build_subscription(make_payload(period="yearly", day=1, month=3), now=NOW, today=TODAY)
    assert entry["month"] == 3 and entry["day"] == 1


def test_once_requires_iso_date():
    assert_error(make_payload(period="once", date="tomorrow"), "invalid_date")
    assert_error(make_payload(period="once"), "invalid_date")
    entry = build_subscription(make_payload(period="once", date="2027-01-05"), now=NOW, today=TODAY)
    assert entry["date"] == "2027-01-05"
    assert "day" not in entry and "month" not in entry


def test_weekly_defaults_weekday_monday():
    entry = build_subscription(make_payload(period="weekly", weekday=None), now=NOW, today=TODAY)
    assert entry["weekday"] == 0
    assert "day" not in entry
    assert_error(make_payload(period="weekly", weekday=7), "invalid_weekday")


def test_remind_days_validation_and_normalization():
    assert normalize_remind_days([3, 1, 3]) == [1, 3]
    assert normalize_remind_days("7, 1") == [1, 7]
    with pytest.raises(PluginError) as caught:
        normalize_remind_days([31])
    assert caught.value.code == "invalid_remind_days"
    with pytest.raises(PluginError):
        normalize_remind_days("abc")


def test_edit_preserves_paid_months_frozen_and_created_at():
    existing = build_subscription(make_payload(), now=NOW, today=TODAY)
    existing.update(
        {
            "paid_months": ["2026-10", "2026-11"],
            "frozen": True,
            "frozen_since": "2026-11-01",
            "frozen_note": "paused",
            "revision": 2,
        }
    )
    updated = build_subscription(
        make_payload(amount=20), existing=existing, now="2026-12-16T00:00:00Z", today=TODAY
    )
    assert updated["id"] == existing["id"]
    assert updated["created_at"] == NOW
    assert updated["paid_months"] == ["2026-10", "2026-11"]
    assert updated["frozen"] is True
    assert updated["frozen_since"] == "2026-11-01"
    assert updated["frozen_note"] == "paused"
    assert updated["revision"] == 3
    assert updated["updated_at"] == "2026-12-16T00:00:00Z"


def test_noop_edit_keeps_revision():
    existing = build_subscription(make_payload(), now=NOW, today=TODAY)
    existing["revision"] = 3
    existing["updated_at"] = "2026-12-01T00:00:00Z"
    updated = build_subscription(make_payload(), existing=existing, now="2026-12-20T00:00:00Z", today=TODAY)
    assert updated["revision"] == 3
    assert updated["updated_at"] == "2026-12-01T00:00:00Z"


def test_omitted_edit_fields_keep_existing_values():
    existing = build_subscription(
        make_payload(note="Family plan", category="Entertainment", remind_days=[7, 1]),
        now=NOW,
        today=TODAY,
    )
    updated = build_subscription({"name": "Netflix", "amount": 18}, existing=existing, now=NOW, today=TODAY)
    assert updated["amount"] == 18
    assert updated["currency"] == "USD"
    assert updated["period"] == "monthly"
    assert updated["day"] == 15
    assert updated["note"] == "Family plan"
    assert updated["category"] == "Entertainment"
    assert updated["remind_days"] == [1, 7]


def test_switching_period_clears_irrelevant_schedule_fields():
    existing = build_subscription(make_payload(), now=NOW, today=TODAY)
    updated = build_subscription(
        {"name": "Netflix", "period": "once", "date": "2027-02-01"},
        existing=existing,
        now=NOW,
        today=TODAY,
    )
    assert updated["period"] == "once"
    assert updated["date"] == "2027-02-01"
    assert "day" not in updated
    assert "month" not in updated


def test_new_entry_has_timestamps_and_revision():
    entry = build_subscription(make_payload(), now=NOW, today=TODAY)
    assert entry["id"]
    assert entry["created_at"] == NOW
    assert entry["updated_at"] == NOW
    assert entry["revision"] == 1
    assert entry["category"] == ""
    assert entry["note"] == ""
    assert entry["frozen"] is False


def test_snapshot_has_all_sync_fields():
    entry = build_subscription(make_payload(note="  hello  "), now=NOW, today=TODAY)
    snap = snapshot_of(entry)
    assert set(snap) == set(SYNC_FIELDS)
    assert snap["name"] == "Netflix"
    assert snap["amount"] == 15.99
    assert snap["day"] == 15
    assert snap["month"] is None
    assert snap["weekday"] is None
    assert snap["date"] is None
    assert snap["remind_days"] == [1, 3]
    assert snap["note"] == "hello"
    empty = snapshot_of(
        build_subscription(make_payload(period="once", date="2027-01-01", amount=None), now=NOW, today=TODAY)
    )
    assert empty["amount"] is None
    assert empty["note"] == ""


def test_schedule_signature_case_and_space_normalized():
    first = build_subscription(make_payload(name="  Netflix  "), now=NOW, today=TODAY)
    second = build_subscription(make_payload(name="netflix", amount=1), now=NOW, today=TODAY)
    assert schedule_signature(first) == schedule_signature(second)
    different_day = build_subscription(make_payload(name="Netflix", day=16), now=NOW, today=TODAY)
    assert schedule_signature(first) != schedule_signature(different_day)


def test_stored_normalization_tolerates_junk():
    raw = {
        "name": "  Junk  ",
        "amount": "oops",
        "currency": "???",
        "period": "weird",
        "day": 99,
        "weekday": 12,
        "month": 0,
        "note": "x" * 3000,
        "category": "y" * 100,
        "remind_days": [1, 999, "bad"],
        "paid_months": ["2026-10", "bad", "2026-10"],
        "revision": -4,
    }
    entry = normalize_stored_subscription(raw, now=NOW, today=TODAY)
    assert entry["name"] == "Junk"
    assert entry["id"]
    assert "amount" not in entry
    assert entry["currency"] == "USD"
    assert entry["period"] == "monthly"
    assert entry["day"] == 31
    assert entry["note"] and len(entry["note"]) <= 2000
    assert len(entry["category"]) <= 60
    assert entry["remind_days"] == [1]
    assert entry["paid_months"] == ["2026-10"]
    assert entry["revision"] == 1
    assert entry["created_at"] == NOW


def test_price_history_records_initial_and_changes():
    entry = build_subscription(make_payload(), now=NOW, today=TODAY)
    assert entry["price_history"] == [{"at": NOW, "amount": 15.99, "currency": "USD"}]
    changed = build_subscription(
        make_payload(amount=19.99), existing=entry, now="2027-01-01T00:00:00Z", today=TODAY
    )
    assert changed["price_history"] == [
        {"at": NOW, "amount": 15.99, "currency": "USD"},
        {"at": "2027-01-01T00:00:00Z", "amount": 19.99, "currency": "USD"},
    ]
    same = build_subscription(
        make_payload(amount=19.99), existing=changed, now="2027-02-01T00:00:00Z", today=TODAY
    )
    assert same["price_history"] == changed["price_history"]
    normalized = normalize_stored_subscription(changed, now=NOW, today=TODAY)
    assert normalized["price_history"] == changed["price_history"]
    assert "price_history" not in snapshot_of(changed)

    restored = build_subscription(make_payload(price_history=changed["price_history"]), now=NOW, today=TODAY)
    assert restored["price_history"] == changed["price_history"]

    tolerant = normalize_stored_subscription(
        {
            "name": "Tolerant",
            "price_history": [
                {"at": "t1", "amount": 1, "currency": "usd"},
                {"at": "", "amount": 2},
                "bad",
            ],
        },
        now=NOW,
        today=TODAY,
    )
    assert tolerant["price_history"] == [{"at": "t1", "amount": 1, "currency": "USD"}]


def test_frozen_string_false_stays_unfrozen():
    stored = normalize_stored_subscription({"name": "Paused", "frozen": "false"}, now=NOW, today=TODAY)
    assert stored["frozen"] is False
    entry = build_subscription(make_payload(frozen="false"), now=NOW, today=TODAY)
    assert entry["frozen"] is False
    truthy = build_subscription(make_payload(frozen="true"), now=NOW, today=TODAY)
    assert truthy["frozen"] is True
