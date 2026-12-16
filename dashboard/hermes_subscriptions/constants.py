"""Shared domain constants."""

from __future__ import annotations

PERIODS: tuple[str, ...] = ("monthly", "quarterly", "yearly", "weekly", "once")

SYNC_FIELDS: tuple[str, ...] = (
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
)

CONFLICT_POLICIES: tuple[str, ...] = ("ask", "local", "remote")

AUTO_SYNC: tuple[str, ...] = ("off", "6h", "daily", "weekly")

TABS: tuple[str, ...] = ("overview", "month", "calendar", "upcoming", "year", "all")

STORE_VERSION = 1
CONFIG_VERSION = 3
DEFAULT_REMIND_DAYS: tuple[int, ...] = (3, 1)
MAX_NAME_LEN = 120
MAX_NOTE_LEN = 2000
MAX_CATEGORY_LEN = 60
MAX_REMIND_DAY = 30
DEFAULT_NOTIFY_TIME = "09:00"
DEFAULT_TELEGRAM_TARGET = "telegram"
