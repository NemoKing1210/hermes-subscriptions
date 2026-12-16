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
    assert VERSION == "1.2.6"
    health = service.health()
    assert health["version"] == "1.2.6"
    assert health["subscriptions"] == 0
    assert health["frozen"] == 0
    assert health["connected"] is False
    assert health["conflicts"] == 0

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
    assert diagnostics["version"] == "1.2.6"
    assert diagnostics["data_dir"] == str(tmp_path / "data")
    assert "paths" in diagnostics

    assert (tmp_path / "data" / "cache" / "rates.json").is_file()
    assert service.clear_cache("rates") == {"cleared": ["rates"]}
    assert not (tmp_path / "data" / "cache" / "rates.json").exists()
    with pytest.raises(PluginError) as bad:
        service.clear_cache("everything")
    assert bad.value.code == "bad_request"


def test_today_follows_hermes_local_date_without_injected_clock(tmp_path, monkeypatch):
    from datetime import date

    from hermes_subscriptions import notifications

    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    monkeypatch.setattr(notifications, "local_today", lambda: date(2027, 1, 2))
    service = Service(data_dir=tmp_path / "data")
    assert service._today() == date(2027, 1, 2)


def test_csv_export_escapes_spreadsheet_formulas(tmp_path, monkeypatch):
    service = make_service(
        tmp_path,
        monkeypatch,
        [
            monthly(
                name='=HYPERLINK("https://example.test")',
                note="+SUM(A1:A2)",
                category="@cmd",
            )
        ],
    )
    body, _media, _name = service.export("csv")
    rows = list(csv.reader(io.StringIO(body.decode("utf-8"))))
    row = rows[1]
    assert row[1].startswith("'=")
    assert row[10].startswith("'+")
    assert row[11].startswith("'@")


def test_overview_includes_past_history(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly()])
    service.update_config({"general": {"convert": False}})
    data = service.overview(days=30, months=12, history=2)
    assert [month["label"] for month in data["history"]] == ["10.2026", "11.2026"]
    assert data["history"][-1]["by_currency"] == {"USD": 10}


def test_import_preview_and_merge_json(tmp_path, monkeypatch):
    service = make_service(
        tmp_path,
        monkeypatch,
        [monthly(id="sub-1", name="Streaming"), monthly(id="sub-2", name="Cloud", amount=5)],
    )
    imported = {
        "subscriptions": [
            {
                "id": "sub-1",
                "name": "Streaming",
                "amount": 15,
                "currency": "USD",
                "period": "monthly",
                "day": 15,
                "remind_days": [2],
            },
            {"name": "Cloud", "amount": 7, "currency": "USD", "period": "monthly", "day": 20},
            {
                "id": "sub-3",
                "name": "New One",
                "amount": 3,
                "currency": "EUR",
                "period": "yearly",
                "day": 5,
                "month": 4,
            },
        ]
    }
    preview = service.import_data({"data": json.dumps(imported), "mode": "merge", "preview": True})
    assert preview["ok"] is True
    assert preview["applied"] is False
    assert preview["preview"] is True
    assert preview["counts"] == {"created": 1, "updated": 2, "skipped": 0}
    assert [item["action"] for item in preview["changes"]] == ["update", "update", "create"]
    assert {entry["id"]: entry["amount"] for entry in service.list_subscriptions()} == {
        "sub-1": 10,
        "sub-2": 5,
    }

    applied = service.import_data({"data": imported, "mode": "merge"})
    assert applied["ok"] is True
    assert applied["applied"] is True
    entries = {entry["name"]: entry for entry in service.list_subscriptions()}
    assert entries["Streaming"]["id"] == "sub-1"
    assert entries["Streaming"]["amount"] == 15
    assert entries["Streaming"]["remind_days"] == [2]
    assert entries["Cloud"]["id"] == "sub-2"
    assert entries["Cloud"]["amount"] == 7
    assert entries["New One"]["id"] == "sub-3"
    assert entries["New One"]["period"] == "yearly"
    assert not list((tmp_path / "data").glob("subscriptions.backup-*.json"))


def test_import_replace_replaces_all_and_creates_backup(tmp_path, monkeypatch):
    service = make_service(
        tmp_path, monkeypatch, [monthly(id="sub-1", name="Streaming"), monthly(id="sub-2", name="Cloud")]
    )
    incoming = [
        {
            "name": "Only",
            "amount": 9,
            "currency": "USD",
            "period": "monthly",
            "day": 1,
            "created_at": "2025-01-02T03:04:05Z",
            "updated_at": "2025-02-03T04:05:06Z",
            "revision": 4,
        }
    ]
    result = service.import_data({"data": incoming, "mode": "replace"})
    assert result["ok"] is True and result["applied"] is True
    assert result["counts"] == {"created": 1, "updated": 0, "skipped": 0}
    backup_name = result["backup"]
    assert backup_name.startswith("subscriptions.backup-") and backup_name.endswith(".json")
    backup = json.loads((tmp_path / "data" / backup_name).read_text(encoding="utf-8"))
    assert [entry["name"] for entry in backup["subscriptions"]] == ["Streaming", "Cloud"]

    entries = service.list_subscriptions()
    assert [entry["name"] for entry in entries] == ["Only"]
    assert entries[0]["created_at"] == "2025-01-02T03:04:05Z"
    assert entries[0]["updated_at"] == "2025-02-03T04:05:06Z"
    assert entries[0]["revision"] == 4


def test_import_reports_structured_errors_and_rejects_invalid_payloads(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(id="sub-1", name="Streaming")])
    payload = {
        "subscriptions": [
            {"name": "Good", "amount": 1, "currency": "USD", "period": "monthly", "day": 1},
            {"name": "", "amount": 1},
            {"name": "BadAmount", "amount": "nope", "currency": "USD", "period": "monthly", "day": 1},
        ]
    }
    preview = service.import_data({"data": payload, "mode": "merge", "preview": True})
    assert preview["ok"] is False
    assert preview["applied"] is False
    assert preview["counts"] == {"created": 1, "updated": 0, "skipped": 2}
    errors = {item["index"]: item for item in preview["errors"]}
    assert errors[1]["code"] == "invalid_name"
    assert errors[2]["code"] == "invalid_amount"
    applied = service.import_data({"data": payload, "mode": "merge"})
    assert applied["ok"] is False and applied["applied"] is False
    assert [entry["name"] for entry in service.list_subscriptions()] == ["Streaming"]

    for bad, code in (
        ({"data": "{not json"}, "import_invalid_json"),
        ({"data": 5}, "import_invalid_shape"),
        ({"data": {"subscriptions": "nope"}}, "import_invalid_shape"),
    ):
        with pytest.raises(PluginError) as caught:
            service.import_data(bad)
        assert caught.value.code == code
    with pytest.raises(PluginError) as bad_mode:
        service.import_data({"data": [], "mode": "wipe"})
    assert bad_mode.value.code == "bad_request"
    assert bad_mode.value.params["field"] == "mode"
    with pytest.raises(PluginError) as bad_preview:
        service.import_data({"data": [], "preview": "yes"})
    assert bad_preview.value.code == "bad_request"
    assert bad_preview.value.params["field"] == "preview"


def test_import_rejects_duplicate_names_on_replace(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    duplicate = [
        {"name": "Same", "amount": 1, "currency": "USD", "period": "monthly", "day": 1},
        {"name": "same", "amount": 2, "currency": "USD", "period": "monthly", "day": 2},
    ]
    result = service.import_data({"data": duplicate, "mode": "replace"})
    assert result["ok"] is False
    assert result["errors"][0]["code"] == "subscription_exists"
    assert service.list_subscriptions() == []


def test_import_csv_and_formula_roundtrip(tmp_path, monkeypatch):
    source = make_service(tmp_path / "a", monkeypatch)
    source.save_subscription(
        monthly(
            name="=Calc",
            note="+SUM(A1:A2)",
            category="@cat",
            remind_days=[3, 1],
            paid_months=["2026-12"],
        )
    )
    body, _media, _name = source.export("csv")
    target = make_service(tmp_path / "b", monkeypatch)
    result = target.import_data({"data": body.decode("utf-8"), "format": "csv", "mode": "replace"})
    assert result["ok"] is True and result["applied"] is True
    entry = target.list_subscriptions()[0]
    assert entry["name"] == "=Calc"
    assert entry["note"] == "+SUM(A1:A2)"
    assert entry["category"] == "@cat"
    assert entry["remind_days"] == [1, 3]
    assert entry["paid_months"] == ["2026-12"]

    missing_day = target.import_data(
        {
            "data": "name,amount,currency,period\nFresh,3,USD,monthly\n",
            "format": "csv",
            "mode": "merge",
            "preview": True,
        }
    )
    assert missing_day["ok"] is True
    assert missing_day["counts"] == {"created": 1, "updated": 0, "skipped": 0}
    applied = target.import_data(
        {"data": "name,amount,currency,period\nFresh,3,USD,monthly\n", "format": "csv"}
    )
    assert applied["applied"] is True
    fresh = next(item for item in target.list_subscriptions() if item["name"] == "Fresh")
    assert fresh["day"] == 15

    for bad in ("amount,currency\n1,USD\n", "not a csv header"):
        with pytest.raises(PluginError) as caught:
            target.import_data({"data": bad, "format": "csv"})
        assert caught.value.code == "import_invalid_csv"
    with pytest.raises(PluginError) as bad_format:
        target.import_data({"data": "[]", "format": "xml"})
    assert bad_format.value.code == "bad_request"
    assert bad_format.value.params["field"] == "format"


def test_backups_listing_restore_delete_and_prune(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(name="Streaming")])
    replaced = service.import_data({"data": [monthly(name="Only")], "mode": "replace"})
    backup_name = replaced["backup"]
    backups = service.list_backups()["items"]
    assert [item["name"] for item in backups] == [backup_name]
    assert backups[0]["subscriptions"] == 1

    restored = service.restore_backup(backup_name)
    assert restored["ok"] is True and restored["restored"] == backup_name
    assert [entry["name"] for entry in service.list_subscriptions()] == ["Streaming"]

    current = service.list_backups()["items"]
    assert len(current) == 2
    removed = service.delete_backup(current[0]["name"])
    assert removed == {"ok": True, "removed": current[0]["name"]}
    assert len(service.list_backups()["items"]) == 1

    with pytest.raises(PluginError) as bad_name:
        service.delete_backup("../secrets.json")
    assert bad_name.value.code == "bad_request"
    with pytest.raises(PluginError) as missing:
        service.restore_backup("subscriptions.backup-20000101-000000.json")
    assert missing.value.code == "not_found"

    for index in range(7):
        service.import_data({"data": [monthly(name=f"Round {index}")], "mode": "replace"})
    names = [item["name"] for item in service.list_backups()["items"]]
    assert len(names) == service.MAX_BACKUP_COPIES if hasattr(service, "MAX_BACKUP_COPIES") else 5
    assert len(names) == 5
    assert names[0].endswith("-7.json")


def test_trash_restore_collision_and_delete(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(name="Streaming")])
    original = service.list_subscriptions()[0]
    service.delete_subscription(original["id"])
    items = service.list_trash()["items"]
    assert len(items) == 1
    assert items[0]["deleted_at"].startswith("2026-12-15T10:00:00")
    assert items[0]["entry"]["name"] == "Streaming"
    trash_id = items[0]["trash_id"]

    restored = service.restore_trash(trash_id)
    assert restored["ok"] is True
    assert restored["entry"]["id"] == original["id"]
    assert service.list_trash()["items"] == []

    service.delete_subscription(original["id"])
    service.save_subscription(monthly(name="Streaming"))
    with pytest.raises(PluginError) as collision:
        service.restore_trash(service.list_trash()["items"][0]["trash_id"])
    assert collision.value.code == "subscription_exists"
    assert len(service.list_trash()["items"]) == 1

    trash_id = service.list_trash()["items"][0]["trash_id"]
    assert service.delete_trash(trash_id) == {"ok": True, "removed": trash_id}
    with pytest.raises(PluginError) as missing:
        service.delete_trash(trash_id)
    assert missing.value.code == "not_found"


def test_export_ics(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(name="Streaming")])
    body, media, filename = service.export("ics")
    assert media.startswith("text/calendar")
    assert filename == "subscriptions-2026-12-15.ics"
    text = body.decode("utf-8")
    assert "BEGIN:VCALENDAR" in text and "END:VCALENDAR" in text
    assert "SUMMARY:" in text and "Streaming" in text
    assert "RRULE:FREQ=MONTHLY;BYMONTHDAY=15" in text


def test_save_subscription_rejects_duplicate_names_but_allows_update(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(name="Streaming")])
    with pytest.raises(PluginError) as duplicate:
        service.save_subscription(monthly(name="streaming"))
    assert duplicate.value.code == "subscription_exists"
    assert duplicate.value.params["name"] == "streaming"

    entries = service.list_subscriptions()
    other = service.save_subscription(monthly(name="Cloud", day=20))
    with pytest.raises(PluginError) as rename:
        service.save_subscription({"id": other["id"], "name": "STREAMING"})
    assert rename.value.code == "subscription_exists"
    assert rename.value.params["name"] == "STREAMING"
    assert len(service.list_subscriptions()) == 2
    assert entries[0]["name"] == "Streaming"


def test_import_reports_specific_parse_errors_and_merge_renames_keep_names_unique(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch, [monthly(name="One"), monthly(name="Two", day=20)])
    with pytest.raises(PluginError) as invalid_json:
        service.import_data({"data": "{not json"})
    assert invalid_json.value.code == "import_invalid_json"
    with pytest.raises(PluginError) as invalid_shape:
        service.import_data({"data": {"subscriptions": "nope"}})
    assert invalid_shape.value.code == "import_invalid_shape"
    with pytest.raises(PluginError) as missing_name:
        service.import_data({"data": "amount,currency\n1,USD\n", "format": "csv"})
    assert missing_name.value.code == "import_invalid_csv"
    too_many = [
        {"name": f"Item {i}", "amount": 1, "currency": "USD", "period": "monthly", "day": 1}
        for i in range(5001)
    ]
    with pytest.raises(PluginError) as too_large:
        service.import_data({"data": "x" * 5_000_001})
    assert too_large.value.code == "import_too_large"
    assert too_large.value.params["limit"] == 5_000_000
    assert too_large.value.params["actual"] == 5_000_001
    with pytest.raises(PluginError) as too_many_error:
        service.import_data({"data": too_many})
    assert too_many_error.value.code == "import_too_many"
    assert too_many_error.value.params["limit"] == 5000

    entries = service.list_subscriptions()
    one = next(entry for entry in entries if entry["name"] == "One")
    result = service.import_data(
        {
            "data": [
                {
                    "id": one["id"],
                    "name": "two",
                    "amount": 2,
                    "currency": "USD",
                    "period": "monthly",
                    "day": 1,
                }
            ],
            "mode": "merge",
            "preview": True,
        }
    )
    assert result["ok"] is False
    assert result["errors"][0]["code"] == "subscription_exists"


def test_get_service_stops_previous_profile_auto_sync_worker(tmp_path, monkeypatch):
    import hermes_subscriptions.service as service_module

    created = []

    class FakeService:
        def __init__(self, data_dir, *, auto_sync_worker=False):
            self.data_dir = Path(data_dir)
            self.auto_sync_worker = auto_sync_worker
            self.stopped = False
            created.append(self)

        def stop_auto_sync_worker(self):
            self.stopped = True

    monkeypatch.setattr(service_module, "Service", FakeService)
    monkeypatch.setattr(service_module, "_SERVICE", None)
    first = service_module.get_service(tmp_path / "one")
    assert service_module.get_service(tmp_path / "one") is first
    second = service_module.get_service(tmp_path / "two")
    assert first.stopped is True
    assert second is not first
    assert second.auto_sync_worker is True
    monkeypatch.setattr(service_module, "_SERVICE", None)


def test_corrupt_config_is_quarantined_and_reported(tmp_path, monkeypatch):
    service = make_service(tmp_path, monkeypatch)
    (tmp_path / "data" / "config.json").write_text("{broken", encoding="utf-8")
    warnings = service.overview()["warnings"]
    assert {"code": "storage_corrupt", "params": {"file": "config"}} in warnings
    diagnostics = service.diagnostics()
    assert diagnostics["storage"]["config_error"] == "storage_corrupt"
