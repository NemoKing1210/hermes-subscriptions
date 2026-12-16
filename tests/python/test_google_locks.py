from hermes_subscriptions.integrations.engine import SyncStateStore
from hermes_subscriptions.integrations.google.oauth import GoogleOAuth


class DummyHttp:
    pass


def test_google_credentials_and_state_use_lock_files(tmp_path):
    oauth = GoogleOAuth(tmp_path / "credentials.json", DummyHttp())
    oauth.save({"client_id": "a", "client_secret": "b"})
    assert (tmp_path / "credentials.json.lock").is_file()

    state = SyncStateStore(tmp_path / "state.json")
    state.save({"links": {}})
    assert (tmp_path / "state.json.lock").is_file()
