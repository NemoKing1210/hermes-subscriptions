from datetime import date

from hermes_subscriptions.integrations.base import EventRecord
from hermes_subscriptions.integrations.engine import (
    EventDelete,
    EventWrite,
    FieldDiff,
    SyncPlan,
    diff_snapshots,
    plan_sync,
)
from hermes_subscriptions.models import build_subscription, snapshot_of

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


def rec(sub_id, snapshot, remote_id="ev-1", parse_error=None, revision=2):
    return EventRecord(
        remote_id=remote_id,
        subscription_id=sub_id,
        revision=revision,
        snapshot=snapshot,
        parse_error=parse_error,
    )


def plan(subscriptions=(), links=None, tombstones=(), records=None, *, policy="ask", existing_conflicts=None):
    return plan_sync(
        list(subscriptions),
        dict(links or {}),
        list(tombstones),
        dict(records or {}),
        policy=policy,
        existing_conflicts=list(existing_conflicts or []),
        now=NOW,
        today=TODAY,
    )


def test_diff_snapshots_classifies_changes_and_conflicts():
    base = snap()
    local_changes, remote_changes, conflicts = diff_snapshots(base, snap(amount=20), snap(note="remote"))
    assert local_changes == {"amount": 20}
    assert remote_changes == {"note": "remote"}
    assert conflicts == {}
    _, _, conflicts = diff_snapshots(base, snap(note="local"), snap(note="remote"))
    assert conflicts == {"note": FieldDiff("note", "note", "local", "remote")}
    _, _, conflicts = diff_snapshots(base, snap(note="same"), snap(note="same"))
    assert conflicts == {}


def test_new_local_without_link_creates_event():
    entry = make_entry()
    result = plan([entry])
    assert result.event_writes == [EventWrite(entry["id"], None, snapshot_of(entry), "create")]
    assert result.link_updates == {entry["id"]: {"base": snapshot_of(entry)}}
    assert result.conflict_upserts == []


def test_linked_local_change_pushes_update():
    entry = make_entry(amount=20)
    base = snap()
    result = plan(
        [entry], {entry["id"]: {"eventId": "ev-1", "base": base}}, records={"ev-1": rec(entry["id"], base)}
    )
    assert result.local_patches == {}
    assert result.event_writes == [EventWrite(entry["id"], "ev-1", snap(amount=20), "update")]
    assert result.link_updates == {entry["id"]: {"base": snap(amount=20)}}
    assert result.conflict_upserts == []


def test_linked_remote_change_pulls_into_local():
    entry = make_entry()
    base = snap()
    result = plan(
        [entry],
        {entry["id"]: {"eventId": "ev-1", "base": base}},
        records={"ev-1": rec(entry["id"], snap(note="remote"))},
    )
    assert result.local_patches == {entry["id"]: {"note": "remote"}}
    assert result.event_writes == []
    assert result.link_updates == {entry["id"]: {"base": snap(note="remote")}}
    assert result.conflict_upserts == []


def test_both_changed_to_same_value_updates_base_without_writes():
    entry = make_entry(note="same")
    base = snap()
    result = plan(
        [entry],
        {entry["id"]: {"eventId": "ev-1", "base": base}},
        records={"ev-1": rec(entry["id"], snap(note="same"))},
    )
    assert result.local_patches == {}
    assert result.event_writes == []
    assert result.link_updates == {entry["id"]: {"base": snap(note="same")}}
    assert result.conflict_upserts == []


def test_field_conflict_ask_pauses_and_records_conflict():
    entry = make_entry(note="local")
    base = snap()
    result = plan(
        [entry],
        {entry["id"]: {"eventId": "ev-1", "base": base}},
        records={"ev-1": rec(entry["id"], snap(note="remote"))},
    )
    assert result.local_patches == {}
    assert result.event_writes == []
    assert result.link_updates == {}
    assert len(result.conflict_upserts) == 1
    conflict = result.conflict_upserts[0]
    assert conflict["kind"] == "field_conflict"
    assert conflict["subscriptionId"] == entry["id"]
    assert conflict["eventId"] == "ev-1"
    assert conflict["version"] == 1
    assert conflict["createdAt"] == NOW and conflict["updatedAt"] == NOW
    assert conflict["base"] == base
    assert conflict["local"] == snap(note="local")
    assert conflict["remote"] == snap(note="remote")
    assert conflict["fields"] == [{"field": "note", "base": "note", "local": "local", "remote": "remote"}]
    assert "note" not in conflict["suggested"]
    assert conflict["suggested"]["name"] == "Streaming"
    assert conflict["localRevision"] == entry["revision"]
    assert conflict["id"]


def test_field_conflict_policy_local_and_remote():
    entry = make_entry(note="local")
    base = snap()
    links = {entry["id"]: {"eventId": "ev-1", "base": base}}
    records = {"ev-1": rec(entry["id"], snap(note="remote"))}
    local_plan = plan([entry], links, records=records, policy="local")
    assert local_plan.conflict_upserts == []
    assert local_plan.event_writes == [EventWrite(entry["id"], "ev-1", snap(note="local"), "conflict_local")]
    assert local_plan.link_updates == {entry["id"]: {"base": snap(note="local")}}
    assert local_plan.local_patches == {}

    remote_plan = plan([entry], links, records=records, policy="remote")
    assert remote_plan.conflict_upserts == []
    assert remote_plan.event_writes == []
    assert remote_plan.local_patches == {entry["id"]: {"note": "remote"}}
    assert remote_plan.link_updates == {entry["id"]: {"base": snap(note="remote")}}


def test_multi_field_conflict_suggested_merge_and_only_conflicting_fields():
    entry = make_entry(amount=20, note="local")
    base = snap()
    result = plan(
        [entry],
        {entry["id"]: {"eventId": "ev-1", "base": base}},
        records={"ev-1": rec(entry["id"], snap(note="remote"))},
    )
    conflict = result.conflict_upserts[0]
    assert [item["field"] for item in conflict["fields"]] == ["note"]
    assert conflict["suggested"]["amount"] == 20
    assert conflict["suggested"]["name"] == "Streaming"
    assert "note" not in conflict["suggested"]
    assert conflict["local"]["amount"] == 20
    assert conflict["local"]["note"] == "local"


def test_remote_deleted_ask_and_policies():
    entry = make_entry()
    base = snap()
    links = {entry["id"]: {"eventId": "ev-1", "base": base}}
    ask = plan([entry], links, records={})
    assert ask.event_writes == [] and ask.event_deletes == []
    assert ask.local_deletes == [] and ask.link_removals == []
    conflict = ask.conflict_upserts[0]
    assert conflict["kind"] == "remote_deleted"
    assert conflict["remote"] is None
    assert conflict["local"] == snapshot_of(entry)
    assert conflict["base"] == base

    local_plan = plan([entry], links, records={}, policy="local")
    assert local_plan.conflict_upserts == []
    assert local_plan.event_writes == [EventWrite(entry["id"], None, snapshot_of(entry), "recreate")]
    assert local_plan.link_updates == {entry["id"]: {"base": snapshot_of(entry)}}

    remote_plan = plan([entry], links, records={}, policy="remote")
    assert remote_plan.conflict_upserts == []
    assert remote_plan.local_deletes == [entry["id"]]
    assert remote_plan.link_removals == [entry["id"]]


def test_frozen_linked_entry_deletes_event():
    entry = make_entry(frozen=True)
    base = snap()
    result = plan(
        [entry],
        {entry["id"]: {"eventId": "ev-1", "base": base}},
        records={"ev-1": rec(entry["id"], base)},
    )
    assert result.event_deletes == [EventDelete(entry["id"], "ev-1", "frozen")]
    assert result.link_removals == [entry["id"]]
    assert result.event_writes == []
    assert result.conflict_upserts == []


def test_tombstone_remote_unchanged_deletes_remote():
    entry = make_entry()
    tomb = {"id": entry["id"], "eventId": "ev-1", "base": snapshot_of(entry)}
    result = plan([], {}, [tomb], records={"ev-1": rec(entry["id"], snapshot_of(entry))})
    assert result.event_deletes == [EventDelete(entry["id"], "ev-1", "local_deleted")]
    assert result.tombstone_removals == [entry["id"]]
    assert result.conflict_upserts == []


def test_tombstone_remote_changed_ask_and_policies():
    entry = make_entry()
    tomb = {"id": entry["id"], "eventId": "ev-1", "base": snapshot_of(entry)}
    records = {"ev-1": rec(entry["id"], snap(amount=30))}
    ask = plan([], {}, [tomb], records=records)
    assert ask.event_deletes == [] and ask.tombstone_removals == []
    conflict = ask.conflict_upserts[0]
    assert conflict["kind"] == "local_deleted_remote_changed"
    assert conflict["local"] is None
    assert conflict["remote"] == snap(amount=30)
    assert conflict["base"] == snapshot_of(entry)

    local_plan = plan([], {}, [tomb], records=records, policy="local")
    assert local_plan.event_deletes == [EventDelete(entry["id"], "ev-1", "local_deleted")]
    assert local_plan.tombstone_removals == [entry["id"]]
    assert local_plan.conflict_upserts == []

    remote_plan = plan([], {}, [tomb], records=records, policy="remote")
    restored = remote_plan.local_patches[entry["id"]]
    assert restored["id"] == entry["id"]
    assert restored["name"] == "Streaming"
    assert restored["amount"] == 30
    assert restored["created_at"]
    assert remote_plan.tombstone_removals == [entry["id"]]
    assert remote_plan.link_updates == {entry["id"]: {"eventId": "ev-1", "base": snap(amount=30)}}
    assert remote_plan.conflict_upserts == []


def test_tombstone_missing_remote_is_removed():
    tomb = {"id": "gone-id", "eventId": "ev-gone", "base": snap()}
    result = plan([], {}, [tomb], records={})
    assert result.tombstone_removals == ["gone-id"]
    assert result.event_deletes == []
    assert result.conflict_upserts == []


def test_orphan_managed_event_creates_conflict():
    orphan = rec("unknown-sub", snap(name="Orphan", amount=5), remote_id="ev-orphan")
    result = plan([], {}, records={"ev-orphan": orphan})
    assert len(result.conflict_upserts) == 1
    conflict = result.conflict_upserts[0]
    assert conflict["kind"] == "orphan_event"
    assert conflict["subscriptionId"] == "unknown-sub"
    assert conflict["eventId"] == "ev-orphan"
    assert conflict["base"] is None and conflict["local"] is None
    assert conflict["remote"] == snap(name="Orphan", amount=5)
    assert conflict["fields"] == []


def test_unparseable_record_for_linked_subscription():
    entry = make_entry()
    base = snap()
    links = {entry["id"]: {"eventId": "ev-1", "base": base}}
    bad = rec(entry["id"], {}, parse_error="unparseable")
    ask = plan([entry], links, records={"ev-1": bad})
    assert len(ask.conflict_upserts) == 1
    conflict = ask.conflict_upserts[0]
    assert conflict["kind"] == "unparseable_event"
    assert conflict["subscriptionId"] == entry["id"]
    assert conflict["eventId"] == "ev-1"
    assert conflict["remote"] is None
    assert conflict["local"] == snapshot_of(entry)
    assert ask.event_writes == []

    local_plan = plan([entry], links, records={"ev-1": bad}, policy="local")
    assert local_plan.conflict_upserts == []
    assert local_plan.event_writes == [EventWrite(entry["id"], "ev-1", snapshot_of(entry), "rewrite")]
    assert local_plan.link_updates == {entry["id"]: {"base": snapshot_of(entry)}}


def test_existing_conflict_refresh_version_and_convergence():
    entry = make_entry(note="local")
    base = snap()
    links = {entry["id"]: {"eventId": "ev-1", "base": base}}
    records = {"ev-1": rec(entry["id"], snap(note="remote"))}
    first = plan([entry], links, records=records)
    conflict = first.conflict_upserts[0]

    unchanged = plan([entry], links, records=records, existing_conflicts=[conflict])
    assert unchanged.resolved_conflict_ids == []
    assert unchanged.conflict_upserts[0]["version"] == conflict["version"]
    assert unchanged.conflict_upserts[0]["updatedAt"] == conflict["updatedAt"]
    assert unchanged.event_writes == [] and unchanged.local_patches == {}

    edited = make_entry(amount=20, note="local")
    edited["id"] = entry["id"]
    edited_plan = plan([edited], links, records=records, existing_conflicts=[conflict])
    refreshed = edited_plan.conflict_upserts[0]
    assert refreshed["id"] == conflict["id"]
    assert refreshed["version"] == conflict["version"] + 1
    assert refreshed["local"]["amount"] == 20
    assert refreshed["updatedAt"] == NOW
    assert [item["field"] for item in refreshed["fields"]] == ["note"]
    assert refreshed["suggested"]["amount"] == 20

    converged_entry = make_entry(amount=20, note="local")
    converged_entry["id"] = entry["id"]
    converged_records = {"ev-1": rec(converged_entry["id"], snap(amount=20, note="local"))}
    resolved = plan([converged_entry], links, records=converged_records, existing_conflicts=[refreshed])
    assert resolved.resolved_conflict_ids == [conflict["id"]]
    assert resolved.conflict_upserts == []
    assert resolved.link_updates == {converged_entry["id"]: {"base": snap(amount=20, note="local")}}


def test_ignored_link_is_skipped():
    entry = make_entry()
    base = snap()
    result = plan(
        [entry],
        {entry["id"]: {"eventId": "ev-1", "base": base, "ignored": True}},
        records={"ev-1": rec(entry["id"], snap(note="remote", amount=99))},
    )
    assert result == SyncPlan({}, [], [], [], {}, [], [], [], [], [])
