from hermes_subscriptions import errors
from hermes_subscriptions.errors import PluginError, error


def test_error_payload_shape():
    exc = error("subscription_not_found", status=404, id="x")
    assert isinstance(exc, PluginError)
    assert exc.status == 404
    assert exc.code == "subscription_not_found"
    assert exc.params == {"id": "x"}
    assert exc.to_payload() == {
        "code": "subscription_not_found",
        "params": {"id": "x"},
        "detail": "Subscription not found",
    }


def test_unknown_code_uses_generic_detail():
    exc = error("no_such_code", status=500)
    assert exc.detail == errors.DETAILS["unknown"]
    assert exc.to_payload()["code"] == "no_such_code"


def test_expected_error_codes_exist():
    for code in (
        "bad_request",
        "subscription_not_found",
        "invalid_name",
        "invalid_amount",
        "invalid_currency",
        "invalid_period",
        "invalid_day",
        "invalid_month",
        "invalid_weekday",
        "invalid_date",
        "invalid_remind_days",
        "google_bad_client",
        "google_bad_token",
        "google_token_missing_client",
        "google_auth_expired",
        "google_auth_failed",
        "google_scope_missing",
        "google_rate_limited",
        "google_unavailable",
        "import_review_required",
        "conflict_stale",
        "invalid_time",
        "invalid_target",
        "telegram_unavailable",
        "telegram_failed",
        "network_error",
        "unknown",
    ):
        assert code in errors.DETAILS, code
