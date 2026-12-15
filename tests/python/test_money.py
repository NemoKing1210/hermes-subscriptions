from hermes_subscriptions.money import (
    base_total,
    normalize_currency,
    rate_for,
    sum_by_currency,
    to_base,
)


def test_currency_aliases():
    assert normalize_currency("₽") == "RUB"
    assert normalize_currency("$") == "USD"
    assert normalize_currency("евро") == "EUR"
    assert normalize_currency("gbp") == "GBP"
    assert normalize_currency("???", default="EUR") == "EUR"


def test_rate_and_conversion_to_base():
    rates = {"USD": 2.0, "EUR": 3.0}
    assert rate_for("RUB", "RUB", rates) == 1.0
    assert rate_for("USD", "RUB", rates) == 2.0
    assert rate_for("JPY", "RUB", rates) is None
    assert to_base(10, "USD", "RUB", rates) == 20.0
    assert to_base(10, "RUB", "RUB", rates) == 10.0
    assert to_base(10, "JPY", "RUB", rates) is None
    assert to_base(None, "USD", "RUB", rates) is None


def test_sum_by_currency_skips_missing_and_normalizes():
    totals = sum_by_currency([(10, "usd"), (5.556, "USD"), (None, "EUR"), ("bad", "EUR"), (3, "₽")])
    assert totals == {"USD": 15.56, "RUB": 3}


def test_base_total_complete_and_missing():
    rates = {"USD": 2.0, "EUR": 3.0}
    complete = base_total({"USD": 10, "EUR": 5}, "RUB", rates)
    assert complete == {"value": 35.0, "complete": True, "missing": []}
    partial = base_total({"USD": 10, "JPY": 100}, "RUB", rates)
    assert partial["value"] == 20.0
    assert partial["complete"] is False
    assert partial["missing"] == ["JPY"]


def test_base_total_empty():
    assert base_total({}, "RUB", {}) == {"value": 0.0, "complete": True, "missing": []}
    assert base_total({"USD": 0}, "RUB", {}) == {"value": 0.0, "complete": True, "missing": []}
