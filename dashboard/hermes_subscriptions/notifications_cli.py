"""Entry point used by the generated Hermes cron script (no-agent mode)."""

from __future__ import annotations

import sys
from datetime import date

from . import i18n, notifications


def run(service, today: date | None = None) -> str:
    state = service.store.load_state()
    locale = i18n.resolve(state.get("chat_locale") or state.get("client_locale") or "en")
    entries = service.store.load_subscriptions()
    return notifications.reminder_message(entries, today or notifications.local_today(), locale)


def main(argv=None) -> int:
    from .service import get_service

    text = run(get_service(), notifications.local_today())
    if text.strip():
        print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
