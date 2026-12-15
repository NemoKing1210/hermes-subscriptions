# hermes-subscriptions

**English** · [Русский](README.ru.md)

[![CI](https://github.com/NemoKing1210/hermes-subscriptions/actions/workflows/ci.yml/badge.svg)](https://github.com/NemoKing1210/hermes-subscriptions/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-blue.svg)](pyproject.toml)
[![Hermes plugin](https://img.shields.io/badge/Hermes-plugin-7c5cff.svg)](https://github.com/NemoKing1210/hermes-subscriptions)
[![Languages](https://img.shields.io/badge/i18n-14%20languages-success.svg)](docs/I18N.md)

Local-first subscriptions tracker for [Hermes](https://github.com/NemoKing1210/hermes-subscriptions):
monthly and yearly totals, charts, reminders, paid-ahead marks, freezing, and an optional
**Google Calendar** integration with three-way merge, import and conflict resolution.

Your subscriptions live in Hermes plugin data. Nothing leaves your machine unless you enable
currency conversion or connect Google Calendar.

## Features

- **Overview** — month and year totals, paid ahead vs planned, spending structure donut, 12-month
  timeline, top subscriptions, insights and frozen totals.
- **Month / Upcoming / Year / All** — 12 month chips, 14/30/60/90 day horizons, year table with
  paid/planned split, search, filters and sorting.
- **Subscription editor** — flexible periods (monthly, quarterly, yearly, weekly, once), ISO
  currencies, reminders, categories, notes and freezing.
- **Local-first storage** — versioned JSON in Hermes `plugin-data`, atomic writes, atomic
  `id`/`revision`/`updated_at` tracking, legacy import from the old personal plugin.
- **Google Calendar integration (optional)** — self-contained OAuth with loopback + PKCE, create or
  select a calendar, import existing marked/legacy events, push and pull changes, and resolve
  conflicts field by field.
- **Three-way merge** — base snapshots, automatic non-conflicting merges, explicit conflict queue
  with `Hermes wins` / `Calendar wins` / ask policy.
- **Chat** — `/subscriptions` summary, `status`, `upcoming [days]`, `month [YYYY-MM]`, `sync`,
  `lang <code>` and search.
- **14 languages** — English, Russian, Ukrainian, Spanish, Portuguese (Brazil), German, French,
  Italian, Turkish, Chinese (Simplified and Traditional), Japanese, Korean and Arabic.
- **Private by design** — no telemetry, no analytics, no third-party servers of ours.

## Screenshots

Screenshots of the page, settings and calendar wizard live in [`docs/assets/`](docs/assets/); they
are captured from a stock Hermes Desktop and refreshed for each release.

## Installation

### From GitHub

```bash
hermes plugins install NemoKing1210/hermes-subscriptions
```

Then open **Settings → Plugins**, enable **Subscriptions**, and open **Subscriptions** from the
sidebar or command palette. The plugin ships disabled by default, so nothing runs until you opt in.

### Manual install

```bash
git clone https://github.com/NemoKing1210/hermes-subscriptions
cp -r hermes-subscriptions ~/.hermes/plugins/hermes-subscriptions
```

Keep the folder name `hermes-subscriptions`: the desktop bundle's `id` must match it. Restart
Hermes or run **Rescan** in **Capabilities → Plugins** if the desktop half is not picked up
automatically.

## First run

1. Enable the plugin and open **Subscriptions**.
2. Add a subscription manually, or connect Google Calendar in **Settings → Plugins → Subscriptions →
   Calendars**.
3. If a legacy `subscriptions.json` from the old personal plugin exists, use **Data → Review and
   import**.
4. Optional: connect currency conversion by choosing a base currency in **General** (auto follows
   your language, or pick any ISO 4217 code).

## Settings

| Section | What it controls |
| --- | --- |
| **General** | Base currency, converted totals, default tab, upcoming horizon, default reminder days, composer button |
| **Calendars** | Google Calendar connection, OAuth client/token, calendar selection/creation, import, conflict and sync policy, sync now, disconnect |
| **Data** | Legacy subscriptions import, JSON/CSV export, exchange-rate cache, paths, diagnostics |
| **About** | Version, repository, license, outbound hosts, data folder, diagnostics |

## Calendar integration

Google Calendar is optional and self-contained. No companion service, skill or Python package is
required.

1. In Google Cloud, enable the **Google Calendar API**, configure the OAuth consent screen and add
   yourself as a test user.
2. Create a **Desktop app** OAuth client and download its JSON.
3. Paste that JSON into **Settings → Calendars → OAuth client** (or paste an existing
   `google_token.json` with matching `client_id` and `client_secret`).
4. Click **Authorise with Google**; the browser opens and the loopback listener catches the code.
   A manual code paste fallback is also available.
5. Select or create a calendar. If the calendar already contains marked events, import them before
   the first sync.

Events created by Hermes carry a structured private marker and a portable footer line
(`[hermes-subscriptions:v1:<id>]`). Old plugin events are recognised for import. Matching
subscriptions use a stable id, so edits on either side are merged; conflicting edits, deletions and
unreadable events become conflicts you resolve in the UI. See [docs/CALENDAR.md](docs/CALENDAR.md).

### Privacy and network

The plugin talks only to these hosts, and only when needed:

| Host | Why |
| --- | --- |
| `open.er-api.com` | exchange rates, only when converted totals are enabled |
| `accounts.google.com` | Google OAuth authorisation, only when you connect a calendar |
| `oauth2.googleapis.com` | token exchange, refresh and revoke |
| `www.googleapis.com` | Google Calendar API events and calendars |

Subscriptions, settings, tokens and sync state stay in
`~/.hermes/plugin-data/hermes-subscriptions/` (or the active profile's data directory). Google
credentials are stored in `integrations/google/credentials.json` with owner-only permissions where
supported and are never returned by APIs, logs or diagnostics. See [SECURITY.md](SECURITY.md).

## Chat

```
/subscriptions               summary: month, year, upcoming charges, rate
/subscriptions upcoming 30   upcoming charges in the next 30 days
/subscriptions month 2026-12 charges for a month
/subscriptions status        counts, calendar state, last sync, conflicts
/subscriptions sync          start calendar sync
/subscriptions lang ru       set chat reply language
/subscriptions netflix       search subscriptions
```

Mutations stay in the desktop page; chat is read-only apart from sync and language.

## Migrating from the old plugin

The old personal `subscriptions` plugin kept `workspace/subscriptions/subscriptions.json` and used
`scripts/subs.sh` plus the `google-workspace` skill. This plugin does not depend on either.

- **Legacy JSON**: copy the old `subscriptions.json` to
  `<HERMES_HOME>/workspace/subscriptions/subscriptions.json`, open **Settings → Data**, review the
  preview and import selected entries. The old file is never modified or deleted. Symbol currencies
  (`₽`, `$`, `€`) are normalised to ISO codes; quarterly entries derive an anchor month.
- **Legacy calendar events**: the import dialog recognises old events marked with
  `hermes_sub` / `💳` / `— создано Hermes`, and can link them to already-imported subscriptions.
- **Old token**: paste the old `google_token.json` into the OAuth wizard; it is accepted if it
  carries the matching client id and secret.
- **Command collision**: the old plugin also registers `/subscriptions`. Disable the old plugin
  before enabling this one; both cannot own the command at once. The new plugin uses id
  `hermes-subscriptions` and never modifies the old plugin.

## Development

Requirements: Python 3.11+, Node 20+, and optionally [`just`](https://github.com/casey/just).

```bash
python -m pip install -e ".[dev]"
npm ci
python -m pytest -q         # Python tests
npm test                    # JS tests
npm run build               # rebuild desktop/plugin.js
npm run build:check         # fail if the bundle is stale
npm run lint                # eslint
npm run format:check        # prettier
npm run i18n:check          # locale parity
```

`desktop/plugin.js` is a committed build artifact. Change `desktop/src/`, run `npm run build`, and
commit both. Read [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for the workflow,
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the halves fit together,
[docs/API.md](docs/API.md) for the HTTP surface and [docs/CALENDAR.md](docs/CALENDAR.md) for the
calendar marker and merge specification.

## Contributing

Contributions are welcome — bugs, translations, docs and new calendar providers. Start with
[CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Translation
updates are easy: edit `locales/<code>.json`, keep the key set identical to `locales/en.json`, and
run `npm run i18n:check`.

## License

[MIT](LICENSE) © 2026 NemoKing1210.

## Acknowledgements

- [Hermes Agent](https://github.com/NemoKing1210/hermes-subscriptions) for the plugin SDK and UI kit.
- [open.er-api.com](https://open.er-api.com) for free exchange rates.
- [Google Calendar API](https://developers.google.com/calendar) for calendar integration.
