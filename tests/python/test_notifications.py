from datetime import date

from hermes_subscriptions import config as config_module
from hermes_subscriptions import i18n, notifications


def entry(**overrides):
    payload = {
        "id": "sub-1",
        "name": "Netflix",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 18,
        "remind_days": [3, 1],
        "paid_months": [],
        "frozen": False,
    }
    payload.update(overrides)
    return payload


def test_config_has_telegram_notifications_defaults():
    assert config_module.CONFIG_VERSION == 3
    assert config_module.DEFAULT_CONFIG["notifications"]["schedule"] == "daily"
    assert config_module.DEFAULT_CONFIG["notifications"]["weekday"] == 0
    assert config_module.DEFAULT_CONFIG["notifications"]["remind_on_day"] is True
    assert config_module.DEFAULT_CONFIG["notifications"]["telegram"] == {
        "enabled": False,
        "time": "09:00",
        "target": "telegram",
    }
    assert config_module.normalize_config({}) == config_module.DEFAULT_CONFIG


def test_config_normalizes_notification_values_tolerantly():
    config = config_module.normalize_config(
        {
            "notifications": {
                "telegram": {
                    "enabled": "yes",
                    "time": "9:5",
                    "target": "not a target",
                }
            }
        }
    )
    assert config["notifications"]["telegram"] == {
        "enabled": False,
        "time": "09:00",
        "target": "telegram",
    }
    valid = config_module.normalize_config(
        {
            "notifications": {
                "telegram": {
                    "enabled": True,
                    "time": "21:45",
                    "target": "telegram:42",
                }
            }
        }
    )
    assert valid["notifications"]["telegram"] == {
        "enabled": True,
        "time": "21:45",
        "target": "telegram:42",
    }


def test_reminder_message_collects_relative_days_and_charge_day():
    today = date(2026, 12, 15)
    entries = [
        entry(),
        entry(id="sub-2", name="Cloud", day=15, remind_days=[3]),
        entry(id="sub-3", name="Later", day=25, remind_days=[3]),
    ]
    reminders = notifications.collect_reminders(entries, today)
    assert [(item["name"], item["days"], item["date"]) for item in reminders] == [
        ("Cloud", 0, "2026-12-15"),
        ("Netflix", 3, "2026-12-18"),
    ]
    message = notifications.reminder_message(entries, today, "en")
    assert message.splitlines()[0] == "Upcoming charges"
    assert "• today — Cloud — 10 USD" in message
    assert "• in 3 days — Netflix — 10 USD" in message


def test_reminder_message_skips_paid_and_frozen_and_is_empty_when_nothing_due():
    today = date(2026, 12, 15)
    paid = entry(paid_months=["2026-12"])
    frozen = entry(id="sub-2", name="Frozen", frozen=True, day=15)
    assert notifications.collect_reminders([paid, frozen], today) == []
    assert notifications.reminder_message([paid, frozen], today, "en") == ""
    assert notifications.reminder_message([], today, "ru") == ""


def test_reminder_message_uses_active_locale_labels():
    today = date(2026, 12, 15)
    message = notifications.reminder_message([entry(day=15)], today, "ru")
    assert i18n.translate("chat.upcoming_header", "ru") in message
    assert i18n.translate("labels.today", "ru") in message
    assert "Netflix" in message


def test_reminder_message_supports_weekly_and_once_subscriptions():
    today = date(2026, 12, 15)
    weekly = entry(id="w", name="Gym", period="weekly", weekday=today.weekday(), remind_days=[0])
    once = entry(id="o", name="Domain", period="once", date="2026-12-16", remind_days=[1])
    reminders = notifications.collect_reminders([weekly, once], today)
    assert [(item["name"], item["days"]) for item in reminders] == [("Gym", 0), ("Domain", 1)]


def test_time_and_target_helpers_and_schedule_expression():
    assert notifications.is_valid_time("09:00")
    assert notifications.is_valid_time("23:59")
    assert not notifications.is_valid_time("24:00")
    assert not notifications.is_valid_time("9:00")
    assert notifications.is_valid_target("telegram")
    assert notifications.is_valid_target("telegram:1144568245")
    assert notifications.is_valid_target("telegram:-100123:7")
    assert notifications.is_valid_target("discord:1")
    assert notifications.is_valid_target("slack:C123:thread")
    assert not notifications.is_valid_target("telegram:")
    assert not notifications.is_valid_target("bad target!")
    assert notifications.schedule_expression("09:30") == "30 9 * * *"
    assert notifications.schedule_expression("00:05") == "5 0 * * *"
    assert notifications.schedule_expression("09:30", 0) == "30 9 * * 1"
    assert notifications.schedule_expression("09:30", 6) == "30 9 * * 0"


def test_test_message_is_localized():
    english = notifications.test_message("en")
    russian = notifications.test_message("ru")
    assert english
    assert russian
    assert russian != english


def test_reminder_cli_prints_message_or_nothing(tmp_path, monkeypatch):
    from hermes_subscriptions import notifications_cli
    from hermes_subscriptions.service import Service

    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    service = Service(data_dir=tmp_path / "data")
    service.save_subscription(
        {
            "name": "Netflix",
            "amount": 10,
            "currency": "USD",
            "period": "monthly",
            "day": 18,
            "remind_days": [3],
        }
    )
    assert notifications_cli.run(service, date(2026, 12, 15)) == (
        "Upcoming charges\n• in 3 days — Netflix — 10 USD"
    )
    assert notifications_cli.run(service, date(2027, 1, 1)) == ""


def test_collect_reminders_can_skip_charge_day():
    today = date(2026, 12, 15)
    entries = [
        entry(day=15, remind_days=[3]),
        entry(id="sub-2", name="Soon", day=18, remind_days=[3]),
    ]
    reminders = notifications.collect_reminders(entries, today, include_charge_day=False)
    assert [(item["name"], item["days"]) for item in reminders] == [("Soon", 3)]
    assert notifications.collect_reminders(entries[:1], today, include_charge_day=False) == []
    assert notifications.reminder_message(entries[:1], today, "en", include_charge_day=False) == ""
