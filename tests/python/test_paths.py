from hermes_subscriptions import paths


def test_data_paths_follow_hermes_home(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_HOME", str(tmp_path))
    root = tmp_path / "plugin-data" / "hermes-subscriptions"
    assert paths.data_dir() == root
    assert paths.data_dir().is_dir()
    assert paths.subscriptions_path() == root / "subscriptions.json"
    assert paths.config_path() == root / "config.json"
    assert paths.state_path() == root / "state.json"
    assert paths.rates_path() == root / "cache" / "rates.json"
    assert paths.google_dir() == root / "integrations" / "google"
    assert paths.google_dir().is_dir()
    assert paths.google_credentials_path() == root / "integrations" / "google" / "credentials.json"
    assert paths.google_settings_path() == root / "integrations" / "google" / "settings.json"
    assert paths.google_state_path() == root / "integrations" / "google" / "state.json"
    assert (
        paths.legacy_subscriptions_path() == tmp_path / "workspace" / "subscriptions" / "subscriptions.json"
    )


def test_plugin_id_is_stable():
    assert paths.PLUGIN_ID == "hermes-subscriptions"
