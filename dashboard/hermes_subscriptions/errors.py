"""Structured, language-neutral errors.

The wire payload is ``{"code", "params", "detail"}``: the UI localizes by
``code``; ``detail`` is an English fallback for logs and older clients.
"""

from __future__ import annotations

DETAILS: dict[str, str] = {
    "bad_request": "Invalid request",
    "subscription_not_found": "Subscription not found",
    "subscription_exists": "Subscription with this name already exists",
    "subscription_ambiguous": "Several subscriptions match the query",
    "not_found": "Not found",
    "validation_error": "Validation failed",
    "invalid_name": "Subscription name is required",
    "invalid_amount": "Amount must be a non-negative number",
    "invalid_currency": "Currency must be a 3-letter ISO code",
    "invalid_period": "Period is not supported",
    "invalid_day": "Day of month must be between 1 and 31",
    "invalid_month": "Month must be between 1 and 12",
    "invalid_weekday": "Weekday must be between 0 and 6",
    "invalid_date": "Date must be in YYYY-MM-DD format",
    "invalid_remind_days": "Reminder days must be integers between 0 and 30",
    "storage_corrupt": "Stored data could not be read",
    "storage_error": "Could not read or write plugin data",
    "import_invalid_json": "The import file is not valid JSON",
    "import_invalid_csv": "The import file is not a valid CSV with a name column",
    "import_too_large": "The import file is too large",
    "import_too_many": "The import has too many entries",
    "import_invalid_shape": "The import JSON must be a list or an object with a subscriptions list",
    "fx_unavailable": "Exchange rates are unavailable",
    "google_not_configured": "Google Calendar is not connected",
    "google_no_client": "Google OAuth client credentials are missing",
    "google_needs_auth": "Google authorisation is required",
    "google_auth_expired": "Google authorisation expired",
    "google_auth_failed": "Google authorisation failed",
    "google_auth_cancelled": "Google authorisation was cancelled or timed out",
    "google_bad_client": "Invalid Google OAuth client JSON",
    "google_bad_token": "Invalid Google token JSON",
    "google_token_missing_client": "Token needs matching OAuth client id and secret",
    "google_scope_missing": "Google Calendar permission is missing",
    "google_rate_limited": "Google rate limit reached",
    "google_unavailable": "Google Calendar is unavailable",
    "google_bad_response": "Unexpected response from Google",
    "calendar_not_found": "Calendar not found",
    "calendar_no_access": "No access to the selected calendar",
    "event_not_found": "Calendar event not found",
    "sync_in_progress": "A sync is already running",
    "sync_cancelled": "Sync was cancelled",
    "import_review_required": "Review existing calendar events before syncing",
    "conflict_not_found": "Conflict not found",
    "conflict_stale": "Conflict changed since it was loaded",
    "invalid_time": "Notification time must be HH:MM",
    "invalid_target": "Notification target must be a Telegram chat",
    "telegram_unavailable": "Telegram gateway is not available",
    "telegram_failed": "Could not send or schedule Telegram notifications",
    "network_error": "Network request failed",
    "response_too_large": "Response is too large",
    "unknown": "Unknown error",
}


class PluginError(Exception):
    """An error that is safe and useful to show to a person."""

    def __init__(self, code: str, params: dict | None = None, status: int = 400) -> None:
        self.code = code
        self.params = dict(params or {})
        self.status = status
        super().__init__(self.detail)

    @property
    def detail(self) -> str:
        return DETAILS.get(self.code, DETAILS["unknown"])

    def to_payload(self) -> dict:
        return {"code": self.code, "params": self.params, "detail": self.detail}


def error(code: str, status: int = 400, **params) -> PluginError:
    return PluginError(code, params, status)


def short_reason(value, *, limit: int = 200) -> str | None:
    """Single-line, bounded detail suitable for an error ``reason`` param."""
    if value is None:
        return None
    text = " ".join(str(value).replace("\r", " ").replace("\n", " ").split())
    if not text:
        return None
    return text[:limit]


def localized_message(code: str, params: dict | None, locale: str = "en") -> str:
    """Translate an error code with params, field labels and an optional reason suffix."""
    from . import i18n

    values = dict(params or {})
    field = values.get("field")
    if isinstance(field, str) and field:
        key = f"fields.{field}"
        label = i18n.translate(key, locale)
        if label != key:
            values["field"] = label
    key = f"errors.{code}"
    text = i18n.translate(key, locale, **values)
    if text == key:
        text = DETAILS.get(code, DETAILS["unknown"])
    reason = short_reason(values.get("reason"))
    if reason and reason not in text:
        text = f"{text} ({reason})"
    return text
