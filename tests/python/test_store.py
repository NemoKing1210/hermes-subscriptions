import json
from datetime import date

import pytest

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.schedule import charges_between, is_paid
from hermes_subscriptions.store import SubscriptionStore


def monthly(**overrides):
    payload = {
        "name": "Netflix",
        "amount": 15.99,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
    }
    payload.update(overrides)
    return payload


def test_create_update_list_delete(tmp_path):
    store = SubscriptionStore(tmp_path)
    action, created = store.upsert_subscription(monthly())
    assert action == "created"
    assert created["name"] == "Netflix"
    assert store.load_subscriptions() == [created]

    action, updated = store.upsert_subscription(monthly(amount=20))
    assert action == "updated"
    assert updated["id"] == created["id"]
    assert updated["amount"] == 20
    assert updated["revision"] == 2

    removed = store.delete_subscription(created["id"])
    assert removed["id"] == created["id"]
    assert store.load_subscriptions() == []

    with pytest.raises(PluginError) as caught:
        store.delete_subscription("missing")
    assert caught.value.code == "subscription_not_found"
    assert caught.value.status == 404


def test_update_by_id_preserves_paid_and_frozen(tmp_path):
    store = SubscriptionStore(tmp_path)
    _, entry = store.upsert_subscription(monthly())
    store.set_paid(entry["id"], "2026-12", True)
    store.set_frozen(entry["id"], True, note="paused", today=date(2026, 11, 1))
    _, updated = store.upsert_subscription(
        {
            "id": entry["id"],
            "name": "Netflix",
            "amount": 25,
            "currency": "USD",
            "period": "monthly",
            "day": 15,
        }
    )
    assert updated["paid_months"] == ["2026-12"]
    assert updated["frozen"] is True
    assert updated["frozen_since"] == "2026-11-01"
    assert updated["frozen_note"] == "paused"
    assert updated["revision"] > entry["revision"]


def test_set_paid_accepts_current_and_validates_month(tmp_path):
    store = SubscriptionStore(tmp_path)
    _, entry = store.upsert_subscription(monthly())
    today_month = f"{date.today().year:04d}-{date.today().month:02d}"
    paid = store.set_paid(entry["id"], "current", True)
    assert paid["paid_months"] == [today_month]
    cleared = store.set_paid(entry["id"], today_month, False)
    assert "paid_months" not in cleared
    with pytest.raises(PluginError) as caught:
        store.set_paid(entry["id"], "2026-13", True)
    assert caught.value.code == "bad_request"
    with pytest.raises(PluginError) as missing:
        store.set_paid("nope", "2026-12", True)
    assert missing.value.code == "subscription_not_found"


def test_set_paid_bulk_touches_matching_entries(tmp_path):
    store = SubscriptionStore(tmp_path)
    _, monthly_entry = store.upsert_subscription(monthly(day=15))
    _, weekly_entry = store.upsert_subscription(
        {"name": "Weekly", "amount": 5, "currency": "USD", "period": "weekly", "weekday": 0}
    )
    _, other = store.upsert_subscription(
        {"name": "Other", "amount": 5, "currency": "USD", "period": "once", "date": "2027-06-01"}
    )
    touched = store.set_paid_bulk("2026-12", True, today=date(2026, 12, 1))
    assert set(touched) == {monthly_entry["id"], weekly_entry["id"]}
    entries = {entry["id"]: entry for entry in store.load_subscriptions()}
    assert entries[monthly_entry["id"]]["paid_months"] == ["2026-12"]
    weekly = entries[weekly_entry["id"]]
    weekly_charges = charges_between(weekly, date(2026, 12, 1), date(2026, 12, 31))
    assert len(weekly_charges) >= 4
    assert all(is_paid(weekly, day) for day in weekly_charges)
    assert "paid_months" not in entries[other["id"]]
    cleared = store.set_paid_bulk("2026-12", False, today=date(2026, 12, 1))
    assert set(cleared) == {monthly_entry["id"], weekly_entry["id"]}


def test_freeze_and_unfreeze(tmp_path):
    store = SubscriptionStore(tmp_path)
    _, entry = store.upsert_subscription(monthly())
    frozen = store.set_frozen(entry["id"], True, note="winter", today=date(2026, 11, 1))
    assert frozen["frozen"] is True
    assert frozen["frozen_since"] == "2026-11-01"
    assert frozen["frozen_note"] == "winter"
    kept = store.set_frozen(entry["id"], True, today=date(2026, 11, 5))
    assert kept["frozen_since"] == "2026-11-01"
    unfrozen = store.set_frozen(entry["id"], False, today=date(2026, 12, 1))
    assert unfrozen["frozen"] is False
    for key in ("frozen_since", "frozen_note"):
        assert key not in unfrozen
    with pytest.raises(PluginError) as missing:
        store.set_frozen("nope", True)
    assert missing.value.code == "subscription_not_found"


def test_healing_adds_missing_and_duplicate_ids_and_writes_once(tmp_path):
    raw = {
        "subscriptions": [
            {"name": "One", "period": "monthly", "day": 1},
            {"name": "Two", "period": "monthly", "day": 2, "id": "same-id"},
            {"name": "Three", "period": "monthly", "day": 3, "id": "same-id"},
        ]
    }
    (tmp_path / "subscriptions.json").write_text(json.dumps(raw), encoding="utf-8")
    store = SubscriptionStore(tmp_path)
    entries = store.load_subscriptions()
    assert len(entries) == 3
    ids = [entry["id"] for entry in entries]
    assert len(set(ids)) == 3
    assert all(ids)
    on_disk_first = (tmp_path / "subscriptions.json").read_text(encoding="utf-8")
    parsed = json.loads(on_disk_first)
    assert [entry["id"] for entry in parsed["subscriptions"]] == ids
    assert parsed["version"] == 1
    assert store.load_subscriptions() == entries
    assert (tmp_path / "subscriptions.json").read_text(encoding="utf-8") == on_disk_first


def test_corrupt_subscriptions_file_recovers_empty(tmp_path):
    (tmp_path / "subscriptions.json").write_text("{broken", encoding="utf-8")
    store = SubscriptionStore(tmp_path)
    assert store.load_subscriptions() == []
    assert (tmp_path / "subscriptions.json.corrupt").is_file()
    assert store.subscriptions_store.last_error.startswith("Quarantined to")


def test_state_merge_and_config_access(tmp_path):
    store = SubscriptionStore(tmp_path)
    assert store.load_state() == {}
    assert store.update_state({"client_locale": "ru", "sync": {"running": True}}) == {
        "client_locale": "ru",
        "sync": {"running": True},
    }
    assert store.update_state({"client_locale": "en"}) == {
        "client_locale": "en",
        "sync": {"running": True},
    }
    store.save_state({"only": 1})
    assert store.load_state() == {"only": 1}
    config = store.update_config({"general": {"defaultTab": "all"}})
    assert config["general"]["defaultTab"] == "all"
    assert store.load_config() == config


def test_save_subscriptions_roundtrip(tmp_path):
    store = SubscriptionStore(tmp_path)
    _, entry = store.upsert_subscription(monthly())
    store.save_subscriptions([entry])
    written = json.loads((tmp_path / "subscriptions.json").read_text(encoding="utf-8"))
    assert written == {"version": 1, "subscriptions": [entry]}
    assert store.get_subscription(entry["id"]) == entry
    with pytest.raises(PluginError) as caught:
        store.get_subscription("missing")
    assert caught.value.code == "subscription_not_found"
