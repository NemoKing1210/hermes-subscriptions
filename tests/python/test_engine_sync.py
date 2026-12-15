from datetime import date

import pytest
from fakes import FakeProvider

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.integrations.engine import (
    SyncStateStore,
    default_state,
    import_apply,
    import_preview,
    resolve_conflict,
    run_sync,
    switch_calendar,
)
from hermes_subscriptions.models import build_subscription, snapshot_of
from hermes_subscriptions.store import SubscriptionStore

TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"


def make_entry(**overrides):
    payload = {
        "name": "Streaming",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
        "note": "note",
    }
    payload.update(overrides)
    return build_subscription(payload, now=NOW, today=TODAY)


def snap(**overrides):
    return snapshot_of(make_entry(**overrides))


def make_env(tmp_path, entries=(), *, calendar_id="cal-1"):
    store = SubscriptionStore(tmp_path)
    if entries:
        store.save_subscriptions(list(entries))
    provider = FakeProvider()
    provider.select_calendar(calendar_id)
    state_store = SyncStateStore(tmp_path / "integrations" / "google" / "state.json")
    state = state_store.load()
    state["calendar"] = provider.current_calendar
    state_store.save(state)
    return store, provider, state_store


def sync(provider, store, state_store, **kwargs):
    return run_sync(provider, store, state_store, now=NOW, today=TODAY, **kwargs)


def link_of(state_store, sub_id):
    return state_store.load()["links"][sub_id]


def test_first_sync_creates_events_and_second_sync_is_noop(tmp_path):
    entry_a = make_entry(name="One")
    entry_b = make_entry(name="Two", day=10)
    store, provider, state_store = make_env(tmp_path, [entry_a, entry_b])
    phases = []
    result = sync(provider, store, state_store, progress=lambda payload: phases.append(payload["phase"]))
    assert result["ok"] is True
    assert result["counts"]["created"] == 2
    assert len(provider.events) == 2
    state = state_store.load()
    assert set(state["links"]) == {entry_a["id"], entry_b["id"]}
    event_id = state["links"][entry_a["id"]]["eventId"]
    assert provider.records[event_id].snapshot == snapshot_of(entry_a)
    assert state["links"][entry_a["id"]]["base"] == snapshot_of(entry_a)
    assert state["syncToken"] == "tok-1"
    assert {"fetch", "merge", "push", "done"} <= set(phases)

    before = (provider.insert_calls, provider.update_calls, provider.delete_calls)
    second = sync(provider, store, state_store)
    assert second["counts"]["created"] == 0
    assert second["counts"]["updated"] == 0
    assert second["counts"]["deleted"] == 0
    assert (provider.insert_calls, provider.update_calls, provider.delete_calls) == before
    assert len(provider.events) == 2


def test_local_update_pushes_to_remote(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    store.upsert_subscription({"id": entry["id"], "amount": 30})
    result = sync(provider, store, state_store)
    assert result["counts"]["updated"] == 1
    assert provider.records[event_id].snapshot["amount"] == 30
    assert link_of(state_store, entry["id"])["base"]["amount"] == 30
    assert store.get_subscription(entry["id"])["amount"] == 30


def test_remote_update_pulls_into_local_store(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    provider.set_remote_snapshot(event_id, snap(amount=25))
    result = sync(provider, store, state_store)
    assert result["counts"]["pulled"] == 1
    assert result["counts"]["updated"] == 0
    assert store.get_subscription(entry["id"])["amount"] == 25
    assert provider.update_calls == 0
    assert link_of(state_store, entry["id"])["base"]["amount"] == 25


def test_conflict_ask_pauses_and_keeps_both_sides(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    store.upsert_subscription({"id": entry["id"], "note": "local"})
    provider.set_remote_snapshot(event_id, snap(note="remote"))
    first = sync(provider, store, state_store)
    assert first["counts"]["conflicts"] == 1
    state = state_store.load()
    assert len(state["conflicts"]) == 1
    conflict = state["conflicts"][0]
    assert conflict["kind"] == "field_conflict"
    assert conflict["subscriptionId"] == entry["id"]
    assert conflict["local"]["note"] == "local"
    assert conflict["remote"]["note"] == "remote"
    assert store.get_subscription(entry["id"])["note"] == "local"
    assert provider.records[event_id].snapshot["note"] == "remote"

    second = sync(provider, store, state_store)
    refreshed = state_store.load()["conflicts"][0]
    assert refreshed["id"] == conflict["id"]
    assert refreshed["version"] == conflict["version"]
    assert second["counts"]["updated"] == 0


def test_conflict_policy_local_and_remote(tmp_path):
    local_dir = tmp_path / "local"
    entry = make_entry()
    store, provider, state_store = make_env(local_dir, [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    store.upsert_subscription({"id": entry["id"], "note": "local"})
    provider.set_remote_snapshot(event_id, snap(note="remote"))
    result = sync(provider, store, state_store, policy="local")
    assert result["counts"]["conflicts"] == 0
    assert state_store.load()["conflicts"] == []
    assert provider.records[event_id].snapshot["note"] == "local"
    assert link_of(state_store, entry["id"])["base"]["note"] == "local"

    remote_dir = tmp_path / "remote"
    entry = make_entry()
    store, provider, state_store = make_env(remote_dir, [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    store.upsert_subscription({"id": entry["id"], "note": "local"})
    provider.set_remote_snapshot(event_id, snap(note="remote"))
    result = sync(provider, store, state_store, policy="remote")
    assert result["counts"]["conflicts"] == 0
    assert state_store.load()["conflicts"] == []
    assert store.get_subscription(entry["id"])["note"] == "remote"
    assert provider.records[event_id].snapshot["note"] == "remote"
    assert link_of(state_store, entry["id"])["base"]["note"] == "remote"


def test_remote_deleted_creates_conflict_and_policy_local_recreates(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path / "ask", [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    provider.delete_event(event_id)
    result = sync(provider, store, state_store)
    assert result["counts"]["conflicts"] == 1
    conflict = state_store.load()["conflicts"][0]
    assert conflict["kind"] == "remote_deleted"
    assert store.get_subscription(entry["id"])["id"] == entry["id"]
    assert provider.events == {}

    entry = make_entry()
    store, provider, state_store = make_env(tmp_path / "recreate", [entry])
    sync(provider, store, state_store)
    old_event_id = link_of(state_store, entry["id"])["eventId"]
    provider.delete_event(old_event_id)
    result = sync(provider, store, state_store, policy="local")
    assert result["counts"]["created"] == 1
    new_event_id = link_of(state_store, entry["id"])["eventId"]
    assert new_event_id != old_event_id
    assert new_event_id in provider.events
    assert state_store.load()["conflicts"] == []


def test_frozen_subscription_deletes_remote_event(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    store.set_frozen(entry["id"], True, today=TODAY)
    result = sync(provider, store, state_store)
    assert result["counts"]["deleted"] == 1
    assert provider.events == {}
    state = state_store.load()
    assert state["links"] == {}
    assert state_store.load()["conflicts"] == []


def test_local_delete_tombstone_deletes_remote_event(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    store.delete_subscription(entry["id"])
    result = sync(provider, store, state_store)
    assert result["counts"]["deleted"] == 1
    assert provider.events == {}
    state = state_store.load()
    assert state["links"] == {}
    assert state["tombstones"] == []


def test_partial_failure_persists_progress_and_rerun_is_idempotent(tmp_path):
    entry_a = make_entry(name="One")
    entry_b = make_entry(name="Two", day=10)
    store, provider, state_store = make_env(tmp_path, [entry_a, entry_b])
    provider.fail_insert_numbers.add(2)
    with pytest.raises(PluginError) as caught:
        sync(provider, store, state_store)
    assert caught.value.code == "google_unavailable"
    state = state_store.load()
    assert len(state["links"]) == 1
    assert len(provider.events) == 1
    assert state["lastSync"]["status"] == "error"
    assert state["lastSync"]["error"] == "google_unavailable"

    result = sync(provider, store, state_store)
    assert result["ok"] is True
    assert len(provider.events) == 2
    assert len(state_store.load()["links"]) == 2
    assert len(store.load_subscriptions()) == 2


def test_cancel_raises_sync_cancelled_and_records_error(tmp_path):
    store, provider, state_store = make_env(tmp_path, [make_entry(name="One")])
    with pytest.raises(PluginError) as caught:
        sync(provider, store, state_store, cancel=lambda: True)
    assert caught.value.code == "sync_cancelled"
    assert provider.events == {}
    last = state_store.load()["lastSync"]
    assert last["status"] == "error"
    assert last["error"] == "sync_cancelled"


def test_import_preview_apply_adopt_and_skip(tmp_path):
    existing = make_entry(name="Netflix", amount=15.99, day=15)
    store, provider, state_store = make_env(tmp_path, [existing])
    matched_fields = snap(name="Netflix", amount=15.99, day=15)
    unmarked_fields = snap(name="Gym", amount=20, currency="RUB", period="weekly", weekday=0)
    managed_fields = snap(name="Cloud", amount=5, day=20)
    managed_fields["id"] = "orphan-cloud-id"
    provider.add_candidate("matched-1", "unmarked", matched_fields)
    provider.add_candidate("unmarked-1", "unmarked", unmarked_fields, confidence="medium")
    provider.add_candidate("managed-1", "managed", managed_fields, confidence="high")

    preview = import_preview(provider, store, state_store, include_unmarked=True)
    assert preview["total"] == 3
    by_id = {item["remoteId"]: item for item in preview["items"]}
    assert by_id["matched-1"]["source"] == "unmarked"
    assert by_id["matched-1"]["matchedSubscriptionId"] == existing["id"]
    assert by_id["matched-1"]["duplicateOf"] == existing["id"]
    assert by_id["unmarked-1"]["source"] == "unmarked"
    assert by_id["managed-1"]["source"] == "managed"
    marked_only = import_preview(provider, store, state_store, include_unmarked=False)
    assert marked_only["total"] == 1
    assert "unmarked-1" not in {item["remoteId"] for item in marked_only["items"]}

    state = state_store.load()
    state["needsImportReview"] = True
    state_store.save(state)
    skipped = import_apply(provider, store, state_store, skip=True)
    assert skipped["skipped"] is True
    assert state_store.load()["needsImportReview"] is False
    assert len(store.load_subscriptions()) == 1

    state = state_store.load()
    state["needsImportReview"] = True
    state_store.save(state)
    result = import_apply(
        provider,
        store,
        state_store,
        event_ids=["managed-1", "unmarked-1", "matched-1"],
        actions={"matched-1": "link"},
        now=NOW,
        today=TODAY,
    )
    assert result["imported"] == 2
    assert result["linked"] == 1
    assert len(result["ids"]) == 3
    entries = {entry["id"]: entry for entry in store.load_subscriptions()}
    assert set(entries) == {existing["id"], "orphan-cloud-id", result["ids"][1]}
    assert entries["orphan-cloud-id"]["name"] == "Cloud"
    state = state_store.load()
    assert state["needsImportReview"] is False
    matched_link = state["links"][existing["id"]]
    assert matched_link["eventId"] == "matched-1"
    assert matched_link["adopted"] is True
    managed_link = state["links"]["orphan-cloud-id"]
    assert managed_link["eventId"] == "managed-1"
    assert not managed_link.get("adopted")

    adopt_result = sync(provider, store, state_store)
    assert adopt_result["ok"] is True
    assert state_store.load()["conflicts"] == []
    assert "adopted" not in link_of(state_store, existing["id"])
    assert "adopted" not in link_of(state_store, result["ids"][1])
    assert provider.records["matched-1"].subscription_id == existing["id"]
    assert provider.records["unmarked-1"].subscription_id == result["ids"][1]


def test_resolve_conflict_field_choices_and_stale_version(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    store.upsert_subscription({"id": entry["id"], "note": "local"})
    provider.set_remote_snapshot(event_id, snap(note="remote"))
    sync(provider, store, state_store)
    conflict = state_store.load()["conflicts"][0]

    with pytest.raises(PluginError) as wrong_version:
        resolve_conflict(
            store,
            provider,
            state_store,
            conflict["id"],
            {"version": 999, "choices": {"note": "local"}},
            now=NOW,
            today=TODAY,
        )
    assert wrong_version.value.code == "conflict_stale"

    store.upsert_subscription({"id": entry["id"], "note": "local2"})
    with pytest.raises(PluginError) as stale:
        resolve_conflict(
            store,
            provider,
            state_store,
            conflict["id"],
            {"version": conflict["version"], "choices": {"note": "local"}},
            now=NOW,
            today=TODAY,
        )
    assert stale.value.code == "conflict_stale"
    refreshed = state_store.load()["conflicts"][0]
    assert refreshed["version"] == conflict["version"] + 1
    assert refreshed["local"]["note"] == "local2"

    result = resolve_conflict(
        store,
        provider,
        state_store,
        conflict["id"],
        {"version": refreshed["version"], "choices": {"note": "remote"}},
        now=NOW,
        today=TODAY,
    )
    assert result["resolved"] == conflict["id"]
    assert result["conflicts"] == []
    assert store.get_subscription(entry["id"])["note"] == "remote"
    assert provider.records[event_id].snapshot["note"] == "remote"
    assert link_of(state_store, entry["id"])["base"]["note"] == "remote"
    assert state_store.load()["conflicts"] == []

    entry2 = make_entry()
    store2, provider2, state2 = make_env(tmp_path / "local", [entry2])
    sync(provider2, store2, state2)
    event2 = link_of(state2, entry2["id"])["eventId"]
    store2.upsert_subscription({"id": entry2["id"], "note": "local"})
    provider2.set_remote_snapshot(event2, snap(note="remote"))
    sync(provider2, store2, state2)
    conflict2 = state2.load()["conflicts"][0]
    resolve_conflict(
        store2,
        provider2,
        state2,
        conflict2["id"],
        {"version": conflict2["version"], "choices": {"note": "local"}},
        now=NOW,
        today=TODAY,
    )
    assert store2.get_subscription(entry2["id"])["note"] == "local"
    assert provider2.records[event2].snapshot["note"] == "local"


def test_unparseable_event_rewrite_and_ignore(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path / "rewrite", [entry])
    sync(provider, store, state_store)
    event_id = link_of(state_store, entry["id"])["eventId"]
    provider.set_parse_error(event_id, entry["id"])
    sync(provider, store, state_store)
    conflict = state_store.load()["conflicts"][0]
    assert conflict["kind"] == "unparseable_event"
    result = resolve_conflict(
        store,
        provider,
        state_store,
        conflict["id"],
        {"version": conflict["version"], "action": "rewrite"},
        now=NOW,
        today=TODAY,
    )
    assert result["conflicts"] == []
    assert provider.records[event_id].parse_error is None
    assert provider.records[event_id].snapshot == snapshot_of(store.get_subscription(entry["id"]))

    entry_ignored = make_entry()
    store2, provider2, state2 = make_env(tmp_path / "ignore", [entry_ignored])
    sync(provider2, store2, state2)
    event2 = link_of(state2, entry_ignored["id"])["eventId"]
    provider2.set_parse_error(event2, entry_ignored["id"])
    sync(provider2, store2, state2)
    conflict2 = state2.load()["conflicts"][0]
    resolve_conflict(
        store2,
        provider2,
        state2,
        conflict2["id"],
        {"version": conflict2["version"], "action": "ignore"},
        now=NOW,
        today=TODAY,
    )
    assert link_of(state2, entry_ignored["id"])["ignored"] is True
    assert state2.load()["conflicts"] == []
    sync(provider2, store2, state2)
    assert state2.load()["conflicts"] == []


def test_orphan_event_import_and_delete_remote(tmp_path):
    store, provider, state_store = make_env(tmp_path / "import")
    provider.add_event("orphan-ev", "orphan-sub", snap(name="Orphan", amount=5))
    sync(provider, store, state_store)
    conflict = state_store.load()["conflicts"][0]
    assert conflict["kind"] == "orphan_event"
    assert conflict["subscriptionId"] == "orphan-sub"
    assert conflict["eventId"] == "orphan-ev"
    result = resolve_conflict(
        store,
        provider,
        state_store,
        conflict["id"],
        {"version": conflict["version"], "action": "import"},
        now=NOW,
        today=TODAY,
    )
    assert result["conflicts"] == []
    imported = store.get_subscription("orphan-sub")
    assert imported["name"] == "Orphan"
    assert imported["amount"] == 5
    assert link_of(state_store, "orphan-sub")["eventId"] == "orphan-ev"

    store2, provider2, state2 = make_env(tmp_path / "delete")
    provider2.add_event("orphan-ev", "orphan-sub", snap(name="Orphan", amount=5))
    sync(provider2, store2, state2)
    conflict2 = state2.load()["conflicts"][0]
    resolve_conflict(
        store2,
        provider2,
        state2,
        conflict2["id"],
        {"version": conflict2["version"], "action": "delete_remote"},
        now=NOW,
        today=TODAY,
    )
    assert "orphan-ev" not in provider2.events
    assert state2.load()["conflicts"] == []
    assert store2.load_subscriptions() == []


def test_corrupt_state_file_is_quarantined_to_defaults(tmp_path):
    state_path = tmp_path / "integrations" / "google" / "state.json"
    state_path.parent.mkdir(parents=True)
    state_path.write_text("{broken", encoding="utf-8")
    state_store = SyncStateStore(state_path)
    assert state_store.load() == default_state()
    assert (state_path.with_name("state.json.corrupt")).is_file()
    assert not state_path.exists()
    state_store.save({"links": {"x": {"eventId": "e"}}})
    loaded = state_store.load()
    assert loaded["links"] == {"x": {"eventId": "e"}}
    assert loaded["needsImportReview"] is False


def test_switch_calendar_move_deletes_old_events_and_resets_state(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    assert len(provider.events) == 1
    result = switch_calendar(provider, store, state_store, "cal-2", mode="move", now=NOW, today=TODAY)
    assert result["deleted"] == 1
    assert result["calendar"]["id"] == "cal-2"
    assert provider.events == {}
    state = state_store.load()
    assert state["calendar"]["id"] == "cal-2"
    assert state["links"] == {}
    assert state["tombstones"] == []
    assert state["conflicts"] == []
    assert state["syncToken"] is None
    assert state["needsImportReview"] is False


def test_switch_calendar_gates_review_on_managed_candidate(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    fields = snap(name="Orphan")
    fields["id"] = "orphan-id"
    provider.add_candidate("orphan-ev", "managed", fields)
    result = switch_calendar(provider, store, state_store, "cal-2", mode="leave", now=NOW, today=TODAY)
    assert result["deleted"] == 0
    assert state_store.load()["needsImportReview"] is True


def test_switch_calendar_leave_keeps_old_events(tmp_path):
    entry = make_entry()
    store, provider, state_store = make_env(tmp_path, [entry])
    sync(provider, store, state_store)
    before_ids = set(provider.events)
    result = switch_calendar(provider, store, state_store, "cal-2", mode="leave", now=NOW, today=TODAY)
    assert result["deleted"] == 0
    assert set(provider.events) == before_ids
    state = state_store.load()
    assert state["calendar"]["id"] == "cal-2"
    assert state["links"] == {}
    assert state["needsImportReview"] is False


def test_needs_import_review_blocks_sync(tmp_path):
    store, provider, state_store = make_env(tmp_path, [make_entry()])
    state = state_store.load()
    state["needsImportReview"] = True
    state_store.save(state)
    with pytest.raises(PluginError) as caught:
        sync(provider, store, state_store)
    assert caught.value.code == "import_review_required"
    assert caught.value.status == 409
    assert provider.events == {}
