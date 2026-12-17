# Browser preview

The browser preview sandbox for this plugin runs on the shared
[`@nemoking/hermes-plugin-preview`](https://github.com/NemoKing1210/hermes-plugin-preview)
framework ([npm](https://www.npmjs.com/package/@nemoking/hermes-plugin-preview)). The framework
provides the Storybook-style shell, themes, mock `@hermes/plugin-sdk`, Codicon font, dev server,
Python backend runner and static build tooling.

## Commands

```bash
npm run preview        # dev server with live reload (default http://127.0.0.1:4173)
npm run preview:open   # dev server and open the default browser
npm run preview:build  # static build in dist/preview/ for GitHub Pages
```

All commands are wrappers around the `hermes-preview` CLI (`hermes-preview dev`,
`hermes-preview dev --open`, `hermes-preview build`). Dev data lives in git-ignored
`.preview-data/`; the static build lives in git-ignored `dist/preview/` and
`.github/workflows/pages.yml` deploys it on pushes to `main`.

## Plugin files

| File                        | Purpose                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `preview/config.json`       | Plugin identity: title, subtitle, icon, API base and storage key                                                                |
| `preview/preview.js`        | `definePreview` wiring: navigation, locales, scenarios, loading controls/states, REST middleware, SDK host hooks and page views |
| `preview/loading.js`        | Loading-skeleton control options, state presets, held request paths and query keys                                              |
| `preview/static-backend.js` | Browser-side static backend adapter (`defineStaticBackend`) for GitHub Pages                                                    |
| `preview/backend.py`        | Python dev backend adapter (`create_backend`) over the real plugin service                                                      |
| `preview/scenarios.json`    | Shared seed data for the demo, frozen, calendar and empty scenarios                                                             |

## Loading skeleton controls

The right-hand Controls panel exposes a **Loading target** selector (Off / App screen /
Settings screen / Conflicts dialog / Import dialog) and a **States** section with presets
(`App skeleton`, `Settings skeleton`, `Conflicts skeleton`, `Import skeleton`). Selecting a target
registers a highest-priority REST middleware rule that keeps the matching request pending
(`/overview`, `/config`, `/integrations/google/conflicts`, `/integrations/google/import/preview`),
clears the relevant query cache and remounts the screen so its skeleton appears immediately.
Conflicts and Import states switch to the seeded `calendar` scenario and open the matching dialog.
The framework also provides the Network inspector in the right panel for every previewed request.

See the [framework README](https://github.com/NemoKing1210/hermes-plugin-preview#readme) and
[CLI reference](https://github.com/NemoKing1210/hermes-plugin-preview/blob/main/docs/cli.md) for
the shell controls, keyboard shortcuts, static-build behavior and how to reuse the framework in
other Hermes plugins.
