"""Self-contained Google OAuth 2.0 (Desktop client, PKCE + loopback)."""

from __future__ import annotations

import base64
import contextlib
import hashlib
import json
import secrets
import threading
import urllib.parse
from datetime import UTC, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from ...errors import PluginError, error, short_reason
from ...storage import JsonStore, file_lock, write_json_atomic

OAUTH_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token"
OAUTH_REVOKE_URL = "https://oauth2.googleapis.com/revoke"
CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar"
REDIRECT_HOST = "127.0.0.1"
LOOPBACK_TIMEOUT_SECONDS = 300


def make_pkce() -> tuple[str, str]:
    verifier = base64.urlsafe_b64encode(secrets.token_bytes(32)).rstrip(b"=").decode("ascii")
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")
    return verifier, challenge


def make_state() -> str:
    return secrets.token_urlsafe(24)


def extract_code(text: str) -> str:
    raw = str(text or "").strip()
    if not raw:
        raise error("google_auth_failed", status=400, reason="Enter the authorization code or redirect URL")
    if raw.startswith(("http://", "https://")) or "code=" in raw:
        query = urllib.parse.parse_qs(urllib.parse.urlparse(raw).query)
        code = (query.get("code") or [""])[0].strip()
        if code:
            return code
        raise error("google_auth_failed", status=400, reason="The redirect URL has no code parameter")
    if any(ch.isspace() for ch in raw):
        raise error("google_auth_failed", status=400, reason="The authorization code contains spaces")
    return raw


def build_auth_url(client_id: str, redirect_uri: str, state: str, challenge: str) -> str:
    params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": CALENDAR_SCOPE,
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
    }
    return f"{OAUTH_AUTH_URL}?{urllib.parse.urlencode(params)}"


def parse_client_json(text) -> dict:
    payload = text
    if isinstance(text, str):
        try:
            payload = json.loads(text)
        except ValueError:
            raise error("google_bad_client", status=400, reason="The text is not valid JSON") from None
    if not isinstance(payload, dict):
        raise error("google_bad_client", status=400, reason="Expected a JSON object")
    inner = payload
    for key in ("installed", "web"):
        if isinstance(payload.get(key), dict):
            inner = payload[key]
            break
    client_id = str(inner.get("client_id") or "").strip()
    client_secret = str(inner.get("client_secret") or "").strip()
    if not client_id or not client_secret:
        raise error(
            "google_bad_client",
            status=400,
            reason="The JSON must include client_id and client_secret",
        )
    return {"client_id": client_id, "client_secret": client_secret}


def parse_token_json(text, fallback_client: dict | None = None) -> dict:
    payload = text
    if isinstance(text, dict):
        payload = dict(text)
    elif isinstance(text, str):
        raw = text.strip()
        if not raw:
            raise error("google_bad_token", status=400, reason="The token input is empty")
        if raw.startswith("{"):
            try:
                payload = json.loads(raw)
            except ValueError:
                raise error("google_bad_token", status=400, reason="The text is not valid JSON") from None
            if not isinstance(payload, dict):
                raise error("google_bad_token", status=400, reason="Expected a JSON object")
        elif raw.startswith("["):
            raise error("google_bad_token", status=400, reason="Expected a JSON object, not a list")
        else:
            payload = {"refresh_token": raw}
    else:
        raise error("google_bad_token", status=400, reason="Expected token JSON or a refresh token")
    if not isinstance(payload, dict):
        raise error("google_bad_token", status=400, reason="Expected a JSON object")

    refresh = payload.get("refresh_token")
    if not isinstance(refresh, str) or len(refresh.strip()) < 20:
        raise error("google_bad_token", status=400, reason="The token needs a refresh_token value")
    refresh = refresh.strip()

    fallback = fallback_client if isinstance(fallback_client, dict) else {}
    client_id = str(payload.get("client_id") or fallback.get("client_id") or "").strip()
    client_secret = str(payload.get("client_secret") or fallback.get("client_secret") or "").strip()
    if not client_id or not client_secret:
        raise error(
            "google_token_missing_client",
            status=400,
            reason="Save the OAuth client first or include client_id and client_secret in the token",
        )

    scopes_raw = payload.get("scopes")
    if isinstance(scopes_raw, str):
        scopes = [part for part in scopes_raw.split() if part]
    elif isinstance(scopes_raw, list):
        scopes = [str(scope) for scope in scopes_raw if isinstance(scope, str) and scope]
    else:
        scopes = []
    expiry = payload.get("expiry")
    expiry = expiry if isinstance(expiry, str) and expiry.strip() else None
    token_uri = payload.get("token_uri")
    token_uri = token_uri if isinstance(token_uri, str) and token_uri.strip() else OAUTH_TOKEN_URL
    access = payload.get("access_token") or payload.get("token")
    result = {
        "client_id": client_id,
        "client_secret": client_secret,
        "refresh_token": refresh,
        "token_uri": token_uri,
        "scopes": scopes,
        "expiry": expiry,
        "type": "authorized_user",
    }
    if isinstance(access, str) and access.strip():
        result["access_token"] = access.strip()
    return result


def _parse_expiry(value) -> datetime | None:
    if not isinstance(value, str) or not value.strip():
        return None
    text = value.strip().replace("Z", "+00:00")
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=UTC)
    return parsed.astimezone(UTC)


def _iso(moment: datetime) -> str:
    return moment.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def _safe_payload(response) -> dict:
    try:
        payload = response.json()
    except (ValueError, UnicodeDecodeError):
        return {}
    return payload if isinstance(payload, dict) else {}


def _oauth_error_reason(payload: dict, status: int) -> str:
    parts = [str(payload.get(key) or "").strip() for key in ("error", "error_description")]
    joined = ": ".join(part for part in parts if part)
    return short_reason(joined or f"HTTP {status}") or f"HTTP {status}"


class GoogleOAuth:
    """Credential storage, token refresh and the loopback authorisation flow."""

    def __init__(self, credentials_path: Path, http, *, now_fn=None) -> None:
        self.credentials_path = Path(credentials_path)
        self.http = http
        self.now_fn = now_fn or (lambda: datetime.now(UTC))
        self._session: AuthSession | None = None
        self.last_load_error: str | None = None

    def _now(self) -> datetime:
        now = self.now_fn()
        if now.tzinfo is None:
            now = now.replace(tzinfo=UTC)
        return now.astimezone(UTC)

    def load(self) -> dict | None:
        with file_lock(self.credentials_path):
            store = JsonStore(self.credentials_path)
            raw = store.read(None)
            if store.last_error:
                store.quarantine()
                self.last_load_error = "storage_corrupt"
                return None
            if not isinstance(raw, dict):
                return None
            creds = dict(raw)
            if not creds.get("access_token") and isinstance(creds.get("token"), str):
                creds["access_token"] = creds["token"]
            return creds

    def save(self, creds: dict) -> None:
        with file_lock(self.credentials_path):
            write_json_atomic(self.credentials_path, creds, mode=0o600)

    def status(self) -> dict:
        creds = self.load()
        path_exists = self.credentials_path.is_file()
        if creds is None:
            return {
                "state": "needs_auth" if (path_exists or self.last_load_error) else "not_configured",
                "has_client": False,
                "has_token": False,
                "has_refresh": False,
                "scopes": [],
                "expiry": None,
                "client_id": None,
                "token_path": str(self.credentials_path),
                "error": None,
            }
        has_client = bool(creds.get("client_id") and creds.get("client_secret"))
        has_refresh = bool(creds.get("refresh_token"))
        if not has_client:
            state = "no_client"
        elif not has_refresh:
            state = "needs_auth"
        elif creds.get("expired"):
            state = "expired"
        else:
            state = "ready"
        scopes = creds.get("scopes")
        return {
            "state": state,
            "has_client": has_client,
            "has_token": has_refresh,
            "has_refresh": has_refresh,
            "scopes": [str(scope) for scope in scopes] if isinstance(scopes, list) else [],
            "expiry": creds.get("expiry") if isinstance(creds.get("expiry"), str) else None,
            "client_id": creds.get("client_id") if has_client else None,
            "token_path": str(self.credentials_path),
            "error": creds.get("error") if isinstance(creds.get("error"), str) else None,
        }

    def set_client(self, client: dict) -> dict:
        if not isinstance(client, dict):
            raise error("google_bad_client", status=400)
        client_id = str(client.get("client_id") or "").strip()
        client_secret = str(client.get("client_secret") or "").strip()
        if not client_id or not client_secret:
            raise error("google_bad_client", status=400)
        with file_lock(self.credentials_path):
            creds = self.load() or {}
            changed = creds.get("client_id") != client_id or creds.get("client_secret") != client_secret
            creds["client_id"] = client_id
            creds["client_secret"] = client_secret
            if changed:
                creds.pop("access_token", None)
                creds.pop("expiry", None)
                creds.pop("expired", None)
                creds.pop("error", None)
                creds.pop("refresh_token", None)
            self.save(creds)
        return self.status()

    def build_auth_url(self, client_id: str, redirect_uri: str, state: str, challenge: str) -> str:
        return build_auth_url(client_id, redirect_uri, state, challenge)

    def _perform_refresh(self, creds: dict) -> dict:
        form = {
            "grant_type": "refresh_token",
            "refresh_token": creds["refresh_token"],
            "client_id": creds["client_id"],
            "client_secret": creds["client_secret"],
        }
        try:
            response = self.http.request("POST", OAUTH_TOKEN_URL, form=form)
        except PluginError as exc:
            if exc.code in ("network_error", "response_too_large"):
                raise error(
                    "google_unavailable",
                    status=502,
                    reason=short_reason(exc.params.get("reason") or exc.detail),
                ) from exc
            raise
        if response.status != 200:
            payload = _safe_payload(response)
            reason = _oauth_error_reason(payload, response.status)
            if str(payload.get("error") or "") == "invalid_grant":
                raise error("google_auth_expired", status=401, reason=reason)
            if response.status >= 500:
                raise error("google_unavailable", status=502, reason=reason)
            raise error("google_auth_failed", status=400, reason=reason)
        payload = _safe_payload(response)
        access = payload.get("access_token")
        if not isinstance(access, str) or not access.strip():
            raise error("google_auth_failed", status=400, reason="The token response has no access_token")
        try:
            expires_in = float(payload.get("expires_in") or 3600)
        except (TypeError, ValueError):
            expires_in = 3600.0
        updated = dict(creds)
        updated["access_token"] = access.strip()
        updated["expiry"] = _iso(self._now() + timedelta(seconds=max(0.0, expires_in - 60.0)))
        updated["token_uri"] = OAUTH_TOKEN_URL
        updated["type"] = "authorized_user"
        scope = payload.get("scope")
        if isinstance(scope, str) and scope.strip():
            updated["scopes"] = [part for part in scope.split() if part]
        updated.pop("expired", None)
        updated.pop("error", None)
        return updated

    def refresh(self, force: bool = False) -> str:
        creds = self.load()
        if creds is None or not creds.get("refresh_token"):
            raise error("google_needs_auth", status=401, reason="Connect Google Calendar to authorise access")
        if not creds.get("client_id") or not creds.get("client_secret"):
            raise error("google_no_client", status=400, reason="Save Google OAuth client credentials first")
        if not force and not creds.get("expired"):
            token = creds.get("access_token")
            expiry = _parse_expiry(creds.get("expiry"))
            if isinstance(token, str) and token and expiry is not None and expiry > self._now():
                return token
        try:
            updated = self._perform_refresh(creds)
        except PluginError as exc:
            if exc.code == "google_auth_expired":
                creds["expired"] = True
                creds["error"] = "google_auth_expired"
                self.save(creds)
            raise
        self.save(updated)
        return updated["access_token"]

    def install_token(self, payload) -> dict:
        existing = self.load() or {}
        fallback = (
            {"client_id": existing.get("client_id"), "client_secret": existing.get("client_secret")}
            if existing.get("client_id") and existing.get("client_secret")
            else None
        )
        parsed = parse_token_json(payload, fallback_client=fallback)
        updated = self._perform_refresh(parsed)
        self.save(updated)
        return self.status()

    def exchange_code(self, code: str, redirect_uri: str, verifier: str) -> dict:
        existing = self.load() or {}
        if not existing.get("client_id") or not existing.get("client_secret"):
            raise error("google_no_client", status=400, reason="Save Google OAuth client credentials first")
        form = {
            "grant_type": "authorization_code",
            "code": code,
            "client_id": existing["client_id"],
            "client_secret": existing["client_secret"],
            "redirect_uri": redirect_uri,
            "code_verifier": verifier,
        }
        try:
            response = self.http.request("POST", OAUTH_TOKEN_URL, form=form)
        except PluginError as exc:
            if exc.code in ("network_error", "response_too_large"):
                raise error(
                    "google_unavailable",
                    status=502,
                    reason=short_reason(exc.params.get("reason") or exc.detail),
                ) from exc
            raise
        if response.status != 200:
            payload = _safe_payload(response)
            reason = _oauth_error_reason(payload, response.status)
            if response.status >= 500:
                raise error("google_unavailable", status=502, reason=reason)
            raise error("google_auth_failed", status=400, reason=reason)
        payload = _safe_payload(response)
        access = payload.get("access_token")
        if not isinstance(access, str) or not access.strip():
            raise error("google_auth_failed", status=400, reason="The token response has no access_token")
        refresh = payload.get("refresh_token") or existing.get("refresh_token")
        if not isinstance(refresh, str) or not refresh.strip():
            raise error("google_auth_failed", status=400, reason="The token response has no refresh_token")
        try:
            expires_in = float(payload.get("expires_in") or 3600)
        except (TypeError, ValueError):
            expires_in = 3600.0
        scope = payload.get("scope")
        if isinstance(scope, str) and scope.strip():
            scopes = [part for part in scope.split() if part]
        else:
            scopes = existing.get("scopes") if isinstance(existing.get("scopes"), list) else [CALENDAR_SCOPE]
        creds = {
            "client_id": existing["client_id"],
            "client_secret": existing["client_secret"],
            "refresh_token": refresh.strip(),
            "access_token": access.strip(),
            "token_uri": OAUTH_TOKEN_URL,
            "scopes": scopes,
            "expiry": _iso(self._now() + timedelta(seconds=max(0.0, expires_in - 60.0))),
            "type": "authorized_user",
        }
        self.save(creds)
        return creds

    def revoke(self) -> bool:
        creds = self.load() or {}
        token = creds.get("refresh_token") or creds.get("access_token")
        ok = False
        if token:
            try:
                response = self.http.request("POST", OAUTH_REVOKE_URL, form={"token": token})
                ok = response.status == 200
            except PluginError:
                ok = False
        with file_lock(self.credentials_path):
            try:
                self.credentials_path.unlink()
            except FileNotFoundError:
                pass
            except OSError:
                pass
        self.last_load_error = None
        return ok

    # -- loopback flow ------------------------------------------------------

    def start_loopback(self) -> AuthSession:
        creds = self.load() or {}
        if not creds.get("client_id") or not creds.get("client_secret"):
            raise error("google_no_client", status=400, reason="Save Google OAuth client credentials first")
        if self._session is not None:
            self._session.cancel()
        server = ThreadingHTTPServer((REDIRECT_HOST, 0), _LoopbackHandler)
        server.daemon_threads = True
        port = server.server_address[1]
        redirect_uri = f"http://{REDIRECT_HOST}:{port}/oauth/callback"
        verifier, challenge = make_pkce()
        state = make_state()
        url = self.build_auth_url(creds["client_id"], redirect_uri, state, challenge)
        session = AuthSession(self, server, verifier, state, redirect_uri, url)
        server.session = session
        thread = threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True)
        session._thread = thread
        thread.start()
        self._session = session
        return session

    def auth_start(self) -> dict:
        session = self.start_loopback()
        return {"url": session.url, "redirect_uri": session.redirect_uri}

    def auth_status(self) -> dict:
        if self._session is None:
            return {"state": "idle", "error": None}
        return self._session.poll()

    def auth_code(self, code: str) -> dict:
        if self._session is None:
            raise error("google_auth_failed", status=400, reason="No Google authorisation is in progress")
        return self._session.submit_code(code)

    def auth_cancel(self) -> None:
        if self._session is not None:
            self._session.cancel()
            self._session = None


class _LoopbackHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/oauth/callback":
            self._respond(404, "Not found.")
            return
        session = getattr(self.server, "session", None)
        if session is None:
            self._respond(500, "No pending authorisation.")
            return
        query = urllib.parse.parse_qs(parsed.query)
        status, body = session.handle_callback(query)
        self._respond(status, body)

    def _respond(self, status: int, body: str) -> None:
        encoded = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def log_message(self, format, *args):
        return


class AuthSession:
    """One pending loopback authorisation attempt."""

    def __init__(
        self,
        oauth: GoogleOAuth,
        server: ThreadingHTTPServer,
        verifier: str,
        state: str,
        redirect_uri: str,
        url: str,
        *,
        timeout: float = LOOPBACK_TIMEOUT_SECONDS,
    ) -> None:
        self.oauth = oauth
        self._server = server
        self._verifier = verifier
        self.state = state
        self.redirect_uri = redirect_uri
        self.url = url
        self._status = "pending"
        self._error: str | None = None
        self._reason: str | None = None
        self._timer = threading.Timer(timeout, lambda: self.cancel("Authorisation timed out"))
        self._timer.daemon = True
        self._timer.start()
        self._thread: threading.Thread | None = None

    def poll(self) -> dict:
        return {"state": self._status, "error": self._error, "reason": self._reason}

    def handle_callback(self, query: dict) -> tuple[int, str]:
        values = {
            key: (items[0] if isinstance(items, list) and items else str(items))
            for key, items in query.items()
        }
        if values.get("state") != self.state:
            return 400, "State mismatch. Return to Hermes and start authorisation again."
        if values.get("error"):
            provider_error = short_reason(values["error"]) or "access_denied"
            if provider_error == "access_denied":
                self._finish_error("google_auth_cancelled", "Access was denied")
            else:
                self._finish_error("google_auth_failed", provider_error)
            return 400, "Authorization failed. You can close this window and try again in Hermes."
        code = str(values.get("code") or "").strip()
        if not code:
            self._finish_error("google_auth_failed", "The callback has no authorization code")
            return 400, "Authorization failed: no code supplied."
        try:
            self.oauth.exchange_code(code, self.redirect_uri, self._verifier)
        except PluginError as exc:
            self._finish_error(exc.code, exc.params.get("reason"))
            return 400, "Authorization failed. You can close this window and try again in Hermes."
        self._finish_done()
        return 200, "Authorization complete. You can close this window."

    def submit_code(self, code_or_url: str) -> dict:
        if self._status == "pending":
            try:
                code = extract_code(code_or_url)
                self.oauth.exchange_code(code, self.redirect_uri, self._verifier)
            except PluginError as exc:
                self._finish_error(exc.code, exc.params.get("reason"))
                return self.poll()
            self._finish_done()
        return self.poll()

    def cancel(self, reason: str | None = "Cancelled by user") -> None:
        if self._status == "pending":
            self._status = "error"
            self._error = "google_auth_cancelled"
            self._reason = reason
        self._stop()

    def _finish_done(self) -> None:
        self._status = "done"
        self._error = None
        self._reason = None
        self._stop()

    def _finish_error(self, code: str, reason=None) -> None:
        self._status = "error"
        self._error = code
        self._reason = short_reason(reason)
        self._stop()

    def _stop(self) -> None:
        with contextlib.suppress(Exception):
            self._timer.cancel()
        server = self._server
        if server is None:
            return
        self._server = None

        def shutdown() -> None:
            with contextlib.suppress(Exception):
                server.shutdown()
                server.server_close()

        threading.Thread(target=shutdown, daemon=True).start()
