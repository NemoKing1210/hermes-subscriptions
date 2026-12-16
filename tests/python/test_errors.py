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


def test_additional_error_codes_exist_in_details():
    for code in (
        "storage_error",
        "import_invalid_json",
        "import_invalid_csv",
        "import_too_large",
        "import_too_many",
        "import_invalid_shape",
        "google_auth_cancelled",
    ):
        assert code in errors.DETAILS, code


def test_localized_message_formats_fields_and_reason():
    message = errors.localized_message("validation_error", {"field": "name"}, "en")
    assert message == "Check the “Name” field."
    assert errors.localized_message("validation_error", {"field": "name"}, "ru") != message
    not_found = errors.localized_message("subscription_not_found", {"query": "Stream"}, "en")
    assert not_found == "No subscription matches “Stream”."
    failed = errors.localized_message("telegram_failed", {"reason": "missing cron"}, "en")
    assert failed == "Could not send or schedule Telegram notifications. (missing cron)"
    plain = errors.localized_message("unknown", {}, "en")
    assert plain == "Something went wrong."
