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


def test_add_positional_flags_and_defaults(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    added = service.chat_reply("add Command Code GOAT 20 USD monthly 10", "en")
    assert "Added" in added and "Command Code GOAT" in added and "20 USD" in added
    created = next(entry for entry in service.list_subscriptions() if entry["name"] == "Command Code GOAT")
    assert created["amount"] == 20
    assert created["currency"] == "USD"
    assert created["period"] == "monthly"
    assert created["day"] == 10

    flags = service.chat_reply(
        'add amount=15 currency=EUR period=yearly day=5 month=3 name="Music Box"', "en"
    )
    assert "Music Box" in flags
    music = next(entry for entry in service.list_subscriptions() if entry["name"] == "Music Box")
    assert (music["amount"], music["currency"], music["period"], music["day"], music["month"]) == (
        15,
        "EUR",
        "yearly",
        5,
        3,
    )

    minimal = service.chat_reply("add Minimal", "en")
    assert "Minimal" in minimal
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Minimal")
    assert entry["currency"] == "RUB"
    assert entry["day"] == 15
    assert entry["period"] == "monthly"
    assert "amount" not in entry

    duplicate = service.chat_reply("add Minimal", "en")
    assert "already exists" in duplicate


def test_list_command_and_russian_alias(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    listing = service.chat_reply("list", "en")
    assert "Subscriptions (2):" in listing
    assert "Streaming" in listing and "Cloud" in listing
    ru_listing = service.chat_reply("список", "ru")
    assert "Streaming" in ru_listing


def test_edit_rename_collision_and_period_change(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    updated = service.chat_reply("edit Streaming amount=12", "en")
    assert "Streaming" in updated
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Streaming")
    assert entry["amount"] == 12

    yearly = service.chat_reply('edit "Streaming" period=yearly', "en")
    assert "Streaming" in yearly
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Streaming")
    assert entry["day"] == 15
    assert entry["month"] == 12

    collision = service.chat_reply("edit Streaming name=Cloud", "en")
    assert "already exists" in collision and "Cloud" in collision

    hint = service.chat_reply("edit Streaming", "en")
    assert "field=value" in hint


def test_delete_ambiguity_and_not_found(tmp_path, monkeypatch):
    service = make_service(
        tmp_path,
        monkeypatch,
        [
            {"name": "Cloud", "period": "monthly", "day": 1},
            {"name": "Cloud Pro", "period": "monthly", "day": 2},
        ],
    )
    ambiguous = service.chat_reply("delete clou", "en")
    assert "Cloud" in ambiguous and "Cloud Pro" in ambiguous
    removed = service.chat_reply("delete cloud pro", "en")
    assert "Deleted Cloud Pro" in removed
    missing = service.chat_reply("delete nothing-here", "en")
    assert "nothing-here" in missing


def test_paid_unpaid_and_freeze_commands(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    paid = service.chat_reply("paid Streaming 2026-12", "en")
    assert "paid" in paid and "2026-12" in paid
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Streaming")
    assert "2026-12" in entry["paid_months"]

    unpaid = service.chat_reply("unpaid Streaming 2026-12", "en")
    assert "unpaid" in unpaid
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Streaming")
    assert "2026-12" not in entry.get("paid_months", [])

    frozen = service.chat_reply("freeze Streaming note=paused", "en")
    assert "frozen" in frozen
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Streaming")
    assert entry["frozen"] is True and entry["frozen_note"] == "paused"

    unfrozen_ru = service.chat_reply("разморозить Streaming", "ru")
    assert "Streaming" in unfrozen_ru
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Streaming")
    assert entry["frozen"] is False


def test_invalid_add_field_returns_localized_error(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    result = service.chat_reply("add Broken 10 USD monthly 99", "ru")
    assert "день" in result.lower() or "Day" in result


def test_help_command_lists_subcommands_localized(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    english = service.chat_reply("help", "en")
    assert "Commands:" in english
    assert "list" in english and "paid" in english and "freeze" in english
    russian = service.chat_reply("помощь", "ru")
    assert "Команды:" in russian
    assert russian != english


def test_period_alias_works_in_flags(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    added = service.chat_reply("add Box amount=5 period=ежемесячно day=3", "en")
    assert "Box" in added
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Box")
    assert entry["period"] == "monthly"

    edited = service.chat_reply("edit Box period=annual", "en")
    assert "Box" in edited
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Box")
    assert entry["period"] == "yearly"
    assert entry["month"] == 12


def test_chat_add_uses_configured_default_remind_days(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    service.update_config({"general": {"defaultRemindDays": [5]}})
    service.chat_reply("add Configured", "en")
    entry = next(item for item in service.list_subscriptions() if item["name"] == "Configured")
    assert entry["remind_days"] == [5]


def test_paid_bulk_marks_and_clears_all_matching_month(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    paid = service.chat_reply("paid all 2026-12", "en")
    assert "2" in paid and "2026-12" in paid
    assert all("2026-12" in entry.get("paid_months", []) for entry in service.list_subscriptions())

    unpaid = service.chat_reply("неоплачено всё 2026-12", "ru")
    assert "2026-12" in unpaid
    assert all("2026-12" not in entry.get("paid_months", []) for entry in service.list_subscriptions())
