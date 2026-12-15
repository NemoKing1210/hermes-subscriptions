"""Portable event summary/description markers shared by providers."""

from __future__ import annotations

import re

from ..money import normalize_currency

MARKER_VERSION = "v1"
MARKER_PREFIX = "[hermes-subscriptions:v1:"
SUMMARY_PREFIX = "💳"

PRIVATE_MARKER_KEY = "hermesSubscriptions"
PRIVATE_MARKER_VALUE = "v1"
PRIVATE_ID_KEY = "hermesSubscriptionId"
PRIVATE_REVISION_KEY = "hermesSubscriptionRevision"
PRIVATE_SOURCE_KEY = "hermesSubscriptionSource"
PRIVATE_SOURCE_VALUE = "hermes-subscriptions"

_FOOTER_RE = re.compile(r"^\[hermes-subscriptions:v1:([^\s\]]+)\]$")
_AMOUNT_RE = re.compile(r"^([-+]?\d+(?:[.,]\d+)?)\s+([^\s]+)$")


def format_amount(value) -> str:
    number = float(value)
    text = f"{number:.2f}".rstrip("0").rstrip(".")
    return text or "0"


def build_summary(snapshot: dict) -> str:
    name = str(snapshot.get("name") or "").strip()
    if not name:
        raise ValueError("summary needs a name")
    amount = snapshot.get("amount")
    if amount is None:
        return f"{SUMMARY_PREFIX} {name}"
    currency = normalize_currency(snapshot.get("currency"), default="USD")
    return f"{SUMMARY_PREFIX} {name} — {format_amount(amount)} {currency}"


def parse_summary(summary: str) -> dict:
    text = str(summary or "").strip()
    if not text.startswith(SUMMARY_PREFIX):
        raise ValueError("summary does not start with the marker prefix")
    rest = text[len(SUMMARY_PREFIX) :].strip()
    if not rest:
        raise ValueError("summary has no name")
    if " — " in rest:
        left, right = rest.rsplit(" — ", 1)
        match = _AMOUNT_RE.match(right.strip())
        if match:
            name = left.strip()
            currency = normalize_currency(match.group(2), default="")
            if name and currency:
                amount = round(float(match.group(1).replace(",", ".")), 2)
                return {"name": name, "amount": amount, "currency": currency}
    return {"name": rest, "amount": None, "currency": None}


def build_description(note: str, subscription_id: str) -> str:
    footer = f"{MARKER_PREFIX}{subscription_id}]"
    cleaned = str(note or "").strip()
    if cleaned:
        return f"{cleaned}\n\n{footer}"
    return footer


def parse_description(description: str) -> tuple[str, str | None]:
    if not isinstance(description, str) or not description.strip():
        return ("", None)
    normalized = description.replace("\r\n", "\n").replace("\r", "\n")
    lines = normalized.split("\n")
    index = len(lines) - 1
    while index >= 0 and not lines[index].strip():
        index -= 1
    if index >= 0:
        match = _FOOTER_RE.match(lines[index].strip())
        if match:
            note = "\n".join(lines[:index]).rstrip()
            return (note, match.group(1))
    return (normalized.strip(), None)
