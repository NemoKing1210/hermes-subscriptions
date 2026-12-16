# Browser preview sandbox

A local, browser-based test bench for the desktop half of the plugin. It runs the real plugin UI
and the real stdlib Python backend (with demo data and a simulated Google Calendar) outside Hermes,
so you can iterate on layout, themes, locales, narrow panes and dialogs without installing the plugin.

The shell is modelled on Storybook: an **Explorer** sidebar for the plugin views and data scenarios,
a **canvas toolbar** and resizable viewport in the middle, and a **Controls** panel on the right for
canvas, appearance and content settings.

## Start

```bash
npm run preview        # or: just preview
# optional: open the default browser automatically
npm run preview:open
```

The server prints a URL (default `http://127.0.0.1:4173`; if the port is busy it picks the next free
one). Keep it running while you edit `desktop/src/` or `preview/`: the bundle rebuilds automatically
and the page reloads.

Press `Ctrl+C` to stop both the dev server and the preview API.

## What is included

- **Real plugin UI** — `desktop/src/pages/App.js`, `SettingsPage.js`, dialogs and
  `desktop/src/styles.css` are bundled with the same esbuild pipeline as the plugin, with
  `@hermes/plugin-sdk` aliased to `preview/sdk.js`, a small mock of the Hermes components
  (`Button`, `Badge`, `Tip`, `Tabs`, `Dialog`, `ListRow`, `ToggleRow`, `SegmentedControl`, etc.).
- **Real Python backend** — `preview/api.py` serves the plugin REST routes over stdlib HTTP using
  `hermes_subscriptions.service.Service` (subscriptions, config, paid marks, freezing, export,
  diagnostics, base-currency totals) against `.preview-data/`. No network is used: exchange rates are
  pre-seeded and Google Calendar responses are simulated in memory.
- **Test scenarios** — in the Explorer sidebar or the Controls panel:
  - `demo` — 11 subscriptions across periods, currencies, categories and paid/frozen states, with a
    connected calendar and sync available.
  - `frozen` — frozen subscriptions, a missing-amount warning, a reminder-only one-off, and a JPY
    entry with a missing rate to show incomplete conversion.
  - `calendar` — connected calendar with the import-review gate, import candidates (managed and
    unmarked) and two open conflicts (field conflict + remote deletion).
  - `empty` — no subscriptions and no OAuth client/token to exercise onboarding and the wizard.
- **Storybook-style shell**:
  - **Explorer sidebar** — plugin views (`Subscriptions`, `Settings` sections), data scenarios with
    short descriptions, and a `Reset scenario data` action.
  - **Canvas toolbar** — breadcrumb, active scenario, width step buttons, dimension readout, width
    preset icons and zoom controls.
  - **Resizable canvas** — drag the left/right, bottom or corner grips to resize; the window shows a
    live `width × height · zoom` HUD while dragging.
  - **Controls panel** — width presets (`340`, `480`, `720`, `1024`, `1280`, `Fit`), numeric and
    slider width, Fit shortcut, height presets/custom height, zoom (`50–200%`), canvas background
    (`Plain`, `Dots`, `Grid`), window frame toggle, theme (`Light`, `Dark`, `Auto` — follows the
    system preference and updates live when it changes), all 14 locales,
    scenario picker, reset scenario, copy preview link and reset preferences.
  - **Focus mode** — hides all chrome and fills the page with the preview window (`F` to toggle,
    `Esc` to exit).
  - **Keyboard shortcuts** — `B` sidebar, `C` controls, `[` / `]` width presets, `−` / `+` width by
    20 px, `T` light/dark theme, `F` focus mode, `?` shortcut list, `Esc` close/exit.
  - **Persistent state** — theme, viewport, zoom, background, locale and panel state are saved in
    `localStorage` and reflected in the URL query string, so a copied link reproduces the exact
    preview.
- **Plugin icon** — the toolbar and browser tab share `docs/assets/plugin-icon.png` (configured in
  `preview/config.json`).
- **Persistent data** — changes you make in the UI (add/edit/delete, paid marks, freeze, settings,
  calendar simulation) persist in `.preview-data/` while the sandbox runs, until you press
  `Reset scenario data` or change scenario. Starting the server seeds the selected scenario fresh.
  Both `.preview-data/` and `preview/.build/` are git-ignored.

## Static build (GitHub Pages)

`npm run preview:build` emits a self-contained static site in `dist/preview/` (git-ignored):

```bash
npm run preview:build
# preview the built site locally with any static server, for example:
npx serve dist/preview
```

The build bundles `preview/main.js` with esbuild and points it at `preview/static-api.js` instead
of the Python dev API: the same demo scenarios, overview calculations, edits, export and simulated
Google flows run entirely in the browser and persist in `localStorage`. Asset URLs are relative, so
the site works under a repository subpath such as `https://<owner>.github.io/<repo>/`.

`.github/workflows/pages.yml` builds this folder on every push to `main` (and on manual dispatch)
and deploys it with the official GitHub Pages actions. To publish it once, open
**Settings → Pages** in the repository and set **Source** to **GitHub Actions**.

## Things to try

- Mark a subscription paid/unpaid, freeze/unfreeze it, edit or delete it, add a new one.
- Switch to **Settings → General / Calendars / Data / About** from the Explorer and change options;
  switch locale and watch totals/base currency follow the locale when base currency is `Auto`.
- In the **calendar** scenario open the header **Calendar** button, try **Import from calendar**,
  resolve conflicts via the header conflicts badge, start sync and cancel it in the sync dialog, then
  disconnect the calendar.
- In the **empty** scenario paste demo OAuth JSON or a token JSON into the Google wizard steps; the
  simulated auth flow completes automatically after a couple of seconds (or paste any code).
- Drag the window edges (or use `[` / `]`, `−` / `+`, the width slider or a preset) down to `340px` /
  `480px` and check the header action collapse, rows and tables.
- Try focus mode (`F`), the dots/grid canvas backgrounds, zoom, and the dark/system themes.

## Files

| File | Purpose |
| --- | --- |
| `preview/config.json` | Plugin identity for the shell: title, subtitle, icon, API base and storage key |
| `preview/index.html` | Static page shell |
| `preview/main.js` | Plugin wiring: API bridge, views, locales, scenarios and story renderer |
| `preview/shell.js` | Generic Storybook-style shell: sidebar, canvas toolbar, controls, resizing, shortcuts |
| `preview/shell.css` | Shell layout and control styles |
| `preview/lib/preferences.js` | DOM-free preference model, presets, URL query helpers and width/zoom stepping |
| `preview/sdk.js` | Mock `@hermes/plugin-sdk` primitives and query/i18n shims; `Codicon` uses the same `@vscode/codicons` font as Hermes |
| `preview/styles.css` | Light/dark theme tokens and mock primitive styles |
| `preview/state.js` | Shared atoms (locale, route, toasts) |
| `preview/api.py` | Stdlib HTTP API backed by the plugin service + simulated Google |
| `preview/static-api.js` | Browser-side mock backend for the static GitHub Pages build |
| `scripts/preview.mjs` | esbuild watcher, SSE live-reload server and API proxy |
| `scripts/build-preview.mjs` | Builds `dist/preview/` with the static backend for GitHub Pages |

## Reusing the sandbox in another Hermes plugin

The shell is plugin-agnostic. Copy these files into another plugin with the same
`desktop/src/` layout:

1. `preview/` (`shell.js`, `shell.css`, `sdk.js`, `state.js`, `styles.css`, `index.html`,
   `lib/preferences.js`, `static-api.js`, and the scripts `api.py`/`main.js` as starting points),
   `scripts/preview.mjs`, `scripts/build-preview.mjs`, `.github/workflows/pages.yml`, and the
   `preview` scripts/dependencies in `package.json`.
2. Edit `preview/config.json` — set `title`, `subtitle`, `icon`/`iconFile`, `apiBase`
   (`/api/plugins/<your-plugin>`) and `storageKey`. The server serves the icon and page title from
   this file and passes `apiBase` to `api.py` as `--prefix`.
3. Edit `preview/main.js` — point the imports at your `App`/`SettingsPage`, and replace `LOCALES`,
   `SCENARIOS`, `NAVIGATION`, the API `ctx` bridge and `renderStory`. The shell props are
   `config`, `navigation`, `locales`, `scenarios`, `scenario`, `scenarioBusy`, `onScenarioChange`,
   `onResetScenario`, `onLocaleChange` and `renderStory`.
4. Replace `preview/api.py`'s service and `PreviewBackend` with your domain service, keeping the
   `/__preview/state` and `/__preview/reset` endpoints (the server proxies `/__preview/*` and
   `/api/plugins/*`). Mirror the scenarios/mutations in `preview/static-api.js` for the static
   GitHub Pages build.
5. Extend `preview/sdk.js` if your plugin uses SDK primitives that the mock does not cover yet.

`preview/lib/preferences.js` has Node unit tests in `tests/js/preview.test.js`, so the preference
sanitising/query behaviour stays covered in every copy.

## Notes

- The mock SDK approximates the Hermes primitive styling, not a pixel-perfect desktop host. Use it
  to verify layout, grouping, responsiveness, state handling, and dialogs; verify final native polish
  in Hermes Desktop itself.
- If `python` is not on `PATH`, set `PYTHON` to a Python 3.11+ executable before running the preview.
- The sandbox does not touch your real `~/.hermes` data directory.
