"""Google Calendar provider implementing the provider-neutral contract."""

from __future__ import annotations

from datetime import date
from pathlib import Path

from ...errors import error
from ...http import HttpClient
from ...storage import JsonStore, file_lock, write_json_atomic
from ..base import (
    CalendarInfo,
    EventRecord,
    FetchResult,
    ImportCandidate,
    RemoteEvent,
)
from . import mapping
from .api import GoogleCalendarApi, SyncTokenExpired
from .oauth import GoogleOAuth, parse_client_json


def _to_remote(item: dict) -> RemoteEvent:
    start = item.get("start") if isinstance(item.get("start"), dict) else {}
    end = item.get("end") if isinstance(item.get("end"), dict) else {}
    start_date = start.get("date") if isinstance(start.get("date"), str) else ""
    end_date = end.get("date") if isinstance(end.get("date"), str) else ""
    recurrence = [str(line) for line in item.get("recurrence") or [] if isinstance(line, str)]
    reminders = item.get("reminders") if isinstance(item.get("reminders"), dict) else {}
    minutes: list[int] = []
    for override in reminders.get("overrides") or []:
        if not isinstance(override, dict) or override.get("method") != "popup":
            continue
        value = override.get("minutes")
        if isinstance(value, bool):
            continue
        if isinstance(value, (int, float)) and float(value).is_integer():
            minutes.append(int(value))
    extended = item.get("extendedProperties") if isinstance(item.get("extendedProperties"), dict) else {}
    private_raw = extended.get("private") if isinstance(extended.get("private"), dict) else {}
    private_props = {str(key): str(value) for key, value in private_raw.items()}
    return RemoteEvent(
        remote_id=str(item.get("id") or ""),
        etag=str(item.get("etag") or ""),
        updated=str(item.get("updated") or ""),
        status=str(item.get("status") or "confirmed"),
        summary=str(item.get("summary") or ""),
        description=str(item.get("description") or ""),
        start_date=start_date,
        end_date=end_date,
        recurrence=recurrence,
        reminder_minutes=minutes,
        private_props=private_props,
    )


class GoogleProvider:
    provider_id = "google"

    def __init__(self, data_dir: Path, http: HttpClient | None = None) -> None:
        self.data_dir = Path(data_dir)
        google_dir = self.data_dir / "integrations" / "google"
        self.credentials_path = google_dir / "credentials.json"
        self.settings_path = google_dir / "settings.json"
        self.http = http or HttpClient()
        self.oauth = GoogleOAuth(self.credentials_path, self.http)
        self.api = GoogleCalendarApi(self.http, self.oauth)
        self._settings_store = JsonStore(self.settings_path)

    # -- auth delegation ----------------------------------------------------

    def save_client(self, payload: dict) -> dict:
        if isinstance(payload, dict) and "json" in payload:
            client = parse_client_json(payload.get("json"))
        else:
            client = parse_client_json(payload)
        return self.oauth.set_client(client)

    def install_token(self, payload) -> dict:
        if isinstance(payload, dict) and "token" in payload:
            payload = payload["token"]
        return self.oauth.install_token(payload)

    def auth_start(self) -> dict:
        return self.oauth.auth_start()

    def auth_status(self) -> dict:
        return self.oauth.auth_status()

    def auth_code(self, code: str) -> dict:
        return self.oauth.auth_code(code)

    def auth_cancel(self) -> None:
        self.oauth.auth_cancel()

    def revoke(self) -> None:
        self.oauth.revoke()
        self.clear_local()

    def clear_local(self) -> None:
        with file_lock(self.credentials_path):
            try:
                self.credentials_path.unlink()
            except FileNotFoundError:
                pass
        with file_lock(self.settings_path):
            write_json_atomic(self.settings_path, {})

    # -- calendar selection -------------------------------------------------

    def _load_settings(self) -> dict:
        with file_lock(self.settings_path):
            raw = self._settings_store.read({})
            if self._settings_store.last_error:
                self._settings_store.quarantine()
                return {}
            return raw if isinstance(raw, dict) else {}

    def _calendar(self) -> dict | None:
        calendar = self._load_settings().get("calendar")
        if isinstance(calendar, dict) and calendar.get("id"):
            return calendar
        return None

    def _calendar_id(self) -> str:
        calendar = self._calendar()
        if not calendar:
            raise error("google_not_configured", status=400)
        return str(calendar["id"])

    def status(self) -> dict:
        auth = self.oauth.status()
        calendar = self._calendar()
        connected = auth.get("state") == "ready" and bool(calendar and calendar.get("id"))
        return {"provider": self.provider_id, **auth, "calendar": calendar, "connected": connected}

    def list_calendars(self) -> list[CalendarInfo]:
        return self.api.list_calendars()

    def create_calendar(self, summary: str, time_zone: str) -> CalendarInfo:
        return self.api.insert_calendar(summary, time_zone)

    def select_calendar(self, calendar_id: str) -> dict:
        calendars = self.api.list_calendars()
        found = next((info for info in calendars if info.id == calendar_id), None)
        if found is None:
            raise error("calendar_not_found", status=404, calendar=calendar_id)
        calendar = {"id": found.id, "summary": found.summary, "timeZone": found.time_zone}
        with file_lock(self.settings_path):
            write_json_atomic(self.settings_path, {"calendar": calendar})
        return calendar

    # -- events -------------------------------------------------------------

    def fetch_events(self, sync_token: str | None = None, include_deleted: bool = True) -> FetchResult:
        calendar_id = self._calendar_id()
        full_resync = False
        try:
            items, next_token = self.api.list_events(
                calendar_id,
                sync_token=sync_token,
                show_deleted=bool(sync_token) and include_deleted,
            )
        except SyncTokenExpired:
            items, next_token = self.api.list_events(calendar_id, sync_token=None, show_deleted=False)
            full_resync = True
        events = [_to_remote(item) for item in items if isinstance(item, dict) and item.get("id")]
        return FetchResult(events=events, next_sync_token=next_token, full_resync=full_resync)

    def insert_event(self, record: EventRecord, today: date) -> RemoteEvent:
        calendar_id = self._calendar_id()
        body = mapping.encode_event(record, today)
        created = self.api.insert_event(calendar_id, body)
        if not created.get("id"):
            raise error("google_bad_response", status=502, reason="Created event has no id")
        return _to_remote(created)

    def update_event(self, remote_id: str, record: EventRecord, today: date) -> RemoteEvent:
        calendar_id = self._calendar_id()
        body = mapping.encode_event(record, today)
        updated = self.api.update_event(calendar_id, remote_id, body)
        if not updated.get("id"):
            raise error("google_bad_response", status=502, reason="Updated event has no id")
        return _to_remote(updated)

    def delete_event(self, remote_id: str) -> None:
        calendar_id = self._calendar_id()
        self.api.delete_event(calendar_id, remote_id)

    def decode_event(self, remote: RemoteEvent) -> EventRecord | None:
        return mapping.decode_event(remote)

    def parse_candidate(self, remote: RemoteEvent, include_unmarked: bool = False) -> ImportCandidate | None:
        return mapping.parse_candidate(remote, include_unmarked=include_unmarked)
