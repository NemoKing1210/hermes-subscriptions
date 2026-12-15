"""Currency normalization and conversion helpers."""

from __future__ import annotations

import math
import re
from collections.abc import Iterable

RUB = "RUB"
USD = "USD"
EUR = "EUR"

CURRENCY_ALIASES: dict[str, str] = {
    "₽": RUB,
    "руб": RUB,
    "руб.": RUB,
    "rub": RUB,
    "rur": RUB,
    "р": RUB,
    "$": USD,
    "usd": USD,
    "доллар": USD,
    "бакс": USD,
    "€": EUR,
    "eur": EUR,
    "евро": EUR,
    "£": "GBP",
    "gbp": "GBP",
    "¥": "JPY",
    "jpy": "JPY",
    "₴": "UAH",
    "uah": "UAH",
    "₺": "TRY",
    "try": "TRY",
}

_ISO = re.compile(r"^[A-Za-z]{3}$")


def normalize_currency(raw, default: str = "USD") -> str:
    """Map symbols/names onto uppercase ISO 4217 codes; invalid input -> default."""
    if raw is None:
        return default
    text = str(raw).strip()
    if not text:
        return default
    alias = CURRENCY_ALIASES.get(text.lower())
    if alias:
        return alias
    if _ISO.match(text):
        return text.upper()
    return default


def rate_for(currency: str, base: str, rates: dict) -> float | None:
    """How many base-currency units one unit of ``currency`` is worth."""
    code = normalize_currency(currency, default="USD")
    base_code = normalize_currency(base, default="USD")
    if code == base_code:
        return 1.0
    try:
        value = float(rates.get(code))
    except (TypeError, ValueError):
        return None
    if not math.isfinite(value) or value <= 0:
        return None
    return value


def to_base(amount, currency: str, base: str, rates: dict) -> float | None:
    if amount is None or amount == "" or isinstance(amount, bool):
        return None
    try:
        value = float(str(amount).strip().replace(",", "."))
    except (TypeError, ValueError):
        return None
    if not math.isfinite(value):
        return None
    rate = rate_for(currency, base, rates)
    if rate is None:
        return None
    return round(value * rate, 2)


def sum_by_currency(pairs: Iterable[tuple]) -> dict[str, float]:
    totals: dict[str, float] = {}
    for amount, currency in pairs:
        if amount is None or amount == "" or isinstance(amount, bool):
            continue
        try:
            value = float(str(amount).strip().replace(",", "."))
        except (TypeError, ValueError):
            continue
        if not math.isfinite(value):
            continue
        code = normalize_currency(currency, default="USD")
        totals[code] = round(totals.get(code, 0.0) + value, 2)
    return totals


def base_total(by_currency: dict, base: str, rates: dict) -> dict:
    total = 0.0
    missing: list[str] = []
    for currency, amount in (by_currency or {}).items():
        if amount is None or amount == "" or isinstance(amount, bool):
            continue
        try:
            value = float(str(amount).strip().replace(",", "."))
        except (TypeError, ValueError):
            continue
        if not math.isfinite(value) or value == 0:
            continue
        converted = to_base(value, currency, base, rates)
        if converted is None:
            missing.append(normalize_currency(currency, default="USD"))
        else:
            total += converted
    return {
        "value": round(total, 2),
        "complete": not missing,
        "missing": missing,
    }
