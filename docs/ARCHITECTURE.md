# Architecture

`hermes-subscriptions` is one Hermes plugin folder with two halves that never share memory, only
HTTP.

```
Hermes process
├── Python half
│   ├── __init__.py                 → /subscriptions chat command
│   └── dashboard/
│       ├── plugin_api.py           → FastAPI router at /api/plugins/hermes-subscriptions/
│       └── hermes_subscriptions/   → stdlib-only domain package
│           ├── paths.py            data locations (plugin_data_dir, config/state paths)
│           ├── errors.py           PluginError + structured codes
│           ├── storage.py          atomic JSON, cross-process locks, JsonStore + quarantine
│           ├── constants.py        periods, sync fields, policy enums
│           ├── models.py           validation, normalization, snapshots, signatures
│           ├── schedule.py         next_charge, charges_between, per_year, is_paid
│           ├── config.py           versioned settings + normalization
│           ├── store.py            subscriptions, paid/frozen, state, healing
│           ├── money.py            currency codes, rates, base conversion
│           ├── currency.py         base currency + open.er-api.com cache
│           ├── http.py             urllib client with limits
│           ├── overview.py         totals, forward timeline, past history, categories, insights
│           ├── importer.py         JSON/CSV import parsing and merge/replace planning
│           ├── ical.py             local .ics export (RRULEs, VALARMs, folding)
│           ├── auto_sync.py        auto-sync cadence helpers for the service worker
│           ├── actions.py          shared resolve/create/update/delete/paid/frozen helpers
│           ├── agent_tools.py      Hermes agent tool schemas, handlers and registration
│           ├── chat.py             localized /subscriptions replies and subcommands
│           ├── notifications.py    pure reminder computation + localized digest
│           ├── notifications_cli.py cron script entry point (stdout delivered verbatim)
│           ├── telegram.py         Hermes cron + gateway bridge, script shim, targets, test send
│           ├── service.py          facade + Google orchestration + sync worker + Telegram settings
│           └── integrations/
│               ├── base.py         provider protocol + dataclasses
│               ├── events.py       portable summary/description markers
│               ├── engine.py       three-way merge planner, executor, import, conflicts
│               └── google/
│                   ├── oauth.py    PKCE loopback OAuth, credentials, refresh/revoke
│                   ├── api.py      Calendar REST client with retries
│                   ├── mapping.py  subscription ↔ Google event, RRULE, event parsing
│                   └── provider.py CalendarProvider implementation
└── Desktop renderer
    └── desktop/plugin.js           committed bundle of desktop/src/
        ├── index.js                contributions + settings page
        ├── api.js                  thin client over ctx.rest
        ├── state.js                atoms
        ├── i18n.js                 locale bundles, format(), plural helper
        ├── format.js               dates, money, days labels
        ├── lib/                    pure helpers, fallback map, validation, labels,
        │                           conflicts, chips, options, styles
        ├── pages/                  App + Overview/Month/Upcoming/Year/All + Settings
        ├── components/             charts, rows, dialogs, settings wizard, UI primitives
        └── styles.css              .hs-* themed styles
```

## Why two halves

Hermes plugins have an agent half (Python, can run commands) and an optional desktop half (a single
ESM bundle rendered in the app). Storage, schedule arithmetic, sync and Google REST calls live in
Python: it has the standard library, survives the page being closed, and can run a worker thread.
The desktop half stays a thin view — every read and write goes through `ctx.rest`, routed to the
Python API. That keeps the bundle reviewable and puts one testable seam between UI and data.

## Request flow

1. The page calls `getApi().overview(...)` from `desktop/src/api.js`.
2. `ctx.rest('/overview')` reaches the host, which forwards to the plugin router under
   `/api/plugins/hermes-subscriptions/`.
3. `plugin_api.py` runs the service method in `asyncio.to_thread`, so slow network calls (rates,
   Google) never block the host event loop.
4. The service reads from the on-disk store and caches; page reads never trigger calendar writes.
5. Errors come back as `{"code", "params", "detail"}` with matching HTTP status; the UI maps codes to
   `errors.<code>` in the active locale.

## Sync

`integrations/engine.py` contains a pure merge planner (`plan_sync`) and an executor (`run_sync`).
`Service` wraps the executor in a single background worker thread with a cancel event and coalesced
rerun flag; status is kept in memory and mirrored under `state.json["sync"]`.

1. `POST /integrations/google/sync` checks connection and import-review state, then starts the
   worker (or marks `rerun_requested` if one is running).
2. The worker fetches events through the provider (incremental `syncToken`, full reconcile on expiry
   or force), decodes managed events with `provider.decode_event`, and calls `plan_sync`.
3. Local patches/deletes are applied first; then event inserts/updates/deletes run sequentially.
   State is persisted after every successful remote operation so a partial failure is idempotent on
   rerun.
4. Conflicts are persisted in the integration state; resolving one applies local/remote choices,
   updates the event and base snapshot, and removes the conflict.

See [CALENDAR.md](CALENDAR.md) for markers, merge rules and OAuth.

## Chat and agent tools

`chat.py` renders the localized `/subscriptions` command: read-only views (`status`, `upcoming`,
`month`, search, `help`) plus write subcommands (`list`, `add`, `edit`, `delete`, `paid`/`unpaid`,
`freeze`/`unfreeze`, plus `paid all`/`unpaid all` for a month) with positional/key=value parsing,
quoting and RU/EN aliases. `agent_tools.py` registers eight tools in the `subscriptions` toolset
through `ctx.register_tool()` (declared in `plugin.yaml` as `provides_tools`): list, overview, add,
update, delete, set paid, bulk set paid and set frozen.
Handlers accept `(args, **kwargs)` and always return JSON strings, never raising; failures carry a
structured `code`, `params` and localized `message`.

Both surfaces call `actions.py`, which resolves a subscription by id, exact name or unique
case-insensitive substring, rejects duplicate names on create and rename, applies schedule defaults
(configured base currency, today's day, inherited schedule fields on period change) and mutates
through `Service` so atomic persistence and Google Calendar sync debounce stay consistent.

## Background auto-sync

`Service` exposes `maybe_run_scheduled_sync()` which checks the Google integration's `policy.autoSync`
interval (`6h`, `daily`, `weekly`) against `lastSync.at`. The singleton service returned by
`get_service()` starts a daemon worker thread that ticks every 60 seconds and runs it, so auto-sync
continues even when the desktop page is closed; the desktop page keeps its on-open catch-up sync.

## Telegram notifications

`notifications.py` computes a deterministic digest for a date from the stored subscriptions
(per-subscription `remind_days` plus the charge day; paid and frozen entries are skipped) and formats
it through the plugin locale catalogs; `telegram_status` exposes the same digest as a live preview. Reminder cadence is daily or weekly
(weekday 0 = Monday) and the charge-day reminder can be disabled; targets are discovered from every
platform in Hermes' gateway channel directory. `telegram.py` writes a small shim under
`$HERMES_HOME/scripts/` and creates/updates a Hermes cron job named `hermes-subscriptions-telegram`
with `no_agent=True`, `deliver` set to `telegram` (home channel) or an explicit `telegram:<chat_id>`,
and a daily schedule from the configured `HH:MM`. Hermes' gateway scheduler runs the script and
delivers stdout verbatim; empty stdout is a silent tick, and failures/retries/delivery records are
Hermes' own. No bot token is read or stored by the plugin. Disabling reminders removes the cron job
and the generated shim.

## State on disk

Everything lives under `plugin_data_dir("hermes-subscriptions")` (or `$HERMES_HOME/plugin-data/...`):

| File | Contents |
| --- | --- |
| `subscriptions.json` | `{version: 1, subscriptions: [...]}` — source of truth (includes price history) |
| `subscriptions.backup-*.json` | Rotating snapshots written before a replace import (newest 5 kept) |
| `trash.json` | Soft-deleted subscriptions with `trash_id` and `deleted_at` (newest 50 kept) |
| `*.lock` | Cross-process lock files next to mutable JSON documents (including Google credentials/state) |
| `config.json` | Versioned general settings, normalized on read |
| `state.json` | Client/chat locale, sync worker status |
| `integrations/google/credentials.json` | OAuth client + tokens (owner-only permissions, never exposed) |
| `integrations/google/settings.json` | Selected calendar |
| `integrations/google/state.json` | Sync token, links + base snapshots, tombstones, conflicts, policy, last sync, import gate |
| `cache/rates.json` | Exchange-rate cache (12 h TTL, keyed by base currency) |
| `$HERMES_HOME/scripts/hermes-subscriptions-reminders.py` | Generated cron shim that calls `notifications_cli` (managed by the plugin) |

Writes go through `write_json_atomic` (unique temp file + fsync + `os.replace`) guarded by
reentrant thread and cross-process file locks; read-modify-write store operations hold the same lock.
Reads tolerate missing, truncated or older-schema files; corrupt documents are quarantined as
`*.corrupt` (rotated to at most `MAX_QUARANTINE_COPIES` backups) and defaults are returned.
CSV export prefixes text cells that start with a spreadsheet formula character with `'`; CSV import
unprotects those cells and fills schedule defaults for missing day/month/weekday values. Google OAuth
credentials, provider settings and sync state also use the same file locks.

## Desktop registration

`desktop/src/index.js` registers, on enable:

- a route at `/subscriptions` and a sidebar entry (order 61, codicon `credit-card`),
- palette entries (open, month, upcoming, year, sync calendar, settings),
- a composer button (no profile lock; toggleable via `config.general.chatButton`),
- chip directives `::subscriptions{...}` and `::subs{...}` with whitelisted view/filter attributes,
- one settings page with four child sections (General, Calendars, Data, About).

Locale changes re-register the contributions; all registrations return disposers and the plugin
disposes them on unload.

## Desktop styling

Disk plugins are not scanned by the app's Tailwind build, so styles live in `desktop/src/styles.css`
(class prefix `.hs-`), imported as text and injected once at register time. Colours, strokes,
surfaces, radii and fonts come only from `--ui-*`, `--dt-*`, `--radius-*`, `--shadow-*`, `--font-*`
variables (plus plugin-owned `--hs-*`). `tests/js/theme.test.js` fails on colour literals;
`tests/js/tokens.test.js` fails on a variable outside the app's allow-list.

## Deliberate constraints

- **Stdlib-only Python.** No runtime dependencies to audit, bundle or pin.
- **Committed bundle.** Users install by cloning; there is no build step on their machine. CI checks
  drift.
- **No network at import.** Enabling the plugin performs no remote request until the user acts.
- **Structured errors.** Translation happens only in the UI/chat where the locale lives.
- **Calendar as an integration.** Hermes storage is authoritative; calendar providers are an
  optional layer with a provider-neutral merge engine.
