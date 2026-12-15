import io
import json
import urllib.error
import urllib.parse

import pytest

from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.http import HttpClient, HttpResponse


class FakeResponse:
    def __init__(self, status=200, body=b"", headers=None):
        self.status = status
        self._body = body
        self.headers = headers or {}

    def read(self, amount=-1):
        if amount is None or amount < 0:
            return self._body
        return self._body[:amount]

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class FakeOpener:
    def __init__(self, *responses):
        self.responses = list(responses)
        self.requests = []

    def open(self, req, timeout=None):
        self.requests.append((req, timeout))
        result = self.responses.pop(0)
        if isinstance(result, Exception):
            raise result
        return result


def test_request_json_get_and_parse():
    opener = FakeOpener(FakeResponse(body=b'{"ok": true}'))
    client = HttpClient(opener=opener, timeout=7)
    response = client.request("GET", "https://example.com/x", headers={"Accept": "application/json"})
    assert response.status == 200
    assert response.json() == {"ok": True}
    req, timeout = opener.requests[0]
    assert req.full_url == "https://example.com/x"
    assert req.get_method() == "GET"
    assert timeout == 7


def test_request_json_body_and_form_body():
    opener = FakeOpener(FakeResponse(body=b"{}"), FakeResponse(body=b"{}"))
    client = HttpClient(opener=opener)
    client.request("POST", "https://example.com/json", json_body={"a": 1})
    req = opener.requests[0][0]
    assert json.loads(req.data.decode("utf-8")) == {"a": 1}
    assert "application/json" in str(req.headers).lower()
    assert "application/json" in req.get_header("Content-type").lower()

    client.request("POST", "https://example.com/form", form={"grant_type": "refresh_token", "x": "a b"})
    req = opener.requests[1][0]
    assert urllib.parse.parse_qs(req.data.decode("utf-8")) == {
        "grant_type": ["refresh_token"],
        "x": ["a b"],
    }
    assert "application/x-www-form-urlencoded" in req.get_header("Content-type").lower()


def test_http_error_returns_response_with_status_and_body():
    headers = {"Retry-After": "3"}
    http_error = urllib.error.HTTPError(
        "https://example.com", 429, "Too Many", headers, io.BytesIO(b'{"error":"rate"}')
    )
    opener = FakeOpener(http_error)
    client = HttpClient(opener=opener)
    response = client.request("GET", "https://example.com")
    assert isinstance(response, HttpResponse)
    assert response.status == 429
    assert response.json() == {"error": "rate"}
    assert response.headers.get("retry-after") == "3"


def test_network_error_maps_to_plugin_error():
    opener = FakeOpener(urllib.error.URLError("offline"))
    client = HttpClient(opener=opener)
    with pytest.raises(PluginError) as caught:
        client.request("GET", "https://example.com")
    assert caught.value.code == "network_error"
    assert caught.value.status == 502


def test_timeout_maps_to_network_error():
    opener = FakeOpener(TimeoutError("slow"))
    client = HttpClient(opener=opener)
    with pytest.raises(PluginError) as caught:
        client.request("GET", "https://example.com")
    assert caught.value.code == "network_error"


def test_oversized_response_is_rejected():
    opener = FakeOpener(FakeResponse(body=b'{"long":"0123456789"}'))
    client = HttpClient(opener=opener, max_bytes=5)
    with pytest.raises(PluginError) as caught:
        client.request("GET", "https://example.com")
    assert caught.value.code == "response_too_large"
    assert caught.value.status == 502


def test_empty_body_json_is_none():
    response = HttpResponse(status=204, headers={}, body=b"")
    assert response.json() is None
