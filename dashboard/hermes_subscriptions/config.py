"""Versioned configuration: defaults, normalization and atomic persistence."""

from __future__ import annotations

import copy
import math
import re
from pathlib import Path

from .constants import (
    CONFIG_VERSION,
    DEFAULT_NOTIFY_TIME,
    DEFAULT_REMIND_DAYS,
    DEFAULT_TELEGRAM_TARGET,
    MAX_CATEGORY_LEN,
    MAX_REMIND_DAY,
    TABS,
)
from .errors import error
from .storage import JsonStore, file_lock, write_json_atomic

BASE_CURRENCY_RE = re.compile(r"^[A-Za-z]{3}$")
TIME_RE = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
TARGET_RE = re.compile(r"^[a-z][a-z0-9_-]*(?::[^\s]+)?$")
NOTIFY_SCHEDULES = ("daily", "weekly")

DEFAULT_CONFIG: dict = {
    "version": CONFIG_VERSION,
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
        },
        "schedule": "daily",
        "weekday": 0,
        "remind_on_day": True,
    },
    "budgets": {
        "monthly": 0.0,
        "yearly": 0.0,
        "categories": {},
    },
}


def _dict(value) -> dict:
    return value if isinstance(value, dict) else {}


def _base_currency(value) -> str:
    if isinstance(value, str):
        text = value.strip()
        if text.lower() == "auto":
            return "auto"
        if BASE_CURRENCY_RE.match(text):
            return text.upper()
    return "auto"


def _int(value, default: int, lo: int, hi: int) -> int:
    if isinstance(value, bool):
        return default
    try:
        number = int(value)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, number))


def _bool(value, default: bool) -> bool:
    return value if isinstance(value, bool) else default


def is_valid_time(value) -> bool:
    return isinstance(value, str) and bool(TIME_RE.match(value.strip()))


def is_valid_target(value) -> bool:
    return isinstance(value, str) and bool(TARGET_RE.match(value.strip()))


def normalize_notify_time(value) -> str:
    if is_valid_time(value):
        return value.strip()
    return DEFAULT_NOTIFY_TIME


def normalize_target(value) -> str:
    if is_valid_target(value):
        return value.strip()
    return DEFAULT_TELEGRAM_TARGET


def _remind_days(value) -> list[int]:
    defaults = [int(day) for day in DEFAULT_REMIND_DAYS]
    if value is None:
        return defaults
    if isinstance(value, str):
        items = [part for part in re.split(r"[,\s]+", value.strip()) if part]
    elif isinstance(value, (list, tuple)):
        items = list(value)
    else:
        return defaults
    result: set[int] = set()
    for item in items:
        if isinstance(item, bool):
            continue
        try:
            if isinstance(item, float) and not item.is_integer():
                continue
            number = int(item)
        except (TypeError, ValueError):
            continue
        if 0 <= number <= MAX_REMIND_DAY:
            result.add(number)
    if not result and value != [] and value != ():
        return defaults
    return sorted(result)


def _budget_amount(value) -> float:
    if isinstance(value, bool) or value is None:
        return 0.0
    try:
        number = float(str(value).strip().replace(",", "."))
    except (TypeError, ValueError):
        return 0.0
    if not math.isfinite(number) or number <= 0:
        return 0.0
    return round(number, 2)


def _category_budgets(value) -> dict[str, float]:
    if not isinstance(value, dict):
        return {}
    result: dict[str, float] = {}
    for key, amount in value.items():
        name = str(key or "").strip()[:MAX_CATEGORY_LEN]
        limit = _budget_amount(amount)
        if name and limit > 0:
            result[name] = limit
    return dict(sorted(result.items()))


def normalize_config(raw) -> dict:
    source = _dict(raw)
    general = _dict(source.get("general"))
    defaults = DEFAULT_CONFIG["general"]
    notifications = _dict(source.get("notifications"))
    telegram = _dict(notifications.get("telegram"))
    telegram_defaults = DEFAULT_CONFIG["notifications"]["telegram"]
    budgets = _dict(source.get("budgets"))
    schedule = notifications.get("schedule")
    if not isinstance(schedule, str) or schedule.strip().lower() not in NOTIFY_SCHEDULES:
        schedule = "daily"
    return {
        "version": CONFIG_VERSION,
        "general": {
            "baseCurrency": _base_currency(general.get("baseCurrency")),
            "convert": _bool(general.get("convert"), defaults["convert"]),
            "defaultTab": general.get("defaultTab")
            if isinstance(general.get("defaultTab"), str) and general.get("defaultTab") in TABS
            else defaults["defaultTab"],
            "horizonDays": _int(general.get("horizonDays"), defaults["horizonDays"], 7, 730),
            "defaultRemindDays": _remind_days(general.get("defaultRemindDays")),
            "chatButton": _bool(general.get("chatButton"), defaults["chatButton"]),
        },
        "notifications": {
            "telegram": {
                "enabled": _bool(telegram.get("enabled"), telegram_defaults["enabled"]),
                "time": normalize_notify_time(telegram.get("time")),
                "target": normalize_target(telegram.get("target")),
            },
            "schedule": schedule.strip().lower(),
            "weekday": _int(notifications.get("weekday"), 0, 0, 6),
            "remind_on_day": _bool(notifications.get("remind_on_day"), True),
        },
        "budgets": {
            "monthly": _budget_amount(budgets.get("monthly")),
            "yearly": _budget_amount(budgets.get("yearly")),
            "categories": _category_budgets(budgets.get("categories")),
        },
    }


def load_config_result(path: Path) -> tuple[dict, str | None]:
    """Load config and report whether the stored file had to be quarantined."""
    path = Path(path)
    store = JsonStore(path)
    with file_lock(path):
        raw = store.read(None)
        if raw is None:
            if store.last_error:
                store.quarantine()
                return copy.deepcopy(DEFAULT_CONFIG), "storage_corrupt"
            return copy.deepcopy(DEFAULT_CONFIG), None
        if not isinstance(raw, dict):
            store.quarantine()
            return copy.deepcopy(DEFAULT_CONFIG), "storage_corrupt"
        return normalize_config(raw), None


def load_config(path: Path) -> dict:
    return load_config_result(path)[0]


def _merge(base, patch):
    result = copy.deepcopy(base)
    for key, value in patch.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = _merge(result[key], value)
        else:
            result[key] = copy.deepcopy(value)
    return result


def save_config(path: Path, patch) -> dict:
    if not isinstance(patch, dict):
        raise error("bad_request", status=400)
    path = Path(path)
    with file_lock(path):
        current = load_config(path)
        normalized = normalize_config(_merge(current, patch))
        write_json_atomic(path, normalized)
        return normalized
