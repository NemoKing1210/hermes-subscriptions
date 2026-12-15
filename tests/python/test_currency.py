import json

from hermes_subscriptions.currency import RatesService, resolve_base_currency
from hermes_subscriptions.errors import PluginError
from hermes_subscriptions.http import HttpResponse


class FakeHttp:
    def __init__(self, *results):
        self.results = list(results)
        self.calls = []

    def request(self, method, url, **kwargs):
        self.calls.append((method, url, kwargs))
        result = self.results.pop(0)
        if isinstance(result, Exception):
            raise result
        return result


def json_response(payload, status=200):
    return HttpResponse(status=status, headers={}, body=json.dumps(payload).encode("utf-8"))


def payload(usd=0.01, eur=0.02, rub=1.0, date="Mon, 15 Dec 2026 00:00:00 +0000"):
    return {
        "result": "success",
        "time_last_update_utc": date,
        "rates": {"USD": usd, "EUR": eur, "RUB": rub},
    }


def test_resolve_base_currency():
    assert resolve_base_currency("auto", "ru") == "RUB"
    assert resolve_base_currency("auto", "uk-UA") == "UAH"
    assert resolve_base_currency("auto", "de") == "EUR"
    assert resolve_base_currency("auto", "pt-BR") == "EUR"
    assert resolve_base_currency("auto", "zh-Hant") == "CNY"
    assert resolve_base_currency("auto", "en") == "USD"
    assert resolve_base_currency("auto", None) == "USD"
    assert resolve_base_currency("gbp", "ru") == "GBP"
    assert resolve_base_currency("", "ru") == "RUB"


def test_fresh_cache_skips_http(tmp_path):
    cache = tmp_path / "rates.json"
    cache.write_text(
        json.dumps(
            {
                "RUB": {
                    "fetched_at": 1000.0,
                    "date": "2026-12-15",
                    "rates": {"USD": 100.0, "RUB": 1.0},
                }
            }
        ),
        encoding="utf-8",
    )
    http = FakeHttp()
    service = RatesService(http, cache, now_fn=lambda: 1500.0)
    result = service.get_rates("RUB")
    assert result["base"] == "RUB"
    assert result["date"] == "2026-12-15"
    assert result["source"] == "open.er-api.com"
    assert result["rates"] == {"USD": 100.0, "RUB": 1.0}
    assert result["error"] is None
    assert result["stale"] is False
    assert http.calls == []


def test_expired_cache_fetches_and_writes_inverted_rates(tmp_path):
    cache = tmp_path / "rates.json"
    cache.write_text(
        json.dumps({"RUB": {"fetched_at": 1000.0, "date": "2026-12-14", "rates": {"USD": 1.0}}}),
        encoding="utf-8",
    )
    http = FakeHttp(json_response(payload(usd=0.01, eur=0.02, rub=1.0)))
    service = RatesService(http, cache, now_fn=lambda: 1000.0 + 43201)
    result = service.get_rates("RUB")
    assert result["error"] is None
    assert result["stale"] is False
    assert result["date"] == "2026-12-15"
    assert result["rates"]["USD"] == 100.0
    assert result["rates"]["EUR"] == 50.0
    assert len(http.calls) == 1
    assert http.calls[0][1] == "https://open.er-api.com/v6/latest/RUB"
    stored = json.loads(cache.read_text(encoding="utf-8"))
    assert "RUB" in stored
    assert stored["RUB"]["fetched_at"] == 1000.0 + 43201
    assert stored["RUB"]["rates"]["USD"] == 100.0


def test_failure_returns_stale_cache(tmp_path):
    cache = tmp_path / "rates.json"
    cache.write_text(
        json.dumps({"RUB": {"fetched_at": 1.0, "date": "2026-12-01", "rates": {"USD": 90.0}}}),
        encoding="utf-8",
    )
    http = FakeHttp(PluginError("network_error", status=502))
    service = RatesService(http, cache, now_fn=lambda: 1_000_000.0)
    result = service.get_rates("RUB")
    assert result["stale"] is True
    assert result["error"]
    assert result["rates"] == {"USD": 90.0}
    assert result["date"] == "2026-12-01"


def test_failure_without_cache_returns_empty_rates(tmp_path):
    http = FakeHttp(json_response({"result": "error", "error-type": "x"}))
    service = RatesService(http, tmp_path / "rates.json", now_fn=lambda: 10.0)
    result = service.get_rates("RUB")
    assert result["rates"] == {}
    assert result["error"]
    assert result["stale"] is False
    assert result["base"] == "RUB"


def test_different_bases_keep_separate_cache_entries(tmp_path):
    cache = tmp_path / "rates.json"
    http = FakeHttp(json_response(payload()), json_response(payload(usd=1.0, eur=0.5, rub=0.2)))
    clock = [1000.0]
    service = RatesService(http, cache, now_fn=lambda: clock[0])
    service.get_rates("RUB")
    service.get_rates("USD")
    stored = json.loads(cache.read_text(encoding="utf-8"))
    assert set(stored) == {"RUB", "USD"}
    assert stored["USD"]["rates"]["RUB"] == 5.0
    assert len(http.calls) == 2
    clock[0] = 1100.0
    again = service.get_rates("RUB")
    assert again["date"] == "2026-12-15"
    assert len(http.calls) == 2
