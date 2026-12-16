import importlib.util
import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
FRAMEWORK_PY = ROOT / "node_modules" / "@nemoking" / "hermes-plugin-preview" / "src" / "python"
if str(FRAMEWORK_PY) not in sys.path:
    sys.path.insert(0, str(FRAMEWORK_PY))

from hermes_preview.adapter import BackendContext
from hermes_preview.responses import FileResponse

from hermes_subscriptions.errors import PluginError


def load_adapter():
    path = ROOT / "preview" / "backend.py"
    spec = importlib.util.spec_from_file_location("preview_backend_adapter", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def make_backend(tmp_path):
    dataset = json.loads((ROOT / "preview" / "scenarios.json").read_text(encoding="utf-8"))
    context = BackendContext(
        plugin_root=ROOT,
        preview_dir=ROOT / "preview",
        data_dir=tmp_path / "data",
        prefix="/api/plugins/hermes-subscriptions",
        dataset=dataset,
    )
    return load_adapter().create_backend(context)


def test_demo_health_overview_and_reset_scenarios(tmp_path):
    backend = make_backend(tmp_path)
    assert backend.reset("demo") == "demo"

    health = backend.handle("GET", "/health", {}, None)
    assert health["subscriptions"] == 11
    assert health["frozen"] == 1
    assert health["connected"] is True
    assert health["conflicts"] == 0

    overview = backend.handle("GET", "/overview", {"days": ["30"], "months": ["12"]}, None)
    assert overview["base_currency"] == "USD"
    assert len(overview["entries"]) == 11
    assert len(overview["timeline"]) == 12
    assert "integration" in overview

    items = backend.handle("GET", "/subscriptions", {}, None)
    assert len(items["items"]) == 11

    assert backend.reset("frozen") == "frozen"
    frozen = backend.handle("GET", "/overview", {}, None)
    assert any(warning["code"] == "missing_amount" for warning in frozen["warnings"])
    assert "JPY" in frozen["month"]["total"]["missing"]

    assert backend.reset("empty") == "empty"
    empty = backend.handle("GET", "/overview", {}, None)
    assert empty["entries"] == []
    google = backend.handle("GET", "/integrations/google", {}, None)
    assert google["connected"] is False
    assert google["state"] == "not_configured"

    assert backend.reset("calendar") == "calendar"
    calendar_google = backend.handle("GET", "/integrations/google", {}, None)
    assert calendar_google["connected"] is True
    assert calendar_google["conflicts_count"] == 2
    assert calendar_google["needs_import_review"] is True
    preview = backend.handle("POST", "/integrations/google/import/preview", {}, {})
    assert preview["total"] == 2
    preview_all = backend.handle(
        "POST", "/integrations/google/import/preview", {}, {"includeUnmarked": True}
    )
    assert preview_all["total"] == 3

    assert backend.reset("does-not-exist") == "demo"


def test_export_returns_file_response_and_errors_are_structured(tmp_path):
    backend = make_backend(tmp_path)
    backend.reset("demo")

    exported = backend.handle("GET", "/export", {"format": ["json"]}, None)
    assert isinstance(exported, FileResponse)
    assert exported.content_type == "application/json"
    assert exported.filename.endswith(".json")
    payload = json.loads(exported.content.decode("utf-8"))
    assert len(payload["subscriptions"]) == 11

    csv_export = backend.handle("GET", "/export", {"format": ["csv"]}, None)
    assert isinstance(csv_export, FileResponse)
    assert csv_export.content_type.startswith("text/csv")
    assert csv_export.content.startswith(b"id,name,amount,currency")

    with pytest.raises(PluginError) as missing:
        backend.handle("GET", "/does-not-exist", {}, None)
    assert missing.value.code == "not_found"
    assert missing.value.status == 404

    with pytest.raises(PluginError) as bad_format:
        backend.handle("GET", "/export", {"format": ["pdf"]}, None)
    assert bad_format.value.code == "bad_request"
    assert bad_format.value.status == 400
