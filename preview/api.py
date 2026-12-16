#!/usr/bin/env python3
"""Preview sandbox backend for the Subscriptions plugin.

Serves the plugin REST surface over plain stdlib HTTP, backed by the real
``hermes_subscriptions.service.Service`` (stdlib-only) for subscriptions,
config, paid/frozen marks, export and diagnostics. Google Calendar is
simulated in-memory so every dialog (wizard, import, conflicts, sync) can be
exercised without network access or real credentials.

Run through ``npm run preview`` (scripts/preview.mjs spawns this process).
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
import threading
import time
import traceback
from datetime import UTC, date, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "dashboard"))

from hermes_subscriptions.errors import PluginError, error
from hermes_subscriptions.models import build_subscription
from hermes_subscriptions.service import Service

PREFIX = "/api/plugins/hermes-subscriptions"

USD_VALUES = {
    "USD": 1.0,
    "EUR": 1.08,
    "GBP": 1.27,
    "RUB": 0.0125,
    "UAH": 0.024,
    "JPY": 0.0066,
    "CNY": 0.14,
    "KRW": 0.00073,
    "TRY": 0.029,
    "SAR": 0.267,
    "CHF": 1.12,
    "CAD": 0.73,
    "AUD": 0.66,
    "BRL": 0.19,
    "INR": 0.012,
    "PLN": 0.25,
}


def _now_iso() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def _month_key(day: date | None = None) -> str:
    return (day or date.today()).strftime("%Y-%m")


class OfflineHttp:
    """Never reaches the network; cached rates are seeded by the sandbox."""

    def request(self, *args, **kwargs):
        raise error("fx_unavailable", status=502)


class PreviewTelegramBridge:
    """In-memory Hermes Telegram bridge double for the preview sandbox."""

    def __init__(self):
        self.job = None

    def status(self) -> dict:
        return {
            "provider": "telegram",
            "available": True,
            "job": dict(self.job) if self.job else None,
            "targets": [{"id": "telegram:1144568245", "name": "Preview chat", "type": "dm"}],
            "gateway": {"running": True, "connected": True, "state": "connected"},
            "script": "hermes-subscriptions-reminders.py",
        }

    def sync_job(self, time_value: str, target: str) -> dict:
        self.job = {
            "id": "preview-telegram-job",
            "name": "hermes-subscriptions-telegram",
            "enabled": True,
            "state": "scheduled",
            "deliver": target,
            "next_run_at": f"2026-12-16T{time_value}:00Z",
            "last_run_at": None,
            "last_status": None,
        }
        return dict(self.job)

    def remove_job(self) -> bool:
        removed = self.job is not None
        self.job = None
        return removed

    def send(self, _target: str, _message: str) -> dict:
        return {"ok": True}


class PreviewProvider:
    """Minimal provider stub so Service never touches Google or the network."""

    def status(self) -> dict:
        return {
            "state": "not_configured",
            "connected": False,
            "has_client": False,
            "has_token": False,
            "has_refresh": False,
            "scopes": [],
        }


def write_rates(data_dir: Path, *, omit: tuple[str, ...] = ()) -> None:
    now = time.time()
    today = datetime.now(UTC).strftime("%Y-%m-%d")
    cache: dict[str, dict] = {}
    for base in sorted(set(USD_VALUES) | {"EUR", "RUB", "UAH"}):
        base_value = USD_VALUES.get(base, 1.0)
        rates = {code: round(value / base_value, 8) for code, value in USD_VALUES.items() if code not in omit}
        rates[base] = 1.0
        cache[base] = {"fetched_at": now, "date": today, "rates": rates}
    path = data_dir / "cache" / "rates.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")


def _seed_entries(payloads: list[dict]) -> list[dict]:
    today = date.today()
    entries = []
    for payload in payloads:
        entries.append(build_subscription(payload, today=today))
    return entries


def _demo_payloads(today: date) -> list[dict]:
    month = _month_key(today)
    return [
        {
            "id": "sub-netflix",
            "name": "Netflix",
            "amount": 15.99,
            "currency": "USD",
            "period": "monthly",
            "day": 5,
            "category": "Entertainment",
            "note": "Standard plan",
            "remind_days": [3, 1],
            "paid_months": [month],
        },
        {
            "id": "sub-spotify",
            "name": "Spotify Family",
            "amount": 10.99,
            "currency": "EUR",
            "period": "monthly",
            "day": 12,
            "category": "Music",
            "note": "Shared with family",
            "remind_days": [2],
            "paid_months": [month],
        },
        {
            "id": "sub-yandex",
            "name": "Yandex Plus",
            "amount": 399,
            "currency": "RUB",
            "period": "monthly",
            "day": 18,
            "category": "Services",
            "note": "",
            "remind_days": [3, 1],
        },
        {
            "id": "sub-adobe",
            "name": "Adobe Creative Cloud",
            "amount": 29.99,
            "currency": "USD",
            "period": "monthly",
            "day": 22,
            "category": "Software",
            "note": "Photography plan",
            "remind_days": [5, 1],
        },
        {
            "id": "sub-notion",
            "name": "Notion Plus",
            "amount": 96,
            "currency": "USD",
            "period": "yearly",
            "month": today.month,
            "day": 28,
            "category": "Productivity",
            "note": "Annual renewal",
            "remind_days": [7, 1],
        },
        {
            "id": "sub-copilot",
            "name": "GitHub Copilot",
            "amount": 10,
            "currency": "USD",
            "period": "monthly",
            "day": 1,
            "category": "Software",
            "remind_days": [1],
            "paid_months": [month],
        },
        {
            "id": "sub-domain",
            "name": "Domain renewal",
            "amount": 12,
            "currency": "EUR",
            "period": "yearly",
            "month": today.month,
            "day": 30,
            "category": "Hosting",
            "note": "example.dev",
            "remind_days": [7, 3, 1],
        },
        {
            "id": "sub-fitness",
            "name": "Fitness Club",
            "amount": 4500,
            "currency": "RUB",
            "period": "quarterly",
            "month": today.month,
            "day": 20,
            "category": "Health",
            "note": "Quarterly membership",
            "remind_days": [3, 1],
        },
        {
            "id": "sub-backblaze",
            "name": "Backblaze Backup",
            "amount": 79,
            "currency": "USD",
            "period": "once",
            "date": (today + timedelta(days=20)).isoformat(),
            "category": "Hardware",
            "note": "Annual plan",
            "remind_days": [3],
        },
        {
            "id": "sub-coffee",
            "name": "Coffee Box",
            "amount": 24,
            "currency": "USD",
            "period": "weekly",
            "weekday": (today.weekday() + 2) % 7,
            "category": "Food",
            "note": "Weekly delivery",
            "remind_days": [1],
        },
        {
            "id": "sub-icloud",
            "name": "iCloud+ 50GB",
            "amount": 0.99,
            "currency": "USD",
            "period": "monthly",
            "day": 15,
            "category": "Cloud",
            "note": "Paused while travelling",
            "remind_days": [1],
            "frozen": True,
            "frozen_since": (today - timedelta(days=21)).isoformat(),
            "frozen_note": "Paused until spring",
        },
    ]


def _frozen_payloads(today: date) -> list[dict]:
    return [
        {
            "id": "sub-old-gym",
            "name": "Old Gym",
            "amount": 35,
            "currency": "USD",
            "period": "monthly",
            "day": 4,
            "category": "Health",
            "note": "Frozen subscription",
            "remind_days": [1],
            "frozen": True,
            "frozen_since": (today - timedelta(days=60)).isoformat(),
            "frozen_note": "Moved to another city",
        },
        {
            "id": "sub-unused-cloud",
            "name": "Unused Cloud Storage",
            "amount": 99,
            "currency": "EUR",
            "period": "yearly",
            "month": today.month,
            "day": 10,
            "category": "Cloud",
            "frozen": True,
            "frozen_since": (today - timedelta(days=14)).isoformat(),
        },
        {
            "id": "sub-mystery",
            "name": "Mystery Service",
            "currency": "USD",
            "period": "monthly",
            "day": 10,
            "category": "Services",
            "note": "No amount set — should raise a warning",
            "remind_days": [1],
        },
        {
            "id": "sub-warranty",
            "name": "Warranty reminder",
            "currency": "USD",
            "period": "once",
            "date": (today + timedelta(days=10)).isoformat(),
            "category": "Other",
            "note": "Reminder only (no amount)",
        },
        {
            "id": "sub-tokyo",
            "name": "Tokyo Pass",
            "amount": 1200,
            "currency": "JPY",
            "period": "monthly",
            "day": 25,
            "category": "Travel",
            "note": "JPY rate omitted on purpose — incomplete conversion",
            "remind_days": [3],
        },
        {
            "id": "sub-saas",
            "name": "Design SaaS",
            "amount": 18.5,
            "currency": "USD",
            "period": "monthly",
            "day": 9,
            "category": "Software",
            "remind_days": [3, 1],
        },
        {
            "id": "sub-annual-vpn",
            "name": "VPN Annual",
            "amount": 59.99,
            "currency": "USD",
            "period": "yearly",
            "month": today.month,
            "day": 26,
            "category": "Software",
            "remind_days": [7, 1],
        },
    ]


def _base_google_state() -> dict:
    return {
        "connected": False,
        "state": "not_configured",
        "auth": {
            "state": "not_configured",
            "has_client": False,
            "has_token": False,
            "has_refresh": False,
            "scopes": [],
            "expiry": None,
            "client_id": None,
            "token_path": None,
            "error": None,
        },
        "calendars": [
            {
                "id": "cal-subscriptions",
                "summary": "Subscriptions",
                "primary": True,
                "timeZone": "UTC",
                "accessRole": "owner",
            },
            {
                "id": "cal-personal",
                "summary": "Personal",
                "primary": False,
                "timeZone": "UTC",
                "accessRole": "owner",
            },
            {
                "id": "cal-work",
                "summary": "Work",
                "primary": False,
                "timeZone": "UTC",
                "accessRole": "writer",
            },
        ],
        "calendar": None,
        "policies": {
            "conflictPolicy": "ask",
            "syncOnChange": True,
            "autoSync": "off",
            "syncDebounceMs": 1500,
        },
        "last_sync": None,
        "conflicts": [],
        "needs_import_review": False,
        "import_items": [],
    }


def _connected_google_state(*, with_review: bool = False) -> dict:
    state = _base_google_state()
    state.update(
        {
            "connected": True,
            "state": "ready",
            "auth": {
                "state": "ready",
                "has_client": True,
                "has_token": True,
                "has_refresh": True,
                "scopes": ["https://www.googleapis.com/auth/calendar.events"],
                "expiry": (datetime.now(UTC) + timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "client_id": "preview-demo-client.apps.googleusercontent.com",
                "token_path": "preview://sandbox-token",
                "error": None,
            },
            "calendar": state["calendars"][0],
            "last_sync": {
                "at": (datetime.now(UTC) - timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "status": "ok",
            },
            "needs_import_review": with_review,
        }
    )
    return state


def _conflicts() -> list[dict]:
    now = _now_iso()
    return [
        {
            "id": "conflict-amount-note",
            "kind": "field_conflict",
            "subscriptionId": "sub-netflix",
            "eventId": "evt-netflix-1",
            "version": 1,
            "createdAt": now,
            "updatedAt": now,
            "base": {"name": "Netflix", "amount": 15.99, "note": "Standard plan"},
            "local": {"name": "Netflix", "amount": 17.99, "note": "Standard plan"},
            "remote": {"name": "Netflix", "amount": 15.99, "note": "Family plan"},
            "suggested": {"name": "Netflix", "amount": 15.99, "note": "Standard plan"},
            "fields": [
                {"field": "amount", "base": 15.99, "local": 17.99, "remote": 15.99},
                {"field": "note", "base": "Standard plan", "local": "Standard plan", "remote": "Family plan"},
            ],
            "localRevision": 2,
        },
        {
            "id": "conflict-adobe-remote",
            "kind": "remote_deleted",
            "subscriptionId": "sub-adobe",
            "eventId": "evt-adobe-9",
            "version": 1,
            "createdAt": now,
            "updatedAt": now,
            "base": {"name": "Adobe Creative Cloud", "amount": 29.99},
            "local": {"name": "Adobe Creative Cloud", "amount": 29.99},
            "remote": None,
            "suggested": {"name": "Adobe Creative Cloud", "amount": 29.99},
            "fields": [],
            "localRevision": 1,
        },
    ]


def _import_items() -> list[dict]:
    return [
        {
            "remoteId": "evt-import-1",
            "source": "managed",
            "fields": {
                "id": "sub-youtube",
                "name": "YouTube Premium",
                "amount": 11.99,
                "currency": "USD",
                "period": "monthly",
                "day": 14,
                "category": "Entertainment",
                "note": "Imported from calendar",
                "remind_days": [3, 1],
            },
            "confidence": "high",
            "rawSummary": "YouTube Premium",
            "matchedSubscriptionId": None,
            "duplicateOf": None,
            "parseNote": None,
        },
        {
            "remoteId": "evt-import-2",
            "source": "unmarked",
            "fields": {
                "name": "Netflix",
                "amount": 15.99,
                "currency": "USD",
                "period": "monthly",
                "day": 5,
                "category": "Entertainment",
                "remind_days": [3, 1],
            },
            "confidence": "medium",
            "rawSummary": "Netflix subscription",
            "matchedSubscriptionId": "sub-netflix",
            "duplicateOf": "sub-netflix",
            "parseNote": "Matches an existing subscription",
        },
        {
            "remoteId": "evt-import-3",
            "source": "managed",
            "fields": {
                "id": "sub-dropbox",
                "name": "Dropbox Plus",
                "amount": 9.99,
                "currency": "USD",
                "period": "monthly",
                "day": 8,
                "category": "Cloud",
                "remind_days": [3],
            },
            "confidence": "high",
            "rawSummary": "Dropbox Plus",
            "matchedSubscriptionId": None,
            "duplicateOf": None,
            "parseNote": None,
        },
    ]


class PreviewBackend:
    def __init__(self, data_dir: Path) -> None:
        self.data_dir = Path(data_dir)
        self.lock = threading.RLock()
        self.scenario = "demo"
        self.service: Service | None = None
        self.google: dict = _base_google_state()
        self.sync: dict = self._idle_sync()
        self.sync_generation = 0
        self.auth_generation = 0
        self.reset("demo")

    @staticmethod
    def _idle_sync() -> dict:
        return {
            "running": False,
            "phase": "idle",
            "total": 0,
            "processed": 0,
            "created": 0,
            "updated": 0,
            "deleted": 0,
            "pulled": 0,
            "conflicts": 0,
            "warnings": [],
            "started_at": None,
            "finished_at": None,
            "error": None,
            "cancel_requested": False,
            "rerun_requested": False,
        }

    def reset(self, scenario: str = "demo") -> None:
        scenario = scenario if scenario in {"demo", "empty", "frozen", "calendar"} else "demo"
        with self.lock:
            self.scenario = scenario
            self.sync_generation += 1
            self.auth_generation += 1
            self.sync = self._idle_sync()
            shutil.rmtree(self.data_dir, ignore_errors=True)
            self.data_dir.mkdir(parents=True, exist_ok=True)
            (self.data_dir / "cache").mkdir(parents=True, exist_ok=True)
            today = date.today()
            if scenario == "empty":
                payloads: list[dict] = []
            elif scenario == "frozen":
                payloads = _frozen_payloads(today)
            else:
                payloads = _demo_payloads(today)
            entries = _seed_entries(payloads)
            omit = ("JPY",) if scenario == "frozen" else ()
            write_rates(self.data_dir, omit=omit)
            (self.data_dir / "subscriptions.json").write_text(
                json.dumps({"version": 1, "subscriptions": entries}, ensure_ascii=False, indent=1),
                encoding="utf-8",
            )
            config = {
                "version": 2,
                "general": {
                    "baseCurrency": "auto",
                    "convert": True,
                    "defaultTab": "overview",
                    "horizonDays": 30,
                    "defaultRemindDays": [3, 1],
                    "chatButton": True,
                },
                "notifications": {
                    "telegram": {
                        "enabled": False,
                        "time": "09:00",
                        "target": "telegram",
                    }
                },
            }
            (self.data_dir / "config.json").write_text(
                json.dumps(config, ensure_ascii=False, indent=1), encoding="utf-8"
            )
            (self.data_dir / "state.json").write_text(
                json.dumps({"client_locale": "en", "chat_locale": "en"}, ensure_ascii=False, indent=1),
                encoding="utf-8",
            )
            if scenario == "empty":
                self.google = _base_google_state()
            elif scenario == "calendar":
                self.google = _connected_google_state(with_review=True)
                self.google["conflicts"] = _conflicts()
                self.google["import_items"] = _import_items()
            else:
                self.google = _connected_google_state(with_review=False)
            self.service = Service(
                self.data_dir,
                http_client=OfflineHttp(),
                provider_factory=lambda _service: PreviewProvider(),
                telegram_bridge=PreviewTelegramBridge(),
            )

    # -- Google simulated responses ---------------------------------------

    def google_status(self) -> dict:
        with self.lock:
            g = self.google
            return {
                "provider": "google",
                "state": g["state"],
                "connected": bool(g["connected"]),
                "calendar": g["calendar"],
                "policies": dict(g["policies"]),
                "last_sync": g["last_sync"],
                "conflicts_count": len(g["conflicts"]),
                "needs_import_review": bool(g["needs_import_review"]),
                "auth": dict(g["auth"]),
            }

    def _bump_auth(self, **updates) -> None:
        auth = dict(self.google["auth"])
        auth.update(updates)
        self.google["auth"] = auth
        self.google["state"] = auth.get("state") or self.google["state"]
        self.google["connected"] = bool(auth.get("has_token")) and self.google["state"] == "ready"
        if auth.get("state") == "ready" and self.google.get("calendar") is None:
            self.google["calendar"] = self.google["calendars"][0]

    def save_client(self, body: dict) -> dict:
        raw = body.get("json")
        if isinstance(raw, str):
            try:
                parsed = json.loads(raw)
            except ValueError:
                raise error("google_bad_client", status=400) from None
        elif isinstance(raw, dict):
            parsed = raw
        elif body.get("client_id") and body.get("client_secret"):
            parsed = {"client_id": body["client_id"], "client_secret": body["client_secret"]}
        else:
            raise error("google_bad_client", status=400)
        if not isinstance(parsed, dict):
            raise error("google_bad_client", status=400)
        installed = parsed.get("installed") or parsed.get("web") or parsed
        client_id = installed.get("client_id") if isinstance(installed, dict) else None
        if not client_id:
            raise error("google_bad_client", status=400)
        with self.lock:
            self._bump_auth(
                has_client=True,
                client_id=str(client_id),
                state="needs_auth" if not self.google["auth"].get("has_token") else "ready",
                error=None,
            )
            return self.google_status()

    def save_token(self, body: dict) -> dict:
        raw = body.get("token")
        if isinstance(raw, str):
            try:
                parsed = json.loads(raw)
            except ValueError:
                raise error("google_bad_token", status=400) from None
        elif isinstance(raw, dict):
            parsed = raw
        else:
            raise error("google_bad_token", status=400)
        if not isinstance(parsed, dict) or not (parsed.get("refresh_token") or parsed.get("access_token")):
            raise error("google_bad_token", status=400)
        with self.lock:
            self._bump_auth(
                has_token=True,
                has_refresh=bool(parsed.get("refresh_token")),
                state="ready",
                error=None,
            )
            return self.google_status()

    def auth_start(self) -> dict:
        with self.lock:
            self.auth_generation += 1
            generation = self.auth_generation
            if not self.google["auth"].get("has_client"):
                raise error("google_no_client", status=400)
            self._bump_auth(state="pending", error=None)
        self.google["auth_state"] = "pending"

        def finish() -> None:
            with self.lock:
                if generation != self.auth_generation:
                    return
                if self.google["auth"].get("state") == "pending":
                    self._bump_auth(has_token=True, has_refresh=True, state="ready", error=None)

        timer = threading.Timer(2.5, finish)
        timer.daemon = True
        timer.start()
        return {
            "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=preview-demo&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A4173%2Foauth",
            "redirect_uri": "http://127.0.0.1:4173/oauth",
        }

    def auth_status(self) -> dict:
        with self.lock:
            return {"state": self.google["auth"].get("state") or "idle"}

    def auth_code(self, body: dict) -> dict:
        code = body.get("code")
        if not isinstance(code, str) or not code.strip():
            raise error("bad_request", status=400)
        with self.lock:
            self.auth_generation += 1
            self._bump_auth(has_token=True, has_refresh=True, state="ready", error=None)
            return {"state": "done"}

    def auth_cancel(self) -> dict:
        with self.lock:
            self.auth_generation += 1
            self._bump_auth(state="idle" if not self.google["auth"].get("has_token") else "ready")
            return {"ok": True}

    def calendars(self) -> dict:
        with self.lock:
            return {"items": [dict(item) for item in self.google["calendars"]]}

    def change_calendar(self, body: dict) -> dict:
        action = str(body.get("action") or "select").lower()
        with self.lock:
            current = self.google.get("calendar")
            if action == "create":
                summary = str(body.get("summary") or "Subscriptions").strip() or "Subscriptions"
                calendar = {
                    "id": f"cal-{int(time.time() * 1000)}",
                    "summary": summary,
                    "primary": False,
                    "timeZone": str(body.get("timeZone") or "UTC"),
                    "accessRole": "owner",
                }
                self.google["calendars"].append(calendar)
            elif action == "select":
                calendar_id = str(body.get("calendarId") or "").strip()
                found = next((item for item in self.google["calendars"] if item["id"] == calendar_id), None)
                if found is None:
                    raise error("calendar_not_found", status=404)
                calendar = dict(found)
            else:
                raise error("bad_request", status=400)
            mode = (
                str(body.get("switchMode") or "move")
                if current and current.get("id") != calendar["id"]
                else "select"
            )
            self.google["calendar"] = calendar
            self.google["needs_import_review"] = bool(
                self.google.get("needs_import_review")
                if current and current.get("id") == calendar["id"]
                else False
            )
            return {
                "ok": True,
                "calendar": calendar,
                "mode": mode,
                "needsImportReview": self.google["needs_import_review"],
            }

    def update_policy(self, body: dict) -> dict:
        with self.lock:
            policy = dict(self.google["policies"])
            if "conflictPolicy" in body and body["conflictPolicy"] in ("ask", "local", "remote"):
                policy["conflictPolicy"] = body["conflictPolicy"]
            if "syncOnChange" in body and isinstance(body["syncOnChange"], bool):
                policy["syncOnChange"] = body["syncOnChange"]
            if "autoSync" in body and body["autoSync"] in ("off", "6h", "daily", "weekly"):
                policy["autoSync"] = body["autoSync"]
            if "syncDebounceMs" in body:
                try:
                    policy["syncDebounceMs"] = max(0, min(10000, int(body["syncDebounceMs"])))
                except (TypeError, ValueError):
                    raise error("bad_request", status=400) from None
            self.google["policies"] = policy
            return policy

    def import_preview(self, body: dict) -> dict:
        include_unmarked = bool(body.get("includeUnmarked"))
        with self.lock:
            items = [
                dict(item)
                for item in self.google.get("import_items", [])
                if include_unmarked or item.get("source") != "unmarked"
            ]
            return {"items": items, "total": len(items), "calendar": self.google.get("calendar")}

    def import_apply(self, body: dict) -> dict:
        with self.lock:
            if body.get("skip"):
                self.google["needs_import_review"] = False
                return {"skipped": True}
            event_ids = body.get("eventIds") or []
            actions = body.get("actions") if isinstance(body.get("actions"), dict) else {}
            items = {item["remoteId"]: item for item in self.google.get("import_items", [])}
            imported = linked = skipped = 0
            ids: list[str] = []
            service = self.require_service()
            for event_id in event_ids:
                item = items.get(event_id)
                if not item:
                    continue
                action = actions.get(event_id, "create")
                if action == "skip":
                    skipped += 1
                    continue
                if action == "link" and item.get("matchedSubscriptionId"):
                    linked += 1
                    ids.append(item["matchedSubscriptionId"])
                    continue
                fields = dict(item.get("fields") or {})
                payload = {key: value for key, value in fields.items() if key != "id"}
                if fields.get("id"):
                    payload["id"] = fields["id"]
                try:
                    entry = service.save_subscription(payload)
                    imported += 1
                    ids.append(entry["id"])
                except PluginError:
                    skipped += 1
            self.google["needs_import_review"] = False
            return {"imported": imported, "linked": linked, "skipped": skipped, "ids": ids}

    def import_skip(self) -> dict:
        with self.lock:
            self.google["needs_import_review"] = False
            return {"skipped": True}

    def start_sync(self, body: dict) -> dict:
        del body
        with self.lock:
            if not self.google["connected"]:
                raise error("google_not_configured", status=400)
            if self.google["needs_import_review"]:
                raise error("import_review_required", status=409)
            if self.sync.get("running"):
                return dict(self.sync)
            self.sync_generation += 1
            generation = self.sync_generation
            self.sync = {
                **self._idle_sync(),
                "running": True,
                "phase": "auth",
                "total": 4,
                "processed": 0,
                "started_at": _now_iso(),
            }
            thread = threading.Thread(target=self._sync_loop, args=(generation,), daemon=True)
            thread.start()
            return dict(self.sync)

    def _sync_loop(self, generation: int) -> None:
        phases = [("auth", 0), ("fetch", 1), ("merge", 2), ("write", 3), ("done", 4)]
        for phase, processed in phases:
            time.sleep(0.45)
            with self.lock:
                if generation != self.sync_generation or not self.sync.get("running"):
                    return
                if self.sync.get("cancel_requested"):
                    self.sync.update(
                        {
                            "running": False,
                            "phase": "idle",
                            "finished_at": _now_iso(),
                            "error": "sync_cancelled",
                            "cancel_requested": False,
                        }
                    )
                    return
                self.sync["phase"] = phase
                self.sync["processed"] = min(processed, self.sync.get("total", 4))
                if phase == "done":
                    self.sync.update(
                        {
                            "running": False,
                            "phase": "done",
                            "processed": self.sync.get("total", 4),
                            "created": 1,
                            "updated": 2,
                            "deleted": 0,
                            "pulled": 1,
                            "conflicts": len(self.google.get("conflicts", [])),
                            "warnings": [],
                            "finished_at": _now_iso(),
                            "error": None,
                        }
                    )
                    self.google["last_sync"] = {"at": _now_iso(), "status": "ok"}

    def cancel_sync(self) -> dict:
        with self.lock:
            if self.sync.get("running"):
                self.sync["cancel_requested"] = True
            return dict(self.sync)

    def conflicts(self) -> dict:
        with self.lock:
            return {"items": [dict(item) for item in self.google["conflicts"]]}

    def resolve_conflict(self, conflict_id: str, body: dict) -> dict:
        with self.lock:
            conflict = next((item for item in self.google["conflicts"] if item["id"] == conflict_id), None)
            if conflict is None:
                raise error("conflict_not_found", status=404)
            if body.get("version") not in (None, conflict.get("version")):
                raise error("conflict_stale", status=409)
            self.google["conflicts"] = [
                item for item in self.google["conflicts"] if item["id"] != conflict_id
            ]
        choices = body.get("choices")
        action = body.get("action")
        service = self.require_service()
        if conflict.get("kind") == "field_conflict" and isinstance(choices, dict):
            merged = {}
            for field, side in choices.items():
                source = conflict.get("local" if side == "local" else "remote") or {}
                if field in source:
                    merged[field] = source[field]
            if merged and conflict.get("subscriptionId"):
                try:
                    service.save_subscription({"id": conflict["subscriptionId"], **merged})
                except PluginError:
                    pass
        elif action == "delete_local" and conflict.get("subscriptionId"):
            try:
                service.delete_subscription(conflict["subscriptionId"])
            except PluginError:
                pass
        return {"resolved": True}

    def disconnect(self, body: dict) -> dict:
        del body
        with self.lock:
            self.google = _base_google_state()
            return {"ok": True, "disconnected": True, "deleted": 0}

    def require_service(self) -> Service:
        if self.service is None:
            raise error("unknown", status=500)
        return self.service


def handle_api(backend: PreviewBackend, method: str, path: str, query: dict, body) -> dict:
    service = backend.require_service()
    if method == "GET" and path == "/health":
        result = service.health()
        with backend.lock:
            result["connected"] = bool(backend.google.get("connected"))
            result["conflicts"] = len(backend.google.get("conflicts") or [])
        return result
    if method == "GET" and path == "/config":
        return service.get_config()
    if method == "PUT" and path == "/config":
        patch = body.get("patch") if isinstance(body, dict) else None
        if not isinstance(patch, dict):
            raise error("bad_request", status=400)
        return service.update_config(patch)
    if method == "POST" and path == "/client-locale":
        locale = body.get("locale") if isinstance(body, dict) else None
        if not isinstance(locale, str):
            raise error("bad_request", status=400)
        return service.set_client_locale(locale)
    if method == "GET" and path == "/overview":
        days = int(query.get("days", ["30"])[0])
        months = int(query.get("months", ["12"])[0])
        return service.overview(days=days, months=months)
    if method == "GET" and path == "/subscriptions":
        return {"items": service.list_subscriptions()}
    if method == "POST" and path == "/subscriptions":
        if not isinstance(body, dict):
            raise error("bad_request", status=400)
        entry = service.save_subscription(body)
        return {"ok": True, "entry": entry}
    if method == "DELETE" and path.startswith("/subscriptions/"):
        sub_id = path[len("/subscriptions/") :]
        if str(query.get("confirm", ["false"])[0]).lower() not in ("1", "true", "yes"):
            raise error("bad_request", status=400)
        service.delete_subscription(sub_id)
        return {"ok": True, "removed": sub_id}
    if method == "POST" and path.startswith("/subscriptions/") and path.endswith("/freeze"):
        sub_id = path[len("/subscriptions/") : -len("/freeze")]
        data = body if isinstance(body, dict) else {}
        entry = service.freeze_subscription(sub_id, bool(data.get("frozen", True)), data.get("note"))
        return {"ok": True, "entry": entry}
    if method == "POST" and path == "/paid":
        data = body if isinstance(body, dict) else {}
        sub_id = data.get("id")
        if not isinstance(sub_id, str) or not sub_id.strip():
            raise error("bad_request", status=400)
        entry = service.set_paid(sub_id, str(data.get("month") or "current"), bool(data.get("paid", True)))
        return {"ok": True, "entry": entry}
    if method == "POST" and path == "/paid/bulk":
        data = body if isinstance(body, dict) else {}
        touched = service.set_paid_bulk(str(data.get("month") or "current"), bool(data.get("paid", True)))
        return {"ok": True, "touched": touched}
    if method == "POST" and path == "/cache/clear":
        data = body if isinstance(body, dict) else {}
        kind = data.get("kind")
        if not isinstance(kind, str):
            raise error("bad_request", status=400)
        return service.clear_cache(kind)
    if method == "GET" and path == "/diagnostics":
        return service.diagnostics()
    if method == "GET" and path == "/integrations/telegram":
        return service.telegram_status()
    if method == "POST" and path == "/integrations/telegram":
        return service.update_telegram(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/telegram/test":
        return service.send_telegram_test()
    if path == "/integrations/google" and method == "GET":
        return backend.google_status()
    if method == "POST" and path == "/integrations/google/client":
        return backend.save_client(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/token":
        return backend.save_token(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/auth/start":
        return backend.auth_start()
    if method == "GET" and path == "/integrations/google/auth/status":
        return backend.auth_status()
    if method == "POST" and path == "/integrations/google/auth/code":
        return backend.auth_code(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/auth/cancel":
        return backend.auth_cancel()
    if method == "GET" and path == "/integrations/google/calendars":
        return backend.calendars()
    if method == "POST" and path == "/integrations/google/calendar":
        return backend.change_calendar(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/policy":
        return backend.update_policy(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/import/preview":
        return backend.import_preview(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/import/apply":
        return backend.import_apply(body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/import/skip":
        return backend.import_skip()
    if method == "POST" and path == "/integrations/google/sync":
        return backend.start_sync(body if isinstance(body, dict) else {})
    if method == "GET" and path == "/integrations/google/sync/status":
        with backend.lock:
            return dict(backend.sync)
    if method == "POST" and path == "/integrations/google/sync/cancel":
        return backend.cancel_sync()
    if method == "GET" and path == "/integrations/google/conflicts":
        return backend.conflicts()
    if method == "POST" and path.startswith("/integrations/google/conflicts/") and path.endswith("/resolve"):
        conflict_id = path[len("/integrations/google/conflicts/") : -len("/resolve")]
        return backend.resolve_conflict(conflict_id, body if isinstance(body, dict) else {})
    if method == "POST" and path == "/integrations/google/disconnect":
        return backend.disconnect(body if isinstance(body, dict) else {})
    raise error("not_found", status=404)


class PreviewHandler(BaseHTTPRequestHandler):
    server_version = "HermesSubscriptionsPreview/1.0"
    backend: PreviewBackend
    api_prefix: str = PREFIX

    def log_message(self, fmt: str, *args) -> None:
        if getattr(self.server, "verbose", False):
            sys.stderr.write("[api] " + (fmt % args) + "\n")

    def _read_body(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        raw = self.rfile.read(length) if length > 0 else b""
        if not raw:
            return None
        try:
            return json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            raise error("bad_request", status=400) from None

    def _send(self, status: int, content_type: str, body: bytes, extra_headers=None) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
        for key, value in (extra_headers or {}).items():
            self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _send_json(self, status: int, payload) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._send(status, "application/json; charset=utf-8", body)

    def do_OPTIONS(self) -> None:
        self._send(204, "text/plain", b"")

    def _dispatch(self, method: str) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)
        try:
            body = self._read_body() if method in ("POST", "PUT", "PATCH") else None
            if path == "/__preview/state" and method == "GET":
                self._send_json(200, {"scenario": self.backend.scenario})
                return
            if path == "/__preview/reset" and method == "POST":
                scenario = None
                if isinstance(body, dict):
                    scenario = body.get("scenario")
                if not scenario:
                    scenario = query.get("scenario", ["demo"])[0]
                self.backend.reset(str(scenario))
                self._send_json(200, {"ok": True, "scenario": self.backend.scenario})
                return
            if path == "/__preview/ping":
                self._send_json(200, {"ok": True})
                return
            prefix = self.api_prefix.rstrip("/") or "/"
            if path != prefix and not path.startswith(prefix + "/"):
                self._send_json(404, error("not_found", status=404).to_payload())
                return
            rel = path[len(prefix) :] or "/"
            if not rel.startswith("/"):
                rel = "/" + rel
            if rel == "/export" and method == "GET":
                fmt = query.get("format", ["json"])[0]
                data, media_type, filename = self.backend.require_service().export(fmt)
                self._send(
                    200,
                    media_type,
                    data,
                    {"Content-Disposition": f'attachment; filename="{filename}"'},
                )
                return
            result = handle_api(self.backend, method, rel, query, body)
            self._send_json(200, result)
        except PluginError as exc:
            self._send_json(exc.status, exc.to_payload())
        except Exception:  # noqa: BLE001
            traceback.print_exc()
            self._send_json(500, error("unknown", status=500).to_payload())

    def do_GET(self) -> None:
        self._dispatch("GET")

    def do_POST(self) -> None:
        self._dispatch("POST")

    def do_PUT(self) -> None:
        self._dispatch("PUT")

    def do_DELETE(self) -> None:
        self._dispatch("DELETE")


def main() -> None:
    parser = argparse.ArgumentParser(description="Preview API sandbox")
    parser.add_argument("--data-dir", required=True)
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument("--scenario", default="demo")
    parser.add_argument("--prefix", default=PREFIX)
    args = parser.parse_args()
    backend = PreviewBackend(Path(args.data_dir))
    backend.reset(args.scenario)
    handler = type(
        "Handler",
        (PreviewHandler,),
        {"backend": backend, "api_prefix": args.prefix},
    )
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    server.verbose = False
    port = server.server_address[1]
    print(f"PORT {port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
