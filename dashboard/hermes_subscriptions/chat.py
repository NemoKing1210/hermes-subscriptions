"""Localized `/subscriptions` chat replies."""

from __future__ import annotations

import re

from . import i18n

MONTH_RE = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")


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
    state = service.store.load_state()
    state["chat_locale"] = resolved
    service.store.save_state(state)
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


def render_chat(service, raw_args: str, locale: str = "en") -> str:
    args = (raw_args or "").strip()
    if not args:
        return _summary(service, locale)
    words = args.split()
    command = words[0].lower()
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
    return _search(service, args, locale)
