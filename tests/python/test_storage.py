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


def test_file_lock_is_reentrant_and_serializes_other_processes(tmp_path):
    import subprocess
    import sys
    import time
    from pathlib import Path

    from hermes_subscriptions.storage import file_lock

    target = tmp_path / "data.json"
    with file_lock(target), file_lock(target):
        pass

    marker = tmp_path / "waiting.txt"
    out = tmp_path / "acquired.txt"
    dashboard = Path(__file__).resolve().parents[2] / "dashboard"
    script = (
        "import sys, pathlib\n"
        f"sys.path.insert(0, {str(dashboard)!r})\n"
        "from hermes_subscriptions.storage import file_lock\n"
        "target, marker, out = map(pathlib.Path, sys.argv[1:4])\n"
        "marker.write_text('waiting', encoding='utf-8')\n"
        "with file_lock(target):\n"
        "    out.write_text('acquired', encoding='utf-8')\n"
    )
    with file_lock(target):
        child = subprocess.Popen([sys.executable, "-c", script, str(target), str(marker), str(out)])
        try:
            deadline = time.monotonic() + 10
            while not marker.exists() and time.monotonic() < deadline:
                time.sleep(0.02)
            assert marker.exists(), "child did not start"
            time.sleep(0.3)
            assert not out.exists(), "child acquired a held process lock"
        finally:
            child.kill() if out.exists() else None
    child.wait(timeout=10)
    assert child.returncode == 0
    assert out.exists()


def test_quarantine_rotates_and_caps_backups(tmp_path):
    from hermes_subscriptions import storage

    path = tmp_path / "broken.json"
    store = JsonStore(path)
    max_copies = storage.MAX_QUARANTINE_COPIES
    assert max_copies >= 2
    for index in range(1, max_copies + 3):
        path.write_text("{" + str(index), encoding="utf-8")
        store.read({})
        store.quarantine()
    corrupt = sorted(tmp_path.glob("broken.json.corrupt*"))
    assert len(corrupt) == max_copies
    assert (tmp_path / "broken.json.corrupt").read_text(encoding="utf-8") == "{3"
    newest = tmp_path / f"broken.json.corrupt-{max_copies - 1}"
    assert newest.read_text(encoding="utf-8") == "{" + str(max_copies + 2)
