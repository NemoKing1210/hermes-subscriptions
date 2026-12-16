import json
import pathlib
import tomllib

import yaml

from hermes_subscriptions.service import VERSION as SERVICE_VERSION

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_plugin_manifest_fields():
    manifest = yaml.safe_load((ROOT / "plugin.yaml").read_text(encoding="utf-8"))
    assert manifest["name"] == "hermes-subscriptions"
    assert manifest["manifest_version"] == 2
    assert manifest["api_version"] == 1
    assert manifest["kind"] == "standalone"
    assert manifest["license"] == "MIT"
    assert manifest["homepage"] == "https://github.com/NemoKing1210/hermes-subscriptions"
    assert "subscriptions" in manifest["provides_commands"]
    assert manifest["provides_tools"] == [
        "subscriptions_list",
        "subscriptions_overview",
        "subscriptions_add",
        "subscriptions_update",
        "subscriptions_delete",
        "subscriptions_set_paid",
        "subscriptions_set_paid_bulk",
        "subscriptions_set_frozen",
    ]


def test_dashboard_manifest_matches_id():
    manifest = json.loads((ROOT / "dashboard/manifest.json").read_text(encoding="utf-8"))
    assert manifest == {"name": "hermes-subscriptions", "api": "plugin_api.py"}


def test_version_matches_every_source():
    manifest = yaml.safe_load((ROOT / "plugin.yaml").read_text(encoding="utf-8"))
    pyproject = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    assert manifest["version"] == "1.1.0"
    assert manifest["version"] == pyproject["project"]["version"]
    assert manifest["version"] == package["version"]
    assert manifest["version"] == SERVICE_VERSION
