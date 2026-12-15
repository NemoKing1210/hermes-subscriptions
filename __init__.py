"""Agent half of the hermes-subscriptions plugin.

The page lives in the desktop app (``desktop/plugin.js``) and the data behind
``dashboard/plugin_api.py``. This half adds the ``/subscriptions`` slash
command so subscriptions can be read from chat in any UI language.
"""

from __future__ import annotations


def handle_subscriptions(raw_args: str) -> str:
    return "Subscriptions"


def register(ctx) -> None:
    ctx.register_command(
        "subscriptions",
        handler=handle_subscriptions,
        description="Subscriptions: upcoming charges, monthly and yearly totals, calendar sync",
        args_hint="[status|upcoming [days]|month [YYYY-MM]|sync|lang <code>|<search>]",
    )
