"""Shared test doubles for provider and engine tests."""

from __future__ import annotations

import copy
import json

from hermes_subscriptions.errors import error
from hermes_subscriptions.http import HttpResponse
from hermes_subscriptions.integrations import events
from hermes_subscriptions.integrations.base import (
    CalendarInfo,
    EventRecord,
    FetchResult,
    ImportCandidate,
    RemoteEvent,
)


def json_response(payload, status=200, headers=None):
    return HttpResponse(
        status=status,
        headers=dict(headers or {}),
        body=json.dumps(payload).encode("utf-8"),
    )


class FakeHttp:
    """Scripted HTTP double: queue of responses/exceptions/callables."""

    def __init__(self, *results):
        self.results = list(results)
        self.calls = []

    def request(self, method, url, *, headers=None, json_body=None, form=None):
        call = {
            "method": method,
            "url": url,
            "headers": dict(headers or {}),
            "json_body": json_body,
            "form": form,
        }
        self.calls.append(call)
        if not self.results:
            raise AssertionError(f"unexpected HTTP call: {method} {url}")
        result = self.results.pop(0)
        if isinstance(result, Exception):
            raise result
        if callable(result):
            result = result(call)
        return result

    def add(self, *results):
        self.results.extend(results)


class FakeProvider:
    """In-memory calendar provider implementing the full protocol."""

    provider_id = "google"

    def __init__(self, calendars=None):
        self.calendars = list(
            calendars
            or [
                CalendarInfo("cal-1", "Subscriptions", False, "UTC", "owner"),
                CalendarInfo("cal-2", "Other", False, "UTC", "owner"),
            ]
        )
        self.current_calendar = None
        self.events: dict[str, RemoteEvent] = {}
        self.records: dict[str, EventRecord] = {}
        self.candidates: dict[str, ImportCandidate] = {}
        self.insert_calls = 0
        self.update_calls = 0
        self.delete_calls = 0
        self.fail_insert_numbers: set[int] = set()
        self.next_sync_token = "tok-1"
        self._next_id = 1
        self.delta_ids = None
        self.cancelled_events: list[RemoteEvent] = []

    def add_event(
        self,
        remote_id,
        subscription_id,
        snapshot,
        *,
        revision=1,
        status="confirmed",
        parse_error=None,
    ):
        self.cancelled_events = [item for item in self.cancelled_events if item.remote_id != remote_id]
        private = {
            events.PRIVATE_MARKER_KEY: events.PRIVATE_MARKER_VALUE,
            events.PRIVATE_ID_KEY: subscription_id,
            events.PRIVATE_REVISION_KEY: str(revision),
            events.PRIVATE_SOURCE_KEY: events.PRIVATE_SOURCE_VALUE,
        }
        self.events[remote_id] = RemoteEvent(
            remote_id=remote_id,
            etag="fake-etag",
            updated="2026-12-15T00:00:00Z",
            status=status,
            summary="💳 " + str((snapshot or {}).get("name") or "Subscription"),
            description="",
            start_date="2026-12-15",
            end_date="2026-12-16",
            recurrence=[],
            reminder_minutes=[],
            private_props=private,
        )
        if parse_error:
            self.records[remote_id] = EventRecord(
                remote_id=remote_id,
                subscription_id=subscription_id,
                revision=revision,
                snapshot={},
                parse_error=parse_error,
            )
        else:
            cleaned = copy.deepcopy(snapshot)
            if isinstance(cleaned, dict) and isinstance(cleaned.get("remind_days"), list):
                allowed = {0, 1, 2, 3, 4, 5, 6, 7, 14, 28}
                cleaned["remind_days"] = sorted({d for d in cleaned["remind_days"] if d in allowed})
            self.records[remote_id] = EventRecord(
                remote_id=remote_id,
                subscription_id=subscription_id,
                revision=revision,
                snapshot=cleaned,
                parse_error=None,
            )
        return remote_id

    def add_candidate(self, remote_id, source, fields, *, confidence="high", parse_note=None):
        candidate = ImportCandidate(
            remote_id=remote_id,
            source=source,
            fields=copy.deepcopy(fields),
            confidence=confidence,
            raw_summary=events.build_summary(fields) if fields.get("name") else "",
            parse_note=parse_note,
        )
        self.candidates[remote_id] = candidate
        if source == "managed":
            snapshot = {key: value for key, value in fields.items() if key != "id"}
            self.add_event(remote_id, fields.get("id") or f"orphan-{remote_id}", snapshot)
        else:
            self.events[remote_id] = RemoteEvent(
                remote_id=remote_id,
                etag="",
                updated="",
                status="confirmed",
                summary=f"💳 {fields.get('name', '')}",
                description="",
                start_date=fields.get("date") or "2026-12-15",
                end_date="2026-12-16",
                recurrence=[],
                reminder_minutes=[],
                private_props={},
            )
        return candidate

    def set_remote_snapshot(self, remote_id, snapshot, *, revision=None):
        record = self.records[remote_id]
        new_revision = revision if revision is not None else record.revision + 1
        return self.add_event(remote_id, record.subscription_id, snapshot, revision=new_revision)

    def set_parse_error(self, remote_id, subscription_id, parse_error="unparseable"):
        return self.add_event(remote_id, subscription_id, {}, parse_error=parse_error)

    def insert_event(self, record, today):
        self.insert_calls += 1
        if self.insert_calls in self.fail_insert_numbers:
            raise error("google_unavailable", status=502)
        remote_id = f"ev-{self._next_id}"
        self._next_id += 1
        return self._remote_for(
            self.add_event(remote_id, record.subscription_id, record.snapshot, revision=record.revision)
        )

    def update_event(self, remote_id, record, today):
        self.update_calls += 1
        if remote_id not in self.events:
            raise error("event_not_found", status=404)
        self.add_event(remote_id, record.subscription_id, record.snapshot, revision=record.revision)
        return self._remote_for(remote_id)

    def _remote_for(self, remote_id):
        return copy.deepcopy(self.events[remote_id])

    def delete_event(self, remote_id):
        self.delete_calls += 1
        if remote_id in self.events:
            self.cancel_remote_event(remote_id)
        self.events.pop(remote_id, None)
        self.records.pop(remote_id, None)

    def fetch_events(self, sync_token=None, include_deleted=True):
        if sync_token:
            if self.delta_ids is not None:
                events = [
                    copy.deepcopy(self.events[rid]) for rid in sorted(self.delta_ids) if rid in self.events
                ]
            else:
                events = [copy.deepcopy(event) for event in self.events.values()]
            events.extend(copy.deepcopy(event) for event in self.cancelled_events)
            return FetchResult(
                events=events,
                next_sync_token=self.next_sync_token,
                full_resync=False,
            )
        return FetchResult(
            events=[copy.deepcopy(event) for event in self.events.values()],
            next_sync_token=self.next_sync_token,
            full_resync=False,
        )

    def cancel_remote_event(self, remote_id):
        self.events.pop(remote_id, None)
        self.records.pop(remote_id, None)
        self.cancelled_events.append(
            RemoteEvent(
                remote_id=remote_id,
                etag="",
                updated="",
                status="cancelled",
                summary="",
                description="",
                start_date="",
                end_date="",
                recurrence=[],
                reminder_minutes=[],
                private_props={},
            )
        )

    def decode_event(self, remote):
        record = self.records.get(remote.remote_id)
        if record is None:
            return None
        return EventRecord(
            remote_id=record.remote_id,
            subscription_id=record.subscription_id,
            revision=record.revision,
            snapshot=copy.deepcopy(record.snapshot),
            parse_error=record.parse_error,
        )

    def parse_candidate(self, remote, include_unmarked=False):
        candidate = self.candidates.get(remote.remote_id)
        if candidate is None:
            return None
        if candidate.source == "unmarked" and not include_unmarked:
            return None
        return ImportCandidate(
            remote_id=candidate.remote_id,
            source=candidate.source,
            fields=copy.deepcopy(candidate.fields),
            confidence=candidate.confidence,
            raw_summary=candidate.raw_summary,
            matched_subscription_id=candidate.matched_subscription_id,
            duplicate_of=candidate.duplicate_of,
            parse_note=candidate.parse_note,
        )

    def list_calendars(self):
        return list(self.calendars)

    def create_calendar(self, summary, time_zone):
        info = CalendarInfo(f"cal-{len(self.calendars) + 1}", summary, False, time_zone, "owner")
        self.calendars.append(info)
        return info

    def select_calendar(self, calendar_id):
        found = next((item for item in self.calendars if item.id == calendar_id), None)
        if found is None:
            raise error("calendar_not_found", status=404)
        self.current_calendar = {"id": found.id, "summary": found.summary, "timeZone": found.time_zone}
        return dict(self.current_calendar)

    def status(self):
        return {
            "provider": "google",
            "state": "ready",
            "connected": bool(self.current_calendar),
            "calendar": self.current_calendar,
            "has_client": True,
            "has_token": True,
            "has_refresh": True,
            "scopes": [],
            "expiry": None,
            "client_id": "fake",
            "token_path": "",
            "error": None,
        }

    def save_client(self, payload):
        self.saved_client = payload
        return self.status()

    def install_token(self, payload):
        self.installed_token = payload
        return self.status()

    def auth_start(self):
        self.auth_state = "pending"
        return {
            "url": "https://accounts.google.com/o/oauth2/v2/auth?fake=1",
            "redirect_uri": "http://127.0.0.1:9999/oauth/callback",
        }

    def auth_status(self):
        return {"state": getattr(self, "auth_state", "idle"), "error": None}

    def auth_code(self, code):
        self.auth_state = "done"
        return self.auth_status()

    def auth_cancel(self):
        self.auth_state = "idle"

    def revoke(self):
        self.current_calendar = None

    def clear_local(self):
        self.current_calendar = None
