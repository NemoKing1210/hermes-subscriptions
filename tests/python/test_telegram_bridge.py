import json

import pytest

from hermes_subscriptions.errors import PluginError, error
from hermes_subscriptions.telegram import (
    JOB_NAME,
    SCRIPT_NAME,
    HermesTelegramBridge,
)


class FakeCronApi:
    def __init__(self):
        self.jobs = {}
        self.created = []
        self.updated = []
        self.resumed = []
        self.removed = []
        self._next = 1

    def list_jobs(self):
        return [dict(job) for job in self.jobs.values()]

    def create_job(self, **kwargs):
        job_id = f"job-{self._next}"
        self._next += 1
        job = {
            "id": job_id,
            "name": kwargs["name"],
            "schedule": {"kind": "cron", "expr": kwargs["schedule"]},
            "schedule_display": kwargs["schedule"],
            "deliver": kwargs["deliver"],
            "script": kwargs["script"],
            "no_agent": kwargs.get("no_agent"),
            "enabled": True,
            "state": "scheduled",
            "next_run_at": "2026-12-16T09:30:00+03:00",
            "last_run_at": None,
            "last_status": None,
            "last_error": None,
            "last_delivery_error": None,
            "failure_streak": 0,
        }
        self.jobs[job_id] = job
        self.created.append(kwargs)
        return dict(job)

    def update_job(self, job_id, updates):
        self.updated.append((job_id, dict(updates)))
        job = self.jobs[job_id]
        job.update(updates)
        if isinstance(updates.get("schedule"), str):
            job["schedule"] = {"kind": "cron", "expr": updates["schedule"]}
            job["schedule_display"] = updates["schedule"]
        return dict(job)

    def resume_job(self, job_id):
        self.resumed.append(job_id)
        job = self.jobs[job_id]
        job.update({"enabled": True, "state": "scheduled"})
        return dict(job)

    def remove_job(self, job_id):
        self.removed.append(job_id)
        return self.jobs.pop(job_id, None) is not None


def make_bridge(tmp_path, cron=None, sender=None):
    return HermesTelegramBridge(
        hermes_home=tmp_path,
        plugin_root=tmp_path / "plugin",
        cron_api=cron if cron is not None else FakeCronApi(),
        sender=sender,
    )


def test_sync_job_writes_script_and_creates_no_agent_cron_job(tmp_path):
    cron = FakeCronApi()
    bridge = make_bridge(tmp_path, cron)
    job = bridge.sync_job("09:30", "telegram:42")
    assert job["id"] == "job-1"
    assert job["deliver"] == "telegram:42"
    assert len(cron.created) == 1
    created = cron.created[0]
    assert created["schedule"] == "30 9 * * *"
    assert created["deliver"] == "telegram:42"
    assert created["script"] == SCRIPT_NAME
    assert created["no_agent"] is True
    assert created["name"] == JOB_NAME
    script = tmp_path / "scripts" / SCRIPT_NAME
    assert script.is_file()
    text = script.read_text(encoding="utf-8")
    assert "notifications_cli" in text
    assert repr(str((tmp_path / "plugin" / "dashboard").resolve())) in text


def test_sync_job_updates_existing_job_resumes_it_and_dedupes(tmp_path):
    cron = FakeCronApi()
    first = cron.create_job(
        prompt="",
        schedule="0 9 * * *",
        name=JOB_NAME,
        deliver="telegram",
        script=SCRIPT_NAME,
        no_agent=True,
    )
    cron.jobs[first["id"]]["enabled"] = False
    cron.jobs[first["id"]]["state"] = "paused"
    duplicate = cron.create_job(
        prompt="",
        schedule="0 9 * * *",
        name=JOB_NAME,
        deliver="telegram",
        script=SCRIPT_NAME,
        no_agent=True,
    )
    cron.created.clear()
    bridge = make_bridge(tmp_path, cron)
    job = bridge.sync_job("21:15", "telegram:7")
    assert job["id"] == first["id"]
    assert cron.created == []
    assert cron.updated[-1][0] == first["id"]
    updates = cron.updated[-1][1]
    assert updates["schedule"] == "15 21 * * *"
    assert updates["deliver"] == "telegram:7"
    assert updates["no_agent"] is True
    assert cron.resumed == [first["id"]]
    assert duplicate["id"] in cron.removed
    assert job["enabled"] is True


def test_remove_job_removes_matching_jobs_and_script(tmp_path):
    cron = FakeCronApi()
    bridge = make_bridge(tmp_path, cron)
    bridge.sync_job("09:00", "telegram")
    script = tmp_path / "scripts" / SCRIPT_NAME
    assert script.is_file()
    assert bridge.remove_job() is True
    assert len(cron.removed) == 1
    assert not script.exists()
    assert bridge.remove_job() is False


def test_targets_and_gateway_status_read_hermes_files(tmp_path):
    (tmp_path / "channel_directory.json").write_text(
        json.dumps(
            {
                "platforms": {
                    "telegram": [
                        {"id": "1144568245", "name": "Me", "type": "dm", "thread_id": None},
                        {"id": "-100123", "name": "Chat", "type": "group", "thread_id": 7},
                    ],
                    "discord": [{"id": "999", "name": "Discord chat", "type": "channel"}],
                }
            }
        ),
        encoding="utf-8",
    )
    (tmp_path / "gateway_state.json").write_text(
        json.dumps(
            {
                "gateway_state": "running",
                "platforms": {"telegram": {"state": "connected"}},
            }
        ),
        encoding="utf-8",
    )
    bridge = make_bridge(tmp_path)
    assert bridge.targets() == [
        {"id": "telegram:1144568245", "name": "Me", "type": "dm", "platform": "telegram"},
        {"id": "telegram:-100123:7", "name": "Chat", "type": "group", "platform": "telegram"},
        {"id": "discord:999", "name": "Discord chat", "type": "channel", "platform": "discord"},
    ]
    gateway = bridge.gateway()
    assert gateway["connected"] is True
    assert gateway["state"] == "connected"
    assert gateway["running"] is True


def test_status_reports_job_and_unavailable_cron(tmp_path, monkeypatch):
    cron = FakeCronApi()
    bridge = make_bridge(tmp_path, cron)
    bridge.sync_job("09:00", "telegram")
    status = bridge.status()
    assert status["available"] is True
    assert status["script"] == SCRIPT_NAME
    assert status["job"]["id"] == "job-1"
    assert status["job"]["deliver"] == "telegram"

    def fail(_home):
        raise error("telegram_unavailable", status=503)

    monkeypatch.setattr("hermes_subscriptions.telegram._load_real_cron_api", fail)
    broken = HermesTelegramBridge(hermes_home=tmp_path, plugin_root=tmp_path / "plugin")
    status = broken.status()
    assert status["available"] is False
    assert status["job"] is None
    with pytest.raises(PluginError) as caught:
        broken.sync_job("09:00", "telegram")
    assert caught.value.code == "telegram_unavailable"


def test_send_uses_injected_sender_and_reports_errors(tmp_path):
    sent = []

    def sender(target, message):
        sent.append((target, message))
        return {"success": True, "platform": "telegram"}

    bridge = make_bridge(tmp_path, sender=sender)
    result = bridge.send("telegram:42", "hello")
    assert result == {"ok": True}
    assert sent == [("telegram:42", "hello")]

    def failing(_target, _message):
        return {"error": "bad token"}

    broken = make_bridge(tmp_path, sender=failing)
    with pytest.raises(PluginError) as caught:
        broken.send("telegram", "hello")
    assert caught.value.code == "telegram_failed"


def test_weekly_schedule_expression_from_bridge(tmp_path):
    cron = FakeCronApi()
    bridge = make_bridge(tmp_path, cron)
    job = bridge.sync_job("09:30", "telegram:42", schedule="weekly", weekday=4)
    assert job["id"] == "job-1"
    assert cron.created[0]["schedule"] == "30 9 * * 5"


def test_sync_job_wraps_cron_store_failures_as_telegram_failed(tmp_path):
    cron = FakeCronApi()

    def broken_list():
        raise OSError("cron store unavailable")

    cron.list_jobs = broken_list
    bridge = make_bridge(tmp_path, cron)
    with pytest.raises(PluginError) as caught:
        bridge.sync_job("09:00", "telegram")
    assert caught.value.code == "telegram_failed"


def test_status_reports_why_cron_is_unavailable(tmp_path, monkeypatch):
    def fail(_home):
        raise error("telegram_unavailable", status=503, reason="No module named cron")

    monkeypatch.setattr("hermes_subscriptions.telegram._load_real_cron_api", fail)
    bridge = HermesTelegramBridge(hermes_home=tmp_path, plugin_root=tmp_path / "plugin")
    status = bridge.status()
    assert status["available"] is False
    assert status["error"] == {
        "code": "telegram_unavailable",
        "params": {"reason": "No module named cron"},
    }


def test_send_failure_includes_reason(tmp_path):
    def sender(_target, _message):
        return {"error": "chat not found"}

    bridge = make_bridge(tmp_path, sender=sender)
    with pytest.raises(PluginError) as caught:
        bridge.send("telegram:42", "hello")
    assert caught.value.code == "telegram_failed"
    assert caught.value.params["reason"] == "chat not found"
