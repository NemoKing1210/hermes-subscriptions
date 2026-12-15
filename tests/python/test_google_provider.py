import json
from datetime import date

import pytest
from fakes import FakeHttp, json_response

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.integrations.base import EventRecord
from hermes_subscriptions.integrations.google.api import (
    SyncTokenExpired,
)
from hermes_subscriptions.integrations.google.oauth import CALENDAR_SCOPE
from hermes_subscriptions.integrations.google.provider import GoogleProvider
from hermes_subscriptions.models import build_subscription, snapshot_of

TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"
BASE = "https://www.googleapis.com/calendar/v3"


def ready_provider(tmp_path, *responses, expiry="2099-01-01T00:00:00Z"):
    http = FakeHttp(*responses)
    provider = GoogleProvider(tmp_path, http)
    provider.oauth.save(
        {
            "client_id": "client-id",
            "client_secret": "client-secret",
            "refresh_token": "refresh-token-1234567890",
            "access_token": "token-1",
            "expiry": expiry,
            "scopes": [CALENDAR_SCOPE],
            "type": "authorized_user",
        }
    )
    return provider, http


def calendar_item(cid="cal-1", summary="Subscriptions", primary=True, tz="UTC"):
    return {
        "id": cid,
        "summary": summary,
        "primary": primary,
        "timeZone": tz,
        "accessRole": "owner",
    }


def event_item(eid="ev-1", **overrides):
    item = {
        "id": eid,
        "etag": "etag-1",
        "updated": "2026-12-15T00:00:00Z",
        "status": "confirmed",
        "summary": "💳 Netflix — 15.99 USD",
        "description": "Note\n\n[hermes-subscriptions:v1:s-1]",
        "start": {"date": "2026-12-15"},
        "end": {"date": "2026-12-16"},
        "recurrence": ["RRULE:FREQ=MONTHLY;BYMONTHDAY=15"],
        "reminders": {"useDefault": False, "overrides": [{"method": "popup", "minutes": 1440}]},
        "extendedProperties": {
            "private": {
                "hermesSubscriptions": "v1",
                "hermesSubscriptionId": "s-1",
                "hermesSubscriptionRevision": "2",
                "hermesSubscriptionSource": "hermes-subscriptions",
            }
        },
    }
    item.update(overrides)
    return item


def select_provider(tmp_path, responses_after_select):
    provider, http = ready_provider(
        tmp_path, json_response({"items": [calendar_item()]}), *responses_after_select
    )
    selected = provider.select_calendar("cal-1")
    assert selected["id"] == "cal-1"
    return provider, http


def test_list_calendars_paginates_and_maps_fields(tmp_path):
    provider, http = ready_provider(
        tmp_path,
        json_response({"items": [calendar_item("c1", "Subs", True, "UTC")], "nextPageToken": "p2"}),
        json_response(
            {
                "items": [
                    {
                        "id": "c2",
                        "summary": "Work",
                        "primary": False,
                        "timeZone": "Europe/Moscow",
                        "accessRole": "reader",
                    }
                ]
            }
        ),
    )
    calendars = provider.list_calendars()
    assert [info.id for info in calendars] == ["c1", "c2"]
    assert calendars[0].primary is True and calendars[0].time_zone == "UTC"
    assert calendars[1].access_role == "reader"
    first, second = http.calls
    assert first["method"] == "GET"
    assert first["url"].startswith(f"{BASE}/users/me/calendarList?")
    assert "maxResults=250" in first["url"]
    assert "pageToken=p2" in second["url"]
    assert first["headers"]["Authorization"] == "Bearer token-1"


def test_create_calendar_body_and_result(tmp_path):
    provider, http = ready_provider(
        tmp_path,
        json_response(calendar_item("new-cal", "Subscriptions", False, "Europe/Moscow")),
    )
    info = provider.create_calendar("Subscriptions", "Europe/Moscow")
    assert info.id == "new-cal"
    call = http.calls[0]
    assert call["method"] == "POST"
    assert call["url"] == f"{BASE}/calendars"
    assert call["json_body"] == {"summary": "Subscriptions", "timeZone": "Europe/Moscow"}


def test_select_calendar_saves_settings_and_status(tmp_path):
    provider, _http = ready_provider(tmp_path, json_response({"items": [calendar_item()]}))
    selected = provider.select_calendar("cal-1")
    assert selected == {"id": "cal-1", "summary": "Subscriptions", "timeZone": "UTC"}
    settings = json.loads(
        (tmp_path / "integrations" / "google" / "settings.json").read_text(encoding="utf-8")
    )
    assert settings == {"calendar": selected}
    status = provider.status()
    assert status["connected"] is True
    assert status["calendar"] == selected
    assert status["state"] == "ready"
    assert "token-1" not in json.dumps(status)
    assert "refresh-token" not in json.dumps(status)
    assert "client-secret" not in json.dumps(status)


def test_select_calendar_missing_raises(tmp_path):
    provider, _http = ready_provider(tmp_path, json_response({"items": [calendar_item("other")]}))
    with pytest.raises(PluginError) as caught:
        provider.select_calendar("missing")
    assert caught.value.code == "calendar_not_found"


def test_status_without_refresh_token_is_needs_auth(tmp_path):
    provider = GoogleProvider(tmp_path, FakeHttp())
    provider.oauth.save(
        {
            "client_id": "client-id",
            "client_secret": "client-secret",
            "scopes": [CALENDAR_SCOPE],
        }
    )
    status = provider.status()
    assert status["state"] == "needs_auth"
    assert status["has_token"] is False
    assert status["connected"] is False


def test_fetch_events_pagination_and_sync_token(tmp_path):
    provider, http = select_provider(
        tmp_path,
        [
            json_response({"items": [event_item("ev-1")], "nextPageToken": "ep2"}),
            json_response({"items": [event_item("ev-2")], "nextSyncToken": "tok-1"}),
        ],
    )
    result = provider.fetch_events()
    assert [event.remote_id for event in result.events] == ["ev-1", "ev-2"]
    assert result.next_sync_token == "tok-1"
    assert result.full_resync is False
    first_call = http.calls[1]
    second_call = http.calls[2]
    assert f"{BASE}/calendars/cal-1/events?" in first_call["url"]
    assert "singleEvents=false" in first_call["url"]
    assert "maxResults=2500" in first_call["url"]
    assert "syncToken" not in first_call["url"]
    assert "pageToken=ep2" in second_call["url"]
    remote = result.events[0]
    assert remote.summary == "💳 Netflix — 15.99 USD"
    assert remote.start_date == "2026-12-15"
    assert remote.reminder_minutes == [1440]
    assert remote.private_props["hermesSubscriptionId"] == "s-1"

    http.add(json_response({"items": [event_item("ev-3", status="cancelled")], "nextSyncToken": "tok-2"}))
    incremental = provider.fetch_events(sync_token="tok-1")
    assert incremental.next_sync_token == "tok-2"
    call = http.calls[3]
    assert "syncToken=tok-1" in call["url"]
    assert "showDeleted=true" in call["url"]
    assert incremental.events[0].status == "cancelled"


def test_expired_sync_token_triggers_full_resync(tmp_path):
    provider, http = select_provider(
        tmp_path,
        [
            json_response({"error": {"code": 410, "message": "fullSyncRequired"}}, status=410),
            json_response({"items": [event_item("ev-full")], "nextSyncToken": "tok-new"}),
        ],
    )
    result = provider.fetch_events(sync_token="old-token")
    assert result.full_resync is True
    assert [event.remote_id for event in result.events] == ["ev-full"]
    assert result.next_sync_token == "tok-new"
    retry_call = http.calls[2]
    assert "syncToken" not in retry_call["url"]


def test_timed_event_produces_parse_error(tmp_path):
    timed = event_item(
        "ev-timed",
        start={"dateTime": "2026-12-15T10:00:00Z", "timeZone": "UTC"},
        end={"dateTime": "2026-12-15T11:00:00Z", "timeZone": "UTC"},
    )
    provider, _http = select_provider(tmp_path, [json_response({"items": [timed], "nextSyncToken": "t"})])
    result = provider.fetch_events()
    remote = result.events[0]
    assert remote.start_date == ""
    decoded = provider.decode_event(remote)
    assert decoded is not None
    assert decoded.parse_error == "unparseable"
    assert decoded.subscription_id == "s-1"


def test_insert_update_delete_event_requests(tmp_path):
    provider, http = select_provider(
        tmp_path,
        [
            json_response(event_item("ev-new")),
            json_response(event_item("ev-new", summary="💳 Netflix — 20 USD")),
            json_response({}, status=404),
            json_response({}, status=410),
        ],
    )
    entry = build_subscription(
        {"name": "Netflix", "amount": 15.99, "currency": "USD", "period": "monthly", "day": 15},
        now=NOW,
        today=TODAY,
    )
    record = EventRecord(
        remote_id="",
        subscription_id=entry["id"],
        revision=entry["revision"],
        snapshot=snapshot_of(entry),
    )
    created = provider.insert_event(record, TODAY)
    assert created.remote_id == "ev-new"
    insert_call = http.calls[1]
    assert insert_call["method"] == "POST"
    assert insert_call["url"] == f"{BASE}/calendars/cal-1/events"
    assert insert_call["json_body"]["summary"] == "💳 Netflix — 15.99 USD"

    updated = provider.update_event("ev-new", record, TODAY)
    assert updated.remote_id == "ev-new"
    update_call = http.calls[2]
    assert update_call["method"] == "PUT"
    assert update_call["url"] == f"{BASE}/calendars/cal-1/events/ev-new"

    provider.delete_event("ev-new")
    delete_call = http.calls[3]
    assert delete_call["method"] == "DELETE"
    assert delete_call["url"] == f"{BASE}/calendars/cal-1/events/ev-new"
    provider.delete_event("ev-new")
    assert http.calls[4]["method"] == "DELETE"


def test_retry_on_429_then_success_and_retry_after(tmp_path):
    provider, _http = ready_provider(
        tmp_path,
        json_response({"error": {"errors": [{"reason": "rateLimitExceeded"}]}}, status=429),
        json_response({"items": [calendar_item()]}),
    )
    sleeps = []
    provider.api.sleep = sleeps.append
    calendars = provider.list_calendars()
    assert len(calendars) == 1
    assert sleeps == [1.0]

    provider2, http2 = ready_provider(
        tmp_path / "second",
        json_response({"error": {"message": "slow down"}}, status=429, headers={"retry-after": "3"}),
        json_response({"items": [calendar_item()]}),
    )
    sleeps2 = []
    provider2.api.sleep = sleeps2.append
    assert len(provider2.list_calendars()) == 1
    assert sleeps2 == [3.0]
    assert len(http2.calls) == 2


def test_invalid_grant_refresh_maps_to_auth_expired(tmp_path):
    provider, http = ready_provider(
        tmp_path,
        json_response({"error": "invalid_grant", "error_description": "revoked"}, status=400),
        expiry="2000-01-01T00:00:00Z",
    )
    with pytest.raises(PluginError) as caught:
        provider.list_calendars()
    assert caught.value.code == "google_auth_expired"
    assert caught.value.status == 401
    assert "refresh-token" not in json.dumps(caught.value.to_payload())
    assert "client-secret" not in json.dumps(caught.value.to_payload())
    assert len(http.calls) == 1
    assert provider.status()["state"] == "expired"


def test_scope_error_maps_to_scope_missing(tmp_path):
    provider, _http = ready_provider(
        tmp_path,
        json_response(
            {"error": {"code": 403, "message": "Request had insufficient authentication scopes."}},
            status=403,
        ),
    )
    with pytest.raises(PluginError) as caught:
        provider.list_calendars()
    assert caught.value.code == "google_scope_missing"


def test_api_sync_token_expired_exception(tmp_path):
    provider, _http = select_provider(tmp_path, [json_response({"error": {"code": 410}}, status=410)])
    with pytest.raises(SyncTokenExpired):
        provider.api.list_events("cal-1", sync_token="old")


def test_bad_json_maps_to_bad_response(tmp_path):
    provider, http = ready_provider(tmp_path)
    http.add(
        type(
            "R",
            (),
            {"status": 200, "headers": {}, "json": lambda self: (_ for _ in ()).throw(ValueError("x"))},
        )()
    )
    with pytest.raises(PluginError) as caught:
        provider.list_calendars()
    assert caught.value.code == "google_bad_response"


def test_provider_auth_delegation(tmp_path):
    http = FakeHttp(
        json_response({"access_token": "fresh", "expires_in": 3600}),
    )
    provider = GoogleProvider(tmp_path, http)
    status = provider.save_client({"client_id": "client-id", "client_secret": "client-secret"})
    assert status["has_client"] is True
    status = provider.install_token(
        {
            "token": json.dumps(
                {
                    "refresh_token": "refresh-token-1234567890",
                    "client_id": "client-id",
                    "client_secret": "client-secret",
                }
            )
        }
    )
    assert status["state"] == "ready"
    assert provider.status()["state"] == "ready"
