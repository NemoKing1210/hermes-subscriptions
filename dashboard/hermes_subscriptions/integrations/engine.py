"""Three-way merge planner and (later) sync executor for calendar integrations."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date

from ..constants import SYNC_FIELDS
from ..models import new_id, normalize_stored_subscription, snapshot_of
from .base import EventRecord


@dataclass
class FieldDiff:
    field: str
    base: object
    local: object
    remote: object


@dataclass
class EventWrite:
    subscription_id: str
    event_id: str | None
    snapshot: dict
    reason: str


@dataclass
class EventDelete:
    subscription_id: str | None
    event_id: str
    reason: str


@dataclass
class SyncPlan:
    local_patches: dict = field(default_factory=dict)
    local_deletes: list = field(default_factory=list)
    event_writes: list = field(default_factory=list)
    event_deletes: list = field(default_factory=list)
    link_updates: dict = field(default_factory=dict)
    link_removals: list = field(default_factory=list)
    tombstone_removals: list = field(default_factory=list)
    conflict_upserts: list = field(default_factory=list)
    resolved_conflict_ids: list = field(default_factory=list)
    warnings: list = field(default_factory=list)


def _canonical_snapshot(value) -> dict:
    return snapshot_of(normalize_stored_subscription(value if isinstance(value, dict) else {}))


def _canonical_entry(entry: dict) -> dict:
    return normalize_stored_subscription(entry)


def _entry_from_snapshot(snapshot: dict, sub_id: str, now: str) -> dict:
    entry = normalize_stored_subscription({**snapshot, "id": sub_id}, now=now)
    entry["id"] = sub_id
    entry["created_at"] = now
    entry["updated_at"] = now
    entry["revision"] = 1
    return entry


def diff_snapshots(base: dict, local: dict, remote: dict) -> tuple[dict, dict, dict]:
    base_c = _canonical_snapshot(base)
    local_c = _canonical_snapshot(local)
    remote_c = _canonical_snapshot(remote)
    local_changes: dict = {}
    remote_changes: dict = {}
    conflicts: dict[str, FieldDiff] = {}
    for name in SYNC_FIELDS:
        b, l, r = base_c[name], local_c[name], remote_c[name]
        if l != b and r != b:
            if l == r:
                continue
            conflicts[name] = FieldDiff(name, b, l, r)
        elif l != b:
            local_changes[name] = l
        elif r != b:
            remote_changes[name] = r
    return local_changes, remote_changes, conflicts


def _merge_snapshots(
    local: dict,
    remote: dict,
    local_changes: dict,
    remote_changes: dict,
    conflicts: dict,
    choice: str | None,
) -> dict:
    merged: dict = {}
    for name in SYNC_FIELDS:
        if name in conflicts:
            merged[name] = local[name] if choice == "local" else remote[name]
        elif name in local_changes:
            merged[name] = local[name]
        elif name in remote_changes:
            merged[name] = remote[name]
        else:
            merged[name] = local[name]
    return merged


def _suggested(local: dict, remote: dict, local_changes: dict, remote_changes: dict, conflicts: dict) -> dict:
    suggested: dict = {}
    for name in SYNC_FIELDS:
        if name in conflicts:
            continue
        if name in local_changes:
            suggested[name] = local[name]
        elif name in remote_changes:
            suggested[name] = remote[name]
        else:
            suggested[name] = local[name]
    return suggested


def _conflict_fields(conflicts: dict) -> list[dict]:
    return [
        {
            "field": name,
            "base": conflicts[name].base,
            "local": conflicts[name].local,
            "remote": conflicts[name].remote,
        }
        for name in SYNC_FIELDS
        if name in conflicts
    ]


def _new_conflict(
    kind: str,
    *,
    sub_id: str | None,
    event_id: str | None,
    base: dict | None,
    local: dict | None,
    remote: dict | None,
    suggested: dict | None,
    fields: list,
    local_revision: int | None,
    now: str,
) -> dict:
    return {
        "id": new_id(),
        "kind": kind,
        "subscriptionId": sub_id,
        "eventId": event_id,
        "version": 1,
        "createdAt": now,
        "updatedAt": now,
        "base": base,
        "local": local,
        "remote": remote,
        "suggested": suggested,
        "fields": fields or [],
        "localRevision": local_revision,
    }


def _refresh_conflict(
    existing: dict,
    kind: str,
    *,
    sub_id: str | None,
    event_id: str | None,
    base: dict | None,
    local: dict | None,
    remote: dict | None,
    suggested: dict | None,
    fields: list,
    local_revision: int | None,
    now: str,
) -> dict:
    fields = fields or []
    changed = (
        existing.get("kind") != kind
        or existing.get("subscriptionId") != sub_id
        or existing.get("eventId") != event_id
        or existing.get("base") != base
        or existing.get("local") != local
        or existing.get("remote") != remote
        or existing.get("suggested") != suggested
        or (existing.get("fields") or []) != fields
    )
    version = int(existing.get("version") or 1) + (1 if changed else 0)
    record = {
        "id": existing.get("id") or new_id(),
        "kind": kind,
        "subscriptionId": sub_id,
        "eventId": event_id,
        "version": version,
        "createdAt": existing.get("createdAt") or now,
        "updatedAt": now if changed else (existing.get("updatedAt") or now),
        "base": base,
        "local": local,
        "remote": remote,
        "suggested": suggested,
        "fields": fields,
        "localRevision": local_revision,
    }
    if existing.get("remoteRaw") is not None:
        record["remoteRaw"] = existing["remoteRaw"]
    return record


def _put_link(result: SyncPlan, sub_id: str, base_snapshot: dict, event_id: str | None = None) -> None:
    value = {"base": base_snapshot}
    if event_id:
        value["eventId"] = event_id
    result.link_updates[sub_id] = value


def _policy_merge(
    result: SyncPlan,
    *,
    sub_id: str,
    event_id: str | None,
    base: dict,
    local: dict,
    remote: dict,
    local_changes: dict,
    remote_changes: dict,
    conflicts: dict,
    choice: str,
    is_new_link: bool,
) -> None:
    merged = _merge_snapshots(local, remote, local_changes, remote_changes, conflicts, choice)
    patch = {name: merged[name] for name in SYNC_FIELDS if merged[name] != local[name]}
    if patch:
        result.local_patches[sub_id] = patch
    if merged != remote:
        reason = "conflict_local" if conflicts and choice == "local" else "update"
        result.event_writes.append(EventWrite(sub_id, event_id, merged, reason))
    if is_new_link:
        _put_link(result, sub_id, merged, event_id)
    elif merged != base:
        _put_link(result, sub_id, merged)


def plan_sync(
    subscriptions: list[dict],
    links: dict[str, dict],
    tombstones: list[dict],
    remote_records: dict[str, EventRecord],
    *,
    policy: str = "ask",
    existing_conflicts: list[dict] | None = None,
    now: str,
    today: date,
) -> SyncPlan:
    """Compute the merge plan purely from local state and decoded remote events."""
    del today  # date is accepted for parity with the executor; the planner is date-free
    if policy not in ("ask", "local", "remote"):
        policy = "ask"
    result = SyncPlan()
    entries = [_canonical_entry(item) for item in subscriptions or [] if isinstance(item, dict)]
    local_map = {entry["id"]: entry for entry in entries}
    local_snapshots = {entry["id"]: snapshot_of(entry) for entry in entries}
    links = links if isinstance(links, dict) else {}
    tombstones = [item for item in (tombstones or []) if isinstance(item, dict)]
    records = remote_records if isinstance(remote_records, dict) else {}

    handled_subs: set[str] = set()
    handled_tombstones: set[str] = set()
    active_conflict_subs: set[str] = set()
    used_remote_ids: set[str] = {
        str(link.get("eventId")) for link in links.values() if isinstance(link, dict) and link.get("eventId")
    }

    by_sub: dict[str, EventRecord] = {}
    for remote_id in sorted(records.keys(), key=str):
        record = records[remote_id]
        if not isinstance(record, EventRecord):
            continue
        sid = record.subscription_id
        if sid in by_sub:
            result.warnings.append({"code": "duplicate_event", "params": {"subscriptionId": sid}})
            continue
        by_sub[sid] = record

    # 1. Refresh or resolve conflicts that are already open.
    for conflict in existing_conflicts or []:
        if not isinstance(conflict, dict):
            continue
        cid = conflict.get("id")
        kind = conflict.get("kind")
        sub_id = conflict.get("subscriptionId")
        event_id = conflict.get("eventId")
        entry = local_map.get(sub_id) if sub_id else None
        local_snap = local_snapshots.get(sub_id) if sub_id else None
        link = links.get(sub_id) if sub_id else None
        if not isinstance(link, dict):
            link = {}
        record = records.get(event_id) if event_id else None
        if record is None and sub_id:
            record = by_sub.get(sub_id)
        if record is not None and event_id is None:
            event_id = record.remote_id
        rec_snap = (
            _canonical_snapshot(record.snapshot) if record is not None and not record.parse_error else None
        )

        if kind == "field_conflict":
            if entry is None or record is None or record.parse_error or rec_snap is None:
                result.resolved_conflict_ids.append(cid)
                continue
            event_id = event_id or record.remote_id
            base = _canonical_snapshot(link.get("base") or conflict.get("base") or {})
            local_changes, remote_changes, conflicts = diff_snapshots(base, local_snap, rec_snap)
            if not conflicts:
                result.resolved_conflict_ids.append(cid)
                continue
            if policy in ("local", "remote"):
                _policy_merge(
                    result,
                    sub_id=sub_id,
                    event_id=event_id,
                    base=base,
                    local=local_snap,
                    remote=rec_snap,
                    local_changes=local_changes,
                    remote_changes=remote_changes,
                    conflicts=conflicts,
                    choice=policy,
                    is_new_link=False,
                )
                result.resolved_conflict_ids.append(cid)
                handled_subs.add(sub_id)
                continue
            suggested = _suggested(local_snap, rec_snap, local_changes, remote_changes, conflicts)
            fresh = _refresh_conflict(
                conflict,
                "field_conflict",
                sub_id=sub_id,
                event_id=event_id,
                base=base,
                local=local_snap,
                remote=rec_snap,
                suggested=suggested,
                fields=_conflict_fields(conflicts),
                local_revision=entry["revision"],
                now=now,
            )
            result.conflict_upserts.append(fresh)
            active_conflict_subs.add(sub_id)
            handled_subs.add(sub_id)
            continue

        if kind == "remote_deleted":
            event_id = event_id or link.get("eventId")
            base = _canonical_snapshot(link.get("base") or conflict.get("base") or {})
            if entry is None or record is not None:
                result.resolved_conflict_ids.append(cid)
                continue
            local_snap = local_snapshots[sub_id]
            if policy == "local":
                result.event_writes.append(EventWrite(sub_id, None, local_snap, "recreate"))
                _put_link(result, sub_id, local_snap)
                result.resolved_conflict_ids.append(cid)
                handled_subs.add(sub_id)
            elif policy == "remote":
                result.local_deletes.append(sub_id)
                result.link_removals.append(sub_id)
                result.resolved_conflict_ids.append(cid)
                handled_subs.add(sub_id)
            else:
                fresh = _refresh_conflict(
                    conflict,
                    "remote_deleted",
                    sub_id=sub_id,
                    event_id=event_id,
                    base=base,
                    local=local_snap,
                    remote=None,
                    suggested=None,
                    fields=[],
                    local_revision=entry["revision"],
                    now=now,
                )
                result.conflict_upserts.append(fresh)
                active_conflict_subs.add(sub_id)
                handled_subs.add(sub_id)
            continue

        if kind == "local_deleted_remote_changed":
            tomb = next(
                (item for item in tombstones if (item.get("id") or item.get("subscriptionId")) == sub_id),
                None,
            )
            event_id = event_id or (tomb.get("eventId") if tomb else None) or link.get("eventId")
            if event_id:
                record = records.get(event_id)
                if record is not None:
                    event_id = event_id or record.remote_id
                    rec_snap = None if record.parse_error else _canonical_snapshot(record.snapshot)
            base = _canonical_snapshot(
                (tomb or {}).get("base") or conflict.get("base") or link.get("base") or {}
            )
            if entry is not None or record is None:
                result.resolved_conflict_ids.append(cid)
                continue
            used_remote_ids.add(event_id)
            if policy == "remote" and rec_snap is not None:
                restored = _entry_from_snapshot(rec_snap, sub_id, now)
                result.local_patches[sub_id] = restored
                result.link_updates[sub_id] = {"eventId": event_id, "base": rec_snap}
                result.tombstone_removals.append(sub_id)
                result.resolved_conflict_ids.append(cid)
                handled_tombstones.add(sub_id)
            elif policy == "local" or (policy == "remote" and rec_snap is None):
                result.event_deletes.append(EventDelete(sub_id, event_id, "local_deleted"))
                result.tombstone_removals.append(sub_id)
                result.resolved_conflict_ids.append(cid)
                handled_tombstones.add(sub_id)
            else:
                fresh = _refresh_conflict(
                    conflict,
                    "local_deleted_remote_changed",
                    sub_id=sub_id,
                    event_id=event_id,
                    base=base,
                    local=None,
                    remote=rec_snap,
                    suggested=None,
                    fields=[],
                    local_revision=None,
                    now=now,
                )
                result.conflict_upserts.append(fresh)
                active_conflict_subs.add(sub_id)
                handled_tombstones.add(sub_id)
            continue

        if kind == "unparseable_event":
            event_id = event_id or link.get("eventId") or (record.remote_id if record else None)
            base = _canonical_snapshot(link.get("base") or conflict.get("base") or {})
            if entry is None or record is None or not record.parse_error:
                result.resolved_conflict_ids.append(cid)
                continue
            used_remote_ids.add(record.remote_id)
            local_snap = local_snapshots[sub_id]
            if policy == "local":
                result.event_writes.append(EventWrite(sub_id, record.remote_id, local_snap, "rewrite"))
                _put_link(result, sub_id, local_snap)
                result.resolved_conflict_ids.append(cid)
                handled_subs.add(sub_id)
            else:
                fresh = _refresh_conflict(
                    conflict,
                    "unparseable_event",
                    sub_id=sub_id,
                    event_id=record.remote_id,
                    base=base,
                    local=local_snap,
                    remote=None,
                    suggested=None,
                    fields=[],
                    local_revision=entry["revision"],
                    now=now,
                )
                result.conflict_upserts.append(fresh)
                active_conflict_subs.add(sub_id)
                handled_subs.add(sub_id)
            continue

        if kind == "orphan_event":
            if record is None:
                result.resolved_conflict_ids.append(cid)
                continue
            if sub_id and sub_id in local_map:
                result.resolved_conflict_ids.append(cid)
                continue
            used_remote_ids.add(record.remote_id)
            fresh = _refresh_conflict(
                conflict,
                "orphan_event",
                sub_id=sub_id,
                event_id=record.remote_id,
                base=None,
                local=None,
                remote=rec_snap,
                suggested=None,
                fields=[],
                local_revision=None,
                now=now,
            )
            result.conflict_upserts.append(fresh)
            continue

    # 2. Merge local subscriptions.
    for entry in entries:
        sub_id = entry["id"]
        if sub_id in handled_subs:
            continue
        link = links.get(sub_id)
        if isinstance(link, dict) and link.get("ignored"):
            continue
        if entry.get("frozen"):
            if isinstance(link, dict) and link.get("eventId"):
                result.event_deletes.append(EventDelete(sub_id, link["eventId"], "frozen"))
                result.link_removals.append(sub_id)
            continue
        local_snap = local_snapshots[sub_id]
        is_new_link = False
        if not isinstance(link, dict):
            remote = by_sub.get(sub_id)
            if remote is not None and remote.subscription_id == sub_id:
                used_remote_ids.add(remote.remote_id)
                if remote.parse_error:
                    if policy == "local":
                        result.event_writes.append(
                            EventWrite(sub_id, remote.remote_id, local_snap, "rewrite")
                        )
                        _put_link(result, sub_id, local_snap, remote.remote_id)
                    else:
                        result.conflict_upserts.append(
                            _new_conflict(
                                "unparseable_event",
                                sub_id=sub_id,
                                event_id=remote.remote_id,
                                base=None,
                                local=local_snap,
                                remote=None,
                                suggested=None,
                                fields=[],
                                local_revision=entry["revision"],
                                now=now,
                            )
                        )
                        active_conflict_subs.add(sub_id)
                    continue
                link = {
                    "eventId": remote.remote_id,
                    "base": _canonical_snapshot(remote.snapshot),
                }
                is_new_link = True
            else:
                result.event_writes.append(EventWrite(sub_id, None, local_snap, "create"))
                _put_link(result, sub_id, local_snap)
                continue

        event_id = link.get("eventId")
        base = _canonical_snapshot(link.get("base") or {})
        record = records.get(event_id) if event_id else None
        if record is None:
            if policy == "local":
                result.event_writes.append(EventWrite(sub_id, None, local_snap, "recreate"))
                _put_link(result, sub_id, local_snap)
            elif policy == "remote":
                result.local_deletes.append(sub_id)
                result.link_removals.append(sub_id)
            else:
                result.conflict_upserts.append(
                    _new_conflict(
                        "remote_deleted",
                        sub_id=sub_id,
                        event_id=event_id,
                        base=base,
                        local=local_snap,
                        remote=None,
                        suggested=None,
                        fields=[],
                        local_revision=entry["revision"],
                        now=now,
                    )
                )
                active_conflict_subs.add(sub_id)
            continue
        used_remote_ids.add(event_id)
        if record.parse_error:
            if policy == "local":
                result.event_writes.append(EventWrite(sub_id, event_id, local_snap, "rewrite"))
                _put_link(result, sub_id, local_snap, event_id if is_new_link else None)
            else:
                result.conflict_upserts.append(
                    _new_conflict(
                        "unparseable_event",
                        sub_id=sub_id,
                        event_id=event_id,
                        base=base,
                        local=local_snap,
                        remote=None,
                        suggested=None,
                        fields=[],
                        local_revision=entry["revision"],
                        now=now,
                    )
                )
                active_conflict_subs.add(sub_id)
            continue
        remote_snap = _canonical_snapshot(record.snapshot)
        local_changes, remote_changes, conflicts = diff_snapshots(base, local_snap, remote_snap)
        if conflicts:
            if policy in ("local", "remote"):
                _policy_merge(
                    result,
                    sub_id=sub_id,
                    event_id=event_id,
                    base=base,
                    local=local_snap,
                    remote=remote_snap,
                    local_changes=local_changes,
                    remote_changes=remote_changes,
                    conflicts=conflicts,
                    choice=policy,
                    is_new_link=is_new_link,
                )
            else:
                suggested = _suggested(local_snap, remote_snap, local_changes, remote_changes, conflicts)
                result.conflict_upserts.append(
                    _new_conflict(
                        "field_conflict",
                        sub_id=sub_id,
                        event_id=event_id,
                        base=base,
                        local=local_snap,
                        remote=remote_snap,
                        suggested=suggested,
                        fields=_conflict_fields(conflicts),
                        local_revision=entry["revision"],
                        now=now,
                    )
                )
                active_conflict_subs.add(sub_id)
            continue

        merged = _merge_snapshots(local_snap, remote_snap, local_changes, remote_changes, conflicts, None)
        patch = {name: merged[name] for name in SYNC_FIELDS if merged[name] != local_snap[name]}
        if patch:
            result.local_patches[sub_id] = patch
        if merged != remote_snap:
            result.event_writes.append(EventWrite(sub_id, event_id, merged, "update"))
        if is_new_link:
            result.link_updates[sub_id] = {"eventId": event_id, "base": merged}
        elif merged != base:
            _put_link(result, sub_id, merged)

    # 3. Tombstones (local deletions waiting for remote deletion).
    for tomb in tombstones:
        tid = tomb.get("id") or tomb.get("subscriptionId")
        if not tid or tid in handled_tombstones:
            continue
        if tid in local_map:
            result.tombstone_removals.append(tid)
            continue
        event_id = tomb.get("eventId")
        base = _canonical_snapshot(tomb.get("base") or {})
        record = records.get(event_id) if event_id else None
        if record is None:
            result.tombstone_removals.append(tid)
            continue
        used_remote_ids.add(event_id)
        if record.parse_error:
            rec_snap = None
            changed = True
        else:
            rec_snap = _canonical_snapshot(record.snapshot)
            changed = rec_snap != base
        if not changed or policy == "local":
            result.event_deletes.append(EventDelete(tid, event_id, "local_deleted"))
            result.tombstone_removals.append(tid)
        elif policy == "remote" and rec_snap is not None:
            restored = _entry_from_snapshot(rec_snap, tid, now)
            result.local_patches[tid] = restored
            result.link_updates[tid] = {"eventId": event_id, "base": rec_snap}
            result.tombstone_removals.append(tid)
        else:
            result.conflict_upserts.append(
                _new_conflict(
                    "local_deleted_remote_changed",
                    sub_id=tid,
                    event_id=event_id,
                    base=base,
                    local=None,
                    remote=rec_snap,
                    suggested=None,
                    fields=[],
                    local_revision=None,
                    now=now,
                )
            )
            active_conflict_subs.add(tid)

    # 4. Unknown marked remote events become orphan conflicts.
    for remote_id in sorted(records.keys(), key=str):
        if remote_id in used_remote_ids:
            continue
        record = records[remote_id]
        if not isinstance(record, EventRecord):
            continue
        if record.subscription_id and record.subscription_id in local_map:
            continue
        if record.subscription_id and record.subscription_id in active_conflict_subs:
            continue
        rec_snap = None if record.parse_error else _canonical_snapshot(record.snapshot)
        result.conflict_upserts.append(
            _new_conflict(
                "orphan_event",
                sub_id=record.subscription_id,
                event_id=remote_id,
                base=None,
                local=None,
                remote=rec_snap,
                suggested=None,
                fields=[],
                local_revision=None,
                now=now,
            )
        )

    return result
