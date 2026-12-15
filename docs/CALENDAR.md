# Calendar integration and merge specification

Calendar support is an optional integration layer. Hermes `subscriptions.json` is the source of
truth; calendars are projections that can also feed edits back through a three-way merge.

## Provider contract

`dashboard/hermes_subscriptions/integrations/base.py` defines the provider-neutral protocol and
dataclasses:

- `CalendarInfo {id, summary, primary, time_zone, access_role}`
- `RemoteEvent {remote_id, etag, updated, status, summary, description, start_date, end_date,
  recurrence, reminder_minutes, private_props}`
- `EventRecord {remote_id, subscription_id, revision, snapshot, parse_error}`
- `FetchResult {events, next_sync_token, full_resync}`
- `ImportCandidate {remote_id, source, fields, confidence, raw_summary, matched_subscription_id,
  duplicate_of, parse_note}`
- `CalendarProvider` protocol: status, list/create/select calendar, fetch events, insert/update/
  delete event, decode managed event, parse import candidate, revoke.

The merge engine consumes `EventRecord` and snapshots; it never talks to Google directly. New
providers implement the protocol and its encoding/decoding and reuse the engine.

## Shared fields and local-only fields

Shared with events (the snapshot): `name, amount, currency, period, day, month, weekday, date,
remind_days, note`.

Local-only: `category, paid_months, frozen_since, frozen_note, created_at, updated_at, revision`.

Freezing or deleting a subscription removes its managed event; unfreezing recreates it.

## Google event marking

Every managed event is marked in three ways:

1. **Google private extended properties** (hidden, queryable):
   - `hermesSubscriptions = v1`
   - `hermesSubscriptionId = <uuid>`
   - `hermesSubscriptionRevision = <revision>`
   - `hermesSubscriptionSource = hermes-subscriptions`
2. **Visible summary**: `💳 {name}` or `💳 {name} — {amount} {currency}` (keeps compatibility with
   the old plugin's events).
3. **Portable footer line** at the end of the description:
   `[hermes-subscriptions:v1:<uuid>]` on its own line, preceded by the user note and a blank line.
   The footer survives clients that hide extended properties and makes events self-identifying on
   import.

Decoding requires an all-day event (`start.date`); timed events or broken summaries become
`parse_error: "unparseable"` conflicts instead of being overwritten. A known marker id is required
for a managed event; unmarked events are only considered during explicit import scanning.

### Recurrence encoding

All-day events start on the next charge on/after today and end the following day. Rules preserve
local day clamping:

- day 1–28 → `FREQ=MONTHLY;BYMONTHDAY=<day>`
- day 29 → `FREQ=MONTHLY;BYMONTHDAY=28,29;BYSETPOS=-1`
- day 30 → `FREQ=MONTHLY;BYMONTHDAY=28,29,30;BYSETPOS=-1`
- day 31 → `FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1`
- quarterly adds `INTERVAL=3` and starts in the anchor `month`
- yearly: `FREQ=YEARLY;BYMONTH=<m>;BYMONTHDAY=<d>` (with `BYSETPOS=-1` over candidate days when the
  day exceeds 28)
- weekly: `FREQ=WEEKLY;BYDAY=<MO..SU>`
- once: no recurrence

Reminders become popup overrides only for `remind_days * 1440` values Google accepts; unsupported
values are omitted and reported in sync warnings.

### Legacy and unmarked events

Legacy parsing recognises `hermes_sub` private properties, old Russian description labels
(`Подписка:`, `Стоимость:`, `Период:`, `День списания:`, `— создано Hermes`) and the old `💳`
summary. Import preview can optionally list unmarked events in the selected calendar and parse them
heuristically (summary, amount/currency, RRULE, reminders, note) with a confidence level. Nothing is
imported without explicit selection; matched legacy candidates can link to an already-imported
subscription by schedule signature (normalized name + period + day/month/weekday/date).

## Three-way merge

State keeps a `links` entry per subscription: `{eventId, base, baseRevision, adopted?, ignored?}`.
`base` is the last agreed snapshot. On every sync the planner compares `base`, `local` and `remote`
for each shared field:

- local changed, remote unchanged → push event update;
- local unchanged, remote changed → pull into the local subscription (bump revision);
- both changed to the same value → update base;
- both changed differently → field conflict;
- adopted links (imported legacy/unmarked events) are rewritten once into canonical marked format.

Conflict policies: `ask` (default: pause that subscription, persist a conflict record with field
diffs and a `suggested` merge), `local` (Hermes wins automatically), `remote` (calendar wins).

Whole-record cases:

- remote event missing → `remote_deleted` conflict (recreate or delete local per policy/resolution);
- local subscription deleted → tombstone waits for remote deletion; if the remote changed meanwhile
  and policy is `ask`, a `local_deleted_remote_changed` conflict offers delete both or restore;
  policy `remote` restores from the calendar snapshot;
- unreadable managed event → `unparseable_event` conflict (rewrite from Hermes or ignore link);
- marked event with an unknown subscription id → `orphan_event` conflict (import or delete remote).

Conflict records carry `{id, kind, subscriptionId, eventId, version, createdAt, updatedAt, base,
local, remote, suggested, fields, localRevision}`. Resolution endpoints (`POST
/integrations/google/conflicts/{id}/resolve`) validate the `version` and local snapshot; if anything
changed, the conflict is refreshed (version bumped) and the API returns `409 conflict_stale` so the
UI reloads current values. Resolved choices update the local entry, rewrite the event, refresh the
base snapshot and remove the conflict.

Conflicts are stored in `integrations/google/state.json`; `local`/`remote` snapshots let the UI show
side-by-side diffs and `suggested` merges non-conflicting fields automatically.

## Import gate and calendar switch

Selecting a calendar scans for managed/legacy candidates; if any exist `needsImportReview` is set
and sync is blocked with `409 import_review_required` until the user imports selected events or skips.
Changing calendars is explicit: `move` deletes managed events from the old calendar (only events
with the Hermes marker), recreates them in the new one on the next sync; `leave` keeps old events.
Links, tombstones, conflicts and sync token are reset in both modes; local subscriptions stay.

## Google OAuth

Open-source builds do not ship an OAuth client secret. The user either creates their own **Desktop
app** OAuth client in Google Cloud (enable Calendar API, configure consent/audience, download JSON)
or pastes an existing `google_token.json`. A pasted token must include the `client_id` and
`client_secret` that issued its refresh token; bare refresh tokens are rejected. Credentials are
validated with a live token refresh before being saved.

- Scope: `https://www.googleapis.com/auth/calendar` only.
- Authorisation: PKCE S256 + random state + loopback HTTP listener on `127.0.0.1:<ephemeral>` with a
  5-minute timeout; manual code/redirect-URL paste fallback.
- Token refresh happens on expiry/401; `invalid_grant` marks the integration expired and maps to
  `google_auth_expired`.
- Credentials live in `integrations/google/credentials.json` (owner-only permissions where
  supported) and are never returned by APIs, logs or diagnostics.
- Revoke calls Google's revoke endpoint and removes the local credentials file.

## Google REST client

Self-contained `urllib` client for `calendarList.list`, `calendars.insert`,
`events.list/insert/update/delete`. It handles pagination, incremental `syncToken` (with 410 →
`SyncTokenExpired` → full reconcile), 404/410 delete tolerance, retries on 429/5xx/403 rate limits
with exponential backoff and `Retry-After`, and maps Google failures to structured plugin error
codes.
