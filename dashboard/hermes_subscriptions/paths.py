"""Filesystem locations for the plugin's durable state."""

from __future__ import annotations

import os
from pathlib import Path

PLUGIN_ID = "hermes-subscriptions"


def _hermes_home() -> Path:
    env = os.environ.get("HERMES_HOME", "").strip()
    if env:
        return Path(env)
    try:
        from hermes_constants import get_hermes_home

        return Path(get_hermes_home())
    except ImportError:
        return Path.home() / ".hermes"


def hermes_home() -> Path:
    """The Hermes home directory (public wrapper for diagnostics)."""
    return _hermes_home()


def data_dir() -> Path:
    """Directory that survives plugin updates and follows the active profile."""
    env = os.environ.get("HERMES_HOME", "").strip()
    if env:
        root = Path(env) / "plugin-data" / PLUGIN_ID
    else:
        try:
            from plugins.plugin_storage import plugin_data_dir

            return plugin_data_dir(PLUGIN_ID)
        except (ImportError, ValueError, OSError):
            root = _hermes_home() / "plugin-data" / PLUGIN_ID
    root.mkdir(parents=True, exist_ok=True)
    return root


def legacy_subscriptions_path() -> Path:
    """Where the old personal plugin kept its subscriptions file (read-only)."""
    return _hermes_home() / "workspace" / "subscriptions" / "subscriptions.json"


def subscriptions_path() -> Path:
    return data_dir() / "subscriptions.json"


def config_path() -> Path:
    return data_dir() / "config.json"


def state_path() -> Path:
    return data_dir() / "state.json"


def google_dir() -> Path:
    path = data_dir() / "integrations" / "google"
    path.mkdir(parents=True, exist_ok=True)
    return path


def google_credentials_path() -> Path:
    return google_dir() / "credentials.json"


def google_settings_path() -> Path:
    return google_dir() / "settings.json"


def google_state_path() -> Path:
    return google_dir() / "state.json"


def rates_path() -> Path:
    return data_dir() / "cache" / "rates.json"
