import json
from datetime import UTC, date, datetime

import pytest
from fakes import FakeHttp, FakeProvider, json_response

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.integrations.engine import (
    SyncStateStore,
    resolve_conflict,
    run_sync,
    switch_calendar,
)
from hermes_subscriptions.integrations.google.oauth import GoogleOAuth
from hermes_subscriptions.integrations.google.provider import GoogleProvider
from hermes_subscriptions.models import build_subscription, snapshot_of
from hermes_subscriptions.overview import build_overview
from hermes_subscriptions.service import Service
from hermes_subscriptions.storage import JsonStore
from hermes_subscriptions.store import SubscriptionStore

TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"
FIXED = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


def make_entry(**overrides):
    payload = {
        "name": "Streaming",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
        "note": "note",
    }
    payload.update(overrides)
    return build_subscription(payload, now=NOW, today=TODAY)


def snap(**overrides):
    return snapshot_of(make_entry(**overrides))


def make_env(tmp_path, entries=()):
    store = SubscriptionStore(tmp_path)
    if entries:
        store.save_subscriptions(list(entries))
    provider = FakeProvider()
    provider.select_calendar("cal-1")
    state_store = SyncStateStore(tmp_path / "integrations" / "google" / "state.json")
    state = state_store.load()
    state["calendar"] = provider.current_calendar
    state_store.save(state)
    return store, provider, state_store


def sync(provider, store, state_store, **kwargs):
    return run_sync(provider, store, state_store, now=NOW, today=TODAY, **kwargs)


def make_service(tmp_path, monkeypatch, provider=None):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    fake_provider = provider or FakeProvider()
    fake_provider.select_calendar("cal-1")
    service = Service(
        data_dir=tmp_path / "data",
        provider_factory=lambda _svc: fake_provider,
        now_fn=lambda: FIXED,
        http_client=FakeHttp(),
    )
    state_store = service._google_state_store()
    state = state_store.load()
    state["calendar"] = fake_provider.current_calendar
    state_store.save(state)
    return service, fake_provider, state_store


def test_incremental_empty_delta_keeps_links_and_events(tmp_path):
    entry_a = make_entry(name="One")
    entry_b = make_entry(name="Two", day=10)
    store, provider, state_store = make_env(tmp_path, [entry_a, entry_b])
    sync(provider, store, state_store)
    assert len(state_store.load()["links"]) == 2
    provider.delta_ids = set()
    result = sync(provider, store, state_store)
    assert result["ok"] is True
    assert result["conflicts"] == 0
    assert result["counts"]["deleted"] == 0
    assert result["counts"]["created"] == 0
    assert len(provider.events) == 2
    assert len(state_store.load()["links"]) == 2
    assert state_store.load()["conflicts"] == []


def test_incremental_delta_pulls_update_and_handles_cancel(tmp_path):
    entry_a = make_entry(name="One", day=5)
    entry_b = make_entry(name="Two", day=10)
    store, provider, state_store = make_env(tmp_path, [entry_a, entry_b])
    sync(provider, store, state_store)
    links = state_store.load()["links"]
    event_a = links[entry_a["id"]]["eventId"]
    event_b = links[entry_b["id"]]["eventId"]
    provider.set_remote_snapshot(event_b, snap(name="Two", day=10, amount=25))
    provider.delta_ids = {event_b}
    result = sync(provider, store, state_store)
    assert result["conflicts"] == 0
    assert store.get_subscription(entry_b["id"])["amount"] == 25
    assert store.get_subscription(entry_a["id"])["amount"] == 10
    assert result["counts"]["deleted"] == 0

    provider.cancel_remote_event(event_a)
    provider.delta_ids = set()
    result = sync(provider, store, state_store)
    assert result["conflicts"] == 1
    conflict = state_store.load()["conflicts"][0]
    assert conflict["kind"] == "remote_deleted"
    assert conflict["subscriptionId"] == entry_a["id"]
    assert event_b in provider.events
    assert event_a not in provider.events


def test_resolve_detects_remote_change_between_load_and_resolve(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    event_id = state_store.load()["links"][entry["id"]]["eventId"]
    store.upsert_subscription({"id": entry["id"], "note": "local"})
    provider.set_remote_snapshot(event_id, snap(note="remote"))
    sync(provider, store, state_store)
    conflict = state_store.load()["conflicts"][0]

    provider.set_remote_snapshot(event_id, snap(note="remote2"))
    with pytest.raises(PluginError) as stale:
        resolve_conflict(
            store,
            provider,
            state_store,
            conflict["id"],
            {"version": conflict["version"], "choices": {"note": "remote"}},
            now=NOW,
            today=TODAY,
        )
    assert stale.value.code == "conflict_stale"
    refreshed = state_store.load()["conflicts"][0]
    assert refreshed["version"] == conflict["version"] + 1
    assert refreshed["remote"]["note"] == "remote2"
    assert provider.records[event_id].snapshot["note"] == "remote2"

    result = resolve_conflict(
        store,
        provider,
        state_store,
        conflict["id"],
        {"version": refreshed["version"], "choices": {"note": "remote"}},
        now=NOW,
        today=TODAY,
    )
    assert result["conflicts"] == []
    assert store.get_subscription(entry["id"])["note"] == "remote2"
    assert provider.records[event_id].snapshot["note"] == "remote2"


def test_corrupt_subscriptions_blocks_sync_and_preserves_remote_events(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    assert len(provider.events) == 1
    (tmp_path / "subscriptions.json").write_text("{broken", encoding="utf-8")
    with pytest.raises(PluginError) as caught:
        sync(provider, store, state_store)
    assert caught.value.code == "storage_corrupt"
    assert caught.value.status == 409
    assert len(provider.events) == 1
    assert len(state_store.load()["links"]) == 1
    assert (tmp_path / "subscriptions.json.corrupt").is_file()
    assert store.last_load_error == "storage_corrupt"


def test_all_invalid_entries_are_quarantined_not_silently_overwritten(tmp_path):
    path = tmp_path / "subscriptions.json"
    path.write_text(json.dumps({"subscriptions": [{"amount": 5}]}), encoding="utf-8")
    store = SubscriptionStore(tmp_path)
    assert store.load_subscriptions() == []
    assert (tmp_path / "subscriptions.json.corrupt").is_file()
    assert store.last_load_error == "storage_corrupt"


def test_quarantine_does_not_overwrite_previous_backup(tmp_path):
    path = tmp_path / "data.json"
    path.write_text("{one", encoding="utf-8")
    first = JsonStore(path)
    first.read({})
    first.quarantine()
    path.write_text("{two", encoding="utf-8")
    second = JsonStore(path)
    second.read({})
    second.quarantine()
    corrupt = tmp_path / "data.json.corrupt"
    corrupt_1 = tmp_path / "data.json.corrupt-1"
    assert corrupt.is_file() and corrupt.read_text(encoding="utf-8") == "{one"
    assert corrupt_1.is_file() and corrupt_1.read_text(encoding="utf-8") == "{two"


def test_corrupt_state_file_quarantines_and_preserves_other_state(tmp_path):
    store = SubscriptionStore(tmp_path)
    store.update_state({"client_locale": "ru"})
    (tmp_path / "state.json").write_text("{broken", encoding="utf-8")
    assert store.load_state() == {}
    assert (tmp_path / "state.json.corrupt").is_file()
    assert store.last_state_error == "storage_corrupt"
    assert store.update_state({"chat_locale": "en"}) == {"chat_locale": "en"}


def test_oauth_corrupt_credentials_quarantine_and_revoke_removes(tmp_path):
    path = tmp_path / "credentials.json"
    path.write_text("{broken", encoding="utf-8")
    oauth = GoogleOAuth(path, FakeHttp())
    assert oauth.load() is None
    assert path.with_name("credentials.json.corrupt").is_file()
    assert oauth.status()["state"] == "needs_auth"
    path.write_text("{broken again", encoding="utf-8")
    assert oauth.revoke() is False
    assert not path.exists()


def test_google_provider_update_410_maps_to_event_not_found(tmp_path):
    provider = GoogleProvider(tmp_path, FakeHttp(json_response({}, status=410)))
    provider.oauth.save(
        {
            "client_id": "cid",
            "client_secret": "sec",
            "refresh_token": "refresh-token-1234567890",
            "access_token": "token",
            "expiry": "2099-01-01T00:00:00Z",
            "scopes": ["https://www.googleapis.com/auth/calendar"],
        }
    )
    (tmp_path / "integrations" / "google" / "settings.json").write_text(
        json.dumps({"calendar": {"id": "cal-1", "summary": "S", "timeZone": "UTC"}}),
        encoding="utf-8",
    )
    entry = make_entry()
    from hermes_subscriptions.integrations.base import EventRecord

    record = EventRecord("ev-1", entry["id"], 1, snapshot_of(entry))
    with pytest.raises(PluginError) as caught:
        provider.update_event("ev-1", record, TODAY)
    assert caught.value.code == "event_not_found"


def test_disconnect_recovers_from_expired_token_and_revoke_false(tmp_path, monkeypatch):
    service, provider, state_store = make_service(tmp_path / "expired", monkeypatch)
    service.save_subscription(
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15}
    )
    state = state_store.load()
    state["policy"]["syncOnChange"] = False
    state_store.save(state)
    service.start_sync()
    import time

    deadline = time.time() + 3
    while service.sync_status()["running"] and time.time() < deadline:
        time.sleep(0.01)
    assert len(provider.events) == 1

    def expired(sync_token=None, include_deleted=True):
        raise PluginError("google_auth_expired", status=401)

    provider.fetch_events = expired
    result = service.disconnect_google(confirm=True, remove_events=True, revoke=True)
    assert result["disconnected"] is True
    assert result["warning"] == "google_auth_expired"
    assert provider.current_calendar is None
    state = state_store.load()
    assert state["calendar"] is None and state["links"] == {}
    assert service.google_status()["connected"] is False
    assert len(service.store.load_subscriptions()) == 1

    service2, provider2, state2 = make_service(tmp_path / "keep", monkeypatch)
    service2.save_subscription(
        {"name": "Two", "amount": 5, "currency": "USD", "period": "monthly", "day": 10}
    )
    result2 = service2.disconnect_google(confirm=True, remove_events=False, revoke=False)
    assert result2["disconnected"] is True
    assert provider2.current_calendar is None
    assert state2.load()["calendar"] is None
    assert service2.google_status()["connected"] is False


def test_overview_convert_false_skips_rates_and_nulls_converted_values(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    service = Service(data_dir=tmp_path / "data", now_fn=lambda: FIXED, http_client=FakeHttp())
    service.update_config({"general": {"convert": False, "baseCurrency": "RUB"}})
    service.save_subscription(
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15}
    )
    data = service.overview()
    assert data["convert"] is False
    assert data["month"]["by_currency"] == {"USD": 10}
    assert data["month"]["total"]["value"] is None
    assert data["rates"]["error"] is None
    assert data["rates"]["rates"] == {}
    assert not (tmp_path / "data" / "cache" / "rates.json").exists()


def test_overview_upcoming_paid_uses_next_charge_month():
    entries = [
        build_subscription(
            {
                "name": "PaidNext",
                "amount": 10,
                "currency": "USD",
                "period": "monthly",
                "day": 20,
                "paid_months": ["2027-01"],
            },
            now=NOW,
            today=TODAY,
        ),
        build_subscription(
            {"name": "UnpaidNext", "amount": 5, "currency": "USD", "period": "monthly", "day": 10},
            now=NOW,
            today=TODAY,
        ),
    ]
    data = build_overview(entries, today=date(2027, 1, 5), rates={}, base="USD", days_horizon=30)
    by_name = {entry["name"]: entry for entry in data["upcoming"]}
    assert by_name["PaidNext"]["next_month"] == "2027-01"
    assert by_name["PaidNext"]["next_paid"] is True
    assert by_name["UnpaidNext"]["next_month"] == "2027-01"
    assert by_name["UnpaidNext"]["next_paid"] is False


def test_reminder_unsupported_keeps_local_days_and_uses_encoded_base(tmp_path):
    entry = make_entry(remind_days=[1, 3, 20])
    store, provider, state_store = make_env(tmp_path, [entry])
    result = sync(provider, store, state_store)
    assert result["warnings"] == [{"code": "reminder_unsupported", "params": {"name": "Streaming"}}]
    link = state_store.load()["links"][entry["id"]]
    assert link["base"]["remind_days"] == [1, 3]
    assert provider.records[link["eventId"]].snapshot["remind_days"] == [1, 3]
    assert store.get_subscription(entry["id"])["remind_days"] == [1, 3, 20]
    sync(provider, store, state_store)
    assert store.get_subscription(entry["id"])["remind_days"] == [1, 3, 20]


def test_switch_calendar_missing_target_preserves_old_events(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    before = set(provider.events)
    with pytest.raises(PluginError) as caught:
        switch_calendar(provider, store, state_store, "missing", mode="move", now=NOW, today=TODAY)
    assert caught.value.code == "calendar_not_found"
    assert set(provider.events) == before
    assert len(state_store.load()["links"]) == 1


def test_apply_changes_preserves_unrelated_entries(tmp_path):
    store = SubscriptionStore(tmp_path)
    entry_a = make_entry(name="One")
    entry_b = make_entry(name="Two", day=10)
    store.save_subscriptions([entry_a, entry_b])
    by_id = store.apply_changes(
        [],
        {entry_b["id"]: {"note": "updated"}},
        now=NOW,
        today=TODAY,
    )
    assert by_id[entry_a["id"]]["note"] == "note"
    assert by_id[entry_b["id"]]["note"] == "updated"
    entries = {item["id"]: item for item in store.load_subscriptions()}
    assert entries[entry_a["id"]]["note"] == "note"
    assert entries[entry_b["id"]]["note"] == "updated"


def test_service_health_and_overview_warn_about_corrupt_storage(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    service = Service(data_dir=tmp_path / "data", now_fn=lambda: FIXED, http_client=FakeHttp())
    service.update_config({"general": {"convert": False, "baseCurrency": "USD"}})
    (tmp_path / "data" / "subscriptions.json").write_text("{broken", encoding="utf-8")
    health = service.health()
    assert health["storage_corrupt"] is True
    data = service.overview()
    assert {"code": "storage_corrupt", "params": {}} in data["warnings"]
    diagnostics = service.diagnostics()
    assert diagnostics["storage"]["subscriptions_error"] == "storage_corrupt"
    assert "subscriptions.json.corrupt" in diagnostics["storage"]["quarantined"]
