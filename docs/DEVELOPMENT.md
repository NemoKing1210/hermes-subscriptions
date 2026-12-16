# Development

## Requirements

- Python 3.11+ (3.12 supported)
- Node 20+ and npm
- Hermes Agent with the desktop app, for manual checks
- Optional: [`just`](https://github.com/casey/just)

## Setup

```bash
git clone https://github.com/NemoKing1210/hermes-subscriptions
cd hermes-subscriptions
python -m pip install -e ".[dev]"
npm ci
```

`.[dev]` installs pytest, ruff, PyYAML, FastAPI and httpx (the last two only so API tests can import
the router; the runtime itself is standard library only).

## Commands

| Command | What it does |
| --- | --- |
| `just setup` | `pip install -e ".[dev]"` + `npm ci` |
| `just build` | esbuild `desktop/src/index.js` → `desktop/plugin.js` |
| `just build-check` | fails if the committed bundle differs from a fresh build |
| `just test-py` | `python -m pytest -q` |
| `just test-js` | `node --test "tests/js/**/*.test.js"` (via `npm test`) |
| `just test` | both suites |
| `just lint` | `ruff check .` + `eslint` |
| `just fmt` | `ruff format .` + `prettier --write` |
| `just i18n` | `npm run i18n:check` |
| `just preview` | `npm run preview` — browser preview sandbox |
| `npm run preview:build` | static preview for GitHub Pages in `dist/preview/` |
| `just ci` | build-check, lint, i18n, tests — exactly what CI runs |

Without `just`, run: `python -m pytest -q`, `npm test`, `npm run build`, `npm run lint`,
`npm run format:check`, `npm run i18n:check`.

## The desktop bundle

`desktop/plugin.js` is generated and committed. The build is deterministic:

```bash
npm run build          # writes desktop/plugin.js
npm run build:check    # exits 1 if it is stale
```

Rules for sources in `desktop/src/`:

- Import only `@hermes/plugin-sdk`, `react` and `react/jsx-runtime`. esbuild marks them external.
- No JSX syntax on disk. Use the automatic runtime's `jsx`/`jsxs` calls as the existing modules do.
- No colour literals — use Hermes theme variables only.
- Keep pure logic in `desktop/src/lib/` so it can be unit-tested without a renderer.
- `desktop/src/lib/ui.js` `FALLBACK` must mirror flattened `locales/en.json` exactly; the parity test
  enforces this.

Commit `desktop/src/` and `desktop/plugin.js` together. A stale bundle is a CI failure.

## Tests

### Python

```bash
python -m pytest -q
python -m pytest tests/python/test_engine_sync.py -v
```

`pyproject.toml` sets `pythonpath = ["dashboard"]`, so tests import `hermes_subscriptions` directly.
Network is never used in the suite: Google, HTTP and provider behavior are tested through
`tests/python/fakes.py` (`FakeHttp`, `FakeProvider`).

### JavaScript

```bash
npm test
node --test tests/js/conflicts.test.js
```

Node's built-in runner, no framework. Tests cover pure helpers (`lib/`), locale parity, bundle shape,
theme-token/colour scans and server-rendered SDK-free components (`react-dom/server`).

### Browser preview sandbox

For quick UI and behaviour checks without Hermes:

```bash
npm run preview        # http://127.0.0.1:4173, live-reloads on desktop/src edits
npm run preview:open   # same, opening the default browser
```

The sandbox is provided by the shared
[`@nemoking/hermes-plugin-preview`](https://github.com/NemoKing1210/hermes-plugin-preview)
framework (`hermes-preview` CLI). The plugin keeps only its adapters: `preview/preview.js` wires the
real desktop page and settings, `preview/backend.py` runs the real stdlib Python service over a
small local API against git-ignored `.preview-data/` and simulates Google Calendar, and
`preview/static-backend.js` mirrors the domain routes in the browser for static builds. The
framework supplies the Storybook-style shell (Explorer sidebar, canvas toolbar, Controls panel,
themes, Codicons, 14 locales, scenarios, focus mode, keyboard shortcuts, live reload and
`localStorage` preferences). `Reset scenario data` restores the seeded scenario. `npm run
preview:build` produces a static build in `dist/preview/` that `.github/workflows/pages.yml`
deploys to GitHub Pages on pushes to `main`. See [preview/README.md](../preview/README.md) for
details.

### Manual checks in the desktop

1. Install the working copy as a plugin (`hermes plugins install <path>`, or copy the folder into
   `~/.hermes/plugins/hermes-subscriptions`).
2. Enable it in **Settings → Plugins** and open **Subscriptions**.
3. Add/edit/freeze/mark paid subscriptions, switch tabs and languages, switch themes.
4. Open **Settings → Plugins → Subscriptions** and walk General / Calendars / Data / About.
5. Connect a real Google Calendar using your own Desktop OAuth client; import existing events,
   make changes on both sides, and resolve a conflict.

## Plugin data during development

The plugin writes to `plugin_data_dir("hermes-subscriptions")`, normally
`~/.hermes/plugin-data/hermes-subscriptions/`. Delete that directory to reset, or set `HERMES_HOME`
to a scratch directory to keep development isolated. `config.json`, `subscriptions.json` and
integration state are human-readable and normalized on read.

For backend tests, `Service(data_dir=tmp_path, now_fn=..., http_client=..., provider_factory=...)`
keeps all data and time isolated; `FakeProvider` simulates calendar operations, failures and import
candidates.

## Debugging

- **`/subscriptions status`** in chat reports counts, calendar state, last sync and conflicts.
- **`GET /diagnostics`** (or **Settings → About → Diagnostics**) lists versions, paths, sizes and
  integration state without secrets.
- **Structured errors** carry a code; find it in `locales/en.json` under `errors.` to see the
  intended copy, then search for where the code is raised.
- **Sync problems** are recorded in `integrations/google/state.json` `lastSync` and mirrored in
  `state.json["sync"]`; the Sync dialog polls the same status.
- **Google API issues** can be reproduced with `FakeHttp` response queues in
  `tests/python/test_google_provider.py`.

## Release

1. Update `CHANGELOG.md`.
2. Bump `version` in `plugin.yaml`, `package.json`, `package-lock.json`, `pyproject.toml` and
   `VERSION` in `dashboard/hermes_subscriptions/service.py`; tests assert they agree.
3. Rebuild the bundle if desktop sources changed.
4. Run the whole gate.
5. Commit as `chore(release): x.y.z` and create an annotated tag `vx.y.z`.
6. The [`release` workflow](../.github/workflows/release.yml) re-runs CI, builds
   `hermes-subscriptions-vX.Y.Z.zip` without tests, scripts, node_modules or local docs, writes
   `SHA256SUMS`, and publishes the GitHub release. Push tags only when the maintainer asks.
