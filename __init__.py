"""Agent half of the hermes-subscriptions plugin.

The page lives in the desktop app (``desktop/plugin.js``) and the data behind
``dashboard/plugin_api.py``. This half adds the ``/subscriptions`` slash
command and Hermes agent tools so subscriptions can be read and managed from
chat in any UI language.
"""

from __future__ import annotations

import sys
from pathlib import Path

_DASHBOARD = Path(__file__).resolve().parent / "dashboard"
if str(_DASHBOARD) not in sys.path:
    sys.path.insert(0, str(_DASHBOARD))


def handle_subscriptions(raw_args: str) -> str:
    """`/subscriptions [list|add|edit|delete|paid|unpaid|freeze|unfreeze|status|upcoming|month|sync|lang|<search>]`."""
    from hermes_subscriptions.service import get_service

    return get_service().chat_reply(raw_args or "")


def register(ctx) -> None:
    ctx.register_command(
        "subscriptions",
        handler=handle_subscriptions,
        description="Subscriptions: totals, upcoming charges, list/add/edit/delete, paid/frozen, calendar sync",
        args_hint=(
            "[help|list|add <name> [amount] [currency] [period] [day] [field=value]"
            "|edit <name> field=value|delete <name>|paid|unpaid <name> [YYYY-MM]"
            "|freeze|unfreeze <name>|status|upcoming [days]|month [YYYY-MM]|sync|lang <code>|<search>]"
        ),
    )
    from hermes_subscriptions.agent_tools import register_tools

    register_tools(ctx)
