"""Service facade over storage, overview, migration, chat and integrations."""

from __future__ import annotations

import csv
import io
import json
import threading
from collections.abc import Callable
from datetime import UTC, datetime
from pathlib import Path

from . import chat, i18n, migrate, paths
from . import overview as overview_module
from .constants import STORE_VERSION
from .currency import RatesService, resolve_base_currency
from .errors import PluginError, error
from .http import HttpClient
from .integrations.engine import SyncStateStore
from .store import SubscriptionStore

VERSION = "1.0.0"

CSV_HEADER = [
    "id",
    "name",
    "amount",
    "currency",
    "period",
    "day",
    "month",
    "weekday",
    "date",
    "remind_days",
    "note",
    "category",
    "frozen",
    "paid_months",
]


class Service:
    def __init__(
        self,
        data_dir: Path | None = None,
        *,
        http_client: HttpClient | None = None,
        provider_factory: Callable[[Service], object] | None = None,
        now_fn: Callable[[], datetime] | None = None,
    ) -> None:
        self.data_dir = Path(data_dir) if data_dir is not None else paths.data_dir()
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.store = SubscriptionStore(self.data_dir)
        self.state_store = self.store.state_store
        self._http_client = http_client
        self._provider_factory = provider_factory
        self._provider_instance = None
        self._now_fn = now_fn
        self._lock = threading.Lock()

    # -- helpers ------------------------------------------------------------

    def _now(self) -> datetime:
        moment = self._now_fn() if self._now_fn is not None else datetime.now(UTC)
        if moment.tzinfo is None:
            moment = moment.replace(tzinfo=UTC)
        return moment.astimezone(UTC)

    def _today(self):
        return self._now().date()

    def _iso_now(self) -> str:
        return self._now().strftime("%Y-%m-%dT%H:%M:%SZ")

    def _http(self) -> HttpClient:
        if self._http_client is None:
            self._http_client = HttpClient()
        return self._http_client

    def _rates_service(self) -> RatesService:
        return RatesService(
            self._http(),
            self.data_dir / "cache" / "rates.json",
            now_fn=lambda: self._now().timestamp(),
        )

    def _provider(self):
        if self._provider_instance is None:
            with self._lock:
                if self._provider_instance is None:
                    if self._provider_factory is not None:
                        self._provider_instance = self._provider_factory(self)
                    else:
                        from .integrations.google.provider import GoogleProvider

                        self._provider_instance = GoogleProvider(self.data_dir, self._http())
        return self._provider_instance

    def _google_state_store(self) -> SyncStateStore:
        return SyncStateStore(self.data_dir / "integrations" / "google" / "state.json")

    def _after_local_mutation(self) -> None:
        return None

    # -- config / health / overview ----------------------------------------

    def get_config(self) -> dict:
        return self.store.load_config()

    def update_config(self, patch: dict) -> dict:
        return self.store.update_config(patch)

    def set_client_locale(self, locale: str) -> dict:
        resolved = i18n.resolve(locale)
        self.store.update_state({"client_locale": resolved})
        return {"locale": resolved}

    def integration_status(self) -> dict:
        state = self._google_state_store().load()
        provider_status: dict = {}
        try:
            provider_status = self._provider().status()
        except Exception:  # noqa: BLE001 — overview/health must survive provider errors
            provider_status = {}
        calendar = provider_status.get("calendar") or state.get("calendar")
        return {
            "connected": bool(provider_status.get("connected")),
            "state": provider_status.get("state"),
            "calendar": calendar,
            "last_sync": state.get("lastSync"),
            "conflicts": len(state.get("conflicts") or []),
            "needs_import_review": bool(state.get("needsImportReview")),
        }

    def health(self) -> dict:
        entries = self.store.load_subscriptions()
        summary = self.integration_status()
        return {
            "version": VERSION,
            "subscriptions": len(entries),
            "frozen": sum(1 for entry in entries if entry.get("frozen")),
            "connected": summary["connected"],
            "conflicts": summary["conflicts"],
            "legacy_detected": paths.legacy_subscriptions_path().is_file(),
        }

    def overview(self, days: int = 30, months: int = 12) -> dict:
        config = self.get_config()
        state = self.store.load_state()
        client_locale = state.get("client_locale") or "en"
        base = resolve_base_currency(config["general"]["baseCurrency"], client_locale)
        rates_result = self._rates_service().get_rates(base)
        rates = rates_result.get("rates") or {}
        data = overview_module.build_overview(
            self.store.load_subscriptions(),
            today=self._today(),
            rates=rates,
            base=base,
            days_horizon=days,
            months_ahead=months,
        )
        data["generated_at"] = self._iso_now()
        data["base_currency"] = base
        data["rates"] = rates_result
        data["integration"] = self.integration_status()
        return data

    # -- subscriptions ------------------------------------------------------

    def list_subscriptions(self) -> list[dict]:
        return self.store.load_subscriptions()

    def save_subscription(self, payload: dict) -> dict:
        _action, entry = self.store.upsert_subscription(payload)
        self._after_local_mutation()
        return entry

    def delete_subscription(self, sub_id: str) -> dict:
        removed = self.store.delete_subscription(sub_id)
        state_store = self._google_state_store()
        state = state_store.load()
        links = state.get("links") if isinstance(state.get("links"), dict) else {}
        link = links.pop(sub_id, None)
        if isinstance(link, dict):
            if link.get("eventId") and not link.get("ignored"):
                tombstones = list(state.get("tombstones") or [])
                if not any((item.get("id") or item.get("subscriptionId")) == sub_id for item in tombstones):
                    tombstones.append(
                        {
                            "id": sub_id,
                            "eventId": link.get("eventId"),
                            "base": link.get("base") or {},
                            "removedAt": self._iso_now(),
                        }
                    )
                state["tombstones"] = tombstones
            state["links"] = links
            state_store.save(state)
        self._after_local_mutation()
        return removed

    def freeze_subscription(self, sub_id: str, frozen: bool, note: str | None = None) -> dict:
        entry = self.store.set_frozen(sub_id, frozen, note=note, today=self._today())
        self._after_local_mutation()
        return entry

    def set_paid(self, sub_id: str, month: str, paid: bool) -> dict:
        entry = self.store.set_paid(sub_id, month, paid)
        self._after_local_mutation()
        return entry

    def set_paid_bulk(self, month: str, paid: bool) -> list[str]:
        touched = self.store.set_paid_bulk(month, paid, today=self._today())
        self._after_local_mutation()
        return touched

    # -- legacy / cache / export / diagnostics ------------------------------

    def legacy_preview(self) -> dict:
        legacy_path = paths.legacy_subscriptions_path()
        try:
            return migrate.preview_legacy(
                legacy_path,
                self.store.load_subscriptions(),
                today=self._today(),
                now=self._iso_now(),
            )
        except PluginError as exc:
            if exc.code == "legacy_not_found":
                return {
                    "found": False,
                    "path": str(legacy_path),
                    "total": 0,
                    "items": [],
                    "warnings": [],
                    "duplicates": 0,
                }
            raise

    def legacy_import(
        self,
        confirm: bool,
        selected_indices: list[int] | None = None,
        create_duplicates: bool = False,
    ) -> dict:
        if not confirm:
            raise error("bad_request", status=400, field="confirm")
        preview = self.legacy_preview()
        if not preview.get("found") or not preview.get("items"):
            return {"imported": 0, "skipped": 0, "ids": []}
        result = migrate.apply_legacy(
            self.store,
            preview["items"],
            selected_indices=selected_indices,
            create_duplicates=create_duplicates,
        )
        self._after_local_mutation()
        return result

    def clear_cache(self, kind: str) -> dict:
        if kind != "rates":
            raise error("bad_request", status=400, field="kind")
        try:
            (self.data_dir / "cache" / "rates.json").unlink()
        except FileNotFoundError:
            pass
        return {"cleared": ["rates"]}

    def export(self, format: str = "json") -> tuple[bytes, str, str]:
        if format not in ("json", "csv"):
            raise error("bad_request", status=400, field="format")
        entries = self.store.load_subscriptions()
        today = self._today().isoformat()
        if format == "json":
            payload = {
                "version": STORE_VERSION,
                "exported_at": self._iso_now(),
                "subscriptions": entries,
            }
            body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
            return body, "application/json", f"subscriptions-{today}.json"
        buffer = io.StringIO(newline="")
        writer = csv.writer(buffer)
        writer.writerow(CSV_HEADER)
        for entry in entries:
            writer.writerow(
                [
                    entry.get("id", ""),
                    entry.get("name", ""),
                    "" if entry.get("amount") is None else entry.get("amount"),
                    entry.get("currency", ""),
                    entry.get("period", ""),
                    entry.get("day", ""),
                    entry.get("month", ""),
                    entry.get("weekday", ""),
                    entry.get("date", ""),
                    ";".join(str(day) for day in entry.get("remind_days") or []),
                    entry.get("note", ""),
                    entry.get("category", ""),
                    "true" if entry.get("frozen") else "false",
                    ";".join(entry.get("paid_months") or []),
                ]
            )
        return buffer.getvalue().encode("utf-8"), "text/csv; charset=utf-8", f"subscriptions-{today}.csv"

    def _google_diagnostics(self) -> dict:
        try:
            status = self._provider().status()
        except Exception:  # noqa: BLE001 — diagnostics should not fail on provider errors
            status = {}
        state = self._google_state_store().load()
        return {
            "state": status.get("state"),
            "connected": bool(status.get("connected")),
            "has_client": bool(status.get("has_client")),
            "has_token": bool(status.get("has_token")),
            "calendar": status.get("calendar"),
            "last_sync": state.get("lastSync"),
            "conflicts": len(state.get("conflicts") or []),
            "needs_import_review": bool(state.get("needsImportReview")),
        }

    def diagnostics(self) -> dict:
        legacy_plugin_dir = paths.hermes_home() / "plugins" / "subscriptions"
        paths_map = {
            "subscriptions": self.store.subscriptions_store.path,
            "config": self.store.config_store.path,
            "state": self.store.state_store.path,
            "rates": self.data_dir / "cache" / "rates.json",
            "google_credentials": self.data_dir / "integrations" / "google" / "credentials.json",
            "google_state": self.data_dir / "integrations" / "google" / "state.json",
            "google_settings": self.data_dir / "integrations" / "google" / "settings.json",
        }
        return {
            "version": VERSION,
            "data_dir": str(self.data_dir),
            "paths": {key: str(value) for key, value in paths_map.items()},
            "files": {
                key: value.stat().st_size if value.is_file() else 0 for key, value in paths_map.items()
            },
            "legacy_subscriptions": str(paths.legacy_subscriptions_path()),
            "legacy_detected": paths.legacy_subscriptions_path().is_file(),
            "legacy_plugin": {
                "present": legacy_plugin_dir.is_dir(),
                "path": str(legacy_plugin_dir),
            },
            "google": self._google_diagnostics(),
        }

    # -- chat / sync hooks --------------------------------------------------

    def chat_reply(self, raw_args: str, locale: str = "en") -> str:
        state = self.store.load_state()
        active = i18n.resolve(state.get("chat_locale") or state.get("client_locale") or locale)
        try:
            return chat.render_chat(self, raw_args or "", active)
        except PluginError as exc:
            return i18n.translate(f"errors.{exc.code}", active, **exc.params)

    def start_sync(self, force_full: bool = False, debounce: bool = False) -> dict:
        del force_full
        del debounce
        raise error("google_not_configured", status=400)


_SERVICE: Service | None = None
_SERVICE_LOCK = threading.Lock()


def get_service(data_dir: Path | None = None) -> Service:
    global _SERVICE
    target = Path(data_dir) if data_dir is not None else paths.data_dir()
    with _SERVICE_LOCK:
        if _SERVICE is None or _SERVICE.data_dir != target:
            _SERVICE = Service(target)
        return _SERVICE


__all__ = ["VERSION", "Service", "get_service"]
