import json
from datetime import UTC, datetime

import plugin_api
from fastapi import FastAPI
from fastapi.testclient import TestClient

from hermes_subscriptions.service import Service

NOW = datetime(2026, 12, 15, 10, 0, 0, tzinfo=UTC)


def make_client(tmp_path, monkeypatch):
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
    monkeypatch.setattr(plugin_api, "get_service", lambda: service)
    app = FastAPI()
    app.include_router(plugin_api.router)
    return TestClient(app), service


def monthly(**overrides):
    payload = {
        "name": "Streaming",
        "amount": 10,
        "currency": "USD",
        "period": "monthly",
        "day": 15,
    }
    payload.update(overrides)
    return payload


def test_health_config_and_locale_routes(tmp_path, monkeypatch):
    client, _service = make_client(tmp_path, monkeypatch)
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["version"] == "1.2.6"
    assert client.get("/config").json()["general"]["baseCurrency"] == "RUB"
    updated = client.put("/config", json={"patch": {"general": {"defaultTab": "year"}}})
    assert updated.status_code == 200
    assert updated.json()["general"]["defaultTab"] == "year"
    bad = client.put("/config", json={"patch": "nope"})
    assert bad.status_code == 400
    assert bad.json()["code"] == "bad_request"
    locale = client.post("/client-locale", json={"locale": "pt-BR"})
    assert locale.status_code == 200
    assert locale.json() == {"locale": "pt"}
    bad_locale = client.post("/client-locale", json={"locale": 5})
    assert bad_locale.status_code == 400
    assert bad_locale.json()["code"] == "bad_request"


def test_subscription_crud_paid_freeze_routes(tmp_path, monkeypatch):
    client, _service = make_client(tmp_path, monkeypatch)
    created = client.post("/subscriptions", json=monthly())
    assert created.status_code == 200
    entry = created.json()["entry"]
    assert entry["name"] == "Streaming"
    listed = client.get("/subscriptions")
    assert listed.status_code == 200
    assert len(listed.json()["items"]) == 1

    update = client.post("/subscriptions", json={"id": entry["id"], "amount": 20})
    assert update.status_code == 200
    assert update.json()["entry"]["amount"] == 20
    invalid = client.post("/subscriptions", json={"name": ""})
    assert invalid.status_code == 400
    assert invalid.json()["code"] == "invalid_name"

    freeze = client.post(f"/subscriptions/{entry['id']}/freeze", json={"frozen": True, "note": "pause"})
    assert freeze.status_code == 200
    assert freeze.json()["entry"]["frozen"] is True
    unfreeze = client.post(f"/subscriptions/{entry['id']}/freeze", json={"frozen": False})
    assert unfreeze.json()["entry"]["frozen"] is False

    paid = client.post("/paid", json={"id": entry["id"], "month": "2026-12", "paid": True})
    assert paid.status_code == 200
    assert paid.json()["entry"]["paid_months"] == ["2026-12"]
    bulk = client.post("/paid/bulk", json={"month": "2026-12", "paid": False})
    assert bulk.status_code == 200
    assert bulk.json()["touched"] == [entry["id"]]

    missing = client.delete(f"/subscriptions/{entry['id']}")
    assert missing.status_code == 400
    assert missing.json()["code"] == "bad_request"
    deleted = client.delete(f"/subscriptions/{entry['id']}?confirm=true")
    assert deleted.status_code == 200
    gone = client.delete(f"/subscriptions/{entry['id']}?confirm=true")
    assert gone.status_code == 404
    assert gone.json()["code"] == "subscription_not_found"


def test_overview_cache_export_diagnostics_routes(tmp_path, monkeypatch):
    client, service = make_client(tmp_path, monkeypatch)
    service.save_subscription(monthly())
    overview = client.get("/overview?days=30&months=12")
    assert overview.status_code == 200
    data = overview.json()
    assert data["month"]["by_currency"] == {"USD": 10}
    assert data["integration"]["connected"] is False

    cleared = client.post("/cache/clear", json={"kind": "rates"})
    assert cleared.status_code == 200
    assert cleared.json() == {"cleared": ["rates"]}
    bad_clear = client.post("/cache/clear", json={"kind": "bogus"})
    assert bad_clear.status_code == 400
    assert bad_clear.json()["code"] == "bad_request"

    csv_response = client.get("/export?format=csv")
    assert csv_response.status_code == 200
    assert (
        'attachment; filename="subscriptions-2026-12-15.csv"' == csv_response.headers["content-disposition"]
    )
    assert csv_response.text.startswith("id,name,amount,currency,period")
    json_response = client.get("/export?format=json")
    assert json_response.status_code == 200
    assert json.loads(json_response.text)["subscriptions"][0]["name"] == "Streaming"
    bad_export = client.get("/export?format=xml")
    assert bad_export.status_code == 400
    assert bad_export.json()["code"] == "bad_request"

    diagnostics = client.get("/diagnostics")
    assert diagnostics.status_code == 200
    assert diagnostics.json()["version"] == "1.2.6"


def test_overview_history_and_import_routes(tmp_path, monkeypatch):
    client, service = make_client(tmp_path, monkeypatch)
    service.save_subscription(monthly())
    overview = client.get("/overview?days=30&months=12&history=2")
    assert overview.status_code == 200
    data = overview.json()
    assert [month["label"] for month in data["history"]] == ["10.2026", "11.2026"]
    empty_history = client.get("/overview?history=0").json()
    assert empty_history["history"] == []


def test_import_route_preview_and_apply(tmp_path, monkeypatch):
    client, service = make_client(tmp_path, monkeypatch)
    service.save_subscription(monthly())
    payload = {
        "data": {
            "subscriptions": [
                {"name": "Streaming", "amount": 12, "currency": "USD", "period": "monthly", "day": 15},
                {"name": "Extra", "amount": 4, "currency": "USD", "period": "monthly", "day": 2},
            ]
        },
        "mode": "merge",
        "preview": True,
    }
    preview = client.post("/import", json=payload)
    assert preview.status_code == 200
    assert preview.json()["ok"] is True and preview.json()["applied"] is False
    assert preview.json()["counts"] == {"created": 1, "updated": 1, "skipped": 0}
    assert len(service.list_subscriptions()) == 1

    payload["preview"] = False
    applied = client.post("/import", json=payload)
    assert applied.status_code == 200
    assert applied.json()["applied"] is True
    assert sorted(entry["name"] for entry in service.list_subscriptions()) == ["Extra", "Streaming"]

    bad = client.post("/import", json={"data": "{broken"})
    assert bad.status_code == 400
    assert bad.json()["code"] == "import_invalid_json"


def test_backups_trash_and_ics_routes(tmp_path, monkeypatch):
    client, service = make_client(tmp_path, monkeypatch)
    service.save_subscription(monthly())
    ics = client.get("/export?format=ics")
    assert ics.status_code == 200
    assert ics.headers["content-type"].startswith("text/calendar")
    assert "BEGIN:VCALENDAR" in ics.text

    entry = service.list_subscriptions()[0]
    client.delete(f"/subscriptions/{entry['id']}?confirm=true")
    trash = client.get("/trash")
    assert trash.status_code == 200 and len(trash.json()["items"]) == 1
    trash_id = trash.json()["items"][0]["trash_id"]
    restored = client.post(f"/trash/{trash_id}/restore")
    assert restored.status_code == 200 and restored.json()["ok"] is True
    assert client.get("/trash").json()["items"] == []

    client.post("/import", json={"data": [monthly(name="Only")], "mode": "replace"})
    backups = client.get("/backups")
    assert backups.status_code == 200
    items = backups.json()["items"]
    assert len(items) == 1
    restored_backup = client.post(f"/backups/{items[0]['name']}/restore")
    assert restored_backup.status_code == 200
    assert restored_backup.json()["restored"] == items[0]["name"]
    deleted = client.delete(f"/backups/{items[0]['name']}")
    assert deleted.status_code == 200
    csv_import = client.post(
        "/import",
        json={
            "data": "name,amount,currency,period,day\nCsvOne,4,USD,monthly,2\n",
            "format": "csv",
            "mode": "merge",
        },
    )
    assert csv_import.status_code == 200 and csv_import.json()["applied"] is True


def test_unexpected_storage_oserror_maps_to_storage_error(tmp_path, monkeypatch):
    client, service = make_client(tmp_path, monkeypatch)

    def broken():
        raise OSError("disk full")

    monkeypatch.setattr(service, "health", broken)
    response = client.get("/health")
    assert response.status_code == 500
    assert response.json()["code"] == "storage_error"
    assert response.json()["params"]["reason"] == "disk full"
