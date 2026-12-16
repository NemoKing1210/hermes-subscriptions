"""Hermes agent tools for reading and managing subscriptions."""

from __future__ import annotations

import json
import logging
from collections.abc import Callable

from . import actions, i18n
from .constants import PERIODS
from .errors import PluginError, error, localized_message, short_reason
from .schedule import month_key, next_charge

logger = logging.getLogger(__name__)

TOOLSET = "subscriptions"

_ADD_FIELDS = (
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
)

_SUBSCRIPTION_PARAM = {
    "type": "string",
    "description": "Subscription id, full name, or any unique part of its name.",
}

_PERIOD_PARAM = {
    "type": "string",
    "enum": list(PERIODS),
    "description": "Billing period: monthly, quarterly, yearly, weekly, or once.",
}

_ADD_PROPERTIES = {
    "name": {"type": "string", "description": "Subscription display name."},
    "amount": {
        "type": "number",
        "description": "Non-negative charge amount. Ask the user instead of inventing one.",
    },
    "currency": {
        "type": "string",
        "description": "3-letter ISO currency code, e.g. USD, EUR, RUB. Defaults to the configured base currency.",
    },
    "period": _PERIOD_PARAM,
    "day": {
        "type": "integer",
        "minimum": 1,
        "maximum": 31,
        "description": "Day of month for monthly, quarterly, or yearly billing. Defaults to today's day.",
    },
    "month": {
        "type": "integer",
        "minimum": 1,
        "maximum": 12,
        "description": "Anchor month (1-12) for yearly billing; optional for quarterly.",
    },
    "weekday": {
        "type": "integer",
        "minimum": 0,
        "maximum": 6,
        "description": "Weekday for weekly billing: 0 = Monday, 6 = Sunday. Defaults to Monday.",
    },
    "date": {
        "type": "string",
        "description": "Date in YYYY-MM-DD for a one-time charge (period=once).",
    },
    "remind_days": {
        "type": "array",
        "items": {"type": "integer", "minimum": 0, "maximum": 30},
        "description": "Days before the charge to remind; default is [3, 1].",
    },
    "note": {"type": "string", "description": "Optional free-form note."},
    "category": {"type": "string", "description": "Optional category label."},
}

_UPDATE_PROPERTIES = {
    "subscription": _SUBSCRIPTION_PARAM,
    "name": {"type": "string", "description": "New display name when renaming."},
    "amount": _ADD_PROPERTIES["amount"],
    "currency": _ADD_PROPERTIES["currency"],
    "period": _PERIOD_PARAM,
    "day": _ADD_PROPERTIES["day"],
    "month": _ADD_PROPERTIES["month"],
    "weekday": _ADD_PROPERTIES["weekday"],
    "date": _ADD_PROPERTIES["date"],
    "remind_days": _ADD_PROPERTIES["remind_days"],
    "note": _ADD_PROPERTIES["note"],
    "category": _ADD_PROPERTIES["category"],
}

TOOL_SCHEMAS: tuple[dict, ...] = (
    {
        "name": "subscriptions_list",
        "description": (
            "List the user's subscriptions with amounts, billing periods, next charge dates, "
            "frozen state, categories and notes. Use this to answer questions such as "
            "'what subscriptions do I have?' or to find a subscription's id or exact name before "
            "updating it."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Optional case-insensitive filter on name, category, or note.",
                },
            },
            "required": [],
        },
    },
    {
        "name": "subscriptions_overview",
        "description": (
            "Show spending totals for the current month and year (per currency and converted to "
            "the base currency) plus upcoming charges. Use this for questions like 'how much do I "
            "spend on subscriptions?' or 'what charges are coming up?'."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "days": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 365,
                    "description": "How many days ahead to list upcoming charges. Defaults to 30.",
                },
            },
            "required": [],
        },
    },
    {
        "name": "subscriptions_add",
        "description": (
            "Add a new subscription. Required: name. Before calling, ask the user for an amount, "
            "currency, and billing period if they did not specify them; never invent an amount. "
            "Schedule defaults: monthly on today's day, base currency, period monthly. Rejects a "
            "name that already exists instead of overwriting it."
        ),
        "parameters": {
            "type": "object",
            "properties": _ADD_PROPERTIES,
            "required": ["name"],
        },
    },
    {
        "name": "subscriptions_update",
        "description": (
            "Change fields of an existing subscription (amount, currency, billing period, "
            "schedule, reminders, note, category, or rename). Identify it with the subscription id "
            "or name; if several subscriptions match, ask the user which one. Provide only the "
            "fields to change."
        ),
        "parameters": {
            "type": "object",
            "properties": _UPDATE_PROPERTIES,
            "required": ["subscription"],
        },
    },
    {
        "name": "subscriptions_delete",
        "description": (
            "Delete a subscription permanently. Identify it with the subscription id or name. "
            "Always confirm with the user before calling this tool; if several subscriptions "
            "match, ask which one."
        ),
        "parameters": {
            "type": "object",
            "properties": {"subscription": _SUBSCRIPTION_PARAM},
            "required": ["subscription"],
        },
    },
    {
        "name": "subscriptions_set_paid",
        "description": (
            "Mark a subscription as paid or unpaid for a month (YYYY-MM). Defaults to the current "
            "month and paid=true."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "subscription": _SUBSCRIPTION_PARAM,
                "month": {
                    "type": "string",
                    "description": "Month in YYYY-MM format. Defaults to the current month.",
                },
                "paid": {
                    "type": "boolean",
                    "description": "True to mark paid, false to clear the paid mark. Default true.",
                },
            },
            "required": ["subscription"],
        },
    },
    {
        "name": "subscriptions_set_paid_bulk",
        "description": (
            "Mark every subscription that charges in a month as paid or unpaid. Defaults to the "
            "current month and paid=true. Returns the touched count and affected subscriptions."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "month": {
                    "type": "string",
                    "description": "Month in YYYY-MM format. Defaults to the current month.",
                },
                "paid": {
                    "type": "boolean",
                    "description": "True to mark paid, false to clear the paid mark. Default true.",
                },
            },
            "required": [],
        },
    },
    {
        "name": "subscriptions_set_frozen",
        "description": (
            "Freeze (pause) or unfreeze a subscription. Frozen subscriptions are excluded from "
            "totals, reminders, and calendar sync."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "subscription": _SUBSCRIPTION_PARAM,
                "frozen": {"type": "boolean", "description": "True to freeze, false to unfreeze."},
                "note": {"type": "string", "description": "Optional freeze reason."},
            },
            "required": ["subscription", "frozen"],
        },
    },
)

_SCHEMA_BY_NAME = {schema["name"]: schema for schema in TOOL_SCHEMAS}


def _dump(payload: dict) -> str:
    return json.dumps(payload, ensure_ascii=False)


def _active_locale(service) -> str:
    if service is None:
        return "en"
    try:
        state = service.store.load_state()
    except Exception:  # noqa: BLE001 — locale lookup must never shadow the real error
        return "en"
    if isinstance(state, dict):
        return i18n.resolve(state.get("chat_locale") or state.get("client_locale") or "en")
    return "en"


def _failure(exc: PluginError, service) -> str:
    locale = _active_locale(service)
    message = localized_message(exc.code, exc.params, locale)
    return _dump(
        {
            "ok": False,
            "error": {
                "code": exc.code,
                "params": exc.params,
                "message": message,
            },
        }
    )


def _row(entry: dict, today) -> dict:
    due = next_charge(entry, today)
    row: dict = {
        "id": entry.get("id"),
        "name": entry.get("name"),
        "amount": entry.get("amount"),
        "currency": entry.get("currency"),
        "period": entry.get("period"),
        "next_charge": due.isoformat() if due else None,
        "frozen": bool(entry.get("frozen")),
    }
    for key in ("day", "month", "weekday", "date", "category", "note", "paid_months", "remind_days"):
        value = entry.get(key)
        if value not in (None, "", [], {}):
            row[key] = value
    return row


def _fields(args: dict, keys: tuple[str, ...]) -> dict:
    return {key: args[key] for key in keys if key in args and args[key] is not None}


def _int_arg(args: dict, key: str, default: int, lo: int, hi: int) -> int:
    if key not in args or args[key] is None:
        return default
    value = args.get(key)
    if isinstance(value, bool):
        raise error("validation_error", field=key)
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise error("validation_error", field=key) from None
    return max(lo, min(hi, number))


def _bool_arg(args: dict, key: str, default: bool | None = None) -> bool:
    if key not in args or args[key] is None:
        if default is not None:
            return default
        raise error("validation_error", field=key)
    value = args.get(key)
    if not isinstance(value, bool):
        raise error("validation_error", field=key)
    return value


def build_handlers(service_factory: Callable[[], object] | None = None) -> dict[str, Callable]:
    """Build tool handlers; tests pass a factory returning a prepared Service."""

    def _service():
        if service_factory is not None:
            return service_factory()
        from .service import get_service

        return get_service()

    def _handler(name: str):
        def run(args: dict | None = None, **kwargs) -> str:
            del kwargs
            payload = args if isinstance(args, dict) else {}
            service = None
            try:
                service = _service()
                today = service._today()
                if name == "subscriptions_list":
                    query = str(payload.get("query") or "").strip().casefold()
                    entries = service.list_subscriptions()
                    if query:
                        entries = [
                            entry
                            for entry in entries
                            if query
                            in f"{entry.get('name', '')} {entry.get('category', '')} {entry.get('note', '')}".casefold()
                        ]
                    rows = [_row(entry, today) for entry in entries]
                    return _dump({"ok": True, "count": len(rows), "subscriptions": rows})

                if name == "subscriptions_overview":
                    days = _int_arg(payload, "days", 30, 1, 365)
                    data = service.overview(days=days)
                    upcoming = [
                        {
                            "next_charge": item.get("next_charge"),
                            "name": item.get("name"),
                            "amount": item.get("amount"),
                            "currency": item.get("currency"),
                        }
                        for item in (data.get("upcoming") or [])[:20]
                    ]
                    month = data.get("month") or {}
                    yearly = data.get("yearly") or {}
                    return _dump(
                        {
                            "ok": True,
                            "date": data.get("today"),
                            "base_currency": data.get("base_currency"),
                            "month": {
                                "by_currency": month.get("by_currency") or {},
                                "total": month.get("total") or {},
                            },
                            "year": {
                                "by_currency": yearly.get("by_currency") or {},
                                "total": yearly.get("total") or {},
                            },
                            "upcoming": upcoming,
                        }
                    )

                if name == "subscriptions_add":
                    created = actions.create_subscription(service, _fields(payload, _ADD_FIELDS))
                    return _dump({"ok": True, "subscription": _row(created, today)})

                if name == "subscriptions_update":
                    query = str(payload.get("subscription") or "").strip()
                    patch = _fields(payload, _UPDATE_PROPERTIES.keys() - {"subscription"})
                    updated = actions.update_subscription(service, query, patch)
                    return _dump({"ok": True, "subscription": _row(updated, today)})

                if name == "subscriptions_delete":
                    query = str(payload.get("subscription") or "").strip()
                    removed = actions.delete_subscription(service, query)
                    return _dump(
                        {
                            "ok": True,
                            "deleted": {"id": removed.get("id"), "name": removed.get("name")},
                        }
                    )

                if name == "subscriptions_set_paid":
                    query = str(payload.get("subscription") or "").strip()
                    month = str(payload.get("month") or "").strip()
                    paid = _bool_arg(payload, "paid", True)
                    updated = actions.set_paid(service, query, month, paid)
                    return _dump({"ok": True, "subscription": _row(updated, today)})

                if name == "subscriptions_set_paid_bulk":
                    raw_month = str(payload.get("month") or "").strip()
                    paid = _bool_arg(payload, "paid", True)
                    touched = service.set_paid_bulk(raw_month, paid)
                    raw_target = raw_month[:7] if raw_month else ""
                    target = month_key(today) if raw_target in ("", "current") else raw_target
                    names = {entry.get("id"): entry.get("name") for entry in service.list_subscriptions()}
                    return _dump(
                        {
                            "ok": True,
                            "month": target,
                            "paid": paid,
                            "touched": len(touched),
                            "subscriptions": [
                                {"id": sub_id, "name": names.get(sub_id, "")} for sub_id in touched
                            ],
                        }
                    )

                if name == "subscriptions_set_frozen":
                    query = str(payload.get("subscription") or "").strip()
                    frozen = _bool_arg(payload, "frozen")
                    note = payload.get("note")
                    updated = actions.set_frozen(
                        service, query, frozen, str(note).strip() if note not in (None, "") else None
                    )
                    return _dump({"ok": True, "subscription": _row(updated, today)})

                raise error("unknown", status=500)
            except PluginError as exc:
                return _failure(exc, service)
            except OSError as exc:
                logger.exception("hermes-subscriptions tool %s failed to access storage", name)
                return _failure(error("storage_error", status=500, reason=short_reason(exc)), service)
            except Exception:  # tool handlers must never raise
                logger.exception("hermes-subscriptions tool %s failed", name)
                return _failure(error("unknown", status=500), service)

        return run

    return {schema["name"]: _handler(schema["name"]) for schema in TOOL_SCHEMAS}


def register_tools(ctx) -> None:
    """Register every subscription tool when the Hermes context supports tools."""
    if not hasattr(ctx, "register_tool"):
        return
    handlers = build_handlers()
    for schema in TOOL_SCHEMAS:
        ctx.register_tool(
            name=schema["name"],
            toolset=TOOLSET,
            schema=schema,
            handler=handlers[schema["name"]],
        )


__all__ = ["TOOLSET", "TOOL_SCHEMAS", "build_handlers", "register_tools"]
