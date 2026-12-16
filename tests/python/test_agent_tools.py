import json
from datetime import UTC, datetime

import pytest

from hermes_subscriptions import agent_tools
from hermes_subscriptions.constants import PERIODS
from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


def make_service(tmp_path, monkeypatch, entries=()):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    data_dir = tmp_path / "data"
    service = Service(data_dir=data_dir, now_fn=lambda: NOW)
    service.update_config({"general": {"baseCurrency": "RUB"}})
    rates = data_dir / "cache" / "rates.json"
    rates.parent.mkdir(parents=True, exist_ok=True)
    rates.write_text(
        json.dumps({"RUB": {"fetched_at": NOW.timestamp(), "date": "2026-12-15", "rates": {"USD": 90.0}}}),
        encoding="utf-8",
    )
    for payload in entries:
        service.save_subscription(payload)
    return service


def default_entries():
    return [
        {"name": "Streaming", "amount": 10, "currency": "USD", "period": "monthly", "day": 15},
        {"name": "Cloud", "amount": 5, "currency": "USD", "period": "monthly", "day": 20},
    ]


def parse(result):
    assert isinstance(result, str)
    return json.loads(result)


def test_schemas_cover_all_tools_and_period_enum():
    names = [schema["name"] for schema in agent_tools.TOOL_SCHEMAS]
    assert names == [
        "subscriptions_list",
        "subscriptions_overview",
        "subscriptions_add",
        "subscriptions_update",
        "subscriptions_delete",
        "subscriptions_set_paid",
        "subscriptions_set_paid_bulk",
        "subscriptions_set_frozen",
    ]
    for schema in agent_tools.TOOL_SCHEMAS:
        assert schema["description"].strip()
        assert schema["parameters"]["type"] == "object"
        assert isinstance(schema["parameters"]["properties"], dict)
        assert isinstance(schema["parameters"]["required"], list)
    add_schema = next(s for s in agent_tools.TOOL_SCHEMAS if s["name"] == "subscriptions_add")
    assert add_schema["parameters"]["properties"]["period"]["enum"] == list(PERIODS)


def test_list_and_query_filter(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(handlers["subscriptions_list"]({}, session_id="s1"))
    assert result["ok"] is True
    assert result["count"] == 2
    assert {row["name"] for row in result["subscriptions"]} == {"Streaming", "Cloud"}
    assert all(row["next_charge"] for row in result["subscriptions"])

    filtered = parse(handlers["subscriptions_list"]({"query": "stream"}))
    assert [row["name"] for row in filtered["subscriptions"]] == ["Streaming"]


def test_overview_returns_totals_and_upcoming(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(handlers["subscriptions_overview"]({"days": 60}))
    assert result["ok"] is True
    assert result["month"]["by_currency"]["USD"] == 15.0
    assert result["year"]["by_currency"]["USD"] == 180.0
    assert result["upcoming"]
    assert result["base_currency"] == "RUB"


def test_add_creates_and_validates_without_raising(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(
        handlers["subscriptions_add"](
            {"name": "Command Code GOAT", "amount": 20, "period": "monthly", "day": 10}
        )
    )
    assert result["ok"] is True
    assert result["subscription"]["name"] == "Command Code GOAT"
    assert result["subscription"]["currency"] == "RUB"

    missing = parse(handlers["subscriptions_add"]({}))
    assert missing["ok"] is False
    assert missing["error"]["code"] == "invalid_name"
    assert missing["error"]["message"]

    duplicate = parse(
        handlers["subscriptions_add"](
            {"name": "Command Code GOAT", "amount": 20, "period": "monthly", "day": 10}
        )
    )
    assert duplicate["ok"] is False
    assert duplicate["error"]["code"] == "subscription_exists"


def test_update_delete_paid_and_frozen(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    handlers = agent_tools.build_handlers(lambda: service)

    renamed = parse(
        handlers["subscriptions_update"]({"subscription": "Streaming", "name": "Video", "amount": 12})
    )
    assert renamed["ok"] is True
    assert renamed["subscription"]["name"] == "Video"
    assert renamed["subscription"]["amount"] == 12

    empty = parse(handlers["subscriptions_update"]({"subscription": "Video"}))
    assert empty["ok"] is False
    assert empty["error"]["code"] == "validation_error"

    paid = parse(handlers["subscriptions_set_paid"]({"subscription": "Video", "month": "2026-12"}))
    assert paid["ok"] is True
    assert "2026-12" in paid["subscription"]["paid_months"]

    frozen = parse(
        handlers["subscriptions_set_frozen"]({"subscription": "Cloud", "frozen": True, "note": "paused"})
    )
    assert frozen["ok"] is True
    assert frozen["subscription"]["frozen"] is True

    deleted = parse(handlers["subscriptions_delete"]({"subscription": "Video"}))
    assert deleted["ok"] is True
    assert deleted["deleted"]["name"] == "Video"
    assert [entry["name"] for entry in service.list_subscriptions()] == ["Cloud"]


def test_ambiguity_and_unexpected_errors_are_json(tmp_path, monkeypatch):
    service = make_service(
        tmp_path,
        monkeypatch,
        [
            {"name": "Cloud One", "period": "monthly", "day": 1},
            {"name": "iCloud", "period": "monthly", "day": 2},
        ],
    )
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(handlers["subscriptions_delete"]({"subscription": "cloud"}))
    assert result["ok"] is False
    assert result["error"]["code"] == "subscription_ambiguous"
    assert {item["name"] for item in result["error"]["params"]["candidates"]} == {"Cloud One", "iCloud"}

    class Broken:
        def __getattr__(self, name):
            raise RuntimeError("boom")

    broken_handlers = agent_tools.build_handlers(lambda: Broken())
    broken = parse(broken_handlers["subscriptions_list"]({}))
    assert broken["ok"] is False
    assert broken["error"]["code"] == "unknown"


def test_register_tools_uses_public_context_api():
    recorded = []

    class FakeCtx:
        def register_tool(self, **kwargs):
            recorded.append(kwargs)

    agent_tools.register_tools(FakeCtx())
    assert [item["name"] for item in recorded] == [s["name"] for s in agent_tools.TOOL_SCHEMAS]
    assert all(item["toolset"] == "subscriptions" for item in recorded)
    assert all(callable(item["handler"]) for item in recorded)
    assert all(item["schema"]["name"] == item["name"] for item in recorded)

    class OldCtx:
        pass

    agent_tools.register_tools(OldCtx())


def test_plugin_register_wires_command_and_tools(tmp_path, monkeypatch):
    import importlib.util
    from pathlib import Path

    root = Path(__file__).resolve().parents[2]
    spec = importlib.util.spec_from_file_location("subscriptions_root_reg", root / "__init__.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)

    commands = []
    tools = []

    class FakeCtx:
        def register_command(self, *args, **kwargs):
            commands.append((args, kwargs))

        def register_tool(self, **kwargs):
            tools.append(kwargs)

    module.register(FakeCtx())
    assert len(commands) == 1
    assert commands[0][0][0] == "subscriptions"
    assert [tool["name"] for tool in tools] == [schema["name"] for schema in agent_tools.TOOL_SCHEMAS]
    assert all(tool["toolset"] == "subscriptions" for tool in tools)


@pytest.mark.parametrize("bad_args", [None, {}, {"subscription": ""}, {"subscription": "missing"}])
def test_handlers_never_raise_on_bad_args(tmp_path, monkeypatch, bad_args):
    service = make_service(tmp_path, monkeypatch, default_entries())
    handlers = agent_tools.build_handlers(lambda: service)
    for name in (
        "subscriptions_update",
        "subscriptions_delete",
        "subscriptions_set_paid",
        "subscriptions_set_frozen",
    ):
        result = parse(handlers[name](bad_args if bad_args is not None else {}))
        assert result["ok"] is False
        assert result["error"]["code"]


def test_add_tool_uses_configured_default_remind_days(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    service.update_config({"general": {"defaultRemindDays": [6, 1]}})
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(handlers["subscriptions_add"]({"name": "Configured", "period": "monthly"}))
    assert result["ok"] is True
    assert result["subscription"]["remind_days"] == [1, 6]


def test_bulk_paid_tool_marks_entries_and_reports_names(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, default_entries())
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(handlers["subscriptions_set_paid_bulk"]({"month": "2026-12"}))
    assert result["ok"] is True
    assert result["month"] == "2026-12"
    assert result["paid"] is True
    assert result["touched"] == 2
    assert {item["name"] for item in result["subscriptions"]} == {"Streaming", "Cloud"}
    assert all("2026-12" in entry.get("paid_months", []) for entry in service.list_subscriptions())

    cleared = parse(handlers["subscriptions_set_paid_bulk"]({"month": "2026-12", "paid": False}))
    assert cleared["ok"] is True and cleared["touched"] == 2
    assert all("2026-12" not in entry.get("paid_months", []) for entry in service.list_subscriptions())


def test_tool_failure_message_includes_field_label_and_reason(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    handlers = agent_tools.build_handlers(lambda: service)
    result = parse(handlers["subscriptions_set_paid"]({"subscription": "Missing", "month": "2026-12"}))
    assert result["ok"] is False
    assert result["error"]["code"] == "subscription_not_found"
    assert "Missing" in result["error"]["message"]
    invalid = parse(handlers["subscriptions_overview"]({"days": "many"}))
    assert invalid["error"]["code"] == "validation_error"
    assert "days" in invalid["error"]["message"]
