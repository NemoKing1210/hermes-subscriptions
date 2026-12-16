from datetime import UTC, datetime

import pytest

from hermes_subscriptions import actions
from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


def make_service(tmp_path, monkeypatch, entries=()):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    service = Service(data_dir=tmp_path / "data", now_fn=lambda: NOW)
    service.update_config({"general": {"baseCurrency": "RUB"}})
    for payload in entries:
        service.save_subscription(payload)
    return service


def sample_entries():
    return [
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15},
        {"name": "iCloud", "amount": 3, "currency": "USD", "period": "monthly", "day": 20},
        {"name": "Cloud Pro", "amount": 5, "currency": "USD", "period": "monthly", "day": 21},
    ]


def test_resolve_by_id_exact_name_and_unique_substring(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    entries = service.list_subscriptions()
    by_id = actions.resolve_subscription(entries, entries[0]["id"])
    assert by_id["name"] == "Streaming"
    by_name = actions.resolve_subscription(entries, "streaming")
    assert by_name["name"] == "Streaming"
    substring = actions.resolve_subscription(entries, "stream")
    assert substring["name"] == "Streaming"


def test_resolve_ambiguity_and_missing(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    entries = service.list_subscriptions()
    with pytest.raises(PluginError) as excinfo:
        actions.resolve_subscription(entries, "cloud")
    err = excinfo.value
    assert err.code == "subscription_ambiguous"
    assert {item["name"] for item in err.params["candidates"]} == {"iCloud", "Cloud Pro"}

    with pytest.raises(PluginError) as missing:
        actions.resolve_subscription(entries, "nothing-here")
    assert missing.value.code == "subscription_not_found"


def test_create_rejects_duplicate_name_case_insensitive(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    with pytest.raises(PluginError) as excinfo:
        actions.create_subscription(
            service, {"name": "streaming", "amount": 1, "currency": "USD", "period": "monthly", "day": 1}
        )
    assert excinfo.value.code == "subscription_exists"


def test_create_applies_currency_and_day_defaults(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    created = actions.create_subscription(
        service, {"name": "Command Code GOAT", "amount": 20, "period": "monthly"}
    )
    assert created["currency"] == "RUB"
    assert created["day"] == 15
    assert created["period"] == "monthly"


def test_update_rejects_rename_collision_but_allows_self(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    with pytest.raises(PluginError) as excinfo:
        actions.update_subscription(service, "Streaming", {"name": "icloud"})
    assert excinfo.value.code == "subscription_exists"

    same = actions.update_subscription(service, "Streaming", {"name": "Streaming", "amount": 12})
    assert same["name"] == "Streaming"
    assert same["amount"] == 12


def test_update_preserves_schedule_fields_across_period_change(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    updated = actions.update_subscription(service, "Streaming", {"period": "yearly"})
    assert updated["period"] == "yearly"
    assert updated["day"] == 15
    assert updated["month"] == 12

    weekly = actions.update_subscription(service, "Streaming", {"period": "weekly"})
    assert weekly["period"] == "weekly"
    assert weekly["weekday"] == 0

    with pytest.raises(PluginError) as excinfo:
        actions.update_subscription(service, "Streaming", {"period": "once"})
    assert excinfo.value.code == "invalid_date"


def test_update_requires_non_empty_patch(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    with pytest.raises(PluginError) as excinfo:
        actions.update_subscription(service, "Streaming", {})
    assert excinfo.value.code == "validation_error"


def test_delete_paid_and_frozen_delegate(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, sample_entries())
    paid = actions.set_paid(service, "Streaming", "2026-12", True)
    assert "2026-12" in paid["paid_months"]

    unpaid = actions.set_paid(service, "Streaming", "2026-12", False)
    assert "paid_months" not in unpaid or "2026-12" not in unpaid["paid_months"]

    frozen = actions.set_frozen(service, "Streaming", True, note="paused")
    assert frozen["frozen"] is True
    assert frozen["frozen_note"] == "paused"

    removed = actions.delete_subscription(service, "Streaming")
    assert removed["name"] == "Streaming"
    assert [entry["name"] for entry in service.list_subscriptions()] == ["iCloud", "Cloud Pro"]


def test_create_uses_configured_default_remind_days(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    service.update_config({"general": {"defaultRemindDays": [7, 2]}})
    created = actions.create_subscription(service, {"name": "Configured", "period": "monthly"})
    assert created["remind_days"] == [2, 7]


def test_create_explicit_remind_days_override_configured_default(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    service.update_config({"general": {"defaultRemindDays": [7, 2]}})
    created = actions.create_subscription(
        service, {"name": "Explicit", "period": "monthly", "remind_days": [1]}
    )
    assert created["remind_days"] == [1]
