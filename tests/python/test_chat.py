import importlib.util
import json
import time
from datetime import UTC, datetime
from pathlib import Path

from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)
ROOT = Path(__file__).resolve().parents[2]


def make_service(tmp_path, monkeypatch, entries=()):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    data_dir = tmp_path / "data"
    service = Service(data_dir=data_dir, now_fn=lambda: NOW)
    service.update_config({"general": {"baseCurrency": "RUB"}})
    rates = data_dir / "cache" / "rates.json"
    rates.parent.mkdir(parents=True, exist_ok=True)
    rates.write_text(
        json.dumps({"RUB": {"fetched_at": NOW.timestamp(), "date": "2026-12-15", "rates": {"USD": 90.0}}}),
        encoding="utf-8",
    )
    for payload in entries:
        service.save_subscription(payload)
    return service


def default_entries():
    return [
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15},
        {"name": "Cloud", "amount": 5, "currency": "USD", "period": "monthly", "day": 20},
    ]


def test_summary_upcoming_month_status_and_search(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    summary = service.chat_reply("", "en")
    assert "Subscriptions · 2026-12-15" in summary
    assert "15 USD" in summary
    assert "1350 RUB" in summary
    assert "Streaming" in summary
    ru_summary = service.chat_reply("", "ru")
    assert "Подписки" in ru_summary
    assert "1350 RUB" in ru_summary

    upcoming = service.chat_reply("upcoming 60", "en")
    assert "Upcoming charges" in upcoming
    assert "Streaming" in upcoming
    assert "Cloud" in upcoming
    upcoming_ru = service.chat_reply("upcoming", "ru")
    assert "Ближайшие списания" in upcoming_ru

    month = service.chat_reply("month 2026-12", "en")
    assert "Charges for 12.2026" in month
    assert "Streaming" in month
    assert "2026-12-20" in month
    month_short = service.chat_reply("month", "en")
    assert "Charges for 12.2026" in month_short

    status = service.chat_reply("status", "en")
    assert "Subscriptions: 2" in status
    assert "Frozen: 0" in status
    assert "No calendar is connected." in status

    search = service.chat_reply("stream", "en")
    assert "Matches" in search
    assert "Streaming" in search
    assert "Cloud" not in search
    no_match = service.chat_reply("nothing-here", "en")
    assert "No subscriptions matched." in no_match


def test_lang_switch_and_unsupported(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    result = service.chat_reply("lang ru", "en")
    assert result == "Язык чата: ru."
    assert service.chat_reply("", "en").startswith("Подписки")
    unsupported = service.chat_reply("lang zz", "en")
    assert "zz" in unsupported and "не поддерживается" in unsupported


def test_sync_when_not_connected_returns_localized_error(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    assert service.chat_reply("sync", "en") == "Google Calendar is not connected."
    assert "не подключён" in service.chat_reply("sync", "ru")


def test_plugin_entry_point_delegates_to_service(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    data_dir = tmp_path / "plugin-data" / "hermes-subscriptions"
    data_dir.mkdir(parents=True)
    rates = data_dir / "cache" / "rates.json"
    rates.parent.mkdir(parents=True)
    rates.write_text(
        json.dumps(
            {
                "USD": {
                    "fetched_at": time.time(),
                    "date": "2026-12-15",
                    "rates": {"USD": 1.0, "RUB": 90.0},
                }
            }
        ),
        encoding="utf-8",
    )
    spec = importlib.util.spec_from_file_location("subscriptions_root", ROOT / "__init__.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    output = module.handle_subscriptions("")
    assert "Subscriptions" in output
