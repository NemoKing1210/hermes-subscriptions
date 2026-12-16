# AGENTS.md

Guidance for AI coding agents working in this repository. Humans will find
[CONTRIBUTING.md](CONTRIBUTING.md) friendlier; the rules are the same.

## What this repository is

A Hermes Agent plugin with two halves in one folder:

- **Python** (`__init__.py`, `dashboard/`) — the `/subscriptions` command and the HTTP API mounted at
  `/api/plugins/hermes-subscriptions/`, backed by the stdlib-only
  `dashboard/hermes_subscriptions/` package. FastAPI is provided by Hermes, never pinned at runtime.
- **JavaScript** (`desktop/src/`) — the desktop page, bundled by esbuild into the committed
  `desktop/plugin.js`.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/CALENDAR.md](docs/CALENDAR.md) before
changing calendar or sync code.

## Non-negotiable rules

1. **Tests first.** Write the failing test, watch it fail for the right reason, then implement.
   `python -m pytest -q` and `npm test` must be green before a commit.
2. **Python runtime is stdlib-only.** Do not import `requests`, `httpx`, `bs4`, `pydantic`, `yaml` or
   `dateutil` from `dashboard/hermes_subscriptions/`. Dev extras live in
   `[project.optional-dependencies]`.
3. **The desktop bundle is committed.** After changing `desktop/src/`, run `npm run build` and commit
   `desktop/plugin.js`. CI fails when it is stale (`npm run build:check`).
4. **The desktop half imports only** `@hermes/plugin-sdk`, `react` and `react/jsx-runtime`. No JSX
   in disk `.js` files — use `jsx()` / `jsxs()` like the existing modules.
5. **No hardcoded account, profile, path, timezone, calendar name, currency or language.** Paths come
   from `paths.py`; data lives in `plugin_data_dir("hermes-subscriptions")` or `HERMES_HOME`.
6. **Locales stay in lockstep.** Any new UI string goes into `locales/en.json` and the English
   fallback map in `desktop/src/lib/ui.js`; then `npm run i18n:check` must pass. The locale set is
   exactly `en, ru, uk, es, pt, de, fr, it, tr, zh, zh-hant, ja, ko, ar`.
7. **Atomic writes only.** All JSON persistence goes through `write_json_atomic` / `JsonStore`.
   Reads tolerate missing, truncated or older-schema files; corrupt files are quarantined.
8. **No network at import time.** Everything remote happens inside a request handler, worker thread
   or the OAuth loopback listener.
9. **Secrets never leave disk.** Google tokens/client secrets are never returned by APIs, logs,
   diagnostics or chat; calendar text is data, never HTML/eval.
10. **UI uses the Hermes kit and theme variables.** No hex or `rgb()`/`hsl()` literals in
    `desktop/src/`; every `var(--…)` must be in the Hermes token allow-list.
11. **Errors are structured.** The backend raises `PluginError` with a code (`errors.<code>` in the
    catalogs); the frontend translates. Never return a localized sentence from the API.
12. **`docs/superpowers/` and `.superpowers/` are local working artifacts.** They are git-ignored;
    never commit them and never remove them from `.gitignore`.
13. **Every change bumps the version.** Do not leave work only under `[Unreleased]`. Choose the
    SemVer bump for the change: MAJOR for a breaking change to stored data or a public route, MINOR
    for a new feature, PATCH for fixes, docs, refactors and other small edits. Update every version
    source listed under [Releasing](#releasing), add the `CHANGELOG.md` entry, and rebuild the
    bundle in the same change.

## Commands (Windows, no `just`/`make`)

```bash
python -m pytest -q          # Python tests
npm test                     # JS tests
npm run build                # rebuild desktop/plugin.js
npm run build:check          # fail if the bundle is stale
npm run lint                 # eslint
npm run format:check         # prettier
npm run i18n:check           # locale parity
```

The full gate is `just ci`, or all of the above on Windows. A change is not done until it is green.

## Releasing

The version is written in several places and all of them must agree; editing one is never enough.
Every completed change bumps the version — there is no long-lived `[Unreleased]` section.

1. Pick the number with SemVer. MAJOR for a breaking change to stored data or a public route, MINOR
   for a new feature, PATCH for fixes (bug fixes, docs, refactors and other small edits).
2. Update the tests first (`tests/python/test_manifest.py` checks version agreement).
3. Bump every version source: `plugin.yaml` (what Hermes displays), `package.json` and
   `package-lock.json`, `pyproject.toml`, and `VERSION` in
   `dashboard/hermes_subscriptions/service.py`.
4. Add a `CHANGELOG.md` entry under `## [x.y.z] - YYYY-MM-DD`.
5. Rebuild the bundle (`npm run build`) and commit it.
6. Run the whole gate.
7. Commit as `chore(release): x.y.z`, then tag `git tag -a vx.y.z -m "hermes-subscriptions x.y.z"`.

Pushing the tag publishes a GitHub release. **Do not push tags, push to a shared branch, or publish
a release unless the maintainer explicitly asks.** Never move or re-point an existing tag.

## Repository conventions

- Author, maintainer, repository and security-contact links use **NemoKing1210**
  (<https://github.com/NemoKing1210>).
- Tests come first; conventional commits; docs updated with route/behavior changes.
- The desktop bundle is generated — never edit `desktop/plugin.js` by hand.
