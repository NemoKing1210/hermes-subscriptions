"""Provider-neutral calendar integration contracts."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from typing import Protocol


@dataclass(frozen=True)
class CalendarInfo:
    id: str
    summary: str
    primary: bool
    time_zone: str
    access_role: str


@dataclass
class RemoteEvent:
    remote_id: str
    etag: str
    updated: str
    status: str
    summary: str
    description: str
    start_date: str
    end_date: str
    recurrence: list[str] = field(default_factory=list)
    reminder_minutes: list[int] = field(default_factory=list)
    private_props: dict[str, str] = field(default_factory=dict)


@dataclass
class EventRecord:
    remote_id: str
    subscription_id: str
    revision: int
    snapshot: dict
    parse_error: str | None = None


@dataclass
class FetchResult:
    events: list[RemoteEvent]
    next_sync_token: str | None
    full_resync: bool = False


@dataclass
class ImportCandidate:
    remote_id: str
    source: str
    fields: dict
    confidence: str
    raw_summary: str
    matched_subscription_id: str | None = None
    duplicate_of: str | None = None
    parse_note: str | None = None


class CalendarProvider(Protocol):
    provider_id: str

    def status(self) -> dict: ...

    def list_calendars(self) -> list[CalendarInfo]: ...

    def create_calendar(self, summary: str, time_zone: str) -> CalendarInfo: ...

    def select_calendar(self, calendar_id: str) -> dict: ...

    def fetch_events(self, sync_token: str | None = None, include_deleted: bool = True) -> FetchResult: ...

    def insert_event(self, record: EventRecord, today: date) -> RemoteEvent: ...

    def update_event(self, remote_id: str, record: EventRecord, today: date) -> RemoteEvent: ...

    def delete_event(self, remote_id: str) -> None: ...

    def decode_event(self, remote: RemoteEvent) -> EventRecord | None: ...

    def parse_candidate(
        self, remote: RemoteEvent, include_unmarked: bool = False
    ) -> ImportCandidate | None: ...

    def revoke(self) -> None: ...
