"""Google Calendar v3 REST client (stdlib-only, retries, structured errors)."""

from __future__ import annotations

import time
import urllib.parse

from ...errors import PluginError, error, short_reason
from ..base import CalendarInfo

DEFAULT_BASE_URL = "https://www.googleapis.com/calendar/v3"
DEFAULT_RETRY_DELAYS = (1.0, 2.0, 4.0)
MAX_RETRY_AFTER_SECONDS = 30.0


class SyncTokenExpired(Exception):
    """Google invalidated the stored incremental sync token (HTTP 410)."""


def _try_payload(response) -> dict:
    try:
        payload = response.json()
    except (ValueError, UnicodeDecodeError):
        return {}
    return payload if isinstance(payload, dict) else {}


def _error_text(payload: dict) -> str:
    parts: list[str] = []
    inner = payload.get("error")
    if isinstance(inner, dict):
        for key in ("message", "status"):
            if inner.get(key):
                parts.append(str(inner[key]))
        for item in inner.get("errors") or []:
            if isinstance(item, dict):
                parts.append(str(item.get("reason") or ""))
                parts.append(str(item.get("message") or ""))
    elif isinstance(inner, str):
        parts.append(inner)
    if payload.get("error_description"):
        parts.append(str(payload["error_description"]))
    return " ".join(parts).lower()


def _is_scope_error(text: str) -> bool:
    if "insufficientpermissions" in text or "insufficient_scope" in text:
        return True
    if "access_token_scope_insufficient" in text:
        return True
    return "insufficient" in text and "scope" in text


def _is_rate_error(text: str) -> bool:
    tokens = (
        "ratelimitexceeded",
        "userratelimitexceeded",
        "quotaexceeded",
        "rate limit",
        "too many requests",
    )
    return any(token in text for token in tokens)


class GoogleCalendarApi:
    """Minimal Calendar API client with bearer auth and backoff."""

    def __init__(
        self,
        http,
        oauth,
        *,
        base_url: str = DEFAULT_BASE_URL,
        sleep=time.sleep,
        retry_delays: tuple[float, ...] = DEFAULT_RETRY_DELAYS,
    ) -> None:
        self.http = http
        self.oauth = oauth
        self.base_url = base_url.rstrip("/")
        self.sleep = sleep
        self._retry_delays = tuple(retry_delays)

    def _retry_delay(self, headers: dict, attempt: int) -> float:
        raw = headers.get("retry-after")
        if raw is not None:
            try:
                value = float(str(raw).strip())
                if value >= 0:
                    return min(MAX_RETRY_AFTER_SECONDS, value)
            except ValueError:
                pass
        if attempt < len(self._retry_delays):
            return self._retry_delays[attempt]
        return self._retry_delays[-1]

    def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict | None = None,
        json_body: dict | None = None,
        raise_sync_expired: bool = False,
        allow_missing: bool = False,
        not_found_code: str = "calendar_not_found",
    ) -> dict | None:
        url = self.base_url + path
        if params:
            filtered = {key: value for key, value in params.items() if value is not None}
            if filtered:
                url += "?" + urllib.parse.urlencode(filtered)
        attempt = 0
        auth_retried = False
        force_refresh = False
        while True:
            token = self.oauth.refresh(force=force_refresh)
            force_refresh = False
            headers = {"Authorization": f"Bearer {token}", "Accept": "application/json"}
            try:
                response = self.http.request(method, url, headers=headers, json_body=json_body)
            except PluginError as exc:
                if exc.code in ("network_error", "response_too_large"):
                    raise error(
                        "google_unavailable",
                        status=502,
                        reason=short_reason(exc.params.get("reason") or exc.detail),
                    ) from exc
                raise
            status = int(getattr(response, "status", 200) or 200)
            response_headers = {
                str(key).lower(): str(value)
                for key, value in dict(getattr(response, "headers", {}) or {}).items()
            }
            if status == 401:
                if not auth_retried:
                    auth_retried = True
                    force_refresh = True
                    continue
                raise error("google_auth_expired", status=401, reason="Google rejected the access token")
            if allow_missing and status in (404, 410):
                return None
            if status == 410 and raise_sync_expired:
                raise SyncTokenExpired()
            if status == 410:
                raise error(not_found_code, status=404)
            if 200 <= status < 300:
                if status == 204:
                    return None
                try:
                    payload = response.json()
                except (ValueError, UnicodeDecodeError) as exc:
                    raise error(
                        "google_bad_response", status=502, reason="The response was not valid JSON"
                    ) from exc
                if payload is None:
                    return None
                if not isinstance(payload, dict):
                    raise error(
                        "google_bad_response", status=502, reason="The response was not a JSON object"
                    )
                return payload

            payload = _try_payload(response)
            text = _error_text(payload)
            retryable = False
            final_code = "google_bad_response"
            final_status = 502
            if status == 403:
                if _is_scope_error(text):
                    raise error("google_scope_missing", status=403, reason=short_reason(text))
                if _is_rate_error(text):
                    retryable = True
                    final_code = "google_rate_limited"
                    final_status = 429
                else:
                    raise error("google_unavailable", status=502, reason=short_reason(text))
            elif status == 429:
                retryable = True
                final_code = "google_rate_limited"
                final_status = 429
            elif 500 <= status < 600:
                retryable = True
                final_code = "google_unavailable"
                final_status = 502
            elif status == 404:
                raise error(not_found_code, status=404)
            else:
                raise error("google_bad_response", status=502, reason=short_reason(text))
            if retryable:
                if attempt >= len(self._retry_delays):
                    raise error(final_code, status=final_status, reason=short_reason(text))
                delay = self._retry_delay(response_headers, attempt)
                self.sleep(delay)
                attempt += 1
                continue

    def list_calendars(self) -> list[CalendarInfo]:
        items: list[dict] = []
        page_token = None
        while True:
            params = {"maxResults": 250}
            if page_token:
                params["pageToken"] = page_token
            data = self._request("GET", "/users/me/calendarList", params=params) or {}
            items.extend(item for item in data.get("items") or [] if isinstance(item, dict))
            page_token = data.get("nextPageToken")
            if not page_token:
                break
        return [
            CalendarInfo(
                id=str(item.get("id") or ""),
                summary=str(item.get("summary") or ""),
                primary=bool(item.get("primary")),
                time_zone=str(item.get("timeZone") or ""),
                access_role=str(item.get("accessRole") or ""),
            )
            for item in items
            if item.get("id")
        ]

    def insert_calendar(self, summary: str, time_zone: str) -> CalendarInfo:
        body = {"summary": summary, "timeZone": time_zone}
        data = self._request("POST", "/calendars", json_body=body) or {}
        return CalendarInfo(
            id=str(data.get("id") or ""),
            summary=str(data.get("summary") or summary),
            primary=bool(data.get("primary")),
            time_zone=str(data.get("timeZone") or time_zone),
            access_role=str(data.get("accessRole") or ""),
        )

    def list_events(
        self,
        calendar_id: str,
        *,
        sync_token: str | None = None,
        show_deleted: bool = False,
    ) -> tuple[list[dict], str | None]:
        items: list[dict] = []
        page_token = None
        next_sync_token = None
        encoded = urllib.parse.quote(calendar_id, safe="")
        while True:
            params: dict = {"maxResults": 2500, "singleEvents": "false"}
            if show_deleted:
                params["showDeleted"] = "true"
            if sync_token:
                params["syncToken"] = sync_token
            if page_token:
                params["pageToken"] = page_token
            data = (
                self._request(
                    "GET",
                    f"/calendars/{encoded}/events",
                    params=params,
                    raise_sync_expired=bool(sync_token),
                )
                or {}
            )
            items.extend(item for item in data.get("items") or [] if isinstance(item, dict))
            if data.get("nextSyncToken"):
                next_sync_token = str(data["nextSyncToken"])
            page_token = data.get("nextPageToken")
            if not page_token:
                break
        return items, next_sync_token

    def insert_event(self, calendar_id: str, body: dict) -> dict:
        encoded = urllib.parse.quote(calendar_id, safe="")
        data = self._request("POST", f"/calendars/{encoded}/events", json_body=body)
        if not isinstance(data, dict):
            raise error("google_bad_response", status=502, reason="Google returned no event")
        return data

    def update_event(self, calendar_id: str, event_id: str, body: dict) -> dict:
        calendar = urllib.parse.quote(calendar_id, safe="")
        event = urllib.parse.quote(event_id, safe="")
        data = self._request(
            "PUT",
            f"/calendars/{calendar}/events/{event}",
            json_body=body,
            not_found_code="event_not_found",
        )
        if not isinstance(data, dict):
            raise error("google_bad_response", status=502, reason="Google returned no event")
        return data

    def delete_event(self, calendar_id: str, event_id: str) -> None:
        calendar = urllib.parse.quote(calendar_id, safe="")
        event = urllib.parse.quote(event_id, safe="")
        self._request(
            "DELETE",
            f"/calendars/{calendar}/events/{event}",
            allow_missing=True,
            not_found_code="event_not_found",
        )
