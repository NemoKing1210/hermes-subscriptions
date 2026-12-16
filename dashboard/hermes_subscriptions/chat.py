"""Localized `/subscriptions` chat replies."""

from __future__ import annotations

import re
import shlex

from . import actions, i18n
from .constants import PERIODS
from .errors import PluginError, error
from .money import CURRENCY_ALIASES
from .schedule import month_key

MONTH_RE = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
NUMBER_RE = re.compile(r"^\d+(?:[.,]\d+)?$")

_COMMAND_ALIASES = {
    "help": "help",
    "помощь": "help",
    "справка": "help",
    "status": "status",
    "статус": "status",
    "upcoming": "upcoming",
    "ближайшие": "upcoming",
    "month": "month",
    "месяц": "month",
    "sync": "sync",
    "синхронизация": "sync",
    "lang": "lang",
    "язык": "lang",
    "list": "list",
    "all": "list",
    "список": "list",
    "все": "list",
    "add": "add",
    "create": "add",
    "добавить": "add",
    "добавь": "add",
    "edit": "edit",
    "update": "edit",
    "изменить": "edit",
    "измени": "edit",
    "delete": "delete",
    "remove": "delete",
    "удалить": "delete",
    "удали": "delete",
    "paid": "paid",
    "оплатить": "paid",
    "оплачено": "paid",
    "unpaid": "unpaid",
    "неоплачено": "unpaid",
    "freeze": "freeze",
    "заморозить": "freeze",
    "заморозь": "freeze",
    "unfreeze": "unfreeze",
    "разморозить": "unfreeze",
    "разморозь": "unfreeze",
}

_PERIOD_ALIASES = {
    "monthly": "monthly",
    "month": "monthly",
    "ежемесячно": "monthly",
    "quarterly": "quarterly",
    "ежеквартально": "quarterly",
    "yearly": "yearly",
    "annual": "yearly",
    "annually": "yearly",
    "ежегодно": "yearly",
    "weekly": "weekly",
    "еженедельно": "weekly",
    "once": "once",
    "one-time": "once",
    "разово": "once",
}

_EDIT_KEYS = {
    "name",
    "amount",
    "currency",
    "period",
    "day",
    "month",
    "weekday",
    "date",
    "remind",
    "remind_days",
    "note",
    "category",
}


def _num(value) -> str:
    if value is None:
        return "—"
    try:
        number = float(value)
    except (TypeError, ValueError):
        return str(value)
    if number.is_integer():
        return str(int(number))
    return f"{number:.2f}".rstrip("0").rstrip(".")


def _money(amount, currency) -> str:
    if amount is None or amount == "":
        return "—"
    return f"{_num(amount)} {currency}".strip()


def _currency_line(by_currency: dict) -> str:
    parts = [f"{_num(value)} {currency}" for currency, value in (by_currency or {}).items() if value]
    return " + ".join(parts) if parts else "—"


def _with_base(by_currency: dict, total: dict, base: str) -> str:
    line = _currency_line(by_currency)
    if by_currency and isinstance(total, dict) and total.get("value") is not None:
        suffix = f" ≈ {_num(total['value'])} {base}"
        if not total.get("complete", True):
            suffix += " *"
        return line + suffix
    return line


def _summary(service, locale: str) -> str:
    data = service.overview()
    month_line = _with_base(data["month"]["by_currency"], data["month"]["total"], data["base_currency"])
    year_line = _with_base(data["yearly"]["by_currency"], data["yearly"]["total"], data["base_currency"])
    lines = [
        i18n.translate(
            "chat.summary",
            locale,
            date=data["today"],
            month_total=month_line,
            year_total=year_line,
        )
    ]
    upcoming = data.get("upcoming") or []
    if upcoming:
        lines.append("")
        lines.append(i18n.translate("chat.upcoming_header", locale))
        for entry in upcoming[:8]:
            lines.append(
                f"• {entry['next_charge']} — {entry['name']} — {_money(entry.get('amount'), entry['currency'])}"
            )
    rates = data.get("rates") or {}
    if rates.get("base") and not rates.get("error"):
        lines.append("")
        lines.append(
            i18n.translate(
                "chat.rate_line",
                locale,
                date=rates.get("date") or "—",
                base=rates.get("base") or data["base_currency"],
                source=rates.get("source") or "",
            )
        )
    return "\n".join(lines)


def _status(service, locale: str) -> str:
    entries = service.store.load_subscriptions()
    summary = service.integration_status()
    calendar = (
        (summary.get("calendar") or {}).get("summary") or (summary.get("calendar") or {}).get("id")
        if summary.get("connected")
        else None
    )
    calendar_text = calendar or i18n.translate("chat.sync_none", locale)
    last_sync = summary.get("last_sync") or {}
    lines = [
        i18n.translate(
            "chat.status_ok",
            locale,
            count=len(entries),
            frozen=sum(1 for entry in entries if entry.get("frozen")),
            calendar=calendar_text,
            last_sync=last_sync.get("at") or "—",
        )
    ]
    if summary.get("conflicts"):
        lines.append(i18n.translate("chat.conflicts", locale, count=summary["conflicts"]))
    state = service.store.load_state()
    sync_state = state.get("sync")
    if isinstance(sync_state, dict) and sync_state.get("running"):
        detail = f" · {sync_state.get('phase')}" if sync_state.get("phase") else ""
        lines.append(
            i18n.translate("chat.status_sync", locale, phase=sync_state.get("phase") or "", detail=detail)
        )
    return "\n".join(lines)


def _upcoming(service, words: list[str], locale: str) -> str:
    days = 30
    if len(words) > 1:
        try:
            days = max(1, min(730, int(words[1])))
        except ValueError:
            days = 30
    data = service.overview(days=days)
    entries = data.get("upcoming") or []
    lines = [i18n.translate("chat.upcoming_header", locale)]
    if not entries:
        lines.append(i18n.translate("chat.empty", locale))
        return "\n".join(lines)
    for entry in entries[:20]:
        lines.append(
            f"• {entry['next_charge']} — {entry['name']} — {_money(entry.get('amount'), entry['currency'])}"
        )
    return "\n".join(lines)


def _month(service, words: list[str], locale: str) -> str:
    data = service.overview()
    month_data = data["month"]
    label = f"{month_data['month']:02d}.{month_data['year']}"
    if len(words) > 1 and MONTH_RE.match(words[1].strip()):
        requested = words[1].strip()
        wanted = f"{requested[5:7]}.{requested[:4]}"
        found = next((item for item in data["timeline"] if item["label"] == wanted), None)
        if found is not None:
            month_data = found
            label = wanted
    lines = [i18n.translate("chat.month_header", locale, month=label)]
    charges = month_data.get("charges") or []
    if not charges:
        lines.append(i18n.translate("chat.empty", locale))
        return "\n".join(lines)
    for charge in charges[:30]:
        lines.append(
            f"• {charge['date']} — {charge['name']} — {_money(charge.get('amount'), charge['currency'])}"
        )
    if month_data.get("by_currency"):
        lines.append(
            _with_base(month_data["by_currency"], month_data.get("total") or {}, data["base_currency"])
        )
    return "\n".join(lines)


def _lang(service, words: list[str], locale: str) -> str:
    code = words[1].strip().lower().replace("_", "-") if len(words) > 1 else ""
    candidate = code.split("-", 1)[0]
    known = code in i18n.SUPPORTED_LOCALES or candidate in i18n.SUPPORTED_LOCALES
    if not known:
        return i18n.translate("chat.lang_unsupported", locale, locale=words[1] if len(words) > 1 else "—")
    resolved = i18n.resolve(code)
    service.store.update_state({"chat_locale": resolved})
    return i18n.translate("chat.lang_set", resolved, locale=resolved)


def _search(service, query: str, locale: str) -> str:
    needle = query.strip().lower()
    entries = service.store.load_subscriptions()
    matches = [
        entry
        for entry in entries
        if needle
        and needle in f"{entry.get('name', '')} {entry.get('category', '')} {entry.get('note', '')}".lower()
    ]
    if not matches:
        return i18n.translate("chat.empty", locale)
    lines = [i18n.translate("chat.search_header", locale)]
    for entry in matches[:15]:
        lines.append(f"• {entry['name']} — {_money(entry.get('amount'), entry.get('currency'))}")
    if len(matches) > 15:
        lines.append(i18n.translate("chat.more", locale, count=len(matches) - 15))
    return "\n".join(lines)


# -- write subcommands ------------------------------------------------------


def _tokens(text: str) -> list[str]:
    try:
        return shlex.split(text, posix=True)
    except ValueError:
        return text.split()


def _period_value(token: str) -> str | None:
    return _PERIOD_ALIASES.get(token.strip().lower().replace("ё", "е"))


def _currency_like(token: str) -> bool:
    text = token.strip()
    if not text:
        return False
    if text.lower() in CURRENCY_ALIASES or text in CURRENCY_ALIASES:
        return True
    return len(text) == 3 and text.isalpha() and text.isupper()


def _period_label(period: str | None, locale: str) -> str:
    code = str(period or "monthly").strip().lower()
    if code not in PERIODS:
        code = "monthly"
    return i18n.translate(f"periods.{code}", locale)


def _entry_line(entry: dict, locale: str) -> str:
    return (
        f"• {entry.get('name')} — {_money(entry.get('amount'), entry.get('currency'))}"
        f" — {_period_label(entry.get('period'), locale)}"
    )


def _action_error(exc: PluginError, locale: str) -> str:
    query = str(exc.params.get("query") or "")
    if exc.code == "subscription_not_found":
        return i18n.translate("chat.not_found", locale, query=query)
    if exc.code == "subscription_ambiguous":
        return i18n.translate(
            "chat.ambiguous",
            locale,
            query=query,
            names=exc.params.get("names") or "",
        )
    if exc.code == "subscription_exists":
        return i18n.translate("chat.exists", locale, name=exc.params.get("name") or "")
    raise exc


def _split_flags(tokens: list[str], allowed: set[str]) -> tuple[list[str], dict]:
    positionals: list[str] = []
    flags: dict = {}
    for token in tokens:
        if "=" in token:
            key, value = token.split("=", 1)
            name = key.strip().lower()
            if name == "remind":
                name = "remind_days"
            if name not in allowed:
                raise error("validation_error", field=key.strip())
            if name == "period":
                value = _period_value(value) or value
            flags[name] = value
        else:
            positionals.append(token)
    return positionals, flags


def _parse_add(tokens: list[str]) -> dict:
    positionals, flags = _split_flags(tokens, _EDIT_KEYS)
    name_tokens: list[str] = []
    index = 0
    while index < len(positionals):
        token = positionals[index]
        marker = (
            NUMBER_RE.match(token)
            or _period_value(token)
            or DATE_RE.match(token)
            or (_currency_like(token) and bool(name_tokens))
        )
        if marker:
            break
        name_tokens.append(token)
        index += 1

    payload: dict = {}
    name = flags.pop("name", "") or " ".join(name_tokens)
    if name.strip():
        payload["name"] = name.strip()
    while index < len(positionals):
        token = positionals[index]
        index += 1
        if NUMBER_RE.match(token):
            if "amount" not in payload:
                payload["amount"] = token.replace(",", ".")
            elif "day" not in payload:
                payload["day"] = token
            else:
                raise error("validation_error", field=token)
        elif _period_value(token):
            payload["period"] = _period_value(token)
        elif DATE_RE.match(token):
            payload["date"] = token
            if "period" not in payload:
                payload["period"] = "once"
        elif _currency_like(token):
            if "currency" not in payload:
                payload["currency"] = token
            else:
                raise error("validation_error", field=token)
        else:
            raise error("validation_error", field=token)
    payload.update(flags)
    return payload


def _add(service, rest: str, locale: str) -> str:
    payload = _parse_add(_tokens(rest))
    try:
        entry = actions.create_subscription(service, payload)
    except PluginError as exc:
        return _action_error(exc, locale)
    return i18n.translate(
        "chat.added",
        locale,
        name=entry["name"],
        amount=_money(entry.get("amount"), entry.get("currency")),
        period=_period_label(entry.get("period"), locale),
    )


def _list(service, locale: str) -> str:
    entries = service.list_subscriptions()
    if not entries:
        return i18n.translate("chat.not_configured", locale)
    lines = [i18n.translate("chat.list_header", locale, count=len(entries))]
    lines.extend(_entry_line(entry, locale) for entry in entries)
    return "\n".join(lines)


def _edit(service, rest: str, locale: str) -> str:
    tokens = _tokens(rest)
    cut = next((index for index, token in enumerate(tokens) if "=" in token), len(tokens))
    query = " ".join(tokens[:cut]).strip()
    if cut == len(tokens):
        if not query:
            return i18n.translate("chat.edit_hint", locale)
        return i18n.translate("chat.edit_hint", locale)
    _, flags = _split_flags(tokens[cut:], _EDIT_KEYS)
    if not flags:
        return i18n.translate("chat.edit_hint", locale)
    if not query:
        raise error("subscription_not_found", status=404, query="")
    try:
        entry = actions.update_subscription(service, query, flags)
    except PluginError as exc:
        return _action_error(exc, locale)
    return i18n.translate(
        "chat.updated",
        locale,
        name=entry["name"],
        amount=_money(entry.get("amount"), entry.get("currency")),
        period=_period_label(entry.get("period"), locale),
    )


def _delete(service, rest: str, locale: str) -> str:
    query = " ".join(_tokens(rest)).strip()
    try:
        removed = actions.delete_subscription(service, query)
    except PluginError as exc:
        return _action_error(exc, locale)
    return i18n.translate("chat.deleted", locale, name=removed["name"])


def _paid(service, rest: str, locale: str, paid: bool) -> str:
    tokens = _tokens(rest)
    month = ""
    if tokens and MONTH_RE.match(tokens[-1]):
        month = tokens.pop()
    query = " ".join(tokens).strip()
    target = month or month_key(service._today())
    if query.casefold() in {"all", "*", "все", "всё"}:
        touched = service.set_paid_bulk(month, paid)
        key = "chat.paid_bulk_set" if paid else "chat.unpaid_bulk_set"
        return i18n.translate(key, locale, count=len(touched), month=target)
    try:
        entry = actions.set_paid(service, query, month, paid)
    except PluginError as exc:
        return _action_error(exc, locale)
    key = "chat.paid_set" if paid else "chat.unpaid_set"
    return i18n.translate(key, locale, name=entry["name"], month=target)


def _freeze(service, rest: str, locale: str, frozen: bool) -> str:
    tokens = _tokens(rest)
    positionals, flags = _split_flags(tokens, {"note"})
    query = " ".join(positionals).strip()
    note = flags.get("note")
    try:
        entry = actions.set_frozen(service, query, frozen, note if note not in (None, "") else None)
    except PluginError as exc:
        return _action_error(exc, locale)
    key = "chat.frozen_set" if frozen else "chat.unfrozen_set"
    return i18n.translate(key, locale, name=entry["name"])


def _help(locale: str) -> str:
    return i18n.translate("chat.help", locale)


def render_chat(service, raw_args: str, locale: str = "en") -> str:
    args = (raw_args or "").strip()
    if not args:
        return _summary(service, locale)
    parts = args.split(maxsplit=1)
    head = parts[0].lower().replace("ё", "е")
    rest = parts[1] if len(parts) > 1 else ""
    words = args.split()
    command = _COMMAND_ALIASES.get(head)
    if command == "help":
        return _help(locale)
    if command == "status":
        return _status(service, locale)
    if command == "upcoming":
        return _upcoming(service, words, locale)
    if command == "month":
        return _month(service, words, locale)
    if command == "sync":
        service.start_sync()
        return i18n.translate("chat.sync_started", locale)
    if command == "lang":
        return _lang(service, words, locale)
    if command == "list":
        return _list(service, locale)
    if command == "add":
        return _add(service, rest, locale)
    if command == "edit":
        return _edit(service, rest, locale)
    if command == "delete":
        return _delete(service, rest, locale)
    if command == "paid":
        return _paid(service, rest, locale, True)
    if command == "unpaid":
        return _paid(service, rest, locale, False)
    if command == "freeze":
        return _freeze(service, rest, locale, True)
    if command == "unfreeze":
        return _freeze(service, rest, locale, False)
    return _search(service, args, locale)
