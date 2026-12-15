import json
import os

from hermes_subscriptions.constants import (
    AUTO_SYNC,
    CONFLICT_POLICIES,
    DEFAULT_REMIND_DAYS,
    MAX_CATEGORY_LEN,
    MAX_NAME_LEN,
    MAX_NOTE_LEN,
    PERIODS,
    STORE_VERSION,
    SYNC_FIELDS,
)
from hermes_subscriptions.storage import JsonStore, read_json, write_json_atomic


def test_write_json_atomic_roundtrip(tmp_path):
    path = tmp_path / "nested" / "data.json"
    write_json_atomic(path, {"a": 1, "b": [1, 2]})
    assert json.loads(path.read_text(encoding="utf-8")) == {"a": 1, "b": [1, 2]}
    assert not path.with_name(path.name + ".tmp").exists()
    assert read_json(path, {}) == {"a": 1, "b": [1, 2]}
    assert read_json(tmp_path / "missing.json", {"default": True}) == {"default": True}


def test_write_json_atomic_creates_file_with_mode(tmp_path):
    path = tmp_path / "secret.json"
    write_json_atomic(path, {"token": "x"}, mode=0o600)
    assert json.loads(path.read_text(encoding="utf-8")) == {"token": "x"}
    if os.name != "nt":
        assert (path.stat().st_mode & 0o777) == 0o600


def test_json_store_reads_corrupt_file_and_quarantines(tmp_path):
    path = tmp_path / "broken.json"
    path.write_text('{"a": ', encoding="utf-8")
    store = JsonStore(path)
    assert store.read({"ok": False}) == {"ok": False}
    assert store.last_error and "JSONDecodeError" in store.last_error
    store.quarantine()
    corrupt = path.with_name(path.name + ".corrupt")
    assert corrupt.is_file()
    assert not path.exists()
    assert store.last_error == f"Quarantined to {corrupt.name}"
    assert store.age_seconds() is None


def test_json_store_write_clear_and_age(tmp_path):
    path = tmp_path / "state.json"
    store = JsonStore(path)
    store.write({"v": 1})
    assert store.read({}) == {"v": 1}
    assert store.last_error is None
    assert store.age_seconds() is not None
    store.clear()
    assert not path.exists()


def test_constants_match_spec():
    assert PERIODS == ("monthly", "quarterly", "yearly", "weekly", "once")
    assert SYNC_FIELDS == (
        "name",
        "amount",
        "currency",
        "period",
        "day",
        "month",
        "weekday",
        "date",
        "remind_days",
        "note",
    )
    assert CONFLICT_POLICIES == ("ask", "local", "remote")
    assert AUTO_SYNC == ("off", "6h", "daily", "weekly")
    assert STORE_VERSION == 1
    assert DEFAULT_REMIND_DAYS == (3, 1)
    assert (MAX_NAME_LEN, MAX_NOTE_LEN, MAX_CATEGORY_LEN) == (120, 2000, 60)
