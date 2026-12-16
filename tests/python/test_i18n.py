import json

from hermes_subscriptions import errors, i18n


def write_catalog(directory, locale, data):
    (directory / f"{locale}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


def test_supported_locales_exact():
    assert i18n.SUPPORTED_LOCALES == (
        "en",
        "ru",
        "es",
        "pt",
        "de",
        "fr",
        "it",
        "uk",
        "tr",
        "zh",
        "zh-hant",
        "ja",
        "ko",
        "ar",
    )
    assert i18n.FALLBACK == "en"


def test_resolve_locale_variants():
    assert i18n.resolve("pt-BR") == "pt"
    assert i18n.resolve("zh_Hant") == "zh-hant"
    assert i18n.resolve("fr-FR") == "fr"
    assert i18n.resolve("ru") == "ru"
    assert i18n.resolve("xx-YY") == "en"
    assert i18n.resolve(None) == "en"
    assert i18n.resolve("") == "en"


def test_translate_fallback_and_placeholders(tmp_path, monkeypatch):
    write_catalog(
        tmp_path,
        "en",
        {
            "hello": "Hello, {name}!",
            "only_en": "English only",
            "chat": {"lang_set": "Language set to {locale}."},
            "missing": {"param": "Value {value}"},
        },
    )
    write_catalog(tmp_path, "ru", {"hello": "Привет, {name}!", "chat": {"lang_set": "Язык: {locale}"}})
    monkeypatch.setattr(i18n, "locales_dir", lambda: tmp_path)
    i18n._CACHE.clear()

    assert i18n.translate("hello", "ru", name="Аня") == "Привет, Аня!"
    assert i18n.translate("hello", "en", name="Ann") == "Hello, Ann!"
    assert i18n.translate("only_en", "ru") == "English only"
    assert i18n.translate("chat.lang_set", "ru", locale="ru") == "Язык: ru"
    assert i18n.translate("chat.lang_set", "en", locale="de") == "Language set to de."
    assert i18n.translate("missing.param", "en") == "Value {value}"
    assert i18n.translate("no.such.key", "ru") == "no.such.key"
    assert set(i18n.load_locales()) == set(i18n.SUPPORTED_LOCALES)
    i18n._CACHE.clear()


def test_plural_form_rules():
    assert i18n.plural_form("en", 1) == "one"
    assert i18n.plural_form("en", 2) == "other"
    assert i18n.plural_form("ru", 1) == "one"
    assert i18n.plural_form("ru", 2) == "few"
    assert i18n.plural_form("ru", 5) == "many"
    assert i18n.plural_form("ru", 11) == "many"
    assert i18n.plural_form("ru", 21) == "one"
    assert i18n.plural_form("ru", 22) == "few"
    assert i18n.plural_form("uk", 2) == "few"
    assert i18n.plural_form("ja", 1) == "other"
    assert i18n.plural_form("zh", 2) == "other"
    assert i18n.plural_form("en", 1.5) == "other"
    assert i18n.plural_form("en", True) == "other"


def test_t_plural_picks_categories(tmp_path, monkeypatch):
    write_catalog(
        tmp_path,
        "en",
        {"items": {"count": {"one": "{count} item", "other": "{count} items"}}},
    )
    write_catalog(
        tmp_path,
        "ru",
        {
            "items": {
                "count": {
                    "one": "{count} предмет",
                    "few": "{count} предмета",
                    "many": "{count} предметов",
                    "other": "{count} предмета",
                }
            }
        },
    )
    monkeypatch.setattr(i18n, "locales_dir", lambda: tmp_path)
    i18n._CACHE.clear()
    assert i18n.t_plural("items.count", "en", 1) == "1 item"
    assert i18n.t_plural("items.count", "en", 3) == "3 items"
    assert i18n.t_plural("items.count", "ru", 1) == "1 предмет"
    assert i18n.t_plural("items.count", "ru", 3) == "3 предмета"
    assert i18n.t_plural("items.count", "ru", 5) == "5 предметов"
    i18n._CACHE.clear()


def test_real_english_catalog_has_all_error_codes_and_initial_keys():
    i18n._CACHE.clear()
    catalog = i18n.load_locale("en")
    for code in errors.DETAILS:
        assert code in catalog.get("errors", {}), code
        assert catalog["errors"][code]
    for warning in ("missing_amount",):
        assert warning in catalog["warnings"]
    for key in (
        "settings_general",
        "settings_notifications",
        "settings_calendars",
        "settings_data",
        "settings_about",
        "notify_test_message",
    ):
        assert catalog.get(key)
    for period in ("monthly", "quarterly", "yearly", "weekly", "once"):
        assert period in catalog["periods"]
        assert period in catalog["periods_short"]
    for month in range(1, 13):
        assert str(month) in catalog["months"]
    for key in (
        "summary",
        "not_configured",
        "status_ok",
        "status_sync",
        "upcoming_header",
        "month_header",
        "year_line",
        "rate_line",
        "empty",
        "more",
        "lang_set",
        "lang_unsupported",
        "search_header",
        "sync_started",
        "sync_none",
        "conflicts",
    ):
        assert key in catalog["chat"], key
