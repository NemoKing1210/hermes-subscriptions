# Browser preview sandbox

A local, browser-based test bench for the desktop half of the plugin. It runs the real plugin UI
and the real stdlib Python backend (with demo data and a simulated Google Calendar) outside Hermes,
so you can iterate on layout, themes, locales, narrow panes and dialogs without installing the plugin.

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
- **Test scenarios** — switchable from the toolbar:
  - `demo` — 11 subscriptions across periods, currencies, categories and paid/frozen states, with a
    connected calendar and sync available.
  - `frozen` — frozen subscriptions, a missing-amount warning, a reminder-only one-off, and a JPY
    entry with a missing rate to show incomplete conversion.
  - `calendar` — connected calendar with the import-review gate, import candidates (managed and
    unmarked) and two open conflicts (field conflict + remote deletion).
  - `empty` — no subscriptions and no OAuth client/token to exercise onboarding and the wizard.
- **Sandbox controls** — view switcher (Subscriptions / Settings + sections), pane width presets
  (`340px`, `480px`, `720px`, `1024px`, full), light/dark theme, all 14 locales, scenario switcher,
  and `Reset data`.
- **Persistent data** — changes you make in the UI (add/edit/delete, paid marks, freeze, settings,
  calendar simulation) persist in `.preview-data/` while the sandbox runs, until you press
  `Reset data` or change scenario. Starting the server seeds the selected scenario fresh. Both
  `.preview-data/` and `preview/.build/` are git-ignored.

## Things to try

- Mark a subscription paid/unpaid, freeze/unfreeze it, edit or delete it, add a new one.
- Switch to **Settings → General / Calendars / Data / About** and change options; switch locale and
  watch totals/base currency follow the locale when base currency is `Auto`.
- In the **calendar** scenario open the header **Calendar** button, try **Import from calendar**,
  resolve conflicts via the header conflicts badge, start sync and cancel it in the sync dialog, then
  disconnect the calendar.
- In the **empty** scenario paste demo OAuth JSON or a token JSON into the Google wizard steps; the
  simulated auth flow completes automatically after a couple of seconds (or paste any code).
- Narrow the pane to `340px` / `480px` and check the header action collapse, rows and tables.

## Files

| File | Purpose |
| --- | --- |
| `preview/index.html` | Static page shell |
| `preview/main.js` | Sandbox React shell, API bridge and toolbar |
| `preview/sdk.js` | Mock `@hermes/plugin-sdk` primitives and query/i18n shims |
| `preview/styles.css` | Light/dark theme tokens and mock primitive styles |
| `preview/state.js` | Shared atoms (locale, route, toasts) |
| `preview/api.py` | Stdlib HTTP API backed by the plugin service + simulated Google |
| `scripts/preview.mjs` | esbuild watcher, SSE live-reload server and API proxy |

## Notes

- The mock SDK approximates the Hermes primitive styling, not a pixel-perfect desktop host. Use it
  to verify layout, grouping, responsiveness, state handling, and dialogs; verify final native polish
  in Hermes Desktop itself.
- If `python` is not on `PATH`, set `PYTHON` to a Python 3.11+ executable before running the preview.
- The sandbox does not touch your real `~/.hermes` data directory.
