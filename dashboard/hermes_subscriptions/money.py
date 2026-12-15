"""Currency normalization and conversion helpers."""

from __future__ import annotations

import re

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
