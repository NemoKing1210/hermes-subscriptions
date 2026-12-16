# HTTP API

The plugin mounts a FastAPI router at **`/api/plugins/hermes-subscriptions/`**. The desktop bundle
calls these routes through `ctx.rest` using plugin-relative paths (for example `/overview`). Nothing
here is a public API — it is the seam between the two halves of the plugin and may change between
minor versions.

All routes are authenticated by the host session and return JSON unless noted. Blocking work runs in
a thread, so a slow Google request never stalls the host event loop.

## Errors

A failure returns an HTTP status and a structured body:

```json
{ "code": "google_auth_expired", "params": {}, "detail": "Google authorisation expired" }
```

The UI renders `errors.<code>` from the active locale catalog and interpolates `params`. Codes
include `bad_request`, `subscription_not_found`, `not_found`, `invalid_name`, `invalid_amount`,
`invalid_currency`, `invalid_period`, `invalid_day`, `invalid_month`, `invalid_weekday`,
`invalid_date`, `invalid_remind_days`, `validation_error`, `subscription_exists`,
`subscription_ambiguous`, `invalid_time`, `invalid_target`, `telegram_unavailable`,
`telegram_failed`, `google_not_configured`, `google_no_client`, `google_needs_auth`,
`google_auth_expired`, `google_auth_failed`, `google_bad_client`, `google_bad_token`,
`google_token_missing_client`, `google_scope_missing`, `google_rate_limited`,
`google_unavailable`, `google_bad_response`, `calendar_not_found`, `calendar_no_access`,
`event_not_found`, `sync_in_progress`, `sync_cancelled`, `import_review_required`,
`conflict_not_found`, `conflict_stale`, `network_error`, `response_too_large`, `fx_unavailable`,
`storage_corrupt`, `unknown`.

## Core

| Method | Path | Body / query | Returns |
| --- | --- | --- | --- |
| `GET` | `/health` | — | `{version, subscriptions, frozen, connected, conflicts, storage_corrupt}` |
| `GET` | `/config` | — | normalized config (`general`, `notifications.telegram`) |
| `PUT` | `/config` | `{"patch": {...}}` | config after merge |
| `POST` | `/client-locale` | `{"locale": "ru"}` | `{locale}` |
| `GET` | `/overview` | `days=30&months=12&history=12` | entries, month, horizon, yearly, timeline, history (past months), categories, insights, frozen, warnings, rates metadata, integration summary |
| `GET` | `/subscriptions` | — | `{items: [...]}` |
| `POST` | `/subscriptions` | subscription fields (+ optional `id`) | `{ok, entry}` |
| `DELETE` | `/subscriptions/{id}` | `confirm=true` | `{ok, removed}`; missing confirm → 400 |
| `POST` | `/subscriptions/{id}/freeze` | `{frozen, note?}` | `{ok, entry}` |
| `POST` | `/paid` | `{id, month, paid}` | `{ok, entry}` |
| `POST` | `/paid/bulk` | `{month, paid}` | `{ok, touched}` |
| `POST` | `/import` | `{"data": <exported JSON/CSV or list>, "format"?: "auto"\|"json"\|"csv", "mode": "merge"\|"replace", "preview"?: bool}` | `{ok, applied, backup, counts: {created, updated, skipped}, changes, errors}` |
| `GET` | `/backups` | — | `{items: [{name, size, subscriptions}]}` newest first (keeps at most 5 replace-import backups) |
| `POST` | `/backups/{name}/restore` | — | replaces subscriptions with that backup (creating a backup of current first) |
| `DELETE` | `/backups/{name}` | — | `{ok, removed}` |
| `GET` | `/trash` | — | `{items: [{trash_id, deleted_at, entry}]}` recently deleted subscriptions |
| `POST` | `/trash/{trash_id}/restore` | — | `{ok, entry, trash_id}` |
| `DELETE` | `/trash/{trash_id}` | — | `{ok, removed}` permanently deletes a trash item |
| `POST` | `/cache/clear` | `{"kind": "rates"}` | `{cleared: ["rates"]}` |
| `GET` | `/export` | `format=json\|csv\|ics` | file download with `Content-Disposition`; text cells that begin with a spreadsheet formula character are prefixed with `'` in CSV; ICS includes RRULEs and VALARMs |
| `GET` | `/diagnostics` | — | paths, versions, sizes, last sync, no secrets |

`month` accepts `current`, empty, or `YYYY-MM`. `days` is clamped (1..730), `months` (1..36) and
`history` (0..36). Overview includes `budgets` (monthly/yearly/category progress against configured
limits), `forecast` (next 12 months total and average) and `insights.price_changes` from stored price
history. Import matches existing entries by id first and then by case-insensitive exact name; preview
never writes, any per-entry error blocks apply, and a replace import writes
`subscriptions.backup-YYYYMMDD-HHMMSS.json` (kept newest 5) before replacing the store.
Amounts in overview converted totals are objects `{value, complete, missing}`; per-currency maps are
keyed by ISO 4217 code. "Today" for overview, chat, paid/frozen defaults and reminders follows the
Hermes timezone (`hermes_time` when available), matching the Telegram reminder digest.

## Telegram notifications

| Method | Path | Body / query | Returns |
| --- | --- | --- | --- |
| `GET` | `/integrations/telegram` | — | `{provider, available, enabled, time, target, today_count, preview, job, targets, gateway, script}` |
| `POST` | `/integrations/telegram` | `{enabled?, time?, target?}` | status after syncing the Hermes cron job |
| `POST` | `/integrations/telegram/test` | — | `{ok: true}` after sending a localized test message |

`time` is `HH:MM` (24-hour). `schedule` is `daily` or `weekly` with `weekday` 0..6 (0 = Monday),
`remind_on_day` toggles charge-day reminders, and `target` may be any Hermes gateway target such as
`telegram` or `telegram:<chat_id>[:<thread>]` (targets come from the gateway channel directory).
Enabling creates or updates the no-agent Hermes cron job and the generated script shim; disabling
removes them. Errors use `invalid_time`, `invalid_target`,
`telegram_unavailable` and `telegram_failed`. `preview` is the localized digest text for today
(empty when nothing is due). The plugin never returns or stores Telegram bot tokens.

## Google Calendar integration

| Method | Path | Body / query | Returns |
| --- | --- | --- | --- |
| `GET` | `/integrations` | — | `{items: [google status, telegram status]}` |
| `GET` | `/integrations/google` | — | provider status, auth metadata, calendar, policies, last sync, conflict count, import gate (no secrets) |
| `POST` | `/integrations/google/client` | `{json}` or `{client_id, client_secret}` | status after saving OAuth client |
| `POST` | `/integrations/google/token` | `{token}` (old `google_token.json` JSON) | status after live refresh validation |
| `POST` | `/integrations/google/auth/start` | — | `{url, redirect_uri}` loopback authorisation URL |
| `GET` | `/integrations/google/auth/status` | — | `{state: idle\|pending\|done\|error, error?}` |
| `POST` | `/integrations/google/auth/code` | `{code}` (code or redirect URL) | auth status |
| `POST` | `/integrations/google/auth/cancel` | — | `{ok}` |
| `GET` | `/integrations/google/calendars` | — | `{items: [{id, summary, primary, timeZone, accessRole}]}` |
| `POST` | `/integrations/google/calendar` | `{action: select\|create, calendarId?/summary?, timeZone?, switchMode?}` | `{ok, calendar, mode, needsImportReview, deleted?}` |
| `POST` | `/integrations/google/policy` | `{conflictPolicy?, syncOnChange?, autoSync?, syncDebounceMs?}` | saved policy |
| `POST` | `/integrations/google/import/preview` | `{includeUnmarked?}` | `{items, total, calendar}` |
| `POST` | `/integrations/google/import/apply` | `{eventIds, actions?, skip?}` | `{imported, linked, skipped, ids}` |
| `POST` | `/integrations/google/import/skip` | — | `{skipped: true}` clears the import-review gate |
| `POST` | `/integrations/google/sync` | `{forceFull?}` | sync job status |
| `GET` | `/integrations/google/sync/status` | — | `{running, phase, total, processed, created, updated, deleted, pulled, conflicts, warnings, started_at, finished_at, error, cancel_requested, rerun_requested}` |
| `POST` | `/integrations/google/sync/cancel` | — | job status with `cancel_requested` |
| `GET` | `/integrations/google/conflicts` | — | `{items: [...]}` |
| `POST` | `/integrations/google/conflicts/{id}/resolve` | `{version, choices?, action?}` | `{resolved, conflicts}` |
| `POST` | `/integrations/google/disconnect` | `{confirm, removeEvents?, revoke?}` | `{ok, disconnected, deleted}` |

`eventIds` in import apply are the `remoteId` values returned by preview; `actions` maps an event id
to `"create"`, `"link"` or `"skip"`. Imports set `needsImportReview` on calendar selection when
candidates exist, and `POST /integrations/google/sync` returns `409 import_review_required` until the
gate is cleared by apply or skip.
