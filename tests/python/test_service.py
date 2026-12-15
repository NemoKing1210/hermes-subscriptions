import csv
import io
import json
from datetime import UTC, datetime
from pathlib import Path

import pytest

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.service import VERSION, Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)
FIXED_NOW = "2026-12-15T10:00:00Z"
FIXTURE = Path(__file__).parent / "fixtures" / "legacy_subscriptions.json"


def seed_rates(data_dir: Path, base: str, rates: dict, *, now: datetime = NOW):
    path = data_dir / "cache" / "rates.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps({base: {"fetched_at": now.timestamp(), "date": "2026-12-15", "rates": rates}}),
        encoding="utf-8",
    )


def make_service(tmp_path, monkeypatch, entries=()):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    data_dir = tmp_path / "data"
    service = Service(data_dir=data_dir, now_fn=lambda: NOW)
    service.update_config({"general": {"baseCurrency": "RUB"}})
    seed_rates(data_dir, "RUB", {"USD": 90.0, "RUB": 1.0})
    for payload in entries:
        service.save_subscription(payload)
    return service


def monthly(name="Streaming", **overrides):
    payload = {
        "name": name,
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
    }
    payload.update(overrides)
    return payload


def test_health_and_crud(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    assert VERSION == "1.0.0"
    health = service.health()
    assert health["version"] == "1.0.0"
    assert health["subscriptions"] == 0
    assert health["frozen"] == 0
    assert health["connected"] is False
    assert health["conflicts"] == 0
    assert health["legacy_detected"] is False

    entry = service.save_subscription(monthly())
    assert entry["name"] == "Streaming"
    assert len(service.list_subscriptions()) == 1
    updated = service.save_subscription({"id": entry["id"], "amount": 20})
    assert updated["id"] == entry["id"]
    assert updated["amount"] == 20
    with pytest.raises(PluginError) as invalid:
        service.save_subscription({"name": ""})
    assert invalid.value.code == "invalid_name"

    frozen = service.freeze_subscription(entry["id"], True, "paused")
    assert frozen["frozen"] is True
    assert service.health()["frozen"] == 1
    paid = service.set_paid(entry["id"], "2026-12", True)
    assert paid["paid_months"] == ["2026-12"]
    touched = service.set_paid_bulk("2026-12", True)
    assert touched == [entry["id"]]

    removed = service.delete_subscription(entry["id"])
    assert removed["id"] == entry["id"]
    assert service.list_subscriptions() == []
    with pytest.raises(PluginError) as missing:
        service.delete_subscription(entry["id"])
    assert missing.value.code == "subscription_not_found"


def test_config_and_overview(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(), monthly(name="Cloud", amount=5, day=20)])
    assert service.set_client_locale("ru") == {"locale": "ru"}
    config = service.update_config({"general": {"defaultTab": "month"}})
    assert config["general"]["defaultTab"] == "month"
    assert service.get_config()["general"]["baseCurrency"] == "RUB"
    data = service.overview(days=30, months=12)
    assert data["today"] == "2026-12-15"
    assert data["generated_at"].startswith("2026-12-15T10:00:00")
    assert data["base_currency"] == "RUB"
    assert data["rates"]["base"] == "RUB"
    assert data["rates"]["rates"]["USD"] == 90.0
    assert len(data["entries"]) == 2
    assert data["month"]["by_currency"] == {"USD": 15}
    assert data["month"]["total"]["value"] == 1350.0
    assert data["integration"]["connected"] is False
    assert data["integration"]["conflicts"] == 0
    assert data["integration"]["needs_import_review"] is False


def test_legacy_preview_and_import(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    legacy = tmp_path / "workspace" / "subscriptions" / "subscriptions.json"
    preview = service.legacy_preview()
    assert preview["found"] is False
    assert preview["items"] == []
    legacy.parent.mkdir(parents=True)
    legacy.write_bytes(FIXTURE.read_bytes())
    preview = service.legacy_preview()
    assert preview["found"] is True
    assert preview["total"] == 5
    with pytest.raises(PluginError) as bad:
        service.legacy_import(confirm=False)
    assert bad.value.code == "bad_request"
    result = service.legacy_import(confirm=True, selected_indices=[0, 1])
    assert result["imported"] == 2
    assert len(service.list_subscriptions()) == 2
    assert service.health()["legacy_detected"] is True


def test_export_json_and_csv(tmp_path, monkeypatch):
    service = make_service(
        tmp_path, monkeypatch, [monthly(), monthly(name="Once", period="once", date="2027-06-23")]
    )
    body, media, filename = service.export("json")
    assert media == "application/json"
    assert filename == "subscriptions-2026-12-15.json"
    payload = json.loads(body.decode("utf-8"))
    assert payload["version"] == 1
    assert payload["exported_at"].startswith("2026-12-15T10:00:00")
    assert len(payload["subscriptions"]) == 2

    csv_body, csv_media, csv_name = service.export("csv")
    assert csv_media.startswith("text/csv")
    assert csv_name == "subscriptions-2026-12-15.csv"
    rows = list(csv.reader(io.StringIO(csv_body.decode("utf-8"))))
    assert rows[0] == [
        "id",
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
        "frozen",
        "paid_months",
    ]
    assert len(rows) == 3
    with pytest.raises(PluginError) as bad:
        service.export("xml")
    assert bad.value.code == "bad_request"


def test_clear_cache_diagnostics_and_no_secrets(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly()])
    creds = tmp_path / "data" / "integrations" / "google" / "credentials.json"
    creds.parent.mkdir(parents=True)
    creds.write_text(
        json.dumps(
            {
                "client_id": "client-id-visible",
                "client_secret": "CLIENT_SECRET_VALUE",
                "refresh_token": "REFRESH_SECRET_VALUE",
                "access_token": "ACCESS_SECRET_VALUE",
                "expiry": "2099-01-01T00:00:00Z",
                "scopes": ["https://www.googleapis.com/auth/calendar"],
            }
        ),
        encoding="utf-8",
    )
    diagnostics = service.diagnostics()
    text = json.dumps(diagnostics)
    assert "CLIENT_SECRET_VALUE" not in text
    assert "REFRESH_SECRET_VALUE" not in text
    assert "ACCESS_SECRET_VALUE" not in text
    assert diagnostics["version"] == "1.0.0"
    assert diagnostics["data_dir"] == str(tmp_path / "data")
    assert "paths" in diagnostics
    assert diagnostics["legacy_plugin"]["present"] is False

    assert (tmp_path / "data" / "cache" / "rates.json").is_file()
    assert service.clear_cache("rates") == {"cleared": ["rates"]}
    assert not (tmp_path / "data" / "cache" / "rates.json").exists()
    with pytest.raises(PluginError) as bad:
        service.clear_cache("everything")
    assert bad.value.code == "bad_request"
