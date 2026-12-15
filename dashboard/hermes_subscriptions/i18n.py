"""Plugin-side localisation.

Locale catalogs live in the repository's top-level ``locales/`` folder so the
same files serve the Python agent half and the desktop half. Lookup falls back
per key: active locale → English → the key itself, so a partially translated
catalog never shows blanks.
"""

from __future__ import annotations

import json
from pathlib import Path

SUPPORTED_LOCALES: tuple[str, ...] = (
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

FALLBACK = "en"
_CACHE: dict[str, dict] = {}


def locales_dir() -> Path:
    return Path(__file__).resolve().parents[2] / "locales"


def catalog_path(locale: str) -> Path:
    return locales_dir() / f"{locale}.json"


def _read_catalog(locale: str) -> dict:
    try:
        with catalog_path(locale).open(encoding="utf-8") as handle:
            data = json.load(handle)
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def load_locale(locale: str) -> dict:
    """Return one catalog, reading it from disk at most once per process."""
    if locale not in _CACHE:
        _CACHE[locale] = _read_catalog(locale)
    return _CACHE[locale]


def load_locales() -> dict[str, dict]:
    return {locale: load_locale(locale) for locale in SUPPORTED_LOCALES}


def resolve(locale: str | None) -> str:
    """Map a UI locale (``pt-BR``, ``zh_Hant``) onto a supported catalog name."""
    if not locale or not isinstance(locale, str):
        return FALLBACK
    candidate = locale.strip().lower().replace("_", "-")
    if candidate in SUPPORTED_LOCALES:
        return candidate
    base = candidate.split("-", 1)[0]
    return base if base in SUPPORTED_LOCALES else FALLBACK


def _lookup(catalog: dict, key: str):
    node = catalog
    for part in key.split("."):
        if not isinstance(node, dict) or part not in node:
            return None
        node = node[part]
    return node


def _format(value: str, params: dict) -> str:
    if not params:
        return value
    try:
        return value.format(**params)
    except (KeyError, IndexError, ValueError):
        return value


def translate(key: str, locale: str = FALLBACK, /, **params) -> str:
    """Localised string for ``key``; unknown keys return the key unchanged.

    ``locale`` is positional-only so a catalog value may use ``{locale}`` as a
    formatting placeholder.
    """
    active = resolve(locale)
    value = _lookup(load_locale(active), key)
    if not isinstance(value, str) and active != FALLBACK:
        value = _lookup(load_locale(FALLBACK), key)
    if not isinstance(value, str):
        return key
    return _format(value, params)


def plural_form(locale: str, count) -> str:
    """CLDR-style plural category used to pick a catalog variant."""
    if isinstance(count, bool) or not isinstance(count, (int, float)):
        return "other"
    if isinstance(count, float) and not count.is_integer():
        return "other"
    number = abs(int(count))
    active = resolve(locale)
    if active in ("ja", "ko", "zh", "zh-hant"):
        return "other"
    if active in ("ru", "uk"):
        if number % 10 == 1 and number % 100 != 11:
            return "one"
        if 2 <= number % 10 <= 4 and not 12 <= number % 100 <= 14:
            return "few"
        return "many"
    return "one" if number == 1 else "other"


def t_plural(key: str, locale: str = FALLBACK, count=0, /, **params) -> str:
    """Translate a key whose catalog value holds ``one/few/many/other`` forms."""
    form = plural_form(locale, count)
    params.setdefault("count", count)
    for candidate in (form, "other", "one"):
        value = translate(f"{key}.{candidate}", locale, **params)
        if value != f"{key}.{candidate}":
            return value
    return key
