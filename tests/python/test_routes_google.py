import time
from datetime import UTC, datetime

import plugin_api
from fakes import FakeProvider
from fastapi import FastAPI
from fastapi.testclient import TestClient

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


def make_client(tmp_path, monkeypatch, *, connected=True, entries=(), policy=None):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    provider = FakeProvider()
    if connected:
        provider.select_calendar("cal-1")
    service = Service(
        data_dir=tmp_path / "data",
        provider_factory=lambda _svc: provider,
        now_fn=lambda: NOW,
    )
    state_store = service._google_state_store()
    state = state_store.load()
    state["calendar"] = provider.current_calendar
    if policy:
        state["policy"].update(policy)
    state_store.save(state)
    if entries:
        service.store.save_subscriptions(list(entries))
    monkeypatch.setattr(plugin_api, "get_service", lambda: service)
    app = FastAPI()
    app.include_router(plugin_api.router)
    return TestClient(app), service, provider, state_store


def test_integration_status_client_token_auth_and_calendar_routes(tmp_path, monkeypatch):
    client, _service, provider, _state = make_client(tmp_path, monkeypatch, connected=False)
    listing = client.get("/integrations")
    assert listing.status_code == 200
    assert listing.json()["items"][0]["provider"] == "google"
    status = client.get("/integrations/google")
    assert status.status_code == 200
    assert status.json()["provider"] == "google"
    assert status.json()["connected"] is False

    assert client.post("/integrations/google/client", json={"json": "{}"}).status_code == 200
    assert provider.saved_client == {"json": "{}"}
    assert client.post("/integrations/google/token", json={"token": "abc"}).status_code == 200
    assert provider.installed_token == {"token": "abc"}

    start = client.post("/integrations/google/auth/start", json={})
    assert start.status_code == 200
    assert start.json()["url"].startswith("https://")
    assert client.get("/integrations/google/auth/status").json()["state"] == "pending"
    bad_code = client.post("/integrations/google/auth/code", json={})
    assert bad_code.status_code == 400
    assert bad_code.json()["code"] == "bad_request"
    code = client.post("/integrations/google/auth/code", json={"code": "abc"})
    assert code.status_code == 200
    assert code.json()["state"] == "done"
    assert client.post("/integrations/google/auth/cancel", json={}).status_code == 200

    calendars = client.get("/integrations/google/calendars")
    assert calendars.status_code == 200
    assert [item["id"] for item in calendars.json()["items"]] == ["cal-1", "cal-2"]
    selected = client.post("/integrations/google/calendar", json={"action": "select", "calendarId": "cal-2"})
    assert selected.status_code == 200
    assert selected.json()["calendar"]["id"] == "cal-2"
    assert selected.json()["needsImportReview"] is False
    bad_calendar = client.post("/integrations/google/calendar", json={"action": "select"})
    assert bad_calendar.status_code == 400
    assert bad_calendar.json()["code"] == "bad_request"


def test_import_sync_conflicts_and_disconnect_routes(tmp_path, monkeypatch):
    client, service, provider, state_store = make_client(
        tmp_path, monkeypatch, connected=False, policy={"syncDebounceMs": 0}
    )
    fields = snapshot_of(make_entry(name="Old", amount=5, day=10))
    fields["id"] = "orphan-import-id"
    provider.add_candidate("orphan-1", "managed", fields)
    selected = client.post("/integrations/google/calendar", json={"action": "select", "calendarId": "cal-1"})
    assert selected.status_code == 200
    assert selected.json()["needsImportReview"] is True
    blocked = client.post("/integrations/google/sync", json={})
    assert blocked.status_code == 409
    assert blocked.json()["code"] == "import_review_required"

    preview = client.post("/integrations/google/import/preview", json={"includeUnmarked": True})
    assert preview.status_code == 200
    assert preview.json()["total"] == 1
    applied = client.post("/integrations/google/import/apply", json={"eventIds": ["orphan-1"]})
    assert applied.status_code == 200
    assert applied.json()["imported"] == 1
    assert state_store.load()["needsImportReview"] is False

    started = client.post("/integrations/google/sync", json={})
    assert started.status_code == 200
    assert started.json()["running"] is True
    assert wait_until(lambda: not service.sync_status()["running"])
    status = client.get("/integrations/google/sync/status")
    assert status.status_code == 200
    assert status.json()["running"] is False
    assert client.post("/integrations/google/sync/cancel", json={}).status_code == 200

    conflicts = client.get("/integrations/google/conflicts")
    assert conflicts.status_code == 200
    assert isinstance(conflicts.json()["items"], list)
    missing = client.post("/integrations/google/conflicts/nope/resolve", json={"version": 1})
    assert missing.status_code == 404
    assert missing.json()["code"] == "conflict_not_found"

    skip = client.post("/integrations/google/import/skip", json={})
    assert skip.status_code == 200
    assert skip.json()["skipped"] is True

    denied = client.post("/integrations/google/disconnect", json={})
    assert denied.status_code == 400
    assert denied.json()["code"] == "bad_request"
    disconnected = client.post(
        "/integrations/google/disconnect",
        json={"confirm": True, "removeEvents": False, "revoke": True},
    )
    assert disconnected.status_code == 200
    assert disconnected.json()["disconnected"] is True
    assert provider.current_calendar is None
    assert len(service.store.load_subscriptions()) == 1


def test_policy_route_validates_and_saves(tmp_path, monkeypatch):
    client, _service, _provider, state_store = make_client(tmp_path, monkeypatch, connected=False)
    response = client.post(
        "/integrations/google/policy",
        json={"conflictPolicy": "remote", "syncOnChange": True, "autoSync": "weekly"},
    )
    assert response.status_code == 200
    assert response.json()["conflictPolicy"] == "remote"
    assert state_store.load()["policy"]["autoSync"] == "weekly"
    bad = client.post("/integrations/google/policy", json={"conflictPolicy": "nope"})
    assert bad.status_code == 400
    assert bad.json()["code"] == "bad_request"
