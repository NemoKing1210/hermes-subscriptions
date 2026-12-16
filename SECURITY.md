# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |

## Reporting a vulnerability

Please report security issues privately through GitHub Security Advisories on
[NemoKing1210/hermes-subscriptions](https://github.com/NemoKing1210/hermes-subscriptions/security/advisories/new).
Do not open a public issue for a vulnerability. Include reproduction steps, affected version and
the impact you observed. We aim to acknowledge reports within a few days.

## Scope and design

- The plugin runs inside Hermes with the user's filesystem permissions. It does not use telemetry,
  analytics or third-party servers of ours.
- Outbound hosts used by the plugin:
  - `open.er-api.com` — exchange rates when converted totals are enabled;
  - `accounts.google.com` — Google OAuth authorisation page when connecting a calendar;
  - `oauth2.googleapis.com` — OAuth token exchange, refresh and revoke;
  - `www.googleapis.com` — Google Calendar API (calendar list, calendars, events).
- Telegram reminders do not call Telegram from the plugin: the plugin schedules a no-agent Hermes
  cron job and the Hermes gateway delivers its output through the already configured Telegram bot.
- No credentials are sent anywhere except the Google OAuth/Calendar endpoints listed above. The
  plugin never reads or stores Telegram bot tokens; Telegram delivery is delegated to Hermes.
- Google OAuth uses PKCE (S256) and a random `state`; the loopback listener binds `127.0.0.1` only,
  validates the state value, has a short timeout and stops after one callback.
- Credentials are stored only in `plugin-data/hermes-subscriptions/integrations/google/credentials.json`
  with owner-only permissions where the platform supports it. Tokens and client secrets are never
  returned by the HTTP API, `/diagnostics`, logs or chat replies.
- Remote calendar text is treated as data: trimmed, length-limited, never rendered as HTML or
  evaluated. The frontend does not use `innerHTML` or `document.write`.
- Deletions require explicit confirmation (`confirm=true` on the API and confirmation dialogs in the
  UI). Disconnecting with event removal only deletes events carrying the Hermes marker.
- Exchange rates and calendar data are cached locally under `plugin-data`; clearing the rates cache
  is available in Settings → Data.

## Dependency policy

The Python runtime is standard library only. Contributor tooling (esbuild, ESLint, Prettier, React,
pytest, ruff) is development-only and never ships to users.
