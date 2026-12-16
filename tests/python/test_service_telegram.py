from datetime import UTC, datetime

import plugin_api
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from hermes_subscriptions import i18n
from hermes_subscriptions.errors import PluginError, error
from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


class FakeBridge:
    def __init__(self, available=True):
        self.available = available
        self.synced = []
        self.removed = 0
        self.sent = []
        self.job = None
        self.fail_sync = None

    def status(self):
        return {
            "provider": "telegram",
            "available": self.available,
            "job": self.job,
            "targets": [{"id": "telegram:42", "name": "Me", "type": "dm"}],
            "gateway": {"connected": True, "state": "connected", "running": True},
            "script": "hermes-subscriptions-reminders.py",
        }

    def sync_job(self, time_value, target, schedule="daily", weekday=0):
        if self.fail_sync is not None:
            raise self.fail_sync
        self.synced.append((time_value, target, schedule, weekday))
        self.job = {
            "id": "job-1",
            "name": "hermes-subscriptions-telegram",
            "enabled": True,
            "state": "scheduled",
            "deliver": target,
            "next_run_at": "2026-12-16T09:00:00+03:00",
        }
        return self.job

    def remove_job(self):
        self.removed += 1
        self.job = None
        return True

    def send(self, target, message):
        self.sent.append((target, message))
        return {"ok": True}


def make_service(tmp_path, monkeypatch, bridge=None):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    return Service(
        data_dir=tmp_path / "data",
        now_fn=lambda: NOW,
        telegram_bridge=bridge or FakeBridge(),
    )


def monthly(**overrides):
    payload = {
        "name": "Netflix",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 18,
        "remind_days": [3],
    }
    payload.update(overrides)
    return payload


def test_status_merges_config_and_bridge(tmp_path, monkeypatch):
    bridge = FakeBridge()
    service = make_service(tmp_path, monkeypatch, bridge)
    service.save_subscription(monthly())
    status = service.telegram_status()
    assert status["provider"] == "telegram"
    assert status["available"] is True
    assert status["enabled"] is False
    assert status["time"] == "09:00"
    assert status["target"] == "telegram"
    assert status["targets"] == [{"id": "telegram:42", "name": "Me", "type": "dm"}]
    assert status["gateway"]["connected"] is True
    assert status["job"] is None
    assert status["today_count"] == 1


def test_update_enables_updates_and_disables_cron_job(tmp_path, monkeypatch):
    bridge = FakeBridge()
    service = make_service(tmp_path, monkeypatch, bridge)
    enabled = service.update_telegram({"enabled": True})
    assert enabled["enabled"] is True
    assert bridge.synced == [("09:00", "telegram", "daily", 0)]
    assert service.get_config()["notifications"]["telegram"]["enabled"] is True

    updated = service.update_telegram({"time": "21:15", "target": "telegram:42"})
    assert updated["time"] == "21:15"
    assert updated["target"] == "telegram:42"
    assert bridge.synced[-1] == ("21:15", "telegram:42", "daily", 0)
    assert updated["job"]["deliver"] == "telegram:42"

    disabled = service.update_telegram({"enabled": False})
    assert disabled["enabled"] is False
    assert bridge.removed == 1
    assert service.get_config()["notifications"]["telegram"]["enabled"] is False


def test_update_validates_payload_and_does_not_save_on_failure(tmp_path, monkeypatch):
    bridge = FakeBridge()
    service = make_service(tmp_path, monkeypatch, bridge)
    with pytest.raises(PluginError) as bad_time:
        service.update_telegram({"enabled": True, "time": "25:00"})
    assert bad_time.value.code == "invalid_time"
    with pytest.raises(PluginError) as bad_target:
        service.update_telegram({"target": "bad target!"})
    assert bad_target.value.code == "invalid_target"
    with pytest.raises(PluginError) as bad_flag:
        service.update_telegram({"enabled": "yes"})
    assert bad_flag.value.code == "bad_request"

    bridge.fail_sync = error("telegram_unavailable", status=503)
    with pytest.raises(PluginError) as unavailable:
        service.update_telegram({"enabled": True})
    assert unavailable.value.code == "telegram_unavailable"
    assert service.get_config()["notifications"]["telegram"]["enabled"] is False


def test_disable_succeeds_when_bridge_is_unavailable(tmp_path, monkeypatch):
    bridge = FakeBridge()

    def fail_remove():
        raise error("telegram_unavailable", status=503)

    bridge.remove_job = fail_remove
    service = make_service(tmp_path, monkeypatch, bridge)
    service.update_config({"notifications": {"telegram": {"enabled": True}}})
    result = service.update_telegram({"enabled": False})
    assert result["enabled"] is False


def test_send_test_uses_active_locale_and_target(tmp_path, monkeypatch):
    bridge = FakeBridge()
    service = make_service(tmp_path, monkeypatch, bridge)
    service.update_telegram({"target": "telegram:42"})
    service.set_client_locale("ru")
    assert service.send_telegram_test() == {"ok": True}
    assert bridge.sent == [("telegram:42", i18n.translate("notify_test_message", "ru"))]


def make_client(tmp_path, monkeypatch, bridge=None):
    service = make_service(tmp_path, monkeypatch, bridge)
    monkeypatch.setattr(plugin_api, "get_service", lambda: service)
    app = FastAPI()
    app.include_router(plugin_api.router)
    return TestClient(app), service


def test_telegram_routes(tmp_path, monkeypatch):
    bridge = FakeBridge()
    client, _service = make_client(tmp_path, monkeypatch, bridge)
    status = client.get("/integrations/telegram")
    assert status.status_code == 200
    assert status.json()["enabled"] is False
    updated = client.post("/integrations/telegram", json={"enabled": True, "time": "08:30"})
    assert updated.status_code == 200
    assert updated.json()["enabled"] is True
    assert updated.json()["job"]["id"] == "job-1"
    assert bridge.synced == [("08:30", "telegram", "daily", 0)]
    bad = client.post("/integrations/telegram", json={"time": "8:30"})
    assert bad.status_code == 400
    assert bad.json()["code"] == "invalid_time"
    tested = client.post("/integrations/telegram/test", json={})
    assert tested.status_code == 200
    assert tested.json() == {"ok": True}
    listing = client.get("/integrations")
    assert listing.status_code == 200
    assert any(item["provider"] == "telegram" for item in listing.json()["items"])


def test_status_includes_localized_digest_preview(tmp_path, monkeypatch):
    bridge = FakeBridge()
    service = make_service(tmp_path, monkeypatch, bridge)
    service.save_subscription(monthly())
    status = service.telegram_status()
    assert "Netflix" in status["preview"]
    assert status["preview"].splitlines()[0] == i18n.translate("chat.upcoming_header", "en")

    service.store.update_state({"client_locale": "ru"})
    russian = service.telegram_status()
    assert russian["preview"].splitlines()[0] == i18n.translate("chat.upcoming_header", "ru")
    assert "Netflix" in russian["preview"]

    empty = make_service(tmp_path / "empty", monkeypatch, FakeBridge())
    assert empty.telegram_status()["preview"] == ""


def test_update_schedule_weekday_remind_day_and_validation(tmp_path, monkeypatch):
    bridge = FakeBridge()
    service = make_service(tmp_path, monkeypatch, bridge)
    service.save_subscription(monthly(day=15, remind_days=[3]))
    updated = service.update_telegram(
        {"enabled": True, "schedule": "weekly", "weekday": 4, "remind_on_day": False}
    )
    assert updated["schedule"] == "weekly"
    assert updated["weekday"] == 4
    assert updated["remind_on_day"] is False
    assert bridge.synced[-1] == ("09:00", "telegram", "weekly", 4)
    assert updated["today_count"] == 0
    assert "Netflix" not in updated["preview"]
    config = service.get_config()["notifications"]
    assert config["schedule"] == "weekly"
    assert config["weekday"] == 4
    assert config["remind_on_day"] is False

    for payload, field in (
        ({"schedule": "hourly"}, "schedule"),
        ({"weekday": 7}, "weekday"),
        ({"weekday": "1"}, "weekday"),
        ({"remind_on_day": "yes"}, "remind_on_day"),
    ):
        with pytest.raises(PluginError) as caught:
            service.update_telegram(payload)
        assert caught.value.code == "bad_request"
        assert caught.value.params["field"] == field
