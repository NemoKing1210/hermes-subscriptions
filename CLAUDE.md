# CLAUDE.md

Project instructions for Claude Code. [AGENTS.md](AGENTS.md) holds the binding rules and this file
does not repeat them — read it first, then [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before
touching either half of the plugin.

## Orientation

- `__init__.py` + `dashboard/` — the Python half: `/subscriptions` chat command and the FastAPI
  router. Runtime code in `dashboard/hermes_subscriptions/` is **stdlib-only**; Google Calendar and
  exchange rates use `urllib`.
- `desktop/src/` — the desktop page, bundled by esbuild into the committed `desktop/plugin.js`.
  Change the sources, run the build, commit the bundle; never edit the bundle by hand.
- `locales/*.json` — fourteen catalogs kept in lockstep; new strings also go into the English
  fallback map in `desktop/src/lib/ui.js`.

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

A change is not done until all of the above are green.

## Repository conventions

- Author, maintainer, repository and security-contact links use **NemoKing1210**
  (<https://github.com/NemoKing1210>).
- `docs/superpowers/` and `.superpowers/` are local working artifacts and are git-ignored. Never
  commit them; never remove them from `.gitignore`.
- Tests come first: write the failing test, watch it fail for the right reason, then implement.
- Do not push tags, shared branches or publish releases unless the maintainer explicitly asks.
