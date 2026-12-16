"""Base-currency resolution and cached exchange rates (open.er-api.com).

Rates returned by this module map a currency code to how many units of the
base currency one unit of that currency is worth (base -> 1.0). The provider
returns the inverse (units of currency per 1 base), so values are inverted on
fetch.
"""

from __future__ import annotations

import math
import time
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from pathlib import Path

from .errors import error
from .money import normalize_currency
from .storage import JsonStore, file_lock, write_json_atomic

RATES_URL = "https://open.er-api.com/v6/latest/{base}"
RATES_TTL_SECONDS = 43200
RATES_SOURCE = "open.er-api.com"

LOCALE_CURRENCY: dict[str, str] = {
    "ru": "RUB",
    "uk": "UAH",
    "de": "EUR",
    "fr": "EUR",
    "it": "EUR",
    "es": "EUR",
    "pt": "EUR",
    "ja": "JPY",
    "ko": "KRW",
    "zh": "CNY",
    "zh-hant": "CNY",
    "tr": "TRY",
    "ar": "SAR",
    "en": "USD",
}


def resolve_base_currency(setting: str, locale: str | None) -> str:
    if isinstance(setting, str):
        text = setting.strip()
        if text and text.lower() != "auto":
            code = normalize_currency(text, default="")
            if code:
                return code
    candidate = (locale or "en").strip().lower().replace("_", "-")
    if candidate in LOCALE_CURRENCY:
        return LOCALE_CURRENCY[candidate]
    base = candidate.split("-", 1)[0]
    return LOCALE_CURRENCY.get(base, "USD")


def _entry_valid(entry) -> bool:
    if not isinstance(entry, dict):
        return False
    rates = entry.get("rates")
    if not isinstance(rates, dict):
        return False
    fetched = entry.get("fetched_at")
    return not (isinstance(fetched, bool) or not isinstance(fetched, (int, float)))


def _parse_date(payload: dict, now: float) -> str:
    raw = payload.get("time_last_update_utc")
    if isinstance(raw, str) and raw.strip():
        try:
            parsed = parsedate_to_datetime(raw)
            if parsed.tzinfo is None:
                parsed = parsed.replace(tzinfo=UTC)
            return parsed.astimezone(UTC).strftime("%Y-%m-%d")
        except (TypeError, ValueError, OverflowError):
            pass
    unix = payload.get("time_last_update_unix")
    try:
        return datetime.fromtimestamp(float(unix), UTC).strftime("%Y-%m-%d")
    except (TypeError, ValueError, OverflowError, OSError):
        return datetime.fromtimestamp(now, UTC).strftime("%Y-%m-%d")


class RatesService:
    """Caches per-base rates and degrades gracefully to stale/empty results."""

    def __init__(self, http, cache_path: Path, *, now_fn=time.time) -> None:
        self.http = http
        self.cache_path = Path(cache_path)
        self.cache_store = JsonStore(self.cache_path)
        self.now_fn = now_fn

    def _read_cache(self) -> dict:
        raw = self.cache_store.read({})
        if self.cache_store.last_error:
            self.cache_store.quarantine()
            return {}
        return raw if isinstance(raw, dict) else {}

    def _result(self, base: str, entry: dict, *, error_text=None, stale=False) -> dict:
        return {
            "base": base,
            "date": str(entry.get("date") or ""),
            "source": RATES_SOURCE,
            "rates": dict(entry.get("rates") or {}),
            "error": error_text,
            "stale": stale,
        }

    def get_rates(self, base: str) -> dict:
        base = normalize_currency(base, default="USD")
        now = float(self.now_fn())
        cache = self._read_cache()
        entry = cache.get(base)
        if _entry_valid(entry) and now - float(entry["fetched_at"]) < RATES_TTL_SECONDS:
            return self._result(base, entry)
        try:
            response = self.http.request(
                "GET",
                RATES_URL.format(base=base),
                headers={"Accept": "application/json"},
            )
            if response.status != 200:
                raise error("fx_unavailable", status=502, reason=f"HTTP {response.status}")
            payload = response.json()
            if not isinstance(payload, dict) or payload.get("result") != "success":
                raise ValueError("rates provider returned an error")
            raw_rates = payload.get("rates")
            if not isinstance(raw_rates, dict):
                raise TypeError("rates payload has no rates")
            rates: dict[str, float] = {}
            for code, value in raw_rates.items():
                try:
                    number = float(value)
                except (TypeError, ValueError):
                    continue
                if not math.isfinite(number) or number <= 0:
                    continue
                rates[str(code).upper()] = round(1.0 / number, 8)
            if not rates:
                raise ValueError("rates payload is empty")
            fresh = {
                "fetched_at": now,
                "date": _parse_date(payload, now),
                "rates": rates,
            }
            with file_lock(self.cache_path):
                latest = self._read_cache()
                latest[base] = fresh
                write_json_atomic(self.cache_path, latest)
            return self._result(base, fresh)
        except Exception as exc:  # noqa: BLE001 — rates are optional, never break totals
            params = getattr(exc, "params", None) or {}
            message = str(params.get("reason") or getattr(exc, "detail", None) or exc)
            if _entry_valid(entry):
                return self._result(base, entry, error_text=message or "rates unavailable", stale=True)
            return self._result(
                base,
                {"date": "", "rates": {}},
                error_text=message or "rates unavailable",
                stale=False,
            )
