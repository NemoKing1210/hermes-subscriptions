from datetime import UTC, datetime

from hermes_subscriptions.auto_sync import auto_sync_due
from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


class FakeProvider:
    def __init__(self, connected=True):
        self.connected = connected

    def status(self):
        return {"connected": self.connected, "state": "ready" if self.connected else "needs_auth"}


def test_auto_sync_due_intervals():
    assert auto_sync_due("off", None, NOW) is False
    assert auto_sync_due("6h", None, NOW) is True
    assert auto_sync_due("6h", "2026-12-15T07:00:00Z", NOW) is False
    assert auto_sync_due("6h", "2026-12-15T04:00:00Z", NOW) is True
    assert auto_sync_due("daily", "2026-12-14T09:59:59Z", NOW) is True
    assert auto_sync_due("weekly", "2026-12-01T00:00:00Z", NOW) is True
    assert auto_sync_due("weekly", "2026-12-10T00:00:00Z", NOW) is False
    assert auto_sync_due("daily", "not-a-date", NOW) is True


def test_service_maybe_run_scheduled_sync(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    provider = FakeProvider(True)
    service = Service(
        data_dir=tmp_path / "data", now_fn=lambda: NOW, provider_factory=lambda _service: provider
    )
    calls = []
    service.start_sync = lambda force_full=False: calls.append(force_full) or {"running": True}
    state_store = service._google_state_store()
    state = state_store.load()
    state["policy"] = {**(state.get("policy") or {}), "autoSync": "daily"}
    state["lastSync"] = {"at": "2026-12-14T09:00:00Z"}
    state_store.save(state)
    assert service.maybe_run_scheduled_sync(NOW) is True
    assert calls == [False]

    calls.clear()
    state = state_store.load()
    state["lastSync"] = {"at": "2026-12-15T09:30:00Z"}
    state_store.save(state)
    assert service.maybe_run_scheduled_sync(NOW) is False
    assert calls == []

    state["lastSync"] = {"at": "2026-12-14T09:00:00Z"}
    state["policy"]["autoSync"] = "off"
    state_store.save(state)
    assert service.maybe_run_scheduled_sync(NOW) is False

    state = state_store.load()
    state["policy"]["autoSync"] = "daily"
    state["needsImportReview"] = True
    state_store.save(state)
    assert service.maybe_run_scheduled_sync(NOW) is False

    state["needsImportReview"] = False
    state_store.save(state)
    provider.connected = False
    assert service.maybe_run_scheduled_sync(NOW) is False


def test_auto_sync_worker_starts_and_stops(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    service = Service(data_dir=tmp_path / "data", now_fn=lambda: NOW, auto_sync_interval=0.05)
    calls = []
    service.maybe_run_scheduled_sync = lambda: calls.append(True) or False
    service.start_auto_sync_worker()
    thread = service._auto_sync_thread
    assert thread is not None and thread.daemon is True
    import time

    deadline = time.monotonic() + 2
    while not calls and time.monotonic() < deadline:
        time.sleep(0.02)
    assert calls
    service.stop_auto_sync_worker()
    assert not thread.is_alive()
