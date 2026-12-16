"""Three-way merge planner and (later) sync executor for calendar integrations."""

from __future__ import annotations

import copy
import threading
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

from ..constants import SYNC_FIELDS
from ..errors import PluginError, error
from ..models import (
    build_subscription,
    new_id,
    normalize_stored_subscription,
    schedule_signature,
    snapshot_of,
    utc_now,
)
from ..storage import JsonStore, file_lock
from ..store import SubscriptionStore
from .base import EventRecord

_ENGINE_LOCK = threading.RLock()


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
            if isinstance(link, dict) and link.get("adopted") and event_id:
                result.event_writes.append(EventWrite(sub_id, event_id, local_snap, "adopt"))
                _put_link(result, sub_id, local_snap)
                continue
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
        adopted = bool(isinstance(link, dict) and link.get("adopted"))
        if merged != remote_snap or adopted:
            reason = "adopt" if adopted and merged == remote_snap else "update"
            result.event_writes.append(EventWrite(sub_id, event_id, merged, reason))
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


# --------------------------------------------------------------------------- #
# sync state, executor, import and conflict resolution
# --------------------------------------------------------------------------- #


def default_state() -> dict:
    return {
        "version": 1,
        "calendar": None,
        "syncToken": None,
        "links": {},
        "tombstones": [],
        "conflicts": [],
        "policy": {
            "conflictPolicy": "ask",
            "syncOnChange": True,
            "autoSync": "off",
            "syncDebounceMs": 1500,
        },
        "lastSync": None,
        "needsImportReview": False,
        "ignoredEventIds": [],
    }


def _normalize_state(raw) -> dict:
    state = default_state()
    if not isinstance(raw, dict):
        return state
    state["version"] = 1
    state["calendar"] = raw.get("calendar") if isinstance(raw.get("calendar"), dict) else None
    token = raw.get("syncToken")
    state["syncToken"] = token if isinstance(token, str) and token else None
    state["links"] = raw.get("links") if isinstance(raw.get("links"), dict) else {}
    state["tombstones"] = raw.get("tombstones") if isinstance(raw.get("tombstones"), list) else []
    state["conflicts"] = raw.get("conflicts") if isinstance(raw.get("conflicts"), list) else []
    policy = raw.get("policy") if isinstance(raw.get("policy"), dict) else {}
    merged_policy = dict(state["policy"])
    if policy.get("conflictPolicy") in ("ask", "local", "remote"):
        merged_policy["conflictPolicy"] = policy["conflictPolicy"]
    if isinstance(policy.get("syncOnChange"), bool):
        merged_policy["syncOnChange"] = policy["syncOnChange"]
    if policy.get("autoSync") in ("off", "6h", "daily", "weekly"):
        merged_policy["autoSync"] = policy["autoSync"]
    if "syncDebounceMs" in policy:
        try:
            merged_policy["syncDebounceMs"] = max(0, min(10000, int(policy["syncDebounceMs"])))
        except (TypeError, ValueError):
            pass
    state["policy"] = merged_policy
    state["lastSync"] = raw.get("lastSync") if isinstance(raw.get("lastSync"), dict) else None
    state["needsImportReview"] = bool(raw.get("needsImportReview"))
    state["ignoredEventIds"] = (
        raw.get("ignoredEventIds") if isinstance(raw.get("ignoredEventIds"), list) else []
    )
    return state


class SyncStateStore:
    def __init__(self, path: Path) -> None:
        self.path = Path(path)
        self.store = JsonStore(self.path)

    def load(self) -> dict:
        with file_lock(self.path):
            raw = self.store.read(None)
            if raw is None:
                if self.store.last_error:
                    self.store.quarantine()
                return default_state()
            if not isinstance(raw, dict):
                self.store.quarantine()
                return default_state()
            return _normalize_state(raw)

    def save(self, state: dict) -> None:
        with file_lock(self.path):
            self.store.write(_normalize_state(state))


def _apply_conflict_upserts(existing: list[dict], resolved_ids: list, upserts: list[dict]) -> list[dict]:
    resolved = set(resolved_ids or [])
    upsert_map = {item["id"]: item for item in upserts or [] if isinstance(item, dict) and item.get("id")}
    result: list[dict] = []
    seen: set = set()
    for item in existing or []:
        if not isinstance(item, dict):
            continue
        cid = item.get("id")
        if cid in resolved:
            continue
        if cid in upsert_map:
            result.append(copy.deepcopy(upsert_map[cid]))
            seen.add(cid)
        else:
            result.append(copy.deepcopy(item))
    for item in upserts or []:
        if isinstance(item, dict) and item.get("id") and item["id"] not in seen:
            result.append(copy.deepcopy(item))
    return result


def _tombstone_id(tomb: dict):
    return tomb.get("id") or tomb.get("subscriptionId")


def _replace_entry(entries: list[dict], updated: dict) -> None:
    for index, entry in enumerate(entries):
        if entry.get("id") == updated.get("id"):
            entries[index] = updated
            return
    entries.append(updated)


def _remove_tombstones(tombstones: list[dict], ids: set) -> list[dict]:
    return [tomb for tomb in tombstones if _tombstone_id(tomb) not in ids]


def run_sync(
    provider,
    store: SubscriptionStore,
    state_store: SyncStateStore,
    *,
    policy: str = "ask",
    force_full: bool = False,
    today: date | None = None,
    now: str | None = None,
    progress: Callable[[dict], None] | None = None,
    cancel: Callable[[], bool] | None = None,
) -> dict:
    now = now or utc_now()
    today = today or date.today()
    state = state_store.load()
    if state.get("needsImportReview"):
        raise error("import_review_required", status=409)

    counts = {"created": 0, "updated": 0, "deleted": 0, "pulled": 0, "conflicts": 0}
    warnings: list[dict] = []
    links = {key: dict(value) for key, value in (state.get("links") or {}).items() if isinstance(value, dict)}
    tombstones = [dict(item) for item in (state.get("tombstones") or []) if isinstance(item, dict)]
    conflicts = [dict(item) for item in (state.get("conflicts") or []) if isinstance(item, dict)]

    def emit(**fields) -> None:
        if callable(progress):
            progress(dict(fields))

    def persist(last_sync: dict | None = None) -> None:
        state["links"] = links
        state["tombstones"] = tombstones
        state["conflicts"] = conflicts
        if last_sync is not None:
            state["lastSync"] = last_sync
        state_store.save(state)

    def check_cancel() -> None:
        if callable(cancel) and cancel():
            raise error("sync_cancelled", status=409)

    try:
        check_cancel()
        emit(phase="auth")
        entries = store.load_subscriptions()
        if getattr(store, "last_load_error", None) == "storage_corrupt":
            raise error("storage_corrupt", status=409)
        entries_by_id = {entry["id"]: entry for entry in entries}

        existing_tombstones = {_tombstone_id(item) for item in tombstones}
        for sub_id, link in links.items():
            if sub_id in entries_by_id or sub_id in existing_tombstones:
                continue
            if link.get("ignored") or not link.get("eventId"):
                continue
            tombstones.append(
                {
                    "id": sub_id,
                    "eventId": link.get("eventId"),
                    "base": link.get("base") or {},
                    "removedAt": now,
                }
            )
        if tombstones:
            persist()

        emit(phase="fetch")
        sync_token_used = (not force_full) and bool(state.get("syncToken"))
        fetched = provider.fetch_events(sync_token=None if force_full else state.get("syncToken"))
        check_cancel()

        cancelled_ids: set[str] = set()
        remote_records: dict[str, EventRecord] = {}
        for remote in fetched.events:
            status = getattr(remote, "status", "confirmed")
            if status == "cancelled":
                cancelled_ids.add(remote.remote_id)
                continue
            if not getattr(remote, "remote_id", ""):
                continue
            record = provider.decode_event(remote)
            if record is None:
                continue
            remote_records[remote.remote_id] = record

        incremental = sync_token_used and not getattr(fetched, "full_resync", False)
        if incremental:
            conflict_by_event = {
                item.get("eventId"): item
                for item in conflicts
                if isinstance(item, dict) and item.get("eventId")
            }
            for sub_id, link in links.items():
                event_id = link.get("eventId")
                if not event_id or event_id in remote_records or event_id in cancelled_ids:
                    continue
                conflict = conflict_by_event.get(event_id)
                if conflict:
                    kind = conflict.get("kind")
                    if kind == "remote_deleted":
                        continue
                    if kind == "unparseable_event":
                        remote_records[event_id] = EventRecord(
                            event_id, sub_id, 0, {}, parse_error="unparseable"
                        )
                        continue
                    remote_snap = conflict.get("remote")
                    if isinstance(remote_snap, dict):
                        remote_records[event_id] = EventRecord(
                            event_id,
                            sub_id,
                            int(link.get("baseRevision") or 0),
                            copy.deepcopy(remote_snap),
                        )
                        continue
                base = link.get("base")
                if isinstance(base, dict):
                    remote_records[event_id] = EventRecord(
                        event_id,
                        sub_id,
                        int(link.get("baseRevision") or 0),
                        copy.deepcopy(base),
                    )
            for tomb in tombstones:
                tid = _tombstone_id(tomb)
                event_id = tomb.get("eventId")
                if not tid or not event_id or event_id in remote_records or event_id in cancelled_ids:
                    continue
                conflict = conflict_by_event.get(event_id)
                if conflict:
                    kind = conflict.get("kind")
                    if kind == "remote_deleted":
                        continue
                    if kind == "unparseable_event":
                        remote_records[event_id] = EventRecord(
                            event_id, tid, 0, {}, parse_error="unparseable"
                        )
                        continue
                    remote_snap = conflict.get("remote")
                    if isinstance(remote_snap, dict):
                        remote_records[event_id] = EventRecord(event_id, tid, 0, copy.deepcopy(remote_snap))
                        continue
                base = tomb.get("base")
                if isinstance(base, dict):
                    remote_records[event_id] = EventRecord(event_id, tid, 0, copy.deepcopy(base))
            for conflict in conflicts:
                if not isinstance(conflict, dict):
                    continue
                event_id = conflict.get("eventId")
                if not event_id or event_id in remote_records or event_id in cancelled_ids:
                    continue
                if conflict.get("kind") == "remote_deleted":
                    continue
                sub_id = conflict.get("subscriptionId") or ""
                if conflict.get("kind") == "unparseable_event":
                    remote_records[event_id] = EventRecord(event_id, sub_id, 0, {}, parse_error="unparseable")
                elif isinstance(conflict.get("remote"), dict):
                    remote_records[event_id] = EventRecord(
                        event_id, sub_id, 0, copy.deepcopy(conflict["remote"])
                    )

        emit(phase="merge", total=len(remote_records))
        plan = plan_sync(
            entries,
            links,
            tombstones,
            remote_records,
            policy=policy,
            existing_conflicts=conflicts,
            now=now,
            today=today,
        )
        warnings = list(plan.warnings)

        if plan.local_deletes or plan.local_patches:
            if hasattr(store, "apply_changes"):
                entries_by_id = store.apply_changes(
                    plan.local_deletes,
                    plan.local_patches,
                    now=now,
                    today=today,
                )
            else:
                by_id = {entry["id"]: entry for entry in store.load_subscriptions()}
                for sub_id in plan.local_deletes:
                    by_id.pop(sub_id, None)
                for sub_id, patch in plan.local_patches.items():
                    if sub_id in by_id:
                        by_id[sub_id] = build_subscription(
                            patch, existing=by_id[sub_id], now=now, today=today
                        )
                    else:
                        restored = normalize_stored_subscription(
                            {**patch, "id": sub_id}, now=now, today=today
                        )
                        restored["id"] = sub_id
                        by_id[sub_id] = restored
                store.save_subscriptions(list(by_id.values()))
                entries_by_id = by_id
            counts["pulled"] += len(plan.local_patches)

        total_ops = len(plan.event_writes) + len(plan.event_deletes)
        processed = 0
        written_sub_ids: set[str] = set()
        emit(phase="push", total=total_ops, processed=processed)
        for write in plan.event_writes:
            written_sub_ids.add(write.subscription_id)
            check_cancel()
            current_entry = entries_by_id.get(write.subscription_id)
            revision = int(current_entry["revision"]) if current_entry else 1
            record = EventRecord(
                remote_id=write.event_id or "",
                subscription_id=write.subscription_id,
                revision=revision,
                snapshot=write.snapshot,
            )
            event_id = write.event_id
            created = False
            if event_id:
                try:
                    remote_event = provider.update_event(event_id, record, today)
                except PluginError as exc:
                    if exc.code == "event_not_found":
                        remote_event = provider.insert_event(record, today)
                        event_id = remote_event.remote_id
                        created = True
                    else:
                        raise
            else:
                remote_event = provider.insert_event(record, today)
                event_id = remote_event.remote_id
                created = True
            if not event_id:
                raise error("google_bad_response", status=502)
            base_snapshot = write.snapshot
            try:
                decoded = provider.decode_event(remote_event)
            except Exception:  # noqa: BLE001 — decoding the echo must not fail the write
                decoded = None
            if decoded is not None and not decoded.parse_error:
                base_snapshot = decoded.snapshot
                if base_snapshot.get("remind_days") != write.snapshot.get("remind_days"):
                    warnings.append(
                        {
                            "code": "reminder_unsupported",
                            "params": {"name": write.snapshot.get("name", "")},
                        }
                    )
            link = dict(links.get(write.subscription_id) or {})
            link["eventId"] = event_id
            link["base"] = base_snapshot
            link["baseRevision"] = revision
            link.pop("adopted", None)
            if getattr(remote_event, "updated", None):
                link["remoteUpdated"] = remote_event.updated
            if getattr(remote_event, "etag", None):
                link["etag"] = remote_event.etag
            links[write.subscription_id] = link
            counts["created" if created else "updated"] += 1
            processed += 1
            emit(phase="push", total=total_ops, processed=processed)
            persist()

        for delete in plan.event_deletes:
            check_cancel()
            try:
                provider.delete_event(delete.event_id)
            except PluginError as exc:
                if exc.code != "event_not_found":
                    raise
            if (
                delete.subscription_id
                and links.get(delete.subscription_id, {}).get("eventId") == delete.event_id
            ):
                links.pop(delete.subscription_id, None)
            else:
                for sub_id, link in list(links.items()):
                    if isinstance(link, dict) and link.get("eventId") == delete.event_id:
                        links.pop(sub_id, None)
            counts["deleted"] += 1
            processed += 1
            emit(phase="push", total=total_ops, processed=processed)
            persist()

        for sub_id, update in plan.link_updates.items():
            if sub_id in written_sub_ids:
                continue
            link = dict(links.get(sub_id) or {})
            link.update(update)
            if link.get("eventId"):
                links[sub_id] = link
        for sub_id in plan.link_removals:
            links.pop(sub_id, None)
        if plan.tombstone_removals:
            tombstones = _remove_tombstones(tombstones, set(plan.tombstone_removals))
        conflicts = _apply_conflict_upserts(conflicts, plan.resolved_conflict_ids, plan.conflict_upserts)
        counts["conflicts"] = len(conflicts)
        if fetched.full_resync or fetched.next_sync_token is not None:
            state["syncToken"] = fetched.next_sync_token
        last_sync = {
            "at": now,
            "status": "ok",
            "counts": counts,
            "warnings": warnings,
            "error": None,
        }
        persist(last_sync)
        emit(phase="done", total=total_ops, processed=processed)
        return {
            "ok": True,
            "counts": counts,
            "warnings": warnings,
            "conflicts": len(conflicts),
            "lastSync": last_sync,
        }
    except PluginError as exc:
        counts["conflicts"] = len(conflicts)
        state["links"] = links
        state["tombstones"] = tombstones
        state["conflicts"] = conflicts
        state["lastSync"] = {
            "at": now,
            "status": "error",
            "counts": counts,
            "warnings": warnings,
            "error": exc.code,
        }
        state_store.save(state)
        emit(phase="error", error=exc.code)
        raise


def import_preview(
    provider,
    store: SubscriptionStore,
    state_store: SyncStateStore,
    *,
    include_unmarked: bool = False,
    today: date | None = None,
) -> dict:
    del today
    state = state_store.load()
    links = state.get("links") if isinstance(state.get("links"), dict) else {}
    linked_ids = {
        str(link.get("eventId")) for link in links.values() if isinstance(link, dict) and link.get("eventId")
    }
    fetched = provider.fetch_events(sync_token=None)
    entries = store.load_subscriptions()
    signatures: dict[str, str] = {}
    for entry in entries:
        signatures.setdefault(schedule_signature(entry), entry["id"])

    items: list[dict] = []
    for remote in fetched.events:
        if getattr(remote, "status", "confirmed") == "cancelled" or not remote.remote_id:
            continue
        if remote.remote_id in linked_ids:
            continue
        candidate = provider.parse_candidate(remote, include_unmarked=include_unmarked)
        if candidate is None:
            continue
        matched = None
        if isinstance(candidate.fields, dict) and candidate.fields.get("name"):
            matched = signatures.get(schedule_signature(candidate.fields))
        if matched:
            candidate.duplicate_of = matched
            candidate.matched_subscription_id = matched
        items.append(
            {
                "remoteId": candidate.remote_id,
                "source": candidate.source,
                "fields": candidate.fields,
                "confidence": candidate.confidence,
                "rawSummary": candidate.raw_summary,
                "matchedSubscriptionId": candidate.matched_subscription_id,
                "duplicateOf": candidate.duplicate_of,
                "parseNote": candidate.parse_note,
            }
        )
    calendar = state.get("calendar")
    if calendar is None:
        try:
            calendar = provider.status().get("calendar")
        except Exception:  # noqa: BLE001 — preview should degrade gracefully
            calendar = None
    return {"items": items, "total": len(items), "calendar": calendar}


def calendar_has_candidates(provider, store: SubscriptionStore, include_unmarked: bool = False) -> bool:
    del store
    fetched = provider.fetch_events(sync_token=None)
    for remote in fetched.events:
        if getattr(remote, "status", "confirmed") == "cancelled" or not remote.remote_id:
            continue
        if provider.parse_candidate(remote, include_unmarked=include_unmarked) is not None:
            return True
    return False


def _import_apply_impl(
    provider,
    store: SubscriptionStore,
    state_store: SyncStateStore,
    *,
    event_ids: list[str] | None = None,
    actions: dict[str, str] | None = None,
    skip: bool = False,
    today: date | None = None,
    now: str | None = None,
) -> dict:
    now = now or utc_now()
    today = today or date.today()
    state = state_store.load()
    if skip:
        state["needsImportReview"] = False
        state_store.save(state)
        return {"skipped": True, "imported": 0, "linked": 0, "ids": []}
    preview = import_preview(provider, store, state_store, include_unmarked=True, today=today)
    candidates = {item["remoteId"]: item for item in preview["items"]}
    actions = actions if isinstance(actions, dict) else {}
    entries = store.load_subscriptions()
    entries_by_id = {entry["id"]: entry for entry in entries}
    existing_ids = set(entries_by_id)
    links = {key: dict(value) for key, value in (state.get("links") or {}).items() if isinstance(value, dict)}
    imported = 0
    linked = 0
    skipped_items = 0
    ids: list[str] = []
    modified = False
    for raw_id in event_ids or []:
        event_id = str(raw_id)
        candidate = candidates.get(event_id)
        if candidate is None:
            skipped_items += 1
            continue
        action = actions.get(event_id)
        if action == "skip":
            skipped_items += 1
            continue
        fields = candidate.get("fields")
        if not isinstance(fields, dict) or not str(fields.get("name") or "").strip():
            skipped_items += 1
            continue
        source = candidate.get("source")
        matched = candidate.get("matchedSubscriptionId")
        if action != "create" and action == "link" and matched and matched in entries_by_id:
            entry = entries_by_id[matched]
            links[matched] = {
                "eventId": event_id,
                "base": snapshot_of(fields),
                "baseRevision": entry["revision"],
                "adopted": True,
            }
            linked += 1
            ids.append(matched)
            modified = True
            continue
        marker_id = str(fields.get("id") or "").strip() if source == "managed" else ""
        payload = {key: value for key, value in fields.items() if key != "id"}
        if marker_id and marker_id not in existing_ids:
            chosen_id = marker_id
        else:
            chosen_id = new_id()
        entry = build_subscription({**payload, "id": chosen_id}, now=now, today=today)
        adopted = source != "managed" or not marker_id or chosen_id != marker_id
        link = {
            "eventId": event_id,
            "base": snapshot_of(fields),
            "baseRevision": entry["revision"],
        }
        if adopted:
            link["adopted"] = True
        entries.append(entry)
        entries_by_id[entry["id"]] = entry
        existing_ids.add(entry["id"])
        links[entry["id"]] = link
        imported += 1
        ids.append(entry["id"])
        modified = True
    if modified:
        store.save_subscriptions(entries)
    state["links"] = links
    state["needsImportReview"] = False
    state_store.save(state)
    return {"imported": imported, "linked": linked, "skipped": skipped_items, "ids": ids}


def _current_remote_record(provider, event_id):
    if not event_id:
        return None
    fetched = provider.fetch_events(sync_token=None)
    for remote in fetched.events:
        if getattr(remote, "status", "confirmed") == "cancelled":
            continue
        if getattr(remote, "remote_id", "") == event_id:
            return provider.decode_event(remote)
    return None


def _resolve_conflict_impl(
    store: SubscriptionStore,
    provider,
    state_store: SyncStateStore,
    conflict_id: str,
    payload: dict,
    *,
    today: date | None = None,
    now: str | None = None,
) -> dict:
    now = now or utc_now()
    today = today or date.today()
    payload = payload if isinstance(payload, dict) else {}
    state = state_store.load()
    conflicts = [dict(item) for item in (state.get("conflicts") or []) if isinstance(item, dict)]
    index = next((i for i, item in enumerate(conflicts) if item.get("id") == conflict_id), None)
    if index is None:
        raise error("conflict_not_found", status=404, conflictId=conflict_id)
    conflict = conflicts[index]
    kind = conflict.get("kind")
    sub_id = conflict.get("subscriptionId")
    entries = store.load_subscriptions()
    entry_map = {entry["id"]: entry for entry in entries}
    entry = entry_map.get(sub_id) if sub_id else None
    links = {key: dict(value) for key, value in (state.get("links") or {}).items() if isinstance(value, dict)}
    tombstones = [dict(item) for item in (state.get("tombstones") or []) if isinstance(item, dict)]

    if kind == "field_conflict":
        local_snap = snapshot_of(entry) if entry else None
        if local_snap != conflict.get("local"):
            base = _canonical_snapshot(conflict.get("base") or {})
            remote = conflict.get("remote")
            if isinstance(remote, dict) and local_snap is not None:
                local_changes, remote_changes, diffs = diff_snapshots(base, local_snap, remote)
                suggested = _suggested(
                    local_snap, _canonical_snapshot(remote), local_changes, remote_changes, diffs
                )
                fields = _conflict_fields(diffs)
            else:
                suggested = conflict.get("suggested")
                fields = conflict.get("fields") or []
            refreshed = _refresh_conflict(
                conflict,
                "field_conflict",
                sub_id=sub_id,
                event_id=conflict.get("eventId"),
                base=conflict.get("base"),
                local=local_snap,
                remote=conflict.get("remote"),
                suggested=suggested,
                fields=fields,
                local_revision=entry["revision"] if entry else None,
                now=now,
            )
            conflicts[index] = refreshed
            state["conflicts"] = conflicts
            state_store.save(state)
            raise error(
                "conflict_stale",
                status=409,
                conflictId=conflict_id,
                version=refreshed["version"],
            )

    expected = payload.get("version")
    if expected is None:
        raise error("conflict_stale", status=409, conflictId=conflict_id, version=conflict.get("version"))
    try:
        expected_version = int(expected)
    except (TypeError, ValueError):
        raise error("bad_request", status=400, field="version") from None
    if expected_version != int(conflict.get("version") or 0):
        raise error(
            "conflict_stale",
            status=409,
            conflictId=conflict_id,
            version=conflict.get("version"),
        )

    if kind in (
        "field_conflict",
        "remote_deleted",
        "local_deleted_remote_changed",
        "unparseable_event",
        "orphan_event",
    ):
        event_id = conflict.get("eventId")
        current = _current_remote_record(provider, event_id)
        if kind == "remote_deleted":
            if current is not None:
                current_snap = None if current.parse_error else _canonical_snapshot(current.snapshot)
                refreshed = _refresh_conflict(
                    conflict,
                    kind,
                    sub_id=sub_id,
                    event_id=event_id,
                    base=conflict.get("base"),
                    local=conflict.get("local"),
                    remote=current_snap,
                    suggested=None,
                    fields=[],
                    local_revision=conflict.get("localRevision"),
                    now=now,
                )
                conflicts[index] = refreshed
                state["conflicts"] = conflicts
                state_store.save(state)
                raise error(
                    "conflict_stale",
                    status=409,
                    conflictId=conflict_id,
                    version=refreshed["version"],
                )
        else:
            expected_remote = conflict.get("remote") if isinstance(conflict.get("remote"), dict) else None
            if kind == "unparseable_event":
                stale = current is None or not current.parse_error
                new_remote = None
            else:
                current_snap = (
                    None if current is None or current.parse_error else _canonical_snapshot(current.snapshot)
                )
                expected_canon = _canonical_snapshot(expected_remote) if expected_remote else None
                stale = current_snap != expected_canon
                new_remote = current_snap
            if stale:
                if kind == "field_conflict":
                    base = _canonical_snapshot(conflict.get("base") or {})
                    local_snap = conflict.get("local")
                    if isinstance(local_snap, dict) and isinstance(new_remote, dict):
                        lc, rc, diffs = diff_snapshots(base, local_snap, new_remote)
                        suggested = _suggested(local_snap, new_remote, lc, rc, diffs)
                        new_fields = _conflict_fields(diffs)
                    else:
                        suggested = conflict.get("suggested")
                        new_fields = conflict.get("fields") or []
                    refreshed = _refresh_conflict(
                        conflict,
                        "field_conflict",
                        sub_id=sub_id,
                        event_id=event_id,
                        base=conflict.get("base"),
                        local=local_snap,
                        remote=new_remote,
                        suggested=suggested,
                        fields=new_fields,
                        local_revision=conflict.get("localRevision"),
                        now=now,
                    )
                else:
                    refreshed = _refresh_conflict(
                        conflict,
                        kind,
                        sub_id=sub_id,
                        event_id=event_id,
                        base=conflict.get("base"),
                        local=conflict.get("local"),
                        remote=new_remote,
                        suggested=conflict.get("suggested"),
                        fields=conflict.get("fields") or [],
                        local_revision=conflict.get("localRevision"),
                        now=now,
                    )
                conflicts[index] = refreshed
                state["conflicts"] = conflicts
                state_store.save(state)
                raise error(
                    "conflict_stale",
                    status=409,
                    conflictId=conflict_id,
                    version=refreshed["version"],
                )

    if kind == "field_conflict":
        if entry is None:
            raise error("conflict_stale", status=409, conflictId=conflict_id, version=conflict.get("version"))
        choices = payload.get("choices") if isinstance(payload.get("choices"), dict) else {}
        local_snap = snapshot_of(entry)
        raw_remote = conflict.get("remote")
        remote_snap = _canonical_snapshot(raw_remote) if isinstance(raw_remote, dict) else {}
        conflict_fields = [
            item.get("field") for item in conflict.get("fields") or [] if isinstance(item, dict)
        ]
        for name in conflict_fields:
            if choices.get(name) not in ("local", "remote"):
                raise error("bad_request", status=400, field=name)
        suggested = conflict.get("suggested") if isinstance(conflict.get("suggested"), dict) else {}
        merged = dict(suggested)
        for name in SYNC_FIELDS:
            merged.setdefault(name, local_snap.get(name))
        for name in conflict_fields:
            merged[name] = local_snap[name] if choices[name] == "local" else remote_snap[name]
        updated_entry = build_subscription(merged, existing=entry, now=now, today=today)
        snapshot = snapshot_of(updated_entry)
        event_id = conflict.get("eventId") or links.get(sub_id, {}).get("eventId")
        record = EventRecord(
            remote_id=event_id or "",
            subscription_id=sub_id,
            revision=updated_entry["revision"],
            snapshot=snapshot,
        )
        if event_id:
            try:
                provider.update_event(event_id, record, today)
            except PluginError as exc:
                if exc.code != "event_not_found":
                    raise
                inserted = provider.insert_event(record, today)
                event_id = inserted.remote_id
        else:
            inserted = provider.insert_event(record, today)
            event_id = inserted.remote_id
        _replace_entry(entries, updated_entry)
        store.save_subscriptions(entries)
        links[sub_id] = {
            "eventId": event_id,
            "base": snapshot,
            "baseRevision": updated_entry["revision"],
        }
    elif kind == "remote_deleted":
        action = payload.get("action")
        if action not in ("recreate", "delete_local"):
            raise error("bad_request", status=400, field="action")
        if action == "recreate":
            if entry is None:
                raise error(
                    "conflict_stale", status=409, conflictId=conflict_id, version=conflict.get("version")
                )
            snapshot = snapshot_of(entry)
            record = EventRecord(
                remote_id="",
                subscription_id=sub_id,
                revision=entry["revision"],
                snapshot=snapshot,
            )
            inserted = provider.insert_event(record, today)
            links[sub_id] = {
                "eventId": inserted.remote_id,
                "base": snapshot,
                "baseRevision": entry["revision"],
            }
        else:
            if entry is not None:
                entries = [item for item in entries if item.get("id") != sub_id]
                store.save_subscriptions(entries)
            links.pop(sub_id, None)
    elif kind == "local_deleted_remote_changed":
        action = payload.get("action")
        if action not in ("delete_remote", "restore"):
            raise error("bad_request", status=400, field="action")
        event_id = conflict.get("eventId")
        if action == "delete_remote":
            if event_id:
                try:
                    provider.delete_event(event_id)
                except PluginError as exc:
                    if exc.code != "event_not_found":
                        raise
            tombstones = _remove_tombstones(tombstones, {sub_id})
            links.pop(sub_id, None)
        else:
            raw_remote = conflict.get("remote")
            if not isinstance(raw_remote, dict) or not str(raw_remote.get("name") or "").strip():
                raise error("bad_request", status=400, field="remote")
            remote_snap = _canonical_snapshot(raw_remote)
            restored = normalize_stored_subscription({**remote_snap, "id": sub_id}, now=now, today=today)
            restored["id"] = sub_id
            restored["created_at"] = now
            restored["updated_at"] = now
            restored["revision"] = 1
            entries.append(restored)
            store.save_subscriptions(entries)
            links[sub_id] = {
                "eventId": event_id,
                "base": remote_snap,
                "baseRevision": restored["revision"],
            }
            tombstones = _remove_tombstones(tombstones, {sub_id})
    elif kind == "unparseable_event":
        action = payload.get("action")
        if action not in ("rewrite", "ignore"):
            raise error("bad_request", status=400, field="action")
        link = dict(links.get(sub_id) or {})
        event_id = conflict.get("eventId") or link.get("eventId")
        if action == "rewrite":
            if entry is None:
                raise error(
                    "conflict_stale", status=409, conflictId=conflict_id, version=conflict.get("version")
                )
            snapshot = snapshot_of(entry)
            record = EventRecord(
                remote_id=event_id or "",
                subscription_id=sub_id,
                revision=entry["revision"],
                snapshot=snapshot,
            )
            if event_id:
                try:
                    provider.update_event(event_id, record, today)
                except PluginError as exc:
                    if exc.code != "event_not_found":
                        raise
                    inserted = provider.insert_event(record, today)
                    event_id = inserted.remote_id
            else:
                inserted = provider.insert_event(record, today)
                event_id = inserted.remote_id
            links[sub_id] = {
                "eventId": event_id,
                "base": snapshot,
                "baseRevision": entry["revision"],
            }
        else:
            link["ignored"] = True
            if event_id:
                link["eventId"] = event_id
            if not isinstance(link.get("base"), dict):
                if isinstance(conflict.get("base"), dict):
                    link["base"] = _canonical_snapshot(conflict["base"])
                elif entry is not None:
                    link["base"] = snapshot_of(entry)
            links[sub_id] = link
    elif kind == "orphan_event":
        action = payload.get("action")
        if action not in ("import", "delete_remote"):
            raise error("bad_request", status=400, field="action")
        event_id = conflict.get("eventId")
        if action == "delete_remote":
            if event_id:
                try:
                    provider.delete_event(event_id)
                except PluginError as exc:
                    if exc.code != "event_not_found":
                        raise
        else:
            raw_remote = conflict.get("remote")
            if not isinstance(raw_remote, dict) or not str(raw_remote.get("name") or "").strip():
                raise error("bad_request", status=400, field="remote")
            remote_snap = _canonical_snapshot(raw_remote)
            candidate_id = str(sub_id or "").strip()
            if not candidate_id or candidate_id in entry_map:
                candidate_id = new_id()
            entry = build_subscription({**remote_snap, "id": candidate_id}, now=now, today=today)
            entry["id"] = candidate_id
            entries.append(entry)
            store.save_subscriptions(entries)
            links[candidate_id] = {
                "eventId": event_id,
                "base": remote_snap,
                "baseRevision": entry["revision"],
            }
    else:
        raise error("bad_request", status=400, field="kind")

    conflicts.pop(index)
    state["links"] = links
    state["conflicts"] = conflicts
    state["tombstones"] = tombstones
    state_store.save(state)
    return {"resolved": conflict_id, "conflicts": conflicts}


def _switch_calendar_impl(
    provider,
    store: SubscriptionStore,
    state_store: SyncStateStore,
    calendar_id: str,
    *,
    mode: str = "move",
    now: str | None = None,
    today: date | None = None,
) -> dict:
    del now
    del today
    if mode not in ("move", "leave"):
        raise error("bad_request", status=400, field="mode")
    calendars = provider.list_calendars()
    if not any(info.id == calendar_id for info in calendars):
        raise error("calendar_not_found", status=404, calendar=calendar_id)
    deleted = 0
    if mode == "move":
        fetched = provider.fetch_events(sync_token=None)
        for remote in fetched.events:
            if getattr(remote, "status", "confirmed") == "cancelled":
                continue
            if provider.decode_event(remote) is None:
                continue
            try:
                provider.delete_event(remote.remote_id)
            except PluginError as exc:
                if exc.code != "event_not_found":
                    raise
            deleted += 1
    calendar = provider.select_calendar(calendar_id)
    state = state_store.load()
    state["calendar"] = calendar
    state["links"] = {}
    state["tombstones"] = []
    state["conflicts"] = []
    state["syncToken"] = None
    state["needsImportReview"] = calendar_has_candidates(provider, store)
    state_store.save(state)
    return {
        "calendar": calendar,
        "mode": mode,
        "deleted": deleted,
        "needsImportReview": state["needsImportReview"],
    }


def import_apply(*args, **kwargs):
    with _ENGINE_LOCK:
        return _import_apply_impl(*args, **kwargs)


def resolve_conflict(*args, **kwargs):
    with _ENGINE_LOCK:
        return _resolve_conflict_impl(*args, **kwargs)


def switch_calendar(*args, **kwargs):
    with _ENGINE_LOCK:
        return _switch_calendar_impl(*args, **kwargs)
