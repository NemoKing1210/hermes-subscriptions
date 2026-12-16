# Changelog

All notable changes to this project will be documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.3] - 2026-12-16

### Changed

- Updated browser preview to `@nemoking/hermes-plugin-preview` 0.2.0.

## [1.2.2] - 2026-12-16

### Fixed

- Browser preview now runs on the shared `@nemoking/hermes-plugin-preview` framework: the plugin
  keeps only its preview wiring and backend adapters (`preview/preview.js`,
  `preview/static-backend.js`, `preview/backend.py`, `preview/scenarios.json`) instead of copied
  shell, theme, SDK, server and build files, and the preview scripts delegate to `hermes-preview`.

## [1.2.1] - 2026-12-16

### Fixed

- Browser preview now mirrors Hermes Desktop's `nous` light and dark theme tokens, radii, shadows
  and typography instead of the placeholder palette.
- Browser preview `Codicon` renders the Hermes `@vscode/codicons` font in the dev server and static
  build instead of hand-drawn SVG paths.

## [1.2.0] - 2026-12-16

### Added

- Hermes agent tools in the `subscriptions` toolset (`subscriptions_list`, `subscriptions_overview`,
  `subscriptions_add`, `subscriptions_update`, `subscriptions_delete`, `subscriptions_set_paid`,
  `subscriptions_set_frozen`) so natural-language requests work in Hermes chats, including the
  Telegram gateway bot. Handlers always return structured JSON and declare schemas in
  `plugin.yaml`.
- `/subscriptions` write subcommands: `list`, `add`, `edit`, `delete`, `paid`/`unpaid`,
  `freeze`/`unfreeze`, with positional and `key=value` flags, quote support and Russian aliases.
- Shared `actions.py` layer for subscription resolution, duplicate-name rejection, schedule
  defaults and mutations used by both chat and agent tools.
- New localized errors `subscription_exists` and `subscription_ambiguous` and `chat.*` replies in
  all 14 catalogs.
- `/subscriptions help` (aliases `помощь`, `справка`) lists the chat subcommands in the active
  locale.
- The server-side default reminder days from Settings now apply to new subscriptions created via
  chat, agent tools and the API, not only via the desktop editor.
- JSON import with preview and `merge`/`replace` modes (`POST /import`, Data settings section), with
  per-entry structured validation errors and an automatic backup before replacing.
- Bulk paid marking in chat (`/subscriptions paid all [YYYY-MM]`) and the
  `subscriptions_set_paid_bulk` agent tool.
- Past-months history in the overview payload and desktop Year/Month views.
- Today's Telegram digest preview in the overview status and Notifications settings.
- Cross-process file locking for JSON persistence and rotating corrupt-file quarantine backups.
- RTL direction support for Arabic in the page, settings shell and directive chip with logical CSS
  properties.
- CI Python coverage gate (80% minimum) and `pytest-cov` dev dependency.
- Budgets: config schema version 3 with monthly/yearly/category limits, a Settings **Budgets**
  section, progress bars and over-budget warnings in Overview, plus a 12-month forecast metric.
- CSV import and `.ics` export (RRULEs, VALARMs, line folding), plus backup listing, restore,
  delete and 5-copy rotation in **Settings → Data**.
- Soft-delete trash with restore and permanent delete in **Settings → Data**.
- Background auto-sync worker honouring the Google `autoSync` policy when the page is closed.
- Notification scheduling (daily/weekly + weekday), charge-day reminder toggle and generic Hermes
  gateway channel targets in the Notifications section.
- Bulk selection actions in **All subscriptions** (paid/unpaid, freeze/unfreeze, set category,
  delete with confirmation).
- Per-subscription price history recorded on amount/currency changes and shown as price-change
  insights in Overview.
- File locks extended to Google credentials, provider settings and sync state.
- JavaScript coverage gate with `c8` (85% lines/statements), an accessibility test suite, RTL/Arabic
  layout polish and focus-visible styles for custom controls.

### Fixed

- Upcoming-horizon paid/unpaid totals now use the paid state of the next charge instead of the
  current month's charge, fixing splits near month boundaries.
- Subscription "today" now follows the Hermes timezone (matching Telegram reminders) instead of UTC
  when no clock is injected.
- Chat `period=` flags accept the same English/Russian aliases as positional values.
- CSV export neutralizes spreadsheet formula prefixes in exported text cells.
- The desktop subscription editor no longer resets a draft while the config query is loading.
- The Google OAuth wizard localizes backend errors and ignores failed status polls.
- Upcoming horizon options in the desktop now include 180 and 365 days to match General settings.

## [1.1.0] - 2026-12-16

### Added

- Telegram subscription reminders through the Hermes gateway: a daily no-agent cron check
  delivers a localized digest of upcoming charges (per-subscription reminder days plus the charge
  day; paid and frozen subscriptions skipped) to the Telegram home channel or a chosen chat.
- Telegram section in desktop Settings with enable toggle, send time, delivery chat selection,
  today's reminder count, last/next run status and a test-message button.
- REST routes `GET/POST /integrations/telegram` and `POST /integrations/telegram/test`.
- Config schema version 2 with `notifications.telegram` settings; existing configs load and migrate
  tolerantly.

## [1.0.0] - 2026-12-15

### Added

- Universal, local-first subscriptions page at `/subscriptions` with Overview, Month, Upcoming, Year
  and All subscriptions views, charts, search, filters, sorting and editor dialog.
- Hermes `plugin-data` storage (no workspace files needed) with atomic writes, stable ids,
  revisions and JSON/CSV export.
- Flexible schedule arithmetic: monthly, quarterly (anchor month), yearly, weekly (weekday), once,
  day clamping, paid-ahead month marks, freezing and reminder days.
- Configurable base currency and exchange rates (`open.er-api.com`, 12 h cache) with per-currency
  fallback when rates are missing.
- Optional Google Calendar integration: self-contained OAuth with PKCE loopback, manual code
  fallback, OAuth client/token paste, calendar selection and creation.
- Portable event markers (`[hermes-subscriptions:v1:<id>]` + Google private properties) and import
  preview with create/link/skip decisions.
- Three-way merge sync engine with base snapshots, automatic non-conflicting merges and explicit
  conflict resolution (per-field choices, whole-record actions, stale-version detection).
- Background sync worker with progress, cancel, coalesced rerun, debounced sync-on-change and
  optional auto-sync.
- `/subscriptions` chat command (localized summary, upcoming, month, status, sync, lang, search).
- Desktop settings under Settings → Plugins → Subscriptions: General, Calendars, Data, About.
- 14 language catalogs and locale parity checks.
- Linux/macOS/Windows friendly Python 3.11+ stdlib-only runtime, node:test JS suite, pytest suite,
  CI and release workflows, documentation, issue forms and PR template.

[Unreleased]: https://github.com/NemoKing1210/hermes-subscriptions/compare/v1.2.3...HEAD
[1.2.3]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.2.3
[1.2.2]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.2.2
[1.2.1]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.2.1
[1.2.0]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.2.0
[1.1.0]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.1.0
[1.0.0]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.0.0
