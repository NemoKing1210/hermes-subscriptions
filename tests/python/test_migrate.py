import json
from datetime import date
from pathlib import Path

import pytest

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.migrate import apply_legacy, preview_legacy
from hermes_subscriptions.models import build_subscription
from hermes_subscriptions.schedule import next_charge
from hermes_subscriptions.store import SubscriptionStore

FIXTURE = Path(__file__).parent / "fixtures" / "legacy_subscriptions.json"
TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"


def existing_1password():
    return build_subscription(
        {"name": "1Password", "amount": 9.99, "currency": "USD", "period": "monthly", "day": 21},
        now=NOW,
        today=TODAY,
    )


def test_preview_maps_legacy_fields_and_currencies():
    preview = preview_legacy(FIXTURE, [], today=TODAY, now=NOW)
    assert preview["found"] is True
    assert preview["path"] == str(FIXTURE)
    assert preview["total"] == 5
    assert preview["duplicates"] == 0
    assert preview["warnings"] == []
    assert len(preview["items"]) == 5
    items = {item["entry"]["name"]: item for item in preview["items"]}

    password = items["1Password"]
    assert password["legacyIndex"] == 0
    assert password["duplicateOf"] is None
    entry = password["entry"]
    assert entry["amount"] == 4.08
    assert entry["currency"] == "USD"
    assert entry["day"] == 21
    assert entry["note"] == "Discount until 2027"
    assert entry["category"] == "Software"
    assert entry["paid_months"] == ["2026-10", "2026-11"]
    assert entry["id"]

    assert items["Once item"]["entry"]["currency"] == "RUB"
    quarterly = items["Quarterly legacy"]["entry"]
    assert quarterly["currency"] == "EUR"
    assert quarterly["month"] == 3
    assert next_charge(quarterly, TODAY) == date(2027, 3, 10)

    frozen = items["Frozen legacy"]["entry"]
    assert frozen["currency"] == "USD"
    assert frozen["frozen"] is True
    assert frozen["frozen_since"] == "2026-11-01"
    assert frozen["frozen_note"] == "paused"

    reminder = items["Reminder legacy"]["entry"]
    assert "amount" not in reminder
    assert reminder["remind_days"] == [1]


def test_bare_list_legacy_shape_is_accepted(tmp_path):
    path = tmp_path / "subscriptions.json"
    path.write_text(json.dumps([{"name": "Bare", "period": "monthly", "day": 5}]), encoding="utf-8")
    preview = preview_legacy(path, [], today=TODAY, now=NOW)
    assert preview["total"] == 1
    assert preview["items"][0]["entry"]["name"] == "Bare"


def test_duplicate_detection_by_schedule_signature():
    existing = existing_1password()
    preview = preview_legacy(FIXTURE, [existing], today=TODAY, now=NOW)
    assert preview["duplicates"] == 1
    first = preview["items"][0]
    assert first["duplicateOf"] == existing["id"]


def test_apply_skips_duplicates_by_default_and_can_create_them(tmp_path):
    existing = existing_1password()
    preview = preview_legacy(FIXTURE, [existing], today=TODAY, now=NOW)
    store = SubscriptionStore(tmp_path / "skip")
    result = apply_legacy(store, preview["items"])
    assert result["imported"] == 4
    assert result["skipped"] == 1
    assert len(result["ids"]) == 4
    names = [entry["name"] for entry in store.load_subscriptions()]
    assert "1Password" not in names
    assert "Once item" in names

    store_all = SubscriptionStore(tmp_path / "all")
    all_result = apply_legacy(store_all, preview["items"], create_duplicates=True)
    assert all_result["imported"] == 5
    assert all_result["skipped"] == 0
    assert len(store_all.load_subscriptions()) == 5


def test_apply_supports_selected_indices(tmp_path):
    preview = preview_legacy(FIXTURE, [], today=TODAY, now=NOW)
    store = SubscriptionStore(tmp_path)
    result = apply_legacy(store, preview["items"], selected_indices=[1, 2])
    assert result["imported"] == 2
    assert result["skipped"] == 0
    assert {entry["name"] for entry in store.load_subscriptions()} == {"Once item", "Quarterly legacy"}


def test_apply_avoids_id_collisions_on_retry(tmp_path):
    preview = preview_legacy(FIXTURE, [], today=TODAY, now=NOW)
    store = SubscriptionStore(tmp_path)
    first = apply_legacy(store, preview["items"], selected_indices=[0])
    second = apply_legacy(store, preview["items"], selected_indices=[0], create_duplicates=True)
    assert first["ids"][0] != second["ids"][0]
    assert len(store.load_subscriptions()) == 2


def test_preview_does_not_modify_source_file():
    before = FIXTURE.read_bytes()
    preview_legacy(FIXTURE, [], today=TODAY, now=NOW)
    assert FIXTURE.read_bytes() == before


def test_missing_file_raises_legacy_not_found(tmp_path):
    with pytest.raises(PluginError) as caught:
        preview_legacy(tmp_path / "missing.json", [], today=TODAY, now=NOW)
    assert caught.value.code == "legacy_not_found"
    assert caught.value.status == 404


def test_corrupt_files_raise_legacy_corrupt(tmp_path):
    broken = tmp_path / "broken.json"
    broken.write_text("{oops", encoding="utf-8")
    with pytest.raises(PluginError) as caught:
        preview_legacy(broken, [], today=TODAY, now=NOW)
    assert caught.value.code == "legacy_corrupt"

    wrong_shape = tmp_path / "wrong.json"
    wrong_shape.write_text(json.dumps({"subscriptions": "nope"}), encoding="utf-8")
    with pytest.raises(PluginError) as caught:
        preview_legacy(wrong_shape, [], today=TODAY, now=NOW)
    assert caught.value.code == "legacy_corrupt"


def test_entries_without_name_are_skipped_with_warning(tmp_path):
    path = tmp_path / "legacy.json"
    path.write_text(
        json.dumps({"subscriptions": [{"amount": 1}, {"name": "Valid", "period": "monthly", "day": 1}]}),
        encoding="utf-8",
    )
    preview = preview_legacy(path, [], today=TODAY, now=NOW)
    assert preview["total"] == 2
    assert len(preview["items"]) == 1
    assert preview["warnings"] == [{"code": "legacy_skipped_entry", "params": {"index": 0}}]
