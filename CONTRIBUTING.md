# Contributing to hermes-subscriptions

Thanks for helping. Bug reports, translations, documentation and new calendar providers are all
welcome.

## Setup

Requirements: Python 3.11+, Node 20+, npm, and optionally [`just`](https://github.com/casey/just).

```bash
python -m pip install -e ".[dev]"
npm ci
```

## Checks

```bash
python -m pytest -q         # Python tests (stdlib runtime, FastAPI dev-only)
npm test                    # JavaScript tests (node:test)
npm run build               # rebuild desktop/plugin.js (committed artifact)
npm run build:check         # fail if the bundle is stale
npm run lint                # ESLint
npm run format:check        # Prettier
npm run i18n:check          # locale key/placeholder parity
```

If you have `just`, `just ci` runs the same gate. A change is not done until the whole gate is
green.

## Project layout

- `__init__.py`, `dashboard/` — Python half: `/subscriptions` command and FastAPI router over the
  stdlib-only `dashboard/hermes_subscriptions/` package.
- `desktop/src/` — desktop sources bundled by esbuild into the committed `desktop/plugin.js`. Change
  the sources, run `npm run build`, and commit both; never edit the bundle by hand.
- `locales/*.json` — fourteen catalogs kept in lockstep; new strings go into `locales/en.json` and
  `desktop/src/lib/ui.js` fallback map.
- `docs/` — architecture, API, calendar specification, i18n, development.

Read [AGENTS.md](AGENTS.md) for the non-negotiable rules and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
before editing either half.

## Conventions

- Tests first: write the failing test, watch it fail for the right reason, then implement.
- Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`), one topic per commit, explain why in the
  body when the change is not obvious.
- Runtime Python stays standard-library only; do not add runtime dependencies.
- Desktop sources import only `@hermes/plugin-sdk`, `react`, `react/jsx-runtime`; no JSX syntax in
  `.js` files (use `jsx`/`jsxs`), no colour literals — use Hermes theme variables.
- All JSON writes are atomic; reads tolerate missing or corrupt files.
- Backend errors are structured codes (`PluginError`), never localized sentences.
- Do not commit `docs/superpowers/`, `superpowers/`, `.superpowers/`, tokens, credentials or
  `plugin-data`.

## Adding a locale

The locale set is fixed to the 14 languages Hermes can select: `en, ru, uk, es, pt, de, fr, it, tr,
zh, zh-hant, ja, ko, ar`. Translation updates:

1. Edit the target `locales/<code>.json`, keeping the same key set and `{placeholders}` as
   `locales/en.json` (do not translate brand names such as Hermes, Google, OAuth, JSON, CSV).
2. Keep all four plural categories under `labels.days_overdue` and `labels.days_in`; languages that
   inflect less repeat the appropriate form.
3. Run `npm run i18n:check` and `npm test`.

Changing the language set itself requires a design discussion.

## Adding a calendar provider

Implement the `CalendarProvider` protocol in `dashboard/hermes_subscriptions/integrations/base.py`
inside a new provider package, map its events to a canonical snapshot, and reuse the provider-neutral
three-way merge planner and sync executor in `integrations/engine.py`. Add the provider to the
registry and expose its status/routes alongside Google. Keep credentials out of API responses and
diagnostics.

## Pull request checklist

- [ ] Failing test added first and now passing
- [ ] `python -m pytest -q` green
- [ ] `npm test`, `npm run lint`, `npm run format:check` green
- [ ] `npm run build` run and `desktop/plugin.js` committed when desktop sources changed
- [ ] Locales updated and `npm run i18n:check` green
- [ ] Docs updated when routes, settings, markers or behavior change
