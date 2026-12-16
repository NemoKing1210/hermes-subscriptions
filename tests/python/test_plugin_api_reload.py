import sys
import types

import plugin_api

PACKAGE = "hermes_subscriptions"


def _snapshot():
    return {
        name: module
        for name, module in list(sys.modules.items())
        if name == PACKAGE or name.startswith(PACKAGE + ".")
    }


def _restore(snapshot):
    for name in [name for name in list(sys.modules) if name == PACKAGE or name.startswith(PACKAGE + ".")]:
        sys.modules.pop(name, None)
    sys.modules.update(snapshot)


def _fake_package(tmp_path, stamp=None):
    package_dir = tmp_path / "hermes_subscriptions"
    package_dir.mkdir()
    (package_dir / "__init__.py").write_text("VALUE = 2\n", encoding="utf-8")
    nested = package_dir / "integrations"
    nested.mkdir()
    (nested / "provider.py").write_text("VALUE = 2\n", encoding="utf-8")
    package = types.ModuleType(PACKAGE)
    package.__file__ = str(package_dir / "__init__.py")
    if stamp is not None:
        package.SOURCE_STAMP = stamp
    return package_dir, package


def test_drop_stale_package_removes_modules_when_stamp_is_missing(tmp_path):
    package_dir, package = _fake_package(tmp_path)
    child = types.ModuleType(PACKAGE + ".integrations.provider")
    snapshot = _snapshot()
    try:
        sys.modules[PACKAGE] = package
        sys.modules[PACKAGE + ".integrations.provider"] = child
        plugin_api._drop_stale_package(package_dir)
        assert PACKAGE not in sys.modules
        assert PACKAGE + ".integrations.provider" not in sys.modules
    finally:
        _restore(snapshot)


def test_drop_stale_package_removes_modules_when_sources_changed(tmp_path):
    package_dir, package = _fake_package(tmp_path, stamp="old-stamp")
    child = types.ModuleType(PACKAGE + ".integrations.provider")
    snapshot = _snapshot()
    try:
        sys.modules[PACKAGE] = package
        sys.modules[PACKAGE + ".integrations.provider"] = child
        plugin_api._drop_stale_package(package_dir)
        assert PACKAGE not in sys.modules
        assert PACKAGE + ".integrations.provider" not in sys.modules
    finally:
        _restore(snapshot)


def test_drop_stale_package_keeps_modules_when_stamp_matches(tmp_path):
    package_dir, _package = _fake_package(tmp_path)
    stamp = plugin_api._package_source_stamp(package_dir)
    package = types.ModuleType(PACKAGE)
    package.__file__ = str(package_dir / "__init__.py")
    package.SOURCE_STAMP = stamp
    child = types.ModuleType(PACKAGE + ".integrations.provider")
    snapshot = _snapshot()
    try:
        sys.modules[PACKAGE] = package
        sys.modules[PACKAGE + ".integrations.provider"] = child
        plugin_api._drop_stale_package(package_dir)
        assert sys.modules[PACKAGE] is package
        assert sys.modules[PACKAGE + ".integrations.provider"] is child
    finally:
        _restore(snapshot)


def test_package_stamp_matches_plugin_api_algorithm():
    from hermes_subscriptions import SOURCE_STAMP

    assert SOURCE_STAMP == plugin_api._package_source_stamp(plugin_api._PACKAGE_DIR)
