import json

import pytest

from hermes_subscriptions.config import (
    CONFIG_VERSION,
    DEFAULT_CONFIG,
    load_config,
    normalize_config,
    save_config,
)
from hermes_subscriptions.errors import PluginError


def test_default_config_shape():
    assert DEFAULT_CONFIG == {
        "version": 3,
        "general": {
            "baseCurrency": "auto",
            "convert": True,
            "defaultTab": "overview",
            "horizonDays": 30,
            "defaultRemindDays": [3, 1],
            "chatButton": True,
        },
        "notifications": {
            "telegram": {
                "enabled": False,
                "time": "09:00",
                "target": "telegram",
            },
            "schedule": "daily",
            "weekday": 0,
            "remind_on_day": True,
        },
        "budgets": {"monthly": 0.0, "yearly": 0.0, "categories": {}},
    }
    assert CONFIG_VERSION == 3
    assert normalize_config({}) == DEFAULT_CONFIG


def test_normalize_config_clamps_and_drops_unknowns():
    config = normalize_config(
        {
            "version": 99,
            "general": {
                "baseCurrency": "eur",
                "convert": "yes",
                "defaultTab": "bogus",
                "horizonDays": 9999,
                "defaultRemindDays": [7, 7, 99, "x"],
                "chatButton": False,
                "extra": "gone",
            },
            "other": {"x": 1},
        }
    )
    assert config["version"] == 3
    assert config["general"]["baseCurrency"] == "EUR"
    assert config["general"]["convert"] is True
    assert config["general"]["defaultTab"] == "overview"
    assert config["general"]["horizonDays"] == 730
    assert config["general"]["defaultRemindDays"] == [7]
    assert config["general"]["chatButton"] is False
    assert "extra" not in config["general"]
    assert "other" not in config
    low = normalize_config({"general": {"horizonDays": 1, "baseCurrency": "nope"}})
    assert low["general"]["horizonDays"] == 7
    assert low["general"]["baseCurrency"] == "auto"


def test_save_config_merges_nested_general_and_roundtrips(tmp_path):
    path = tmp_path / "config.json"
    saved = save_config(path, {"general": {"baseCurrency": "GBP", "defaultTab": "month"}})
    assert saved["general"]["baseCurrency"] == "GBP"
    assert saved["general"]["defaultTab"] == "month"
    assert saved["general"]["horizonDays"] == 30
    updated = save_config(path, {"general": {"horizonDays": 90}})
    assert updated["general"]["baseCurrency"] == "GBP"
    assert updated["general"]["horizonDays"] == 90
    assert load_config(path) == updated
    on_disk = json.loads(path.read_text(encoding="utf-8"))
    assert on_disk["version"] == 3


def test_corrupt_config_returns_defaults_and_quarantines(tmp_path):
    path = tmp_path / "config.json"
    path.write_text("{not json", encoding="utf-8")
    assert load_config(path) == DEFAULT_CONFIG
    assert (tmp_path / "config.json.corrupt").is_file()
    assert not path.exists()


def test_non_dict_patch_raises_bad_request(tmp_path):
    path = tmp_path / "config.json"
    for bad in ([], "x", None, 5):
        with pytest.raises(PluginError) as caught:
            save_config(path, bad)
        assert caught.value.code == "bad_request"


def test_default_tab_accepts_calendar():
    config = normalize_config({"general": {"defaultTab": "calendar"}})
    assert config["general"]["defaultTab"] == "calendar"


def test_normalize_budgets_and_notification_schedule():
    config = normalize_config(
        {
            "notifications": {
                "schedule": "weekly",
                "weekday": 9,
                "remind_on_day": False,
            },
            "budgets": {
                "monthly": "150.555",
                "yearly": -5,
                "categories": {" Entertainment ": "40", "": 10, "Zero": 0, "Bad": "x"},
            },
        }
    )
    assert config["notifications"]["schedule"] == "weekly"
    assert config["notifications"]["weekday"] == 6
    assert config["notifications"]["remind_on_day"] is False
    assert config["budgets"] == {
        "monthly": 150.56,
        "yearly": 0.0,
        "categories": {"Entertainment": 40.0},
    }
    bad = normalize_config(
        {"notifications": {"schedule": "hourly", "weekday": -1}, "budgets": {"monthly": True}}
    )
    assert bad["notifications"]["schedule"] == "daily"
    assert bad["notifications"]["weekday"] == 0
    assert bad["budgets"]["monthly"] == 0.0
