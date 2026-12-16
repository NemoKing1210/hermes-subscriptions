"""Background auto-sync cadence helpers."""

from __future__ import annotations

from datetime import UTC, datetime

INTERVAL_SECONDS: dict[str, int] = {
    "6h": 6 * 3600,
    "daily": 24 * 3600,
    "weekly": 7 * 24 * 3600,
}


def parse_iso(value) -> datetime | None:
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


def auto_sync_due(auto_sync, last_sync_at, now: datetime) -> bool:
    interval = INTERVAL_SECONDS.get(str(auto_sync or "off").strip().lower())
    if not interval:
        return False
    current = now
    if current.tzinfo is None:
        current = current.replace(tzinfo=UTC)
    current = current.astimezone(UTC)
    last = parse_iso(last_sync_at)
    if last is None:
        return True
    return (current - last).total_seconds() >= interval


__all__ = ["INTERVAL_SECONDS", "auto_sync_due", "parse_iso"]
