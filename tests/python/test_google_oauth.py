import base64
import hashlib
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime

import pytest

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.http import HttpResponse
from hermes_subscriptions.integrations.google import oauth
from hermes_subscriptions.integrations.google.oauth import (
    CALENDAR_SCOPE,
    OAUTH_AUTH_URL,
    OAUTH_REVOKE_URL,
    OAUTH_TOKEN_URL,
    GoogleOAuth,
    extract_code,
    make_pkce,
    make_state,
    parse_client_json,
    parse_token_json,
)

FIXED_NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


class FakeHttp:
    def __init__(self, *results):
        self.results = list(results)
        self.calls = []

    def request(self, method, url, **kwargs):
        self.calls.append({"method": method, "url": url, **kwargs})
        if not self.results:
            raise AssertionError(f"unexpected HTTP call: {method} {url}")
        result = self.results.pop(0)
        if isinstance(result, Exception):
            raise result
        return result


def json_response(payload, status=200):
    return HttpResponse(status=status, headers={}, body=json.dumps(payload).encode("utf-8"))


def client_json():
    return json.dumps({"installed": {"client_id": "client-id", "client_secret": "client-secret"}})


def token_payload(**overrides):
    payload = {
        "client_id": "client-id",
        "client_secret": "client-secret",
        "refresh_token": "refresh-token-1234567890",
        "token": "access-old",
        "token_uri": OAUTH_TOKEN_URL,
        "scopes": [CALENDAR_SCOPE],
        "expiry": "2026-12-15T10:30:00Z",
        "type": "authorized_user",
    }
    payload.update(overrides)
    return payload


def make_oauth(tmp_path, http=None, *, creds=None, now_fn=lambda: FIXED_NOW):
    oauth_client = GoogleOAuth(tmp_path / "credentials.json", http or FakeHttp(), now_fn=now_fn)
    if creds is not None:
        oauth_client.save(creds)
    return oauth_client


def test_pkce_and_state_shape():
    verifier, challenge = make_pkce()
    assert 43 <= len(verifier) <= 128
    assert all(ch.isalnum() or ch in "-._~" for ch in verifier)
    expected = (
        base64.urlsafe_b64encode(hashlib.sha256(verifier.encode("ascii")).digest()).rstrip(b"=").decode()
    )
    assert challenge == expected
    assert "=" not in challenge
    state = make_state()
    assert state and state != make_state()


def test_parse_client_json_variants_and_errors():
    expected = {"client_id": "id1", "client_secret": "sec1"}
    assert parse_client_json(json.dumps({"installed": expected})) == expected
    assert parse_client_json(json.dumps({"web": expected})) == expected
    assert parse_client_json(json.dumps(expected)) == expected
    for bad in ("not json", "[]", json.dumps({"installed": {"client_id": "id1"}}), "{}"):
        with pytest.raises(PluginError) as caught:
            parse_client_json(bad)
        assert caught.value.code == "google_bad_client"


def test_parse_token_json_old_shape_and_errors():
    parsed = parse_token_json(json.dumps(token_payload()))
    assert parsed["client_id"] == "client-id"
    assert parsed["client_secret"] == "client-secret"
    assert parsed["refresh_token"] == "refresh-token-1234567890"
    assert parsed["access_token"] == "access-old"
    assert parsed["token_uri"] == OAUTH_TOKEN_URL
    assert parsed["scopes"] == [CALENDAR_SCOPE]
    assert parsed["expiry"] == "2026-12-15T10:30:00Z"
    assert parsed["type"] == "authorized_user"

    without_client = token_payload()
    without_client.pop("client_id")
    without_client.pop("client_secret")
    with pytest.raises(PluginError) as missing:
        parse_token_json(json.dumps(without_client))
    assert missing.value.code == "google_token_missing_client"
    filled = parse_token_json(
        json.dumps(without_client), fallback_client={"client_id": "fb", "client_secret": "fbs"}
    )
    assert filled["client_id"] == "fb" and filled["client_secret"] == "fbs"
    kept = json.dumps(token_payload(client_id="own-id"))
    assert (
        parse_token_json(kept, fallback_client={"client_id": "fb", "client_secret": "fbs"})["client_id"]
        == "own-id"
    )

    with pytest.raises(PluginError) as bare:
        parse_token_json("refresh-token-1234567890")
    assert bare.value.code == "google_token_missing_client"
    with pytest.raises(PluginError) as bad_refresh:
        parse_token_json(json.dumps(token_payload(refresh_token="short")))
    assert bad_refresh.value.code == "google_bad_token"
    with pytest.raises(PluginError) as garbage:
        parse_token_json("{not json")
    assert garbage.value.code == "google_bad_token"


def test_extract_code():
    assert extract_code("abc123") == "abc123"
    assert extract_code("http://127.0.0.1:9999/callback?state=x&code=xyz789") == "xyz789"
    assert extract_code("https://example.com/?code=a%2Fb") == "a/b"
    for bad in ("", "   ", "http://127.0.0.1/cb?state=only"):
        with pytest.raises(PluginError) as caught:
            extract_code(bad)
        assert caught.value.code == "google_auth_failed"


def test_build_auth_url():
    url = oauth.build_auth_url("cid", "http://127.0.0.1:1234/cb", "st", "ch")
    assert url.startswith(OAUTH_AUTH_URL + "?")
    query = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
    assert query["client_id"] == ["cid"]
    assert query["redirect_uri"] == ["http://127.0.0.1:1234/cb"]
    assert query["response_type"] == ["code"]
    assert query["scope"] == [CALENDAR_SCOPE]
    assert query["access_type"] == ["offline"]
    assert query["prompt"] == ["consent"]
    assert query["code_challenge"] == ["ch"]
    assert query["code_challenge_method"] == ["S256"]
    assert query["state"] == ["st"]


def test_refresh_uses_valid_cached_token(tmp_path):
    creds = token_payload(expiry="2026-12-15T10:30:00Z")
    http = FakeHttp()
    client = make_oauth(tmp_path, http, creds=creds)
    assert client.refresh() == "access-old"
    assert http.calls == []


def test_refresh_calls_token_endpoint_when_expired(tmp_path):
    creds = token_payload(expiry="2026-12-15T09:00:00Z")
    http = FakeHttp(
        json_response({"access_token": "new-access", "expires_in": 3600, "scope": CALENDAR_SCOPE})
    )
    client = make_oauth(tmp_path, http, creds=creds)
    assert client.refresh() == "new-access"
    assert len(http.calls) == 1
    call = http.calls[0]
    assert call["method"] == "POST"
    assert call["url"] == OAUTH_TOKEN_URL
    assert call["form"] == {
        "grant_type": "refresh_token",
        "refresh_token": "refresh-token-1234567890",
        "client_id": "client-id",
        "client_secret": "client-secret",
    }
    saved = client.load()
    assert saved["access_token"] == "new-access"
    assert saved["expiry"] == "2026-12-15T10:59:00Z"
    assert "expired" not in saved
    assert client.status()["state"] == "ready"


def test_refresh_invalid_grant_marks_expired_and_maps_error(tmp_path):
    creds = token_payload(expiry="2026-12-15T09:00:00Z")
    http = FakeHttp(json_response({"error": "invalid_grant", "error_description": "revoked"}, status=400))
    client = make_oauth(tmp_path, http, creds=creds)
    with pytest.raises(PluginError) as caught:
        client.refresh()
    assert caught.value.code == "google_auth_expired"
    assert caught.value.status == 401
    saved = client.load()
    assert saved["expired"] is True
    status = client.status()
    assert status["state"] == "expired"
    assert status["error"] == "google_auth_expired"
    assert "refresh-token" not in json.dumps(status)


def test_status_hides_secrets_and_corrupt_file(tmp_path):
    client = make_oauth(tmp_path, creds=token_payload())
    status = client.status()
    text = json.dumps(status)
    assert "client-secret" not in text
    assert "refresh-token" not in text
    assert "access-old" not in text
    assert status["state"] == "ready"
    assert status["has_client"] is True
    assert status["has_token"] is True
    assert status["has_refresh"] is True
    assert status["scopes"] == [CALENDAR_SCOPE]
    assert status["client_id"] == "client-id"
    assert status["token_path"].endswith("credentials.json")
    assert status["error"] is None

    corrupt_path = tmp_path / "corrupt" / "credentials.json"
    corrupt_path.parent.mkdir(parents=True)
    corrupt_path.write_text("{broken", encoding="utf-8")
    corrupt = GoogleOAuth(corrupt_path, FakeHttp())
    assert corrupt.load() is None
    assert corrupt.status()["state"] == "needs_auth"


def test_save_sets_private_mode_on_posix(tmp_path):
    make_oauth(tmp_path, creds=token_payload())
    path = tmp_path / "credentials.json"
    assert path.is_file()
    if os.name != "nt":
        assert (path.stat().st_mode & 0o777) == 0o600


def test_set_client_keeps_token_and_returns_status(tmp_path):
    http = FakeHttp()
    client = make_oauth(tmp_path, http)
    status = client.set_client({"client_id": "cid", "client_secret": "sec"})
    assert status["state"] == "needs_auth"
    assert status["has_client"] is True
    with pytest.raises(PluginError) as bad:
        client.set_client({"client_id": "cid"})
    assert bad.value.code == "google_bad_client"


def test_install_token_validates_live_refresh(tmp_path):
    http = FakeHttp(json_response({"access_token": "fresh", "expires_in": 3600}))
    client = make_oauth(tmp_path, http)
    client.set_client({"client_id": "client-id", "client_secret": "client-secret"})
    status = client.install_token(json.dumps(token_payload(refresh_token="refresh-token-1234567890")))
    assert status["state"] == "ready"
    saved = client.load()
    assert saved["access_token"] == "fresh"
    assert saved["refresh_token"] == "refresh-token-1234567890"
    assert len(http.calls) == 1

    bad_http = FakeHttp(json_response({"error": "invalid_grant"}, status=400))
    bad_client = make_oauth(tmp_path / "bad", bad_http)
    bad_client.set_client({"client_id": "client-id", "client_secret": "client-secret"})
    with pytest.raises(PluginError) as caught:
        bad_client.install_token(token_payload())
    assert caught.value.code == "google_auth_expired"
    stored = bad_client.load()
    assert stored is not None
    assert stored.get("client_id") == "client-id"
    assert "refresh_token" not in stored
    assert "access_token" not in stored


def test_exchange_code_posts_pkce_and_saves_tokens(tmp_path):
    http = FakeHttp(
        json_response(
            {
                "access_token": "access-new",
                "refresh_token": "refresh-new-1234567890",
                "expires_in": 7200,
                "scope": f"{CALENDAR_SCOPE} https://www.googleapis.com/auth/userinfo.email",
            }
        )
    )
    client = make_oauth(tmp_path, http)
    client.set_client({"client_id": "client-id", "client_secret": "client-secret"})
    creds = client.exchange_code("code-1", "http://127.0.0.1:5000/oauth/callback", "verifier-1")
    call = http.calls[0]
    assert call["url"] == OAUTH_TOKEN_URL
    assert call["form"] == {
        "grant_type": "authorization_code",
        "code": "code-1",
        "client_id": "client-id",
        "client_secret": "client-secret",
        "redirect_uri": "http://127.0.0.1:5000/oauth/callback",
        "code_verifier": "verifier-1",
    }
    assert creds["access_token"] == "access-new"
    assert creds["refresh_token"] == "refresh-new-1234567890"
    assert creds["expiry"] == "2026-12-15T11:59:00Z"
    assert CALENDAR_SCOPE in creds["scopes"]
    assert client.load() == creds


def test_loopback_auth_flow_and_state_mismatch(tmp_path):
    http = FakeHttp(
        json_response(
            {
                "access_token": "loop-access",
                "refresh_token": "loop-refresh-1234567890",
                "expires_in": 3600,
                "scope": CALENDAR_SCOPE,
            }
        ),
        json_response(
            {
                "access_token": "loop-access-2",
                "refresh_token": "loop-refresh-2234567890",
                "expires_in": 3600,
                "scope": CALENDAR_SCOPE,
            }
        ),
    )
    client = make_oauth(tmp_path, http)
    client.set_client({"client_id": "client-id", "client_secret": "client-secret"})
    started = client.start_loopback()
    assert started.redirect_uri.startswith("http://127.0.0.1:")
    query = urllib.parse.parse_qs(urllib.parse.urlparse(started.url).query)
    assert query["redirect_uri"] == [started.redirect_uri]
    assert started.poll()["state"] == "pending"

    callback = f"{started.redirect_uri}?state=wrong&code=abc"
    with pytest.raises(urllib.error.HTTPError) as caught:
        urllib.request.urlopen(callback, timeout=5)
    assert caught.value.code == 400
    assert started.poll()["state"] == "pending"

    good = f"{started.redirect_uri}?state={started.state}&code=code-abc"
    with urllib.request.urlopen(good, timeout=5) as response:
        body = response.read().decode("utf-8")
        assert response.status == 200
    assert "Authorization complete" in body
    poll = started.poll()
    assert poll["state"] == "done"
    assert client.load()["refresh_token"] == "loop-refresh-1234567890"

    client._session = None
    second = client.auth_start()
    assert urllib.parse.parse_qs(urllib.parse.urlparse(second["url"]).query)["redirect_uri"] == [
        second["redirect_uri"]
    ]
    client.auth_cancel()
    assert client.auth_status()["state"] == "idle"


def test_auth_start_requires_client(tmp_path):
    client = make_oauth(tmp_path)
    with pytest.raises(PluginError) as caught:
        client.auth_start()
    assert caught.value.code == "google_no_client"


def test_submit_code_manual_fallback(tmp_path):
    http = FakeHttp(
        json_response(
            {
                "access_token": "manual-access",
                "refresh_token": "manual-refresh-1234567890",
                "expires_in": 3600,
                "scope": CALENDAR_SCOPE,
            }
        )
    )
    client = make_oauth(tmp_path, http)
    client.set_client({"client_id": "client-id", "client_secret": "client-secret"})
    client.auth_start()
    result = client.auth_code("http://127.0.0.1/cb?code=manual-code")
    assert result["state"] == "done"
    assert client.load()["access_token"] == "manual-access"
    client.auth_cancel()


def test_revoke_calls_endpoint_and_removes_credentials(tmp_path):
    http = FakeHttp(HttpResponse(status=200, headers={}, body=b""))
    client = make_oauth(tmp_path, http, creds=token_payload())
    assert client.revoke() is True
    assert http.calls[0]["url"] == OAUTH_REVOKE_URL
    assert http.calls[0]["form"] == {"token": "refresh-token-1234567890"}
    assert not (tmp_path / "credentials.json").exists()
    assert client.load() is None
    assert make_oauth(tmp_path, FakeHttp()).revoke() is False


def test_auth_cancel_and_invalid_manual_code_report_structured_reason(tmp_path):
    http = FakeHttp(json_response({"error": "invalid_grant", "error_description": "bad code"}, status=400))
    client = make_oauth(tmp_path, http)
    client.set_client({"client_id": "client-id", "client_secret": "client-secret"})
    client.auth_start()
    result = client.auth_code("manual-code")
    assert result["state"] == "error"
    assert result["error"] == "google_auth_failed"
    assert result["reason"] == "invalid_grant: bad code"

    client.auth_start()
    session = client._session
    session.cancel()
    status = session.poll()
    assert status["state"] == "error"
    assert status["error"] == "google_auth_cancelled"
    assert status["reason"] == "Cancelled by user"
