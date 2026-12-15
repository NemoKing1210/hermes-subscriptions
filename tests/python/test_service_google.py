import json
import threading
import time
from datetime import UTC, datetime

import pytest
from fakes import FakeHttp, FakeProvider, json_response

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.models import build_subscription, snapshot_of
from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


def wait_until(predicate, timeout=3.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        if predicate():
            return True
        time.sleep(0.01)
    return False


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
    return build_subscription(payload, now="2026-12-15T10:00:00Z", today=NOW.date())


def make_service(tmp_path, monkeypatch, *, entries=(), connected=True, policy=None, http=None):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    provider = FakeProvider()
    if connected:
        provider.select_calendar("cal-1")
    service = Service(
        data_dir=tmp_path / "data",
        http_client=http,
        provider_factory=lambda _svc: provider,
        now_fn=lambda: NOW,
    )
    state_store = service._google_state_store()
    state = state_store.load()
    state["calendar"] = provider.current_calendar
    merged_policy = dict(state["policy"])
    if policy:
        merged_policy.update(policy)
    state["policy"] = merged_policy
    state_store.save(state)
    if entries:
        service.store.save_subscriptions(list(entries))
    return service, provider, state_store


def run_and_wait(service):
    service.start_sync()
    assert wait_until(lambda: not service.sync_status()["running"])
    return service.sync_status()


def test_google_status_states_and_no_secrets(tmp_path, monkeypatch):
    service, provider, _state = make_service(tmp_path, monkeypatch, connected=True)
    status = service.google_status()
    assert status["provider"] == "google"
    assert status["state"] == "ready"
    assert status["connected"] is True
    assert status["calendar"]["id"] == "cal-1"
    assert status["conflicts_count"] == 0
    assert status["needs_import_review"] is False
    assert "secret" not in json.dumps(status).lower()

    provider.current_calendar = None
    assert service.google_status()["connected"] is False

    def broken_status():
        raise PluginError("google_auth_expired", status=401)

    provider.status = broken_status
    graceful = service.google_status()
    assert graceful["connected"] is False
    assert graceful["state"] == "error"
    assert graceful["auth"]["error"] == "google_auth_expired"


def test_save_client_and_token_with_real_provider(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    http = FakeHttp(json_response({"access_token": "fresh-access", "expires_in": 3600}))
    service = Service(data_dir=tmp_path / "real", http_client=http, now_fn=lambda: NOW)

    with pytest.raises(PluginError) as bad_client:
        service.save_google_client({"json": "not json"})
    assert bad_client.value.code == "google_bad_client"

    client_payload = json.dumps({"installed": {"client_id": "cid", "client_secret": "CLIENT_SECRET"}})
    status = service.save_google_client({"json": client_payload})
    assert status["auth"]["has_client"] is True
    assert status["state"] == "needs_auth"

    with pytest.raises(PluginError) as bad_token:
        service.save_google_token(
            {
                "token": json.dumps(
                    {"refresh_token": "short", "client_id": "cid", "client_secret": "CLIENT_SECRET"}
                )
            }
        )
    assert bad_token.value.code == "google_bad_token"

    token_payload = {
        "refresh_token": "REFRESH_TOKEN_VALUE_123456",
        "client_id": "cid",
        "client_secret": "CLIENT_SECRET",
    }
    status = service.save_google_token({"token": json.dumps(token_payload)})
    assert status["state"] == "ready"
    assert status["auth"]["has_token"] is True
    status_text = json.dumps(status)
    assert "REFRESH_TOKEN_VALUE_123456" not in status_text
    assert "CLIENT_SECRET" not in status_text
    assert "fresh-access" not in status_text
    diagnostics = json.dumps(service.diagnostics())
    assert "REFRESH_TOKEN_VALUE_123456" not in diagnostics
    assert "CLIENT_SECRET" not in diagnostics
    assert "fresh-access" not in diagnostics
    assert len(http.calls) == 1


def test_google_auth_delegation_with_fake_provider(tmp_path, monkeypatch):
    service, provider, _state = make_service(tmp_path, monkeypatch, connected=False)
    saved = service.save_google_client({"json": "{}"})
    assert saved["provider"] == "google"
    assert provider.saved_client == {"json": "{}"}
    installed = service.save_google_token({"token": "abc"})
    assert installed["provider"] == "google"
    assert provider.installed_token == {"token": "abc"}
    started = service.google_auth_start()
    assert started["url"].startswith("https://")
    assert service.google_auth_status()["state"] == "pending"
    done = service.google_auth_code("code-1")
    assert done["state"] == "done"
    service.google_auth_cancel()
    assert service.google_auth_status()["state"] == "idle"
    calendars = service.google_calendars()
    assert [item["id"] for item in calendars["items"]] == ["cal-1", "cal-2"]
    with pytest.raises(PluginError) as bad:
        service.google_auth_code("   ")
    assert bad.value.code == "bad_request"


def test_calendar_select_creates_import_gate_and_clears_via_apply_or_skip(tmp_path, monkeypatch):
    service, provider, state_store = make_service(tmp_path, monkeypatch, connected=False)
    fields = snapshot_of(make_entry(name="Old", amount=5, day=10))
    fields["id"] = "orphan-import-id"
    provider.add_candidate("orphan-1", "managed", fields)
    result = service.google_change_calendar({"action": "select", "calendarId": "cal-1"})
    assert result["calendar"]["id"] == "cal-1"
    assert result["needsImportReview"] is True
    assert provider.current_calendar["id"] == "cal-1"
    state = state_store.load()
    assert state["calendar"]["id"] == "cal-1"
    assert state["needsImportReview"] is True
    with pytest.raises(PluginError) as blocked:
        service.start_sync()
    assert blocked.value.code == "import_review_required"
    assert blocked.value.status == 409

    preview = service.google_import_preview(include_unmarked=True)
    assert preview["total"] == 1
    applied = service.google_import_apply({"eventIds": ["orphan-1"]})
    assert applied["imported"] == 1
    assert state_store.load()["needsImportReview"] is False
    assert service.google_status()["needs_import_review"] is False

    state = state_store.load()
    state["needsImportReview"] = True
    state_store.save(state)
    assert service.google_skip_import()["skipped"] is True
    assert state_store.load()["needsImportReview"] is False

    service_new, provider_new, state_new = make_service(tmp_path / "create", monkeypatch, connected=False)
    created = service_new.google_change_calendar({"action": "create", "summary": "New", "timeZone": "UTC"})
    assert created["calendar"]["id"] == "cal-3"
    assert provider_new.current_calendar["id"] == "cal-3"
    assert created["needsImportReview"] is False
    assert state_new.load()["calendar"]["id"] == "cal-3"
    with pytest.raises(PluginError) as bad_action:
        service.google_change_calendar({"action": "destroy"})
    assert bad_action.value.code == "bad_request"


def test_sync_on_change_debounced_and_policy_off(tmp_path, monkeypatch):
    service, provider, state_store = make_service(tmp_path / "on", monkeypatch, policy={"syncDebounceMs": 0})
    service.save_subscription(
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15}
    )
    assert wait_until(lambda: provider.insert_calls >= 1 and not service.sync_status()["running"])
    assert len(provider.events) == 1
    assert len(state_store.load()["links"]) == 1

    service2, provider2, state2 = make_service(
        tmp_path / "off",
        monkeypatch,
        policy={"syncDebounceMs": 0, "syncOnChange": False},
    )
    service2.save_subscription(
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15}
    )
    time.sleep(0.08)
    assert provider2.insert_calls == 0
    run_and_wait(service2)
    assert provider2.insert_calls == 1
    assert len(provider2.events) == 1
    assert len(state2.load()["links"]) == 1


def test_delete_creates_tombstone_and_removes_remote_event(tmp_path, monkeypatch):
    entry = make_entry()
    service, provider, state_store = make_service(
        tmp_path, monkeypatch, entries=[entry], policy={"syncDebounceMs": 0}
    )
    run_and_wait(service)
    assert len(provider.events) == 1
    service.delete_subscription(entry["id"])
    assert wait_until(lambda: provider.delete_calls >= 1 and not service.sync_status()["running"])
    assert provider.events == {}
    state = state_store.load()
    assert state["links"] == {}
    assert state["tombstones"] == []
    assert service.store.load_subscriptions() == []


def test_freeze_removes_remote_event(tmp_path, monkeypatch):
    entry = make_entry()
    service, provider, state_store = make_service(
        tmp_path, monkeypatch, entries=[entry], policy={"syncDebounceMs": 0}
    )
    run_and_wait(service)
    assert len(provider.events) == 1
    service.freeze_subscription(entry["id"], True)
    assert wait_until(lambda: provider.delete_calls >= 1 and not service.sync_status()["running"])
    assert provider.events == {}
    assert state_store.load()["links"] == {}
    assert service.store.get_subscription(entry["id"])["frozen"] is True


def test_sync_status_cancel_and_rerun_coalescing(tmp_path, monkeypatch):
    service, provider, _state = make_service(tmp_path / "status", monkeypatch)
    initial = service.sync_status()
    assert initial["running"] is False
    assert initial["phase"] == "idle"
    for key in (
        "total",
        "processed",
        "created",
        "updated",
        "deleted",
        "pulled",
        "conflicts",
        "warnings",
        "started_at",
        "finished_at",
        "error",
        "cancel_requested",
        "rerun_requested",
    ):
        assert key in initial

    gate = threading.Event()
    original_insert = provider.insert_event

    def slow_insert(record, today):
        gate.wait(2)
        return original_insert(record, today)

    provider.insert_event = slow_insert
    service.store.save_subscriptions([make_entry()])
    service.start_sync()
    assert wait_until(lambda: service.sync_status()["running"])
    second = service.start_sync()
    assert second["rerun_requested"] is True
    gate.set()
    assert wait_until(lambda: not service.sync_status()["running"])
    assert len(provider.events) == 1
    assert provider.insert_calls == 1
    assert service.sync_status()["error"] is None

    service2, provider2, _state2 = make_service(tmp_path / "cancel", monkeypatch)
    service2.store.save_subscriptions([make_entry()])
    fetch_gate = threading.Event()
    original_fetch = provider2.fetch_events

    def slow_fetch(sync_token=None, include_deleted=True):
        fetch_gate.wait(2)
        return original_fetch(sync_token, include_deleted)

    provider2.fetch_events = slow_fetch
    service2.start_sync()
    assert wait_until(lambda: service2.sync_status()["running"])
    cancelled = service2.cancel_sync()
    assert cancelled["cancel_requested"] is True
    fetch_gate.set()
    assert wait_until(lambda: not service2.sync_status()["running"])
    status = service2.sync_status()
    assert status["error"] == "sync_cancelled"
    assert provider2.insert_calls == 0


def test_conflicts_list_resolve_and_stale(tmp_path, monkeypatch):
    entry = make_entry()
    service, provider, state_store = make_service(
        tmp_path, monkeypatch, entries=[entry], policy={"syncOnChange": False}
    )
    run_and_wait(service)
    event_id = state_store.load()["links"][entry["id"]]["eventId"]
    service.store.upsert_subscription({"id": entry["id"], "note": "local"})
    provider.set_remote_snapshot(event_id, snapshot_of(make_entry(note="remote")))
    assert service.start_sync()["running"] is True
    assert wait_until(lambda: not service.sync_status()["running"])
    conflicts = service.google_conflicts()
    assert len(conflicts["items"]) == 1
    conflict = conflicts["items"][0]
    assert conflict["kind"] == "field_conflict"

    with pytest.raises(PluginError) as stale:
        service.resolve_google_conflict(conflict["id"], {"version": 999, "choices": {"note": "local"}})
    assert stale.value.code == "conflict_stale"

    resolved = service.resolve_google_conflict(
        conflict["id"], {"version": conflict["version"], "choices": {"note": "local"}}
    )
    assert resolved["resolved"] == conflict["id"]
    assert resolved["conflicts"] == []
    assert service.google_conflicts()["items"] == []
    current = service.store.get_subscription(entry["id"])
    assert current["note"] == "local"
    assert provider.records[event_id].snapshot["note"] == "local"
    assert state_store.load()["links"][entry["id"]]["base"]["note"] == "local"


def test_disconnect_confirmation_remove_events_and_leave_events(tmp_path, monkeypatch):
    entry = make_entry()
    service, provider, state_store = make_service(tmp_path / "remove", monkeypatch, entries=[entry])
    run_and_wait(service)
    event_id = state_store.load()["links"][entry["id"]]["eventId"]
    with pytest.raises(PluginError) as confirm:
        service.disconnect_google(confirm=False)
    assert confirm.value.code == "bad_request"
    result = service.disconnect_google(confirm=True, remove_events=True, revoke=True)
    assert result["disconnected"] is True
    assert result["deleted"] == 1
    assert provider.events == {}
    assert event_id not in provider.records
    assert provider.current_calendar is None
    state = state_store.load()
    assert state["calendar"] is None
    assert state["links"] == {}
    assert state["conflicts"] == []
    assert state["needsImportReview"] is False
    assert len(service.store.load_subscriptions()) == 1
    assert service.google_status()["connected"] is False

    entry2 = make_entry()
    service2, provider2, state2 = make_service(tmp_path / "leave", monkeypatch, entries=[entry2])
    run_and_wait(service2)
    assert len(provider2.events) == 1
    keep = service2.disconnect_google(confirm=True, remove_events=False, revoke=True)
    assert keep["deleted"] == 0
    assert len(provider2.events) == 1
    assert len(service2.store.load_subscriptions()) == 1
    assert state2.load()["links"] == {}


def test_update_google_policy_validates_and_persists(tmp_path, monkeypatch):
    service, _provider, state_store = make_service(tmp_path, monkeypatch, connected=False)
    policy = service.update_google_policy(
        {"conflictPolicy": "local", "syncOnChange": False, "autoSync": "daily", "syncDebounceMs": 0}
    )
    assert policy["conflictPolicy"] == "local"
    assert policy["syncOnChange"] is False
    assert policy["autoSync"] == "daily"
    assert policy["syncDebounceMs"] == 0
    assert state_store.load()["policy"] == policy
    for bad in (
        {"conflictPolicy": "bogus"},
        {"syncOnChange": "yes"},
        {"autoSync": "hourly"},
        {"syncDebounceMs": "soon"},
    ):
        with pytest.raises(PluginError) as caught:
            service.update_google_policy(bad)
        assert caught.value.code == "bad_request"
