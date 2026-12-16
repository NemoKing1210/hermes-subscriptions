# Changelog

All notable changes to this project will be documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/NemoKing1210/hermes-subscriptions/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.1.0
[1.0.0]: https://github.com/NemoKing1210/hermes-subscriptions/releases/tag/v1.0.0
