# hermes-subscriptions

<p align="center">
  <img src="docs/assets/plugin-icon.png" alt="Hermes Subscriptions icon" width="96">
</p>

**English** · [Русский](README.ru.md)

<p align="center">
  <a href="https://github.com/NemoKing1210/hermes-subscriptions/actions/workflows/ci.yml"><img src="https://github.com/NemoKing1210/hermes-subscriptions/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href="pyproject.toml"><img src="https://img.shields.io/badge/python-3.11%2B-blue.svg" alt="Python 3.11+"></a>
  <a href="https://github.com/NemoKing1210/hermes-subscriptions"><img src="https://img.shields.io/badge/Hermes-plugin-7c5cff.svg" alt="Hermes plugin"></a>
  <a href="docs/I18N.md"><img src="https://img.shields.io/badge/i18n-14%20languages-success.svg" alt="Languages"></a>
</p>

Local-first subscriptions tracker for [Hermes](https://github.com/NemoKing1210/hermes-subscriptions):
monthly and yearly totals, charts, reminders, paid-ahead marks, freezing, **Telegram** notifications
through the Hermes gateway, and an optional **Google Calendar** integration with three-way merge,
import and conflict resolution.

Your subscriptions live in Hermes plugin data. Nothing leaves your machine unless you enable
currency conversion, connect Google Calendar, or turn on Telegram reminders through your Hermes
gateway.

## Features

- **Overview** — month and year totals, paid ahead vs planned, monthly/yearly/category budgets with
  progress, spending structure donut, 12-month forward timeline plus 12-month past history and
  projection, top subscriptions, price-change history, insights and frozen totals.
- **Month / Upcoming / Year / All** — 12 month chips, 14/30/60/90/180/365 day horizons, year table
  and past-months chart, search, filters, sorting and bulk actions (paid, freeze, category, delete).
- **Subscription editor** — flexible periods (monthly, quarterly, yearly, weekly, once), ISO
  currencies, reminders, categories, notes and freezing.
- **Local-first storage** — versioned JSON in Hermes `plugin-data`, atomic writes with cross-process
  locking, stable `id` plus `revision`/`updated_at` change tracking, rotating corrupt-file backup
  copies, soft-delete trash and restoreable replace-import backups.
- **Google Calendar integration (optional)** — self-contained OAuth with loopback + PKCE, create or
  select a calendar, import existing marked events, push and pull changes, and resolve
  conflicts field by field.
- **Three-way merge** — base snapshots, automatic non-conflicting merges, explicit conflict queue
  with `Hermes wins` / `Calendar wins` / ask policy.
- **Gateway reminders (optional)** — daily or weekly digest of upcoming charges delivered to any
  Hermes gateway channel target, scheduled as a no-agent Hermes cron job, with a live preview of
  today's digest, charge-day reminder toggle and background auto-sync worker.
- **Chat** — `/subscriptions` summary, `help`, `list`, `add`, `edit`, `delete`, `paid`/`unpaid`
  (single or `all` for a month), `freeze`/`unfreeze`, `status`, `upcoming [days]`,
  `month [YYYY-MM]`, `sync`, `lang <code>` and search — plus eight Hermes agent tools so
  natural-language requests work in any Hermes chat, including the Telegram gateway bot.
- **14 languages** — English, Russian, Ukrainian, Spanish, Portuguese (Brazil), German, French,
  Italian, Turkish, Chinese (Simplified and Traditional), Japanese, Korean and Arabic, including
  right-to-left layout for Arabic.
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
3. Optional: connect currency conversion by choosing a base currency in **General** (auto follows
   your language, or pick any ISO 4217 code).

## Settings

| Section | What it controls |
| --- | --- |
| **General** | Base currency, converted totals, default tab, upcoming horizon, default reminder days, composer button |
| **Budgets** | Monthly and yearly limits plus per-category monthly budgets in the base currency |
| **Notifications** | Gateway reminders: enable toggle, send time, daily/weekly schedule and weekday, delivery channel target, charge-day toggle, digest preview, status, test message |
| **Calendars** | Google Calendar connection, OAuth client/token, calendar selection/creation, import, conflict and sync policy, sync now, disconnect |
| **Data** | JSON/CSV/ICS export, JSON/CSV import (merge or replace with preview and backup), backup restore/delete, recently-deleted trash restore, exchange-rate cache, paths, diagnostics |
| **About** | Version, repository, license, outbound hosts, data folder, diagnostics |

## Telegram notifications

Telegram reminders use the **Hermes gateway** — the plugin never stores a bot token or talks to the
Telegram API directly. Open **Settings → Plugins → Subscriptions → Notifications**, choose the send
time and delivery chat (default: the configured Telegram home channel), and enable reminders.
The plugin installs a small script shim in `~/.hermes/scripts/` and registers a daily Hermes cron
job in no-agent mode; its stdout is delivered verbatim by the gateway (no LLM tokens are spent).
The digest includes each subscription's reminder days plus (optionally) the charge day, and skips
paid and frozen subscriptions. Reminders can run daily or weekly on a chosen weekday, and any channel
target from the Hermes gateway directory (Telegram, Discord, Slack, …) can be selected. Settings shows
a live preview of today's digest before you enable the job. Use **Send test message** to check
delivery. The Hermes gateway must be running for cron jobs to fire. A background worker also honours
the Google Calendar auto-sync policy even when the Subscriptions page is not open.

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
(`[hermes-subscriptions:v1:<id>]`). Matching subscriptions use a stable id, so edits on either
side are merged; conflicting edits, deletions and unreadable events become conflicts you resolve in
the UI. See [docs/CALENDAR.md](docs/CALENDAR.md).

### Privacy and network

The plugin talks only to these hosts, and only when needed:

| Host | Why |
| --- | --- |
| `open.er-api.com` | exchange rates, only when converted totals are enabled |
| `accounts.google.com` | Google OAuth authorisation, only when you connect a calendar |
| `oauth2.googleapis.com` | token exchange, refresh and revoke |
| `www.googleapis.com` | Google Calendar API events and calendars |

Subscriptions, settings, tokens, price history, trash and sync state stay in
`~/.hermes/plugin-data/hermes-subscriptions/` (or the active profile's data directory). Google
credentials are stored in `integrations/google/credentials.json` with owner-only permissions where
supported and are never returned by APIs, logs or diagnostics. Telegram reminders reuse the
Hermes gateway's Telegram configuration; the plugin stores only the target name, time and enabled
flag. See [SECURITY.md](SECURITY.md).

## Chat

```
/subscriptions                       summary: month, year, upcoming charges, rate
/subscriptions help                  list the available chat subcommands
/subscriptions list                  all subscriptions with amounts and periods
/subscriptions add Command Code GOAT 20 USD monthly 10
/subscriptions add name="Music Box" amount=15 currency=EUR period=yearly day=5 month=3
/subscriptions edit Streaming amount=12 period=yearly
/subscriptions delete Netflix
/subscriptions paid Netflix 2026-12   mark a month paid (default: current month)
/subscriptions paid all 2026-12       mark every subscription charging that month paid
/subscriptions unpaid Netflix         clear the paid mark
/subscriptions freeze Netflix note=paused
/subscriptions unfreeze Netflix
/subscriptions upcoming 30           upcoming charges in the next 30 days
/subscriptions month 2026-12         charges for a month
/subscriptions status                counts, calendar state, last sync, conflicts
/subscriptions sync                  start calendar sync
/subscriptions lang ru               set chat reply language
/subscriptions netflix               search subscriptions
```

`add` accepts positional values (`name amount currency period day`) and `key=value` flags
(`name`, `amount`, `currency`, `period`, `day`, `month`, `weekday`, `date`, `remind`, `category`,
`note`); quotes are supported for names with spaces. Period names accept English and Russian
aliases both positionally and in flags (`monthly`, `annual`/`yearly`, `ежемесячно`, …). With only a
name it creates a monthly entry on today's day in the configured base currency with the default
reminder days from Settings. `edit` takes a name (or id) followed by `field=value` flags. Russian
aliases work for every subcommand (`список`, `добавь`, `измени`, `удали`, `оплачено`,
`неоплачено`, `заморозить`, `разморозить`, `статус`, `ближайшие`, `месяц`, `синхронизация`, `язык`,
`помощь`).

### Natural language with Hermes agent tools

The plugin registers eight Hermes tools in the `subscriptions` toolset:
`subscriptions_list`, `subscriptions_overview`, `subscriptions_add`, `subscriptions_update`,
`subscriptions_delete`, `subscriptions_set_paid`, `subscriptions_set_paid_bulk` and
`subscriptions_set_frozen`. The Hermes agent —
including the Telegram gateway bot — can therefore answer free-form messages such as
“Какие у меня есть подписки?” or “Добавь подписку на Command Code GOAT” and ask for missing details
before writing. Both the tools and the slash command share the same action layer, so changes appear
in the desktop page, Google Calendar sync and reminders alike.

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
npm run preview             # browser preview sandbox with demo data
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
