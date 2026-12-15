// desktop/src/index.js
import {
  Button as Button19,
  COMPOSER_AREAS,
  PALETTE_AREA,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  TRANSCRIPT_DIRECTIVE_AREA,
  host as host11,
  icons as icons8,
  usePluginI18n as usePluginI18n3,
  useQuery as useQuery13
} from "@hermes/plugin-sdk";
import { jsx as jsx32 } from "react/jsx-runtime";

// desktop/src/const.js
var ID = "hermes-subscriptions";
var PAGE_PATH = "/subscriptions";
var EXPORT_BASE_URL = "/api/plugins/hermes-subscriptions";
var TABS = [
  { id: "overview", labelKey: "tabOverview", icon: "BarChart3" },
  { id: "month", labelKey: "tabMonth", icon: "Clock" },
  { id: "upcoming", labelKey: "tabUpcoming", icon: "Send" },
  { id: "year", labelKey: "tabYear", icon: "CreditCard" },
  { id: "all", labelKey: "tabAll", icon: "Layers3" }
];
var TAB_IDS = TABS.map((tab) => tab.id);
var FILTERS = ["all", "recurring", "oneoff", "paid", "frozen"];
var SORTS = ["date", "year", "amount", "name"];
var PERIODS = ["monthly", "quarterly", "yearly", "weekly", "once"];
var HORIZONS = [14, 30, 60, 90];
var CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "RUB",
  "UAH",
  "JPY",
  "CNY",
  "KRW",
  "TRY",
  "SAR",
  "CHF",
  "CAD",
  "AUD",
  "BRL",
  "INR",
  "PLN"
];
var PALETTE = [
  "var(--ui-accent)",
  "var(--ui-blue)",
  "var(--ui-green)",
  "var(--ui-orange)",
  "var(--ui-purple)",
  "var(--ui-cyan)",
  "var(--ui-yellow)",
  "var(--ui-red)"
];

// desktop/src/api.js
var restRef = null;
var apiRef = null;
function setRest(fn) {
  restRef = fn;
  apiRef = null;
}
function getApi() {
  if (!apiRef) {
    apiRef = createApi((path, opts) => {
      if (!restRef) return Promise.reject(new Error("plugin is not ready"));
      return restRef(path, opts);
    });
  }
  return apiRef;
}
function qs(params = {}) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === void 0 || value === "") continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
  }
  return parts.join("&");
}
function withQuery(path, params) {
  const query = qs(params);
  return query ? `${path}?${query}` : path;
}
function createApi(rest) {
  const call = (path, opts) => rest(path, opts);
  const get = (path, params) => call(withQuery(path, params));
  const post = (path, body = {}) => call(path, { method: "POST", body });
  const put = (path, body = {}) => call(path, { method: "PUT", body });
  return {
    health: () => get("/health"),
    config: () => get("/config"),
    saveConfig: (patch) => put("/config", { patch }),
    setClientLocale: (locale) => post("/client-locale", { locale }),
    overview: (params) => get("/overview", params),
    listSubscriptions: () => get("/subscriptions"),
    saveSubscription: (payload) => post("/subscriptions", payload),
    deleteSubscription: (id) => call(`/subscriptions/${encodeURIComponent(id)}?confirm=true`, { method: "DELETE" }),
    freeze: (id, frozen, note) => post(`/subscriptions/${encodeURIComponent(id)}/freeze`, { frozen, note }),
    setPaid: (id, month, paid) => post("/paid", { id, month, paid }),
    setPaidBulk: (month, paid) => post("/paid/bulk", { month, paid }),
    legacyPreview: () => get("/legacy/preview"),
    legacyImport: (body) => post("/legacy/import", body),
    clearCache: (kind) => post("/cache/clear", { kind }),
    exportUrl: (format2 = "json") => `${EXPORT_BASE_URL}/export?format=${encodeURIComponent(format2)}`,
    diagnostics: () => get("/diagnostics"),
    googleStatus: () => get("/integrations/google"),
    saveGoogleClient: (body) => post("/integrations/google/client", body),
    saveGoogleToken: (body) => post("/integrations/google/token", body),
    googleAuthStart: () => post("/integrations/google/auth/start"),
    googleAuthStatus: () => get("/integrations/google/auth/status"),
    googleAuthCode: (code) => post("/integrations/google/auth/code", { code }),
    googleAuthCancel: () => post("/integrations/google/auth/cancel"),
    googleCalendars: () => get("/integrations/google/calendars"),
    googleCalendar: (body) => post("/integrations/google/calendar", body),
    updateGooglePolicy: (body) => post("/integrations/google/policy", body),
    googleImportPreview: (body = {}) => post("/integrations/google/import/preview", body),
    googleImportApply: (body) => post("/integrations/google/import/apply", body),
    googleImportSkip: () => post("/integrations/google/import/skip"),
    sync: (body = {}) => post("/integrations/google/sync", body),
    syncStatus: () => get("/integrations/google/sync/status"),
    cancelSync: () => post("/integrations/google/sync/cancel"),
    googleConflicts: () => get("/integrations/google/conflicts"),
    resolveConflict: (id, body) => post(`/integrations/google/conflicts/${encodeURIComponent(id)}/resolve`, body),
    disconnectGoogle: (body) => post("/integrations/google/disconnect", body)
  };
}

// locales/ar.json
var ar_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/de.json
var de_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/en.json
var en_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/es.json
var es_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/fr.json
var fr_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/it.json
var it_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/ja.json
var ja_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/ko.json
var ko_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/pt.json
var pt_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/ru.json
var ru_default = {
  meta: {
    name: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438"
  },
  errors: {
    bad_request: "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0437\u0430\u043F\u0440\u043E\u0441.",
    subscription_not_found: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430.",
    not_found: "\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    validation_error: "\u041D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u043F\u043E\u043B\u044F \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u044B \u043D\u0435\u0432\u0435\u0440\u043D\u043E.",
    invalid_name: "\u041D\u0443\u0436\u043D\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438.",
    invalid_amount: "\u0421\u0443\u043C\u043C\u0430 \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u043D\u0435\u043E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u043C \u0447\u0438\u0441\u043B\u043E\u043C.",
    invalid_currency: "\u0412\u0430\u043B\u044E\u0442\u0430 \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u0442\u0440\u0451\u0445\u0431\u0443\u043A\u0432\u0435\u043D\u043D\u044B\u043C \u043A\u043E\u0434\u043E\u043C ISO.",
    invalid_period: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u043F\u0435\u0440\u0438\u043E\u0434.",
    invalid_day: "\u0414\u0435\u043D\u044C \u043C\u0435\u0441\u044F\u0446\u0430 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043E\u0442 1 \u0434\u043E 31.",
    invalid_month: "\u041C\u0435\u0441\u044F\u0446 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043E\u0442 1 \u0434\u043E 12.",
    invalid_weekday: "\u0414\u0435\u043D\u044C \u043D\u0435\u0434\u0435\u043B\u0438 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043E\u0442 \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430 \u0434\u043E \u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u044F.",
    invalid_date: "\u0414\u0430\u0442\u0430 \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u0432 \u0444\u043E\u0440\u043C\u0430\u0442\u0435 \u0413\u0413\u0413\u0413-\u041C\u041C-\u0414\u0414.",
    invalid_remind_days: "\u0414\u043D\u0438 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439 \u0434\u043E\u043B\u0436\u043D\u044B \u0431\u044B\u0442\u044C \u0446\u0435\u043B\u044B\u043C\u0438 \u0447\u0438\u0441\u043B\u0430\u043C\u0438 \u043E\u0442 0 \u0434\u043E 30.",
    storage_corrupt: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435.",
    fx_unavailable: "\u041A\u0443\u0440\u0441\u044B \u0432\u0430\u043B\u044E\u0442 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B.",
    legacy_not_found: "\u0421\u0442\u0430\u0440\u044B\u0439 \u0444\u0430\u0439\u043B \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D.",
    legacy_corrupt: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0441\u0442\u0430\u0440\u044B\u0439 \u0444\u0430\u0439\u043B \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A.",
    google_not_configured: "Google \u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D.",
    google_no_client: "\u041D\u0435\u0442 \u0434\u0430\u043D\u043D\u044B\u0445 OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430 Google.",
    google_needs_auth: "\u041D\u0443\u0436\u043D\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F Google.",
    google_auth_expired: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F Google \u0438\u0441\u0442\u0435\u043A\u043B\u0430. \u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0437\u0430\u043D\u043E\u0432\u043E.",
    google_auth_failed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u0442\u044C\u0441\u044F \u0432 Google.",
    google_bad_client: "\u042D\u0442\u043E \u043D\u0435 \u043F\u043E\u0445\u043E\u0436\u0435 \u043D\u0430 JSON OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430 Google.",
    google_bad_token: "\u042D\u0442\u043E \u043D\u0435 \u043F\u043E\u0445\u043E\u0436\u0435 \u043D\u0430 JSON \u0442\u043E\u043A\u0435\u043D\u0430 Google.",
    google_token_missing_client: "\u0414\u043B\u044F \u0442\u043E\u043A\u0435\u043D\u0430 \u043D\u0443\u0436\u043D\u044B \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0435 client id \u0438 secret OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430.",
    google_scope_missing: "\u041D\u0435\u0442 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u044F \u043D\u0430 Google \u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C. \u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0437\u0430\u043D\u043E\u0432\u043E.",
    google_rate_limited: "Google \u043F\u0440\u043E\u0441\u0438\u0442 \u0441\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0435\u043C\u043F. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0447\u0443\u0442\u044C \u043F\u043E\u0437\u0436\u0435.",
    google_unavailable: "Google \u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.",
    google_bad_response: "Google \u0432\u0435\u0440\u043D\u0443\u043B \u043D\u0435\u043E\u0436\u0438\u0434\u0430\u043D\u043D\u044B\u0439 \u043E\u0442\u0432\u0435\u0442.",
    calendar_not_found: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D.",
    calendar_no_access: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u043C\u0443 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044E.",
    event_not_found: "\u0421\u043E\u0431\u044B\u0442\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    sync_in_progress: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0443\u0436\u0435 \u0438\u0434\u0451\u0442.",
    sync_cancelled: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u043E\u0442\u043C\u0435\u043D\u0435\u043D\u0430.",
    import_review_required: "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F.",
    conflict_not_found: "\u042D\u0442\u043E\u0433\u043E \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u0430 \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0435\u0442.",
    conflict_stale: "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442 \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043E\u0431\u043D\u043E\u0432\u043B\u0451\u043D\u043D\u044B\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F.",
    network_error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u0432\u044F\u0437\u0430\u0442\u044C\u0441\u044F \u0441 \u0441\u0435\u0440\u0432\u0435\u0440\u043E\u043C. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u0438 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0441\u043D\u043E\u0432\u0430.",
    response_too_large: "\u041E\u0442\u0432\u0435\u0442 \u043E\u043A\u0430\u0437\u0430\u043B\u0441\u044F \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u0438\u043C.",
    unknown: "\u0427\u0442\u043E-\u0442\u043E \u043F\u043E\u0448\u043B\u043E \u043D\u0435 \u0442\u0430\u043A."
  },
  warnings: {
    missing_amount: "\xAB{name}\xBB: \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u0430 \u0441\u0443\u043C\u043C\u0430.",
    legacy_skipped_entry: "\u0417\u0430\u043F\u0438\u0441\u044C \u2116{index} \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u0430."
  },
  periods: {
    monthly: "\u0435\u0436\u0435\u043C\u0435\u0441\u044F\u0447\u043D\u043E",
    quarterly: "\u0440\u0430\u0437 \u0432 \u043A\u0432\u0430\u0440\u0442\u0430\u043B",
    yearly: "\u0440\u0430\u0437 \u0432 \u0433\u043E\u0434",
    weekly: "\u0435\u0436\u0435\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E",
    once: "\u0440\u0430\u0437\u043E\u0432\u043E"
  },
  periods_short: {
    monthly: "\u043C\u0435\u0441",
    quarterly: "\u043A\u0432",
    yearly: "\u0433\u043E\u0434",
    weekly: "\u043D\u0435\u0434",
    once: "\u0440\u0430\u0437"
  },
  months: {
    "1": "\u044F\u043D\u0432\u0430\u0440\u044C",
    "2": "\u0444\u0435\u0432\u0440\u0430\u043B\u044C",
    "3": "\u043C\u0430\u0440\u0442",
    "4": "\u0430\u043F\u0440\u0435\u043B\u044C",
    "5": "\u043C\u0430\u0439",
    "6": "\u0438\u044E\u043D\u044C",
    "7": "\u0438\u044E\u043B\u044C",
    "8": "\u0430\u0432\u0433\u0443\u0441\u0442",
    "9": "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044C",
    "10": "\u043E\u043A\u0442\u044F\u0431\u0440\u044C",
    "11": "\u043D\u043E\u044F\u0431\u0440\u044C",
    "12": "\u0434\u0435\u043A\u0430\u0431\u0440\u044C"
  },
  chat: {
    summary: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \xB7 {date}\n\u0412 \u044D\u0442\u043E\u043C \u043C\u0435\u0441\u044F\u0446\u0435: {month_total}\n\u0412 \u0433\u043E\u0434 (\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435): {year_total}",
    not_configured: "\u041F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u043F\u043E\u043A\u0430 \u043D\u0435\u0442.",
    status_ok: "\u041F\u043E\u0434\u043F\u0438\u0441\u043E\u043A: {count}\n\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043E: {frozen}\n\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C: {calendar}\n\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F: {last_sync}",
    status_sync: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F: {phase}{detail}",
    upcoming_header: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F",
    month_header: "\u0421\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u0437\u0430 {month}",
    year_line: "\u0412 \u0433\u043E\u0434 (\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435): {total}",
    rate_line: "\u041A\u0443\u0440\u0441: {date} \xB7 {base} ({source})",
    empty: "\u041F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0445 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u043D\u0435\u0442.",
    more: "\u0435\u0449\u0451 +{count}",
    lang_set: "\u042F\u0437\u044B\u043A \u0447\u0430\u0442\u0430: {locale}.",
    lang_unsupported: "{locale} \u043D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F.",
    search_header: "\u0421\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u044F",
    sync_started: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u0430.",
    sync_none: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D.",
    conflicts: "\u041E\u0442\u043A\u0440\u044B\u0442\u044B\u0445 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u043E\u0432: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/tr.json
var tr_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/uk.json
var uk_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/zh.json
var zh_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// locales/zh-hant.json
var zh_hant_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "That subscription was not found.",
    not_found: "Not found.",
    validation_error: "Some fields are invalid.",
    invalid_name: "A subscription name is required.",
    invalid_amount: "Amount must be a non-negative number.",
    invalid_currency: "Currency must be a 3-letter ISO code.",
    invalid_period: "Choose a supported period.",
    invalid_day: "Day of month must be between 1 and 31.",
    invalid_month: "Month must be between 1 and 12.",
    invalid_weekday: "Weekday must be between Monday and Sunday.",
    invalid_date: "Date must be a valid YYYY-MM-DD date.",
    invalid_remind_days: "Reminder days must be whole numbers between 0 and 30.",
    storage_corrupt: "Stored data could not be read.",
    fx_unavailable: "Exchange rates are unavailable right now.",
    legacy_not_found: "No old subscriptions file was found.",
    legacy_corrupt: "The old subscriptions file could not be read.",
    google_not_configured: "Google Calendar is not connected.",
    google_no_client: "Google OAuth client credentials are missing.",
    google_needs_auth: "Google authorisation is required.",
    google_auth_expired: "Google authorisation expired. Reconnect the calendar.",
    google_auth_failed: "Google authorisation failed.",
    google_bad_client: "That is not a valid Google OAuth client JSON.",
    google_bad_token: "That is not a valid Google token JSON.",
    google_token_missing_client: "The token needs the matching OAuth client id and secret.",
    google_scope_missing: "Google Calendar permission is missing. Reconnect the calendar.",
    google_rate_limited: "Google asked us to slow down. Try again shortly.",
    google_unavailable: "Google Calendar is unavailable right now.",
    google_bad_response: "Google returned an unexpected response.",
    calendar_not_found: "That calendar was not found.",
    calendar_no_access: "No access to the selected calendar.",
    event_not_found: "That calendar event was not found.",
    sync_in_progress: "A sync is already running.",
    sync_cancelled: "The sync was cancelled.",
    import_review_required: "Review existing calendar events before syncing.",
    conflict_not_found: "That conflict no longer exists.",
    conflict_stale: "The conflict changed since it was loaded. Review the updated values.",
    network_error: "Could not reach the server. Check your connection and try again.",
    response_too_large: "The response was too large.",
    unknown: "Something went wrong."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D has no amount.",
    legacy_skipped_entry: "Entry {index} was skipped."
  },
  periods: {
    monthly: "monthly",
    quarterly: "quarterly",
    yearly: "yearly",
    weekly: "weekly",
    once: "one-time"
  },
  periods_short: {
    monthly: "mo",
    quarterly: "qtr",
    yearly: "yr",
    weekly: "wk",
    once: "once"
  },
  months: {
    "1": "January",
    "2": "February",
    "3": "March",
    "4": "April",
    "5": "May",
    "6": "June",
    "7": "July",
    "8": "August",
    "9": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  },
  chat: {
    summary: "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} \xB7 {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}"
  },
  about_dataPath: "Data folder",
  about_diagnosticsHint: "Diagnostics (no secrets)",
  about_license: "License",
  about_openRepository: "Open repository",
  about_outbound: "Outbound hosts",
  about_outboundHosts: "open.er-api.com (exchange rates), Google Calendar API (only after you connect)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Add subscription",
  addTitle: "New subscription",
  added: "Subscription added",
  allSubs: "All subscriptions",
  appLoading: "Loading\u2026",
  autoSync_6h: "Every 6 hours",
  autoSync_daily: "Daily",
  autoSync_off: "Off",
  autoSync_weekly: "Weekly",
  backToOverview: "Back to overview",
  calendar_create: "Create a calendar",
  calendar_createHint: "A dedicated calendar keeps subscription events apart (timezone {timeZone}).",
  calendar_createPlaceholder: "Subscriptions",
  calendar_none: "No calendar selected yet",
  calendar_select: "Use this calendar",
  calendar_selected: "Selected",
  calendar_switchLeave: "Leave old events",
  calendar_switchMove: "Move Hermes events",
  calendar_switchPrompt: "Where should Hermes events go?",
  calendar_title: "Calendar",
  cancel: "Cancel",
  categoryHint: "optional: software, entertainment\u2026",
  clickMonth: "click a bar for details",
  close: "Close",
  conflictApply: "Apply",
  conflictDestructiveConfirm: "This changes local or remote data. Continue?",
  conflictDestructiveTitle: "Confirm resolution",
  conflictKind_field_conflict: "Field conflict",
  conflictKind_local_deleted_remote_changed: "Deleted locally, changed in calendar",
  conflictKind_orphan_event: "Event in calendar without subscription",
  conflictKind_remote_deleted: "Deleted in calendar",
  conflictKind_unparseable_event: "Unreadable calendar event",
  conflictLocal: "Hermes",
  conflictRemote: "Calendar",
  conflictStaleNotice: "The conflict changed since it was loaded. Review the refreshed values.",
  conflict_action_apply: "Apply",
  conflict_action_delete_local: "Delete local subscription",
  conflict_action_delete_remote: "Delete calendar event",
  conflict_action_ignore: "Ignore event",
  conflict_action_import: "Import as subscription",
  conflict_action_recreate: "Recreate calendar event",
  conflict_action_restore: "Restore subscription",
  conflict_action_rewrite: "Rewrite event from Hermes",
  conflictsEmpty: "No open conflicts.",
  conflictsHint: "Choose what to keep for each difference.",
  conflictsTitle: "Conflicts",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySummary: "Copy summary",
  copySummaryHint: "Copy a text summary of totals and upcoming charges",
  countCol: "Count",
  create: "Create",
  currencyShare: "Currency shares",
  daysShort: "days",
  edit: "Edit",
  editHint: "Amount, schedule and reminders.",
  editTitle: "Edit subscription",
  empty: "Nothing here",
  emptyHint: "Nothing matched this filter.",
  emptyHorizonHint: "No charges in this horizon \u2014 try a longer range.",
  emptyMonthHint: "No charges in this month.",
  errorTitle: "Could not load subscriptions",
  fieldAmount: "Amount",
  fieldCategory: "Category",
  fieldCurrency: "Currency",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Charge day",
  fieldFrozen: "Frozen",
  fieldFrozenHint: "stays in the list but is excluded from totals and the calendar",
  fieldMonth: "Month",
  fieldName: "Name",
  fieldNote: "Note",
  fieldPeriod: "Period",
  fieldRemind: "Remind me before (days)",
  fieldWeekday: "Weekday",
  fields: {
    amount: "Amount",
    currency: "Currency",
    date: "Date",
    day: "Day",
    month: "Month",
    name: "Name",
    note: "Note",
    period: "Period",
    remind_days: "Reminders",
    weekday: "Weekday"
  },
  freeze: "Freeze",
  frozenBadge: "frozen",
  frozenDone: "Subscription frozen",
  frozenHint: "Excluded from totals, upcoming charges and the calendar",
  frozenPanel: "Frozen subscriptions",
  frozenSince: "Frozen since",
  googleState_error: "Error",
  googleState_expired: "Authorisation expired",
  googleState_needs_auth: "Authorisation needed",
  googleState_no_client: "OAuth client needed",
  googleState_not_configured: "Not connected",
  googleState_ready: "Connected",
  google_authDone: "Authorisation complete",
  google_authPending: "Waiting for Google authorisation\u2026",
  google_cancelAuth: "Cancel authorisation",
  google_client: "OAuth client",
  google_clientId: "Client ID",
  google_clientMissing: "Create a Desktop OAuth client in Google Cloud and paste its JSON here.",
  google_clientPlaceholder: "Paste the downloaded OAuth client JSON",
  google_clientReady: "OAuth client saved",
  google_codePlaceholder: "Authorisation code or redirect URL",
  google_connected: "Connected",
  google_disconnect: "Disconnect calendar",
  google_disconnectConfirm: "Disconnect Google Calendar from this plugin?",
  google_disconnectHint: "Local subscriptions stay; the calendar stops syncing.",
  google_disconnectRemoveEvents: "Remove events created by Hermes",
  google_disconnectRevoke: "Revoke the Google token",
  google_disconnectTitle: "Disconnect calendar",
  google_disconnected: "Calendar disconnected",
  google_disconnectedState: "Not connected",
  google_importGate: "Review existing events",
  google_importGateHint: "Existing calendar events must be imported or skipped before the first sync.",
  google_lastSync: "Last sync",
  google_links: "Google Cloud links",
  google_neverSynced: "Never synced",
  google_openAudience: "Test users",
  google_openAuth: "Open authorisation page",
  google_openCredentials: "Credentials",
  google_openDocs: "OAuth docs",
  google_openLibrary: "Enable Calendar API",
  google_saveClient: "Save OAuth client",
  google_saveToken: "Save token",
  google_scopes: "Granted scopes",
  google_startAuth: "Authorise with Google",
  google_status: "Google Calendar",
  google_statusHint: "Optional calendar integration",
  google_stepAuth: "3. Authorise: open the Google link and paste the code if needed",
  google_stepClient: "1. Create a Desktop OAuth client in Google Cloud and paste the JSON",
  google_stepToken: "Or paste an existing google_token.json",
  google_submitCode: "Submit code",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "No token yet",
  google_tokenPlaceholder: "Paste google_token.json or its contents",
  google_tokenReady: "Token saved",
  importAction: "Action",
  importAction_create: "Create",
  importAction_link: "Link",
  importAction_skip: "Skip",
  importApply: "Import selected",
  importConfidence_high: "High confidence",
  importConfidence_low: "Low confidence",
  importConfidence_medium: "Medium confidence",
  importDone: "Imported {count} items",
  importDuplicate: "Duplicate",
  importEmpty: "No calendar events found to import.",
  importHint: "Choose which calendar events to turn into subscriptions.",
  importIncludeUnmarked: "Include unmarked events",
  importMatched: "Matches existing",
  importOpen: "Import from calendar",
  importSkip: "Skip import",
  importSource_legacy: "Old plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarked",
  importTitle: "Import from calendar",
  insights: "Insights",
  insightsHint: "annualised costs and currency mix",
  keepLocal: "Keep Hermes",
  keepRemote: "Keep calendar",
  labels: {
    today: "today",
    tomorrow: "tomorrow",
    days_overdue: {
      one: "{count} day overdue",
      other: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days"
    }
  },
  legacyBanner: "Old plugin file found with {count} subscriptions.",
  legacyBannerTitle: "Legacy subscriptions found",
  legacyEmpty: "Nothing to import.",
  legacyHint: "Review the old personal plugin's subscriptions before importing.",
  legacyImport: "Import",
  legacyImported: "Imported {count} subscriptions",
  legacyOpen: "Review",
  legacyTitle: "Import legacy subscriptions",
  markPaid: "Mark paid",
  markWholeMonth: "Mark whole month paid",
  markedPaid: "Marked paid",
  markedWhole: "Whole month marked paid",
  monthCol: "Month",
  monthHint: "selected month",
  monthTable: "Months",
  monthTableHint: "paid ahead vs planned",
  monthTotal: "Month total",
  nameHint: "Netflix",
  nextCharge: "Next charge",
  noNextCharge: "no next charge",
  other: "Other",
  pageTitle: "Subscriptions",
  paid: "Paid",
  paidBadge: "paid",
  paidCol: "Paid",
  passed: "passed",
  perDay: "Per day",
  perMonth: "Per month",
  perYear: "Per year",
  perYearTotal: "per year",
  planned: "Planned",
  plannedCol: "Planned",
  policy_ask: "Ask me",
  policy_autoSync: "Auto-sync",
  policy_conflict: "Conflict policy",
  policy_conflictHint: "What to do when both sides changed the same field",
  policy_local: "Hermes wins",
  policy_remote: "Calendar wins",
  policy_syncDebounceMs: "Sync debounce (ms)",
  policy_syncDebounceMsHint: "Delay before syncing a local change",
  policy_syncOnChange: "Sync on change",
  policy_syncOnChangeHint: "Push local edits to the calendar automatically",
  refresh: "Refresh",
  reminderOnly: "reminder only",
  remove: "Remove",
  removeTitle: "Remove subscription?",
  removed: "Subscription removed",
  retry: "Retry",
  save: "Save",
  saved: "Saved",
  saving: "Saving\u2026",
  search: "Search subscriptions",
  settings_auto: "Auto (from language)",
  settings_baseCurrency: "Base currency",
  settings_baseCurrencyHint: "Used for combined converted totals",
  settings_chatButton: "Show composer button",
  settings_clearRates: "Clear rates cache",
  settings_convert: "Convert totals",
  settings_convertHint: "Show a combined total in the base currency",
  settings_dataPath: "Plugin data folder",
  settings_defaultTab: "Default tab",
  settings_export: "Export data",
  settings_exportHint: "Download subscriptions as JSON or CSV",
  settings_horizonDays: "Upcoming horizon",
  settings_legacy: "Legacy file",
  settings_legacyFound: "Found {count} entries from the old plugin",
  settings_legacyImport: "Review and import",
  settings_legacyNone: "No old subscriptions file found",
  settings_legacyPlugin: "Old plugin still installed",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving\u2026",
  sortBy: "Sort by",
  statFrozen: "Frozen per year",
  statMonth: "This month",
  statOneOff: "One-off payments",
  statPaidAhead: "Paid ahead",
  statPlanned: "Planned",
  statRemaining: "Remaining this month",
  statYear: "Recurring per year",
  statYearAll: "Year total",
  statYearRecurring: "Recurring per year",
  structure: "Spending structure",
  structureHint: "yearly cost by category",
  sync: "Sync calendar",
  syncCancel: "Cancel sync",
  syncCreated: "Created",
  syncDeleted: "Deleted",
  syncDone: "Sync finished",
  syncHint: "Push local changes and pull calendar edits",
  syncPhase: "Phase",
  syncPulled: "Pulled",
  syncRunning: "Sync is running\u2026",
  syncStarted: "Calendar sync started",
  syncTitle: "Calendar sync",
  syncUpdated: "Updated",
  tabAll: "All subscriptions",
  tabMonth: "Month",
  tabOverview: "Overview",
  tabUpcoming: "Upcoming",
  tabYear: "Year",
  thisMonthHint: "current month",
  timeline: "Payments by month",
  timelineHint: "next 12 months, green is paid ahead",
  top: "Most expensive per year",
  topHint: "top 5 by yearly cost",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Unfreeze",
  unfrozenDone: "Subscription is active again",
  unmarkPaid: "Clear paid mark",
  unmarkWholeMonth: "Clear whole month",
  unmarkedPaid: "Paid mark cleared",
  unmarkedWhole: "Month marks cleared",
  upcoming: "Upcoming charges",
  updated: "updated",
  welcomeBody: "Add your first subscription or connect a calendar in Settings.",
  welcomeTitle: "Welcome to Subscriptions",
  yearAllHint: "recurring + one-off over 12 months",
  nav: {
    subscriptions: "Subscriptions"
  },
  palette: {
    open: "Subscriptions: open page",
    month: "Subscriptions: this month",
    upcoming: "Subscriptions: upcoming charges",
    year: "Subscriptions: year and charts",
    sync: "Subscriptions: sync calendar",
    settings: "Subscriptions: settings"
  },
  composer: {
    subscriptions: "Subscriptions"
  },
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page"
};

// desktop/src/i18n.js
var BUNDLES = { ar: ar_default, de: de_default, en: en_default, es: es_default, fr: fr_default, it: it_default, ja: ja_default, ko: ko_default, pt: pt_default, ru: ru_default, tr: tr_default, uk: uk_default, zh: zh_default, "zh-hant": zh_hant_default };
var PLACEHOLDER = /\{(\w+)\}/g;
function format(template, params = {}) {
  if (typeof template !== "string") return "";
  return template.replace(
    PLACEHOLDER,
    (match, name) => Object.hasOwn(params, name) ? String(params[name]) : match
  );
}
var RULES = /* @__PURE__ */ new Map();
function rulesFor(locale) {
  if (!RULES.has(locale)) {
    let rules = null;
    try {
      rules = new Intl.PluralRules(locale);
    } catch {
      rules = null;
    }
    RULES.set(locale, rules);
  }
  return RULES.get(locale);
}
function pluralForm(locale, n) {
  if (!Number.isFinite(n)) return "other";
  const rules = rulesFor(locale);
  if (!rules) return "other";
  try {
    return rules.select(n);
  } catch {
    return "other";
  }
}
function tp(t, key, locale, n, params = {}) {
  const form = pluralForm(locale, n);
  for (const candidate of [form, "other", "one"]) {
    const full = `${key}.${candidate}`;
    const value = t(full);
    if (value && value !== full) return format(value, { count: n, ...params });
  }
  return key;
}

// desktop/src/lib/chips.js
var TAB_KEYS = {
  overview: "tabOverview",
  month: "tabMonth",
  upcoming: "tabUpcoming",
  year: "tabYear",
  all: "tabAll"
};
var FILTER_KEYS = {
  all: "filterAll",
  recurring: "filterRecurring",
  oneoff: "filterOneOff",
  paid: "filterPaid",
  frozen: "filterFrozen"
};
function parseChipAttrs(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  const label = typeof input.label === "string" ? input.label.trim().slice(0, 80) : "";
  const view = typeof input.view === "string" && TAB_IDS.includes(input.view.trim()) ? input.view.trim() : null;
  const filter = typeof input.filter === "string" && FILTERS.includes(input.filter.trim()) ? input.filter.trim() : null;
  return { label, view, filter };
}
function chipText(attrs, t) {
  const parsed = attrs && typeof attrs === "object" ? attrs : parseChipAttrs({});
  if (parsed.label) return parsed.label;
  if (parsed.view && TAB_KEYS[parsed.view]) return t(TAB_KEYS[parsed.view]);
  if (parsed.filter && FILTER_KEYS[parsed.filter]) return t(FILTER_KEYS[parsed.filter]);
  return t("openPage");
}

// desktop/src/lib/styles.js
var STYLE_ID = "hermes-subscriptions-styles";
function injectStyles(doc, css) {
  if (!doc || !doc.head || typeof doc.createElement !== "function") return () => {
  };
  let element = typeof doc.getElementById === "function" ? doc.getElementById(STYLE_ID) : null;
  if (!element) {
    element = doc.createElement("style");
    element.id = STYLE_ID;
    doc.head.appendChild(element);
  }
  element.textContent = css;
  return () => {
    if (element && element.parentNode) element.parentNode.removeChild(element);
  };
}

// desktop/src/pages/App.js
import {
  Button as Button13,
  ScrollArea,
  Separator,
  Skeleton as Skeleton4,
  Tabs,
  TabsList,
  TabsTrigger,
  host as host5,
  icons as icons7,
  queryClient as queryClient7,
  useI18n,
  usePluginI18n,
  useQuery as useQuery5,
  useValue as useValue8
} from "@hermes/plugin-sdk";
import { useCallback, useEffect as useEffect6, useRef, useState as useState6 } from "react";
import { jsx as jsx22, jsxs as jsxs18 } from "react/jsx-runtime";

// desktop/src/components/dialogs/ConfirmDelete.js
import { ConfirmDialog, host, queryClient } from "@hermes/plugin-sdk";
import { jsx } from "react/jsx-runtime";

// desktop/src/lib/ui.js
var FALLBACK = {
  "labels.today": "today",
  "labels.tomorrow": "tomorrow",
  "labels.days_overdue.one": "{count} day overdue",
  "labels.days_overdue.other": "{count} days overdue",
  "labels.days_in.one": "in {count} day",
  "labels.days_in.other": "in {count} days",
  "errors.unknown": "Something went wrong."
};
function makeT(t) {
  const translate2 = typeof t === "function" ? t : () => "";
  return (key, params = {}) => {
    const value = translate2(key);
    const text = value && value !== key ? value : FALLBACK[key] || key;
    return format(text, params);
  };
}
function errorText(t, error) {
  let code = null;
  let params = {};
  let text = "";
  if (error && typeof error === "object") {
    if (typeof error.code === "string") {
      code = error.code;
      params = error.params && typeof error.params === "object" ? error.params : {};
    }
    if (typeof error.message === "string") text = error.message;
    else if (!code) text = String(error);
  } else if (typeof error === "string") {
    text = error;
  }
  if (!code && text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        const parsed = JSON.parse(text.slice(start, end + 1));
        if (parsed && typeof parsed === "object") {
          if (typeof parsed.code === "string") {
            code = parsed.code;
            params = parsed.params && typeof parsed.params === "object" ? parsed.params : {};
          } else if (typeof parsed.detail === "string" && !text.trim().startsWith("{")) {
            return parsed.detail;
          }
        }
      } catch {
      }
    }
  }
  if (code) {
    const key = `errors.${code}`;
    const translated = t(key, params);
    if (translated && translated !== key) return translated;
    return text || key;
  }
  return text || t("errors.unknown");
}
function toastError(host12, t, err) {
  if (host12 && typeof host12.notify === "function") {
    host12.notify({ kind: "error", message: errorText(t, err) });
  }
}

// desktop/src/components/dialogs/ConfirmDelete.js
function ConfirmDelete({ entry, open, onClose, t }) {
  const api = getApi();
  const remove = async () => {
    if (!entry) return;
    try {
      await api.deleteSubscription(entry.id);
      host.notify({ kind: "info", message: t("removed") });
      queryClient.invalidateQueries?.({ queryKey: [ID] });
      onClose();
    } catch (err) {
      toastError(host, t, err);
      throw err;
    }
  };
  return jsx(ConfirmDialog, {
    confirmLabel: t("remove"),
    busyLabel: t("saving"),
    description: entry ? `${entry.name}${entry.amount != null ? ` \u2014 ${entry.amount} ${entry.currency || ""}` : ""}` : "",
    destructive: true,
    onClose,
    onConfirm: remove,
    open,
    title: t("removeTitle")
  });
}

// desktop/src/components/dialogs/ConflictDialog.js
import {
  Button,
  ConfirmDialog as ConfirmDialog2,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  SegmentedControl,
  Skeleton,
  queryClient as queryClient2,
  useQuery,
  useValue
} from "@hermes/plugin-sdk";
import { useEffect, useState } from "react";
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";

// desktop/src/lib/conflicts.js
var ACTIONS = {
  remote_deleted: ["recreate", "delete_local"],
  local_deleted_remote_changed: ["delete_remote", "restore"],
  unparseable_event: ["rewrite", "ignore"],
  orphan_event: ["import", "delete_remote"]
};
var ACTION_KEYS = {
  recreate: "conflict_action_recreate",
  delete_local: "conflict_action_delete_local",
  delete_remote: "conflict_action_delete_remote",
  restore: "conflict_action_restore",
  rewrite: "conflict_action_rewrite",
  ignore: "conflict_action_ignore",
  import: "conflict_action_import"
};
function formatValue(value) {
  if (value === null || value === void 0 || value === "") return "\u2014";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}
function buildResolution(conflict, draft) {
  if (conflict.kind === "field_conflict") {
    const choices = {};
    for (const item of conflict.fields || []) {
      const choice = draft ? draft[item.field] : void 0;
      if (choice !== "local" && choice !== "remote") throw new Error("missing_choice");
      choices[item.field] = choice;
    }
    return { version: conflict.version, choices };
  }
  const allowed = ACTIONS[conflict.kind] || [];
  if (!allowed.includes(draft)) throw new Error("invalid_action");
  return { version: conflict.version, action: draft };
}
function conflictFieldRows(conflict, t) {
  return (conflict.fields || []).map((item) => ({
    field: item.field,
    label: t(`fields.${item.field}`),
    local: formatValue(item.local),
    remote: formatValue(item.remote),
    base: formatValue(item.base)
  }));
}
function conflictActionLabel(kind, action, t) {
  const key = ACTION_KEYS[action] || "conflict_action_apply";
  return t(key, { kind });
}
function conflictActions(kind) {
  return ACTIONS[kind] || [];
}

// desktop/src/state.js
import { atom } from "@hermes/plugin-sdk";
var $tab = atom("overview");
var $filter = atom("all");
var $sort = atom("date");
var $horizon = atom(30);
var $month = atom(null);
var $editing = atom(null);
var $removing = atom(null);
var $conflictOpen = atom(false);
var $importOpen = atom(false);
var $legacyOpen = atom(false);
var $syncOpen = atom(false);
var $importIncludeUnmarked = atom(false);

// desktop/src/components/ui.js
import { jsx as jsx2, jsxs } from "react/jsx-runtime";

// desktop/src/format.js
var SYMBOLS = {
  "\u20BD": "RUB",
  \u0440\u0443\u0431: "RUB",
  "\u0440\u0443\u0431.": "RUB",
  $: "USD",
  "\u20AC": "EUR",
  "\xA3": "GBP",
  "\xA5": "JPY",
  "\u20B4": "UAH",
  "\u20BA": "TRY"
};
function currencyCode(currency) {
  if (typeof currency !== "string") return "";
  const raw = currency.trim();
  if (!raw) return "";
  const mapped = SYMBOLS[raw] || SYMBOLS[raw.toLowerCase()];
  if (mapped) return mapped;
  return /^[A-Za-z]{3}$/.test(raw) ? raw.toUpperCase() : "";
}
function formatNumber(value, locale = "en", options = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "\u2014";
  try {
    return new Intl.NumberFormat(locale, options).format(number);
  } catch {
    return String(number);
  }
}
function formatMoney(amount, currency, locale = "en") {
  if (amount === null || amount === void 0 || amount === "") return "\u2014";
  const number = Number(amount);
  if (!Number.isFinite(number)) return `${amount} ${currency || ""}`.trim();
  const code = currencyCode(currency);
  if (code) {
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency: code }).format(number);
    } catch {
    }
  }
  return `${formatNumber(number, locale)} ${currency || ""}`.trim();
}
function formatDate(iso, locale = "en", options = {}) {
  if (!iso || typeof iso !== "string") return iso ? String(iso) : "\u2014";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      ...options
    }).format(date);
  } catch {
    return iso;
  }
}
function monthLabel(year, month, locale = "en") {
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return `${month}.${year}`;
  try {
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date);
  } catch {
    return `${month}.${year}`;
  }
}
function daysLabel(days, t, locale = "en") {
  if (days === null || days === void 0) return "";
  if (days < 0) return tp(t, "labels.days_overdue", locale, Math.abs(days), { count: Math.abs(days) });
  if (days === 0) return t("labels.today");
  if (days === 1) return t("labels.tomorrow");
  return tp(t, "labels.days_in", locale, days, { count: days });
}
function currencyLine(byCurrency, locale = "en") {
  const parts = Object.entries(byCurrency || {}).filter(([, value]) => value).map(([currency, value]) => `${formatNumber(value, locale)} ${currency}`);
  return parts.length ? parts.join(" + ") : "\u2014";
}

// desktop/src/components/ui.js
function Panel({ children, style, className }) {
  return jsx2("div", {
    className: `hs-card${className ? ` ${className}` : ""}`,
    style,
    children
  });
}
function SectionTitle({ title, hint, right }) {
  return jsxs("div", {
    className: "hs-card__head",
    children: [
      jsx2("h2", { className: "hs-card__title", children: title }),
      hint ? jsx2("span", { className: "hs-note", children: hint }) : null,
      right ? jsx2("div", { style: { marginLeft: "auto" }, children: right }) : null
    ].filter(Boolean)
  });
}
function StatCard({ label, value, sub, extra, icon: Icon, tone }) {
  return jsxs("div", {
    className: "hs-card",
    style: { gap: 4 },
    children: [
      jsxs("div", {
        className: "hs-note",
        style: { alignItems: "center", display: "flex", gap: 6 },
        children: [Icon ? jsx2(Icon, { size: 12 }) : null, jsx2("span", { children: label })].filter(Boolean)
      }),
      jsx2("div", {
        className: "hs-num",
        style: {
          color: tone || "var(--ui-text-primary)",
          fontSize: "1rem",
          fontWeight: 600
        },
        children: value
      }),
      extra || null,
      sub ? jsx2("div", { className: "hs-note", children: sub }) : null
    ].filter(Boolean)
  });
}
function Chip({ children, tone, title }) {
  const className = tone === "paid" ? "hs-chip hs-chip--paid" : tone === "frozen" ? "hs-chip hs-chip--frozen" : tone === "danger" ? "hs-chip hs-chip--danger" : "hs-chip";
  return jsx2("span", { className, title, children });
}
function Progress({ paid, total, labels, locale }) {
  const share = total ? Math.max(0, Math.min(100, Math.round(paid / total * 100))) : 0;
  return jsxs("div", {
    style: { display: "flex", flexDirection: "column", gap: 4 },
    children: [
      jsx2("div", {
        className: "hs-progress",
        children: jsx2("div", {
          className: "hs-progress__bar",
          style: { width: `${share}%` }
        })
      }),
      jsxs("div", {
        className: "hs-note",
        children: [
          jsx2("span", {
            children: `${labels?.paid || "Paid"}: ${formatNumber(paid, locale)} \xB7 ${share}%`
          }),
          jsx2("span", { children: " \xB7 " }),
          jsx2("span", {
            children: `${labels?.planned || "Planned"}: ${formatNumber(Math.max(0, total - paid), locale)}`
          })
        ]
      })
    ]
  });
}
function Line({ label, value }) {
  return jsxs("div", {
    className: "hs-note",
    style: { alignItems: "baseline", display: "flex", gap: 8 },
    children: [
      jsx2("span", { style: { flex: 1, minWidth: 0 }, children: label }),
      jsx2("span", { className: "hs-num", children: value })
    ]
  });
}

// desktop/src/components/dialogs/ConflictDialog.js
var DESTRUCTIVE = /* @__PURE__ */ new Set(["delete_local", "delete_remote"]);
function ConflictDialog({ t }) {
  const api = getApi();
  const open = useValue($conflictOpen);
  const conflicts = useQuery({
    queryKey: [ID, "conflicts"],
    queryFn: () => api.googleConflicts(),
    enabled: open,
    staleTime: 0
  });
  const [drafts, setDrafts] = useState({});
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState(null);
  const items = conflicts.data?.items || [];
  useEffect(() => {
    if (!open) {
      setDrafts({});
      setNotice("");
      setConfirm(null);
    }
  }, [open]);
  const apply = async (conflict, draft) => {
    setNotice("");
    let resolution;
    try {
      resolution = buildResolution(conflict, draft);
    } catch (err) {
      setNotice(t(err.message === "invalid_action" ? "conflictChooseAction" : "conflictChooseField"));
      return;
    }
    try {
      await api.resolveConflict(conflict.id, resolution);
      await queryClient2.invalidateQueries?.({ queryKey: [ID] });
      await conflicts.refetch?.();
    } catch (err) {
      const text = errorText(t, err);
      const raw = String(err?.message || "");
      if (raw.includes("conflict_stale") || text.includes("conflict_stale")) {
        setNotice(t("conflictStaleNotice"));
        await conflicts.refetch?.();
        await queryClient2.invalidateQueries?.({ queryKey: [ID, "overview"] });
        return;
      }
      setNotice(text);
    }
  };
  const submit = (conflict) => {
    const draft = drafts[conflict.id];
    if (conflict.kind === "field_conflict") {
      void apply(conflict, draft);
      return;
    }
    if (DESTRUCTIVE.has(draft)) {
      setConfirm({ conflict, draft });
      return;
    }
    void apply(conflict, draft);
  };
  const setChoice = (conflictId, field, value) => setDrafts((current) => ({
    ...current,
    [conflictId]: { ...current[conflictId] || {}, [field]: value }
  }));
  const setAction = (conflictId, action) => setDrafts((current) => ({ ...current, [conflictId]: action }));
  return jsxs2(Dialog, {
    onOpenChange: (value) => !value && $conflictOpen.set(false),
    open,
    children: [
      jsxs2(DialogContent, {
        children: [
          jsxs2(DialogHeader, {
            children: [
              jsx3(DialogTitle, { children: t("conflictsTitle") }),
              jsx3(DialogDescription, { children: t("conflictsHint") })
            ]
          }),
          notice ? jsx3("p", { className: "hs-error", role: "alert", children: notice }) : null,
          conflicts.isPending ? jsx3(Skeleton, { style: { height: 96, width: "100%" } }) : items.length === 0 ? jsx3("p", { className: "hs-note", children: t("conflictsEmpty") }) : jsx3("div", {
            role: "region",
            "aria-label": t("conflictsTitle"),
            className: "hs-stack",
            children: items.map((conflict) => {
              const rows = conflictFieldRows(conflict, t);
              const actions = conflictActions(conflict.kind);
              const draft = drafts[conflict.id];
              return jsxs2(
                Panel,
                {
                  children: [
                    jsx3(SectionTitle, {
                      hint: conflict.eventId || "",
                      title: t(`conflictKind_${conflict.kind}`)
                    }),
                    conflict.local || conflict.remote ? jsxs2("div", {
                      className: "hs-conflict-diff",
                      children: [
                        jsx3("span", {
                          className: "hs-conflict-diff__label",
                          children: t("conflictLocal")
                        }),
                        jsx3("span", {
                          className: "hs-conflict-diff__label",
                          children: t("conflictRemote")
                        })
                      ]
                    }) : null,
                    rows.length ? rows.map(
                      (row) => jsxs2(
                        "div",
                        {
                          className: "hs-stack hs-stack--sm",
                          children: [
                            jsx3("div", { className: "hs-note", children: row.label }),
                            jsxs2("div", {
                              style: {
                                alignItems: "center",
                                display: "flex",
                                gap: 8,
                                flexWrap: "wrap"
                              },
                              children: [
                                jsx3("span", { className: "hs-num", children: row.local }),
                                jsx3(SegmentedControl, {
                                  onChange: (value) => setChoice(conflict.id, row.field, value),
                                  options: [
                                    { id: "local", label: t("keepLocal") },
                                    { id: "remote", label: t("keepRemote") }
                                  ],
                                  value: draft && draft[row.field] ? draft[row.field] : "local"
                                }),
                                jsx3("span", { className: "hs-num", children: row.remote })
                              ]
                            })
                          ]
                        },
                        row.field
                      )
                    ) : null,
                    actions.length ? jsx3("div", {
                      style: { display: "flex", flexWrap: "wrap", gap: 8 },
                      children: actions.map(
                        (action) => jsx3(
                          Button,
                          {
                            onClick: () => setAction(conflict.id, action),
                            size: "xs",
                            variant: draft === action ? "secondary" : "ghost",
                            children: conflictActionLabel(conflict.kind, action, t)
                          },
                          action
                        )
                      )
                    }) : null,
                    conflict.local || conflict.remote ? jsx3("div", {
                      className: "hs-note",
                      style: { display: "flex", flexDirection: "column", gap: 2 },
                      children: jsxs2("span", {
                        children: `${t("conflictLocal")}: ${JSON.stringify(conflict.local)} \xB7 ${t("conflictRemote")}: ${JSON.stringify(conflict.remote)}`
                      })
                    }) : null,
                    jsx3("div", {
                      style: { display: "flex", justifyContent: "flex-end", gap: 8 },
                      children: jsx3(Button, {
                        onClick: () => submit(conflict),
                        size: "xs",
                        children: t("conflictApply")
                      })
                    })
                  ]
                },
                conflict.id
              );
            })
          }),
          jsx3(DialogFooter, {
            children: jsx3(Button, {
              onClick: () => $conflictOpen.set(false),
              variant: "ghost",
              children: t("close")
            })
          })
        ]
      }),
      confirm ? jsx3(ConfirmDialog2, {
        confirmLabel: conflictActionLabel(confirm.conflict.kind, confirm.draft, t),
        description: t("conflictDestructiveConfirm"),
        destructive: true,
        onClose: () => setConfirm(null),
        onConfirm: async () => {
          const pending = confirm;
          setConfirm(null);
          await apply(pending.conflict, pending.draft);
        },
        open: true,
        title: t("conflictDestructiveTitle")
      }) : null
    ].filter(Boolean)
  });
}

// desktop/src/components/dialogs/ImportDialog.js
import {
  Button as Button2,
  Dialog as Dialog2,
  DialogContent as DialogContent2,
  DialogDescription as DialogDescription2,
  DialogFooter as DialogFooter2,
  DialogHeader as DialogHeader2,
  DialogTitle as DialogTitle2,
  Skeleton as Skeleton2,
  Switch,
  host as host2,
  queryClient as queryClient3,
  useQuery as useQuery2,
  useValue as useValue2
} from "@hermes/plugin-sdk";
import { useEffect as useEffect2, useState as useState2 } from "react";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function ImportDialog({ t }) {
  const api = getApi();
  const open = useValue2($importOpen);
  const includeUnmarked = useValue2($importIncludeUnmarked);
  const [actions, setActions] = useState2({});
  const [busy, setBusy] = useState2("");
  const [error, setError] = useState2("");
  const preview = useQuery2({
    queryKey: [ID, "import", includeUnmarked],
    queryFn: () => api.googleImportPreview({ includeUnmarked }),
    enabled: open,
    staleTime: 0
  });
  const items = preview.data?.items || [];
  useEffect2(() => {
    if (!open || !preview.data) return;
    const next = {};
    for (const item of preview.data.items || []) {
      if (item.source === "legacy" && item.matchedSubscriptionId) next[item.remoteId] = "link";
      else next[item.remoteId] = "create";
    }
    setActions(next);
    setError("");
  }, [open, preview.data]);
  const apply = async () => {
    if (!items.length) {
      $importOpen.set(false);
      return;
    }
    setBusy("apply");
    setError("");
    try {
      const eventIds = items.map((item) => item.remoteId).filter((id) => actions[id] !== "skip");
      const result = await api.googleImportApply({ eventIds, actions });
      host2.notify({ kind: "info", message: t("importDone", { count: result.imported + result.linked }) });
      await queryClient3.invalidateQueries?.({ queryKey: [ID] });
      $importOpen.set(false);
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  const skip = async () => {
    setBusy("skip");
    setError("");
    try {
      await api.googleImportSkip();
      await queryClient3.invalidateQueries?.({ queryKey: [ID] });
      $importOpen.set(false);
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  return jsx4(Dialog2, {
    onOpenChange: (value) => !value && $importOpen.set(false),
    open,
    children: jsxs3(DialogContent2, {
      children: [
        jsxs3(DialogHeader2, {
          children: [
            jsx4(DialogTitle2, { children: t("importTitle") }),
            jsx4(DialogDescription2, { children: t("importHint") })
          ]
        }),
        jsxs3("div", {
          style: { alignItems: "center", display: "flex", gap: 8 },
          children: [
            jsx4(Switch, {
              checked: includeUnmarked,
              onCheckedChange: (value) => $importIncludeUnmarked.set(!!value),
              size: "xs"
            }),
            jsx4("span", { className: "hs-note", children: t("importIncludeUnmarked") })
          ]
        }),
        error ? jsx4("p", { className: "hs-error", role: "alert", children: error }) : null,
        preview.isPending ? jsx4(Skeleton2, { style: { height: 120, width: "100%" } }) : items.length === 0 ? jsx4("p", { className: "hs-note", children: t("importEmpty") }) : jsx4("div", {
          className: "hs-stack",
          style: { maxHeight: 360, overflowY: "auto" },
          children: items.map(
            (item) => jsxs3(
              "div",
              {
                className: "hs-import-item",
                children: [
                  jsxs3("div", {
                    style: { alignItems: "center", display: "flex", gap: 8, flexWrap: "wrap" },
                    children: [
                      jsx4("span", {
                        className: "hs-note",
                        style: { color: "var(--ui-text-primary)" },
                        children: item.fields?.name || item.rawSummary || item.remoteId
                      }),
                      jsx4("span", { className: "hs-chip", children: t(`importSource_${item.source}`) }),
                      jsx4("span", {
                        className: "hs-chip",
                        children: t(`importConfidence_${item.confidence}`)
                      }),
                      item.matchedSubscriptionId ? jsx4("span", {
                        className: "hs-chip hs-chip--paid",
                        children: t("importMatched")
                      }) : null,
                      item.duplicateOf ? jsx4("span", {
                        className: "hs-chip hs-chip--frozen",
                        children: t("importDuplicate")
                      }) : null
                    ].filter(Boolean)
                  }),
                  jsx4("div", {
                    className: "hs-note hs-code",
                    children: item.rawSummary || item.remoteId
                  }),
                  jsxs3("div", {
                    style: { alignItems: "center", display: "flex", gap: 8, flexWrap: "wrap" },
                    children: [
                      jsx4("span", { className: "hs-note", children: t("importAction") }),
                      ...["create", "link", "skip"].map(
                        (action) => jsx4(
                          Button2,
                          {
                            onClick: () => setActions((current) => ({ ...current, [item.remoteId]: action })),
                            size: "xs",
                            variant: (actions[item.remoteId] || "create") === action ? "secondary" : "ghost",
                            children: t(`importAction_${action}`)
                          },
                          action
                        )
                      )
                    ]
                  })
                ]
              },
              item.remoteId
            )
          )
        }),
        jsxs3(DialogFooter2, {
          children: [
            jsx4(Button2, {
              disabled: busy === "skip",
              onClick: () => void skip(),
              variant: "ghost",
              children: t("importSkip")
            }),
            jsx4(Button2, {
              onClick: () => $importOpen.set(false),
              variant: "ghost",
              children: t("cancel")
            }),
            jsx4(Button2, {
              disabled: busy === "apply" || items.length === 0,
              onClick: () => void apply(),
              children: t("importApply")
            })
          ]
        })
      ]
    })
  });
}

// desktop/src/components/dialogs/LegacyDialog.js
import {
  Button as Button3,
  Dialog as Dialog3,
  DialogContent as DialogContent3,
  DialogDescription as DialogDescription3,
  DialogFooter as DialogFooter3,
  DialogHeader as DialogHeader3,
  DialogTitle as DialogTitle3,
  Skeleton as Skeleton3,
  host as host3,
  queryClient as queryClient4,
  useQuery as useQuery3,
  useValue as useValue3
} from "@hermes/plugin-sdk";
import { useEffect as useEffect3, useState as useState3 } from "react";
import { jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";
function LegacyDialog({ t }) {
  const api = getApi();
  const open = useValue3($legacyOpen);
  const [selected, setSelected] = useState3({});
  const [busy, setBusy] = useState3(false);
  const [error, setError] = useState3("");
  const preview = useQuery3({
    queryKey: [ID, "legacy"],
    queryFn: () => api.legacyPreview(),
    enabled: open,
    staleTime: 0
  });
  const items = preview.data?.items || [];
  useEffect3(() => {
    if (!open || !preview.data) return;
    const next = {};
    for (const item of preview.data.items || []) next[item.legacyIndex] = !item.duplicateOf;
    setSelected(next);
    setError("");
  }, [open, preview.data]);
  const apply = async () => {
    setBusy(true);
    setError("");
    try {
      const indices = items.filter((item) => selected[item.legacyIndex] !== false).map((item) => item.legacyIndex);
      const result = await api.legacyImport({ confirm: true, selectedIndices: indices });
      host3.notify({ kind: "info", message: t("legacyImported", { count: result.imported }) });
      await queryClient4.invalidateQueries?.({ queryKey: [ID] });
      $legacyOpen.set(false);
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };
  return jsx5(Dialog3, {
    onOpenChange: (value) => !value && $legacyOpen.set(false),
    open,
    children: jsxs4(DialogContent3, {
      children: [
        jsxs4(DialogHeader3, {
          children: [
            jsx5(DialogTitle3, { children: t("legacyTitle") }),
            jsx5(DialogDescription3, { children: t("legacyHint") })
          ]
        }),
        error ? jsx5("p", { className: "hs-error", role: "alert", children: error }) : null,
        preview.isPending ? jsx5(Skeleton3, { style: { height: 120, width: "100%" } }) : items.length === 0 ? jsx5("p", { className: "hs-note", children: t("legacyEmpty") }) : jsx5("div", {
          className: "hs-stack",
          style: { maxHeight: 360, overflowY: "auto" },
          children: items.map(
            (item) => jsxs4(
              "label",
              {
                className: "hs-import-item",
                style: { alignItems: "center", display: "flex", gap: 8, cursor: "pointer" },
                children: [
                  jsx5("input", {
                    checked: selected[item.legacyIndex] !== false,
                    onChange: (event) => setSelected((current) => ({
                      ...current,
                      [item.legacyIndex]: !!event.target.checked
                    })),
                    type: "checkbox"
                  }),
                  jsxs4("span", {
                    style: { display: "flex", flex: 1, flexDirection: "column", minWidth: 0 },
                    children: [
                      jsx5("span", {
                        className: "hs-note",
                        style: { color: "var(--ui-text-primary)" },
                        children: item.entry?.name
                      }),
                      jsx5("span", {
                        className: "hs-note",
                        children: `${item.entry?.period || ""} \xB7 ${item.entry?.currency || ""} ${item.entry?.amount ?? ""}`
                      })
                    ]
                  }),
                  item.duplicateOf ? jsx5("span", {
                    className: "hs-chip hs-chip--frozen",
                    children: t("importDuplicate")
                  }) : null
                ]
              },
              item.legacyIndex
            )
          )
        }),
        jsxs4(DialogFooter3, {
          children: [
            jsx5(Button3, {
              onClick: () => $legacyOpen.set(false),
              variant: "ghost",
              children: t("cancel")
            }),
            jsx5(Button3, {
              disabled: busy || items.length === 0,
              onClick: () => void apply(),
              children: t("legacyImport")
            })
          ]
        })
      ]
    })
  });
}

// desktop/src/components/dialogs/SyncDialog.js
import {
  Button as Button4,
  Dialog as Dialog4,
  DialogContent as DialogContent4,
  DialogDescription as DialogDescription4,
  DialogFooter as DialogFooter4,
  DialogHeader as DialogHeader4,
  DialogTitle as DialogTitle4,
  queryClient as queryClient5,
  useQuery as useQuery4,
  useValue as useValue4
} from "@hermes/plugin-sdk";
import { jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";
function SyncDialog({ t }) {
  const api = getApi();
  const open = useValue4($syncOpen);
  const status = useQuery4({
    queryKey: [ID, "sync"],
    queryFn: () => api.syncStatus(),
    enabled: open,
    refetchInterval: (query) => query.state.data?.running ? 1e3 : false,
    staleTime: 0
  });
  const data = status.data || {};
  const cancel = async () => {
    try {
      await api.cancelSync();
      await status.refetch?.();
    } catch {
    }
  };
  const close = async () => {
    $syncOpen.set(false);
    await queryClient5.invalidateQueries?.({ queryKey: [ID] });
  };
  return jsx6(Dialog4, {
    onOpenChange: (value) => !value && void close(),
    open,
    children: jsxs5(DialogContent4, {
      children: [
        jsxs5(DialogHeader4, {
          children: [
            jsx6(DialogTitle4, { children: t("syncTitle") }),
            jsx6(DialogDescription4, { children: t("syncHint") })
          ]
        }),
        jsxs5("div", {
          className: "hs-stack hs-stack--sm",
          role: "status",
          "aria-live": "polite",
          children: [
            jsx6("div", {
              className: "hs-note",
              children: data.running ? t("syncRunning") : t("syncDone")
            }),
            jsx6("div", {
              className: "hs-note",
              children: `${t("syncPhase")}: ${data.phase || "idle"} \xB7 ${data.processed || 0}/${data.total || 0}`
            }),
            jsxs5("div", {
              className: "hs-note hs-num",
              children: [
                `${t("syncCreated")}: ${data.created || 0}`,
                ` \xB7 ${t("syncUpdated")}: ${data.updated || 0}`,
                ` \xB7 ${t("syncDeleted")}: ${data.deleted || 0}`,
                ` \xB7 ${t("syncPulled")}: ${data.pulled || 0}`,
                ` \xB7 ${t("conflictsTitle")}: ${data.conflicts || 0}`
              ].join("")
            }),
            data.error ? jsx6("p", {
              className: "hs-error",
              role: "alert",
              children: errorText(t, { code: data.error })
            }) : null,
            (data.warnings || []).map(
              (warning, index) => jsx6(
                "div",
                {
                  className: "hs-note",
                  children: t(`warnings.${warning.code}`, warning.params || {})
                },
                `${warning.code}-${index}`
              )
            )
          ]
        }),
        jsxs5(DialogFooter4, {
          children: [
            data.running ? jsx6(Button4, {
              onClick: () => void cancel(),
              variant: "secondary",
              children: t("syncCancel")
            }) : null,
            jsx6(Button4, { onClick: () => void close(), children: t("close") })
          ]
        })
      ]
    })
  });
}

// desktop/src/components/dialogs/SubscriptionEditor.js
import {
  Button as Button5,
  Dialog as Dialog5,
  DialogContent as DialogContent5,
  DialogDescription as DialogDescription5,
  DialogFooter as DialogFooter5,
  DialogHeader as DialogHeader5,
  DialogTitle as DialogTitle5,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch as Switch2,
  Textarea,
  host as host4,
  queryClient as queryClient6
} from "@hermes/plugin-sdk";
import { useEffect as useEffect4, useState as useState4 } from "react";
import { jsx as jsx7, jsxs as jsxs6 } from "react/jsx-runtime";

// desktop/src/lib/validation.js
var SYMBOLS2 = {
  "\u20BD": "RUB",
  \u0440\u0443\u0431: "RUB",
  "\u0440\u0443\u0431.": "RUB",
  $: "USD",
  "\u20AC": "EUR",
  "\xA3": "GBP",
  "\xA5": "JPY",
  "\u20B4": "UAH",
  "\u20BA": "TRY"
};
function normalizeCurrencyInput(value) {
  if (typeof value !== "string") return "";
  const raw = value.trim();
  if (!raw) return "";
  const mapped = SYMBOLS2[raw] || SYMBOLS2[raw.toLowerCase()];
  if (mapped) return mapped;
  return /^[A-Za-z]{3}$/.test(raw) ? raw.toUpperCase() : "";
}
function draftFromEntry(entry = {}) {
  return {
    id: entry.id || void 0,
    name: entry.name || "",
    amount: entry.amount === void 0 || entry.amount === null ? "" : String(entry.amount),
    currency: entry.currency || "USD",
    period: entry.period || "monthly",
    day: entry.day ? String(entry.day) : "",
    month: String(entry.month || 1),
    weekday: String(entry.weekday ?? 0),
    date: entry.date || "",
    remind_days: (entry.remind_days || [3, 1]).join(","),
    note: entry.note || "",
    category: entry.category || "",
    frozen: !!entry.frozen
  };
}
function parseAmount(raw) {
  if (raw === null || raw === void 0) return null;
  const text = String(raw).trim().replace(",", ".");
  if (!text) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : Number.NaN;
}
function parseRemindDays(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return [];
  const result = /* @__PURE__ */ new Set();
  for (const part of text.split(/[,\s]+/)) {
    if (!part) continue;
    if (!/^\d+$/.test(part)) return null;
    const value = Number(part);
    if (!Number.isInteger(value) || value < 0 || value > 30) return null;
    result.add(value);
  }
  return [...result].sort((a, b) => a - b);
}
function parseInteger(raw) {
  if (raw === null || raw === void 0) return null;
  const text = String(raw).trim();
  if (!text || !/^-?\d+$/.test(text)) return null;
  return Number(text);
}
function validIsoDate(raw) {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return false;
  const [year, month, day] = raw.trim().split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
function validateDraft(draft = {}) {
  const errors = {};
  const name = String(draft.name ?? "").trim();
  if (!name || name.length > 120) errors.name = "invalid_name";
  const amount = parseAmount(draft.amount);
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) errors.amount = "invalid_amount";
  if (!normalizeCurrencyInput(draft.currency)) errors.currency = "invalid_currency";
  const period = String(draft.period || "monthly");
  if (!PERIODS.includes(period)) {
    errors.period = "invalid_period";
  } else if (period === "monthly" || period === "quarterly" || period === "yearly") {
    const day = parseInteger(draft.day);
    if (day === null || day < 1 || day > 31) errors.day = "invalid_day";
    if (period === "yearly" || period === "quarterly") {
      const month = parseInteger(draft.month);
      if (month === null || month < 1 || month > 12) errors.month = "invalid_month";
    }
  } else if (period === "weekly") {
    const weekday = parseInteger(draft.weekday);
    if (weekday === null || weekday < 0 || weekday > 6) errors.weekday = "invalid_weekday";
  } else if (period === "once") {
    if (!validIsoDate(draft.date)) errors.date = "invalid_date";
  }
  if (parseRemindDays(draft.remind_days) === null) errors.remindDays = "invalid_remind_days";
  return { ok: Object.keys(errors).length === 0, errors };
}
function payloadFromDraft(draft = {}) {
  const payload = {
    name: String(draft.name ?? "").trim(),
    amount: parseAmount(draft.amount),
    currency: normalizeCurrencyInput(draft.currency) || String(draft.currency || "").trim(),
    period: String(draft.period || "monthly")
  };
  if (draft.id) payload.id = draft.id;
  const period = payload.period;
  if (period === "monthly" || period === "quarterly" || period === "yearly") {
    payload.day = parseInteger(draft.day);
    if (period === "yearly" || period === "quarterly") payload.month = parseInteger(draft.month);
  } else if (period === "weekly") {
    payload.weekday = parseInteger(draft.weekday);
  } else if (period === "once") {
    payload.date = String(draft.date ?? "").trim();
  }
  payload.remind_days = parseRemindDays(draft.remind_days) || [];
  payload.note = String(draft.note ?? "").trim();
  payload.category = String(draft.category ?? "").trim();
  payload.frozen = !!draft.frozen;
  return payload;
}

// desktop/src/components/dialogs/SubscriptionEditor.js
function weekdayName(locale, index) {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2024, 0, 1 + index));
  } catch {
    return String(index);
  }
}
function Field({ label, hint, children }) {
  return jsxs6("div", {
    style: { display: "flex", flexDirection: "column", gap: 4 },
    children: [
      jsxs6("label", {
        className: "hs-note",
        children: [jsx7("span", { children: label }), hint ? jsx7("span", { children: ` \xB7 ${hint}` }) : null]
      }),
      children
    ]
  });
}
function SubscriptionEditor({ open, entry, onClose, t, locale = "en" }) {
  const api = getApi();
  const isNew = !entry || !entry.id;
  const [draft, setDraft] = useState4(draftFromEntry({}));
  const [error, setError] = useState4("");
  const [saving, setSaving] = useState4(false);
  useEffect4(() => {
    if (!open) return;
    setDraft(draftFromEntry(entry || {}));
    setError("");
  }, [entry, open]);
  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }));
  const submit = async () => {
    setError("");
    const result = validateDraft(draft);
    if (!result.ok) {
      const first = Object.values(result.errors)[0];
      setError(t(`errors.${first}`));
      return;
    }
    setSaving(true);
    try {
      await api.saveSubscription(payloadFromDraft(draft));
      host4.notify({ kind: "info", message: isNew ? t("added") : t("saved") });
      queryClient6.invalidateQueries?.({ queryKey: [ID] });
      onClose();
    } catch (err) {
      setError(err?.message ? String(err.message) : t("errors.unknown"));
    } finally {
      setSaving(false);
    }
  };
  if (!open) return null;
  const period = draft.period || "monthly";
  const needsDay = period === "monthly" || period === "quarterly" || period === "yearly";
  const needsMonth = period === "yearly" || period === "quarterly";
  const currencies = CURRENCIES.includes(draft.currency) ? CURRENCIES : [draft.currency, ...CURRENCIES].filter(Boolean);
  return jsx7(Dialog5, {
    onOpenChange: (value) => !value && onClose(),
    open,
    children: jsxs6(DialogContent5, {
      children: [
        jsxs6(DialogHeader5, {
          children: [
            jsx7(DialogTitle5, { children: isNew ? t("addTitle") : t("editTitle") }),
            jsx7(DialogDescription5, { children: t("editHint") })
          ]
        }),
        jsxs6("div", {
          style: { display: "flex", flexDirection: "column", gap: 12, padding: "8px 0" },
          children: [
            jsx7(Field, {
              label: t("fieldName"),
              children: jsx7(Input, {
                autoFocus: isNew,
                onChange: (event) => set("name")(event.target.value),
                placeholder: t("nameHint"),
                value: draft.name || ""
              })
            }),
            jsxs6("div", {
              style: { display: "flex", gap: 12 },
              children: [
                jsx7(Field, {
                  label: t("fieldAmount"),
                  children: jsx7(Input, {
                    inputMode: "decimal",
                    onChange: (event) => set("amount")(event.target.value),
                    placeholder: "649",
                    value: draft.amount || ""
                  })
                }),
                jsx7(Field, {
                  label: t("fieldCurrency"),
                  children: jsxs6(Select, {
                    onValueChange: set("currency"),
                    value: draft.currency,
                    children: [
                      jsx7(SelectTrigger, { children: jsx7(SelectValue, {}) }),
                      jsx7(SelectContent, {
                        children: currencies.map(
                          (currency) => jsx7(SelectItem, { value: currency, children: currency }, currency)
                        )
                      })
                    ]
                  })
                })
              ]
            }),
            jsx7(Field, {
              label: t("fieldPeriod"),
              children: jsxs6(Select, {
                onValueChange: set("period"),
                value: period,
                children: [
                  jsx7(SelectTrigger, { children: jsx7(SelectValue, {}) }),
                  jsx7(SelectContent, {
                    children: PERIODS.map(
                      (value) => jsx7(SelectItem, { value, children: t(`periods.${value}`) }, value)
                    )
                  })
                ]
              })
            }),
            period === "once" ? jsx7(Field, {
              label: t("fieldDate"),
              children: jsx7(Input, {
                onChange: (event) => set("date")(event.target.value),
                placeholder: "2027-06-23",
                value: draft.date || ""
              })
            }) : null,
            period === "weekly" ? jsx7(Field, {
              label: t("fieldWeekday"),
              children: jsxs6(Select, {
                onValueChange: set("weekday"),
                value: String(draft.weekday ?? "0"),
                children: [
                  jsx7(SelectTrigger, { children: jsx7(SelectValue, {}) }),
                  jsx7(SelectContent, {
                    children: [0, 1, 2, 3, 4, 5, 6].map(
                      (index) => jsx7(
                        SelectItem,
                        { value: String(index), children: weekdayName(locale, index) },
                        String(index)
                      )
                    )
                  })
                ]
              })
            }) : null,
            needsDay ? jsxs6("div", {
              style: { display: "flex", gap: 12 },
              children: [
                jsx7(Field, {
                  label: t("fieldDay"),
                  children: jsx7(Input, {
                    inputMode: "numeric",
                    onChange: (event) => set("day")(event.target.value),
                    placeholder: "20",
                    value: draft.day || ""
                  })
                }),
                needsMonth ? jsx7(Field, {
                  label: t("fieldMonth"),
                  children: jsxs6(Select, {
                    onValueChange: set("month"),
                    value: String(draft.month ?? "1"),
                    children: [
                      jsx7(SelectTrigger, { children: jsx7(SelectValue, {}) }),
                      jsx7(SelectContent, {
                        children: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(
                          (month) => jsx7(
                            SelectItem,
                            { value: String(month), children: t(`months.${month}`) },
                            String(month)
                          )
                        )
                      })
                    ]
                  })
                }) : null
              ]
            }) : null,
            jsxs6("div", {
              style: { display: "flex", gap: 12 },
              children: [
                jsx7(Field, {
                  label: t("fieldRemind"),
                  children: jsx7(Input, {
                    onChange: (event) => set("remind_days")(event.target.value),
                    placeholder: "3,1",
                    value: draft.remind_days || ""
                  })
                }),
                jsx7(Field, {
                  label: t("fieldCategory"),
                  children: jsx7(Input, {
                    onChange: (event) => set("category")(event.target.value),
                    placeholder: t("categoryHint"),
                    value: draft.category || ""
                  })
                })
              ]
            }),
            jsx7(Field, {
              label: t("fieldNote"),
              children: jsx7(Textarea, {
                onChange: (event) => set("note")(event.target.value),
                style: { minHeight: 80 },
                value: draft.note || ""
              })
            }),
            jsxs6("div", {
              style: { alignItems: "center", display: "flex", gap: 8 },
              children: [
                jsx7(Switch2, {
                  checked: !!draft.frozen,
                  onCheckedChange: (value) => set("frozen")(!!value),
                  size: "xs"
                }),
                jsxs6("div", {
                  style: { display: "flex", flexDirection: "column" },
                  children: [
                    jsx7("span", { className: "hs-note", children: t("fieldFrozen") }),
                    jsx7("span", { className: "hs-note", children: t("fieldFrozenHint") })
                  ]
                })
              ]
            }),
            error ? jsx7("p", { className: "hs-error", role: "alert", children: error }) : null
          ].filter(Boolean)
        }),
        jsxs6(DialogFooter5, {
          children: [
            jsx7(Button5, { onClick: onClose, variant: "ghost", children: t("cancel") }),
            jsx7(Button5, {
              disabled: saving,
              onClick: () => void submit(),
              children: isNew ? t("add") : t("save")
            })
          ]
        })
      ]
    })
  });
}

// desktop/src/components/ErrorBoundary.js
import { Button as Button6, ErrorState } from "@hermes/plugin-sdk";
import { Component } from "react";
import { jsx as jsx8, jsxs as jsxs7 } from "react/jsx-runtime";
var ErrorBoundary = class extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  reset() {
    this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    const { t, onBack } = this.props;
    return jsx8(ErrorState, {
      title: t("errorTitle"),
      description: t("errors.unknown"),
      children: jsxs7("div", {
        className: "hs-header__actions",
        children: [
          jsx8(Button6, {
            onClick: this.reset,
            size: "sm",
            variant: "secondary",
            children: t("retry")
          }),
          onBack ? jsx8(Button6, {
            onClick: onBack,
            size: "sm",
            variant: "ghost",
            children: t("backToOverview")
          }) : null
        ].filter(Boolean)
      })
    });
  }
};

// desktop/src/components/ErrorView.js
import { Button as Button7, ErrorState as ErrorState2 } from "@hermes/plugin-sdk";
import { jsx as jsx9, jsxs as jsxs8 } from "react/jsx-runtime";
function ErrorView({ error, t, onRetry }) {
  return jsx9(ErrorState2, {
    title: t("errorTitle", { defaultValue: "Could not load subscriptions" }),
    description: errorText(t, error),
    children: onRetry ? jsxs8(Button7, {
      onClick: onRetry,
      size: "sm",
      variant: "secondary",
      children: t("retry")
    }) : null
  });
}

// desktop/src/components/PageHeader.js
import * as sdk from "@hermes/plugin-sdk";
import { jsx as jsx10 } from "react/jsx-runtime";
function PageHeader({ children, id = "hermes-subscriptions:page-header" }) {
  const Host = sdk.WorkspacePageHeaderControl;
  if (!Host) {
    return jsx10("div", { className: "hs-page-header hs-page-header--inline", children });
  }
  return jsx10(Host, { id, children: jsx10("div", { className: "hs-page-header", children }) });
}

// desktop/src/lib/labels.js
function scheduleKey(entry = {}) {
  const period = entry.period || "monthly";
  return {
    key: `periods.${period}`,
    params: {
      day: entry.day ?? "",
      month: entry.month ?? "",
      weekday: entry.weekday ?? ""
    }
  };
}
function filterMatch(entry = {}, filter = "all", monthCharge) {
  const frozen = !!entry.frozen;
  const paid = typeof monthCharge === "boolean" ? monthCharge : !!(monthCharge && monthCharge.paid);
  if (filter === "recurring") return entry.period !== "once" && !frozen;
  if (filter === "oneoff") return entry.period === "once" && !frozen;
  if (filter === "paid") return !frozen && paid;
  if (filter === "frozen") return frozen;
  return true;
}
function sortEntries(entries = [], sort = "date") {
  const list = [...entries];
  const compare = (a, b) => a === b ? 0 : a > b ? 1 : -1;
  if (sort === "name") {
    return list.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  }
  if (sort === "year") {
    return list.sort(
      (a, b) => (Number(b.base_year ?? b.rub_year ?? 0) || 0) - (Number(a.base_year ?? a.rub_year ?? 0) || 0)
    );
  }
  if (sort === "amount") {
    return list.sort((a, b) => {
      const left = a.amount === null || a.amount === void 0 ? -Infinity : Number(a.amount);
      const right = b.amount === null || b.amount === void 0 ? -Infinity : Number(b.amount);
      return right - left;
    });
  }
  return list.sort((a, b) => compare(a.next_charge || "9999-99-99", b.next_charge || "9999-99-99"));
}
var AUTO_SYNC_MS = {
  "6h": 6 * 36e5,
  daily: 24 * 36e5,
  weekly: 7 * 24 * 36e5
};
function syncDue(autoSync, lastSyncAt, now = Date.now()) {
  const interval = AUTO_SYNC_MS[autoSync];
  if (!interval) return false;
  if (!lastSyncAt) return true;
  const last = new Date(lastSyncAt).getTime();
  if (!Number.isFinite(last)) return true;
  const current = now instanceof Date ? now.getTime() : Number(now);
  if (!Number.isFinite(current)) return true;
  return current - last >= interval;
}

// desktop/src/pages/AllView.js
import {
  Button as Button11,
  EmptyState,
  SearchField,
  SegmentedControl as SegmentedControl2,
  Select as Select2,
  SelectContent as SelectContent2,
  SelectItem as SelectItem2,
  SelectTrigger as SelectTrigger2,
  SelectValue as SelectValue2,
  icons as icons4,
  useValue as useValue5
} from "@hermes/plugin-sdk";
import { useEffect as useEffect5, useMemo, useState as useState5 } from "react";
import { jsx as jsx14, jsxs as jsxs10 } from "react/jsx-runtime";

// desktop/src/components/rows/SubRow.js
import { Button as Button10, icons as icons3 } from "@hermes/plugin-sdk";
import { jsx as jsx13, jsxs as jsxs9 } from "react/jsx-runtime";

// desktop/src/components/rows/FreezeButton.js
import { Button as Button8, Tip, icons } from "@hermes/plugin-sdk";
import { jsx as jsx11 } from "react/jsx-runtime";
function FreezeButton({ frozen, onToggle, disabled, t }) {
  const label = frozen ? t("unfreeze") : t("freeze");
  return jsx11(Tip, {
    label,
    children: jsx11(Button8, {
      "aria-label": label,
      disabled,
      onClick: () => onToggle(!frozen),
      size: "icon-xs",
      variant: "ghost",
      children: frozen ? jsx11(icons.Play, { size: 12, style: { color: "var(--ui-orange)" } }) : jsx11(icons.Pause, { size: 12 })
    })
  });
}

// desktop/src/components/rows/PaidButton.js
import { Button as Button9, Tip as Tip2, icons as icons2 } from "@hermes/plugin-sdk";
import { jsx as jsx12 } from "react/jsx-runtime";
function PaidButton({ paid, onToggle, disabled, t }) {
  const label = paid ? t("unmarkPaid") : t("markPaid");
  return jsx12(Tip2, {
    label,
    children: jsx12(Button9, {
      "aria-label": label,
      disabled,
      onClick: () => onToggle(!paid),
      size: "icon-xs",
      variant: "ghost",
      children: paid ? jsx12(icons2.CheckCircle2, { size: 13, style: { color: "var(--ui-green)" } }) : jsx12(icons2.CircleIcon, { size: 13, style: { color: "var(--ui-text-quaternary)" } })
    })
  });
}

// desktop/src/components/rows/SubRow.js
function SubRow({ entry, busy, t, locale, onTogglePaid, onToggleFrozen, onEdit, onRemove }) {
  const schedule = scheduleKey(entry);
  const next = entry.next_charge ? formatDate(entry.next_charge, locale) : t("noNextCharge");
  return jsxs9("div", {
    className: "hs-row hs-row--top",
    style: { opacity: entry.frozen ? 0.62 : 1 },
    children: [
      jsxs9("div", {
        style: { display: "flex", flex: 1, flexDirection: "column", gap: 2, minWidth: 0 },
        children: [
          jsxs9("div", {
            style: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 8, minWidth: 0 },
            children: [
              jsx13("span", {
                className: "truncate",
                style: {
                  color: "var(--ui-text-primary)",
                  fontSize: "0.75rem",
                  fontWeight: 500
                },
                children: entry.name
              }),
              entry.category ? jsx13(Chip, { children: entry.category }) : null,
              entry.reminder_only ? jsx13(Chip, { children: t("reminderOnly") }) : null,
              entry.paid_this_month ? jsx13(Chip, { tone: "paid", children: t("paidBadge") }) : null,
              entry.frozen ? jsx13(Chip, { tone: "frozen", children: t("frozenBadge") }) : null
            ].filter(Boolean)
          }),
          jsxs9("div", {
            className: "hs-note",
            style: { display: "flex", flexWrap: "wrap", gap: 6 },
            children: [
              jsx13("span", { children: t(schedule.key, schedule.params) }),
              jsx13("span", { children: `\xB7 ${t("nextCharge")}: ${next}` }),
              entry.per_year ? jsx13("span", {
                children: `\xB7 ${t("perYear")}: ${formatMoney(entry.per_year, entry.currency, locale)}`
              }) : null
            ].filter(Boolean)
          }),
          entry.frozen && entry.frozen_since ? jsx13("div", {
            className: "hs-note",
            style: { color: "var(--ui-orange)" },
            children: `${t("frozenSince")} ${formatDate(entry.frozen_since, locale)}${entry.frozen_note ? ` \xB7 ${entry.frozen_note}` : ""}`
          }) : null,
          entry.note && !entry.frozen ? jsx13("div", { className: "hs-note", children: entry.note }) : null
        ].filter(Boolean)
      }),
      jsx13("div", {
        className: "hs-num",
        style: {
          flexShrink: 0,
          textAlign: "right",
          width: 92,
          fontSize: "0.75rem",
          fontWeight: 500
        },
        children: formatMoney(entry.amount, entry.currency, locale)
      }),
      jsxs9("div", {
        style: { alignItems: "center", display: "flex", flexShrink: 0, gap: 4 },
        children: [
          entry.month_charge && !entry.frozen ? jsx13(PaidButton, {
            disabled: busy,
            onToggle: (next2) => onTogglePaid(entry.id, entry.month_charge.slice(0, 7), next2),
            paid: !!entry.paid_this_month,
            t
          }) : null,
          jsx13(FreezeButton, {
            disabled: busy,
            frozen: !!entry.frozen,
            onToggle: (next2) => onToggleFrozen(entry, next2),
            t
          }),
          jsx13(Button10, {
            "aria-label": t("edit"),
            onClick: () => onEdit(entry),
            size: "icon-xs",
            title: t("edit"),
            variant: "ghost",
            children: jsx13(icons3.Pencil, { size: 12 })
          }),
          jsx13(Button10, {
            "aria-label": t("remove"),
            onClick: () => onRemove(entry),
            size: "icon-xs",
            title: t("remove"),
            variant: "ghost",
            children: jsx13(icons3.Trash2, { size: 12 })
          })
        ].filter(Boolean)
      })
    ]
  });
}

// desktop/src/pages/AllView.js
var FILTER_KEYS2 = {
  all: "filterAll",
  recurring: "filterRecurring",
  oneoff: "filterOneOff",
  paid: "filterPaid",
  frozen: "filterFrozen"
};
var SORT_KEYS = {
  date: "sortDate",
  year: "sortYear",
  amount: "sortAmount",
  name: "sortName"
};
function AllView({ data, t, locale, busy, onTogglePaid, onToggleFrozen, onEdit, onRemove, onAdd }) {
  const filter = useValue5($filter);
  const sort = useValue5($sort);
  const [draft, setDraft] = useState5("");
  const [query, setQuery] = useState5("");
  useEffect5(() => {
    const timer = setTimeout(() => setQuery(draft.trim().toLowerCase()), 200);
    return () => clearTimeout(timer);
  }, [draft]);
  const visible = useMemo(() => {
    const filtered = (data.entries || []).filter((entry) => {
      if (!filterMatch(entry, filter, !!entry.paid_this_month)) return false;
      if (query && !`${entry.name} ${entry.category} ${entry.note || ""}`.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
    return sortEntries(filtered, sort);
  }, [data.entries, filter, query, sort]);
  return jsxs10("div", {
    style: { display: "flex", flexDirection: "column", gap: 16 },
    children: [
      jsxs10("div", {
        style: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 12 },
        children: [
          jsx14(SegmentedControl2, {
            onChange: (value) => $filter.set(value),
            options: FILTERS.map((id) => ({ id, label: t(FILTER_KEYS2[id]) })),
            value: filter
          }),
          jsxs10("div", {
            style: { alignItems: "center", display: "flex", gap: 8, marginLeft: "auto" },
            children: [
              jsx14("span", { className: "hs-note", children: t("sortBy") }),
              jsxs10(Select2, {
                onValueChange: (value) => $sort.set(value),
                value: sort,
                children: [
                  jsx14(SelectTrigger2, { className: "hs-select-trigger", children: jsx14(SelectValue2, {}) }),
                  jsx14(SelectContent2, {
                    children: SORTS.map(
                      (key) => jsx14(SelectItem2, { value: key, children: t(SORT_KEYS[key]) }, key)
                    )
                  })
                ]
              }),
              jsx14(SearchField, {
                containerClassName: "w-52",
                onChange: setDraft,
                onClear: () => setDraft(""),
                placeholder: t("search"),
                value: draft
              })
            ]
          })
        ]
      }),
      jsxs10(Panel, {
        children: [
          jsx14(SectionTitle, {
            hint: `${visible.length}`,
            right: jsxs10(Button11, {
              onClick: () => onAdd && onAdd(),
              size: "sm",
              children: [jsx14(icons4.Plus, { size: 13 }), jsx14("span", { children: t("add") })]
            }),
            title: t("allSubs")
          }),
          visible.length ? jsx14("div", {
            style: { display: "flex", flexDirection: "column" },
            children: visible.map(
              (entry) => jsx14(
                SubRow,
                {
                  busy,
                  entry,
                  locale,
                  onEdit,
                  onRemove,
                  onToggleFrozen,
                  onTogglePaid,
                  t
                },
                entry.id
              )
            )
          }) : jsx14(EmptyState, { description: t("emptyHint"), title: t("empty") })
        ]
      })
    ]
  });
}

// desktop/src/pages/MonthView.js
import { Button as Button12, EmptyState as EmptyState2, useValue as useValue6 } from "@hermes/plugin-sdk";
import { jsx as jsx16, jsxs as jsxs12 } from "react/jsx-runtime";

// desktop/src/components/rows/ChargeRow.js
import { jsx as jsx15, jsxs as jsxs11 } from "react/jsx-runtime";
function ChargeRow({ charge, busy, t, locale, onTogglePaid }) {
  const month = (charge.date || "").slice(0, 7);
  return jsxs11("div", {
    className: "hs-row",
    children: [
      jsx15("div", {
        className: "hs-num hs-soft",
        style: { flexShrink: 0, width: 92, fontSize: "0.6875rem" },
        children: charge.date
      }),
      jsx15("div", {
        className: "truncate",
        style: { flex: 1, minWidth: 0, fontSize: "0.75rem" },
        title: charge.name,
        children: charge.name
      }),
      charge.category ? jsx15(Chip, { children: charge.category }) : null,
      charge.paid ? jsx15(Chip, { tone: "paid", children: t("paidBadge") }) : null,
      charge.passed && !charge.paid ? jsx15(Chip, { children: t("passed") }) : null,
      jsx15("div", {
        className: "hs-num",
        style: { flexShrink: 0, textAlign: "right", width: 92, fontSize: "0.75rem", fontWeight: 500 },
        children: formatMoney(charge.amount, charge.currency, locale)
      }),
      onTogglePaid ? jsx15(PaidButton, {
        disabled: busy,
        onToggle: (next) => onTogglePaid(charge.id, month, next),
        paid: charge.paid,
        t
      }) : null
    ].filter(Boolean)
  });
}

// desktop/src/pages/MonthView.js
function MonthView({ data, t, locale, busy, onTogglePaid, onMonthPaid }) {
  const selected = useValue6($month) || data.timeline[0] && data.timeline[0].label;
  const month = data.timeline.find((item) => item.label === selected) || data.timeline[0];
  const allPaid = month.charges.length > 0 && month.charges.every((charge) => charge.paid);
  const base = data.base_currency;
  return jsxs12("div", {
    style: { display: "flex", flexDirection: "column", gap: 16 },
    children: [
      jsx16("div", {
        style: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 6 },
        children: data.timeline.map((item) => {
          const active = item.label === month.label;
          return jsx16(
            "button",
            {
              "aria-pressed": active,
              onClick: () => $month.set(item.label),
              style: {
                background: active ? "var(--ui-control-active-background)" : "var(--ui-bg-quaternary)",
                border: "none",
                borderRadius: 999,
                color: active ? "var(--ui-text-primary)" : "var(--ui-text-secondary)",
                cursor: "pointer",
                fontSize: "0.6875rem",
                padding: "3px 10px"
              },
              type: "button",
              children: `${monthLabel(item.year, item.month, locale)}${item.total.value ? ` \xB7 ${formatMoney(item.total.value, base, locale)}` : ""}`
            },
            item.label
          );
        })
      }),
      jsxs12("div", {
        className: "hs-grid",
        children: [
          jsx16(StatCard, {
            icon: void 0,
            label: t("monthTotal"),
            sub: `${month.charges.length} \xB7 ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale)
          }),
          jsx16(StatCard, {
            extra: jsx16(Progress, {
              labels: { paid: t("paid"), planned: t("planned") },
              locale,
              paid: month.paid_total.value,
              total: month.total.value
            }),
            label: t("statPaidAhead"),
            sub: currencyLine(month.paid_by_currency, locale),
            tone: "var(--ui-green)",
            value: formatMoney(month.paid_total.value, base, locale)
          }),
          jsx16(StatCard, {
            label: t("statPlanned"),
            sub: currencyLine(month.unpaid_by_currency, locale),
            value: formatMoney(month.unpaid_total.value, base, locale)
          })
        ]
      }),
      jsxs12(Panel, {
        children: [
          jsx16(SectionTitle, {
            hint: month.is_current ? t("thisMonthHint") : t("monthHint"),
            right: jsx16(Button12, {
              disabled: busy,
              onClick: () => onMonthPaid && onMonthPaid(month.label, !allPaid),
              size: "sm",
              variant: "secondary",
              children: allPaid ? t("unmarkWholeMonth") : t("markWholeMonth")
            }),
            title: monthLabel(month.year, month.month, locale)
          }),
          month.charges.length ? jsx16("div", {
            style: { display: "flex", flexDirection: "column" },
            children: month.charges.map(
              (charge) => jsx16(
                ChargeRow,
                { busy, charge, locale, onTogglePaid, t },
                `${charge.id || charge.name}-${charge.date}`
              )
            )
          }) : jsx16(EmptyState2, { description: t("emptyMonthHint"), title: t("empty") })
        ]
      })
    ]
  });
}

// desktop/src/pages/OverviewView.js
import { icons as icons5 } from "@hermes/plugin-sdk";
import { jsx as jsx19, jsxs as jsxs15 } from "react/jsx-runtime";

// desktop/src/components/charts/Donut.js
import { jsx as jsx17, jsxs as jsxs13 } from "react/jsx-runtime";
function arcPath(cx, cy, outer, inner, start, end) {
  const point = (radius, angle) => [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  const span = Math.min(end - start, Math.PI * 2 - 1e-4);
  const stop = start + span;
  const [x1, y1] = point(outer, start);
  const [x2, y2] = point(outer, stop);
  const [x3, y3] = point(inner, stop);
  const [x4, y4] = point(inner, start);
  const large = span > Math.PI ? 1 : 0;
  return [
    `M ${x1} ${y1}`,
    `A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4}`,
    "Z"
  ].join(" ");
}
function Donut({ slices = [], center, centerHint, emptyLabel, locale = "en" }) {
  const total = slices.reduce((sum, slice) => sum + (Number(slice.value) || 0), 0);
  if (!total) {
    return jsx17("div", {
      className: "hs-note",
      style: { alignItems: "center", display: "flex", height: 160, justifyContent: "center" },
      children: emptyLabel
    });
  }
  let angle = -Math.PI / 2;
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const paths = slices.map((slice, index) => {
    const span = (Number(slice.value) || 0) / total * Math.PI * 2;
    const path = jsx17(
      "path",
      {
        d: arcPath(cx, cy, 76, 50, angle, angle + span),
        fill: PALETTE[index % PALETTE.length],
        opacity: 0.92
      },
      `${slice.label}-${index}`
    );
    angle += span;
    return path;
  });
  return jsxs13("div", {
    style: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 16 },
    children: [
      jsxs13("svg", {
        "aria-hidden": true,
        height: size,
        viewBox: `0 0 ${size} ${size}`,
        width: size,
        children: [
          ...paths,
          jsx17("text", {
            fill: "var(--ui-text-secondary)",
            fontSize: 15,
            fontWeight: 600,
            textAnchor: "middle",
            x: cx,
            y: cy - 2,
            children: center
          }),
          jsx17("text", {
            fill: "var(--ui-text-tertiary)",
            fontSize: 9,
            textAnchor: "middle",
            x: cx,
            y: cy + 13,
            children: centerHint
          })
        ]
      }),
      jsx17("div", {
        style: { display: "flex", flex: 1, flexDirection: "column", gap: 6, minWidth: 200 },
        children: slices.map(
          (slice, index) => jsxs13(
            "div",
            {
              className: "hs-note",
              style: { alignItems: "center", display: "flex", gap: 8 },
              children: [
                jsx17("span", {
                  style: {
                    background: PALETTE[index % PALETTE.length],
                    borderRadius: 999,
                    flexShrink: 0,
                    height: 8,
                    width: 8
                  }
                }),
                jsx17("span", {
                  className: "truncate",
                  style: { flex: 1, minWidth: 0 },
                  title: slice.title || slice.label,
                  children: slice.label
                }),
                jsx17("span", {
                  className: "hs-num",
                  children: formatNumber(slice.value, locale, { maximumFractionDigits: 2 })
                }),
                jsx17("span", {
                  className: "hs-num",
                  style: { textAlign: "right", width: 40 },
                  children: `${Math.round((Number(slice.value) || 0) / total * 100)}%`
                })
              ]
            },
            `${slice.label}-${index}`
          )
        )
      })
    ]
  });
}

// desktop/src/components/charts/MonthBars.js
import { jsx as jsx18, jsxs as jsxs14 } from "react/jsx-runtime";
function LegendItem({ color, label }) {
  return jsxs14("span", {
    style: { alignItems: "center", display: "flex", gap: 4 },
    children: [
      jsx18("span", { style: { background: color, borderRadius: 2, height: 8, width: 8 } }),
      jsx18("span", { children: label })
    ]
  });
}
function monthShort(year, month, locale) {
  try {
    return new Intl.DateTimeFormat(locale, { month: "short" }).format(new Date(year, month - 1, 1));
  } catch {
    return `${month}`;
  }
}
function MonthBars({ timeline = [], selected, labels, locale = "en", onPick }) {
  const values = timeline.map((month) => Number(month.total?.value ?? month.rub?.value) || 0);
  const max = Math.max(1, ...values);
  return jsxs14("div", {
    style: { display: "flex", flexDirection: "column", gap: 6 },
    children: [
      jsxs14("div", {
        className: "hs-note",
        style: { alignItems: "center", display: "flex", gap: 12 },
        children: [
          jsx18(LegendItem, { color: "var(--ui-green)", label: labels?.paid || "Paid" }),
          jsx18(LegendItem, { color: "var(--ui-accent)", label: labels?.planned || "Planned" })
        ]
      }),
      jsx18("div", {
        style: { alignItems: "flex-end", display: "flex", gap: 6, height: 176 },
        children: timeline.map((month) => {
          const total = Number(month.total?.value ?? month.rub?.value) || 0;
          const paid = Number(month.paid_total?.value ?? month.paid_rub?.value) || 0;
          const height = Math.max(4, Math.round(total / max * 100));
          const paidShare = total ? Math.round(paid / total * 100) : 0;
          const active = selected === month.label;
          const title = `${month.label}: ${formatNumber(total, locale, { maximumFractionDigits: 2 })}`;
          return jsxs14(
            "button",
            {
              "aria-label": title,
              "aria-pressed": active,
              onClick: () => onPick && onPick(month.label),
              style: {
                background: active ? "var(--ui-control-active-background)" : "transparent",
                border: "none",
                borderRadius: "var(--radius-xs)",
                cursor: onPick ? "pointer" : "default",
                display: "flex",
                flex: 1,
                flexDirection: "column",
                height: "100%",
                justifyContent: "flex-end",
                minWidth: 0,
                padding: 2
              },
              title,
              type: "button",
              children: [
                jsx18("span", {
                  className: "hs-note hs-num",
                  style: { height: 12, fontSize: "0.5625rem" },
                  children: total ? formatNumber(total, locale, { maximumFractionDigits: 0 }) : ""
                }),
                jsxs14("span", {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    height: `${height}%`,
                    justifyContent: "flex-end",
                    width: "100%"
                  },
                  children: [
                    paidShare ? jsx18("span", {
                      style: { background: "var(--ui-green)", height: `${paidShare}%` }
                    }) : null,
                    jsx18("span", {
                      style: {
                        background: "var(--ui-accent)",
                        height: `${100 - paidShare}%`,
                        opacity: month.is_current ? 1 : 0.6
                      }
                    })
                  ]
                }),
                jsx18("span", {
                  className: month.is_current ? "hs-num" : "hs-note hs-num",
                  style: month.is_current ? { fontSize: "0.5625rem", fontWeight: 600, color: "var(--ui-text-primary)" } : { fontSize: "0.5625rem" },
                  children: monthShort(month.year, month.month, locale)
                })
              ]
            },
            month.label
          );
        })
      })
    ]
  });
}

// desktop/src/pages/OverviewView.js
function OverviewView({ data, t, locale, busy, onOpenMonth, onToggleFrozen }) {
  const month = data.month;
  const yearly = data.yearly;
  const insights = data.insights || {};
  const base = data.base_currency;
  const slices = (data.categories || []).filter((category) => category.total && category.total.value > 0).map((category) => ({
    label: category.category || t("other"),
    title: `${category.category || t("other")}: ${currencyLine(category.by_currency, locale)}`,
    value: category.total.value
  }));
  return jsxs15("div", {
    style: { display: "flex", flexDirection: "column", gap: 16 },
    children: [
      jsxs15("div", {
        className: "hs-grid",
        children: [
          jsx19(StatCard, {
            extra: jsx19(Progress, {
              labels: { paid: t("paid"), planned: t("planned") },
              locale,
              paid: month.paid.total.value,
              total: month.total.value
            }),
            icon: icons5.CreditCard,
            label: t("statMonth"),
            sub: `${month.charges.length} \xB7 ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale)
          }),
          jsx19(StatCard, {
            icon: icons5.CheckCircle2,
            label: t("statPaidAhead"),
            sub: currencyLine(month.paid.by_currency, locale),
            tone: "var(--ui-green)",
            value: formatMoney(month.paid.total.value, base, locale)
          }),
          jsx19(StatCard, {
            icon: icons5.Clock,
            label: t("statRemaining"),
            sub: currencyLine(month.remaining.by_currency, locale),
            value: formatMoney(month.remaining.total.value, base, locale)
          }),
          jsx19(StatCard, {
            icon: icons5.BarChart3,
            label: t("statYear"),
            sub: `${t("perDay")}: ${formatMoney(insights.per_day, base, locale)} \xB7 ${t("perMonth")}: ${formatMoney(insights.per_month, base, locale)}`,
            value: formatMoney(yearly.total.value, base, locale)
          }),
          insights.frozen_count ? jsx19(StatCard, {
            icon: icons5.Archive,
            label: t("statFrozen"),
            sub: `${t("perMonth")}: ${formatMoney(insights.frozen_per_month, base, locale)}`,
            tone: "var(--ui-text-tertiary)",
            value: formatMoney(insights.frozen_per_year, base, locale)
          }) : null
        ].filter(Boolean)
      }),
      jsxs15("div", {
        className: "hs-grid hs-grid--wide",
        children: [
          jsxs15(Panel, {
            children: [
              jsx19(SectionTitle, { hint: t("structureHint"), title: t("structure") }),
              jsx19(Donut, {
                center: formatMoney(data.yearly.total.value, base, locale),
                centerHint: t("perYearTotal"),
                emptyLabel: t("emptyHint"),
                locale,
                slices
              })
            ]
          }),
          jsxs15(Panel, {
            children: [
              jsx19(SectionTitle, {
                hint: t("timelineHint"),
                right: jsx19("span", { className: "hs-note", children: t("clickMonth") }),
                title: t("timeline")
              }),
              jsx19(MonthBars, {
                labels: { paid: t("paid"), planned: t("planned") },
                locale,
                onPick: (label) => onOpenMonth && onOpenMonth(label),
                timeline: data.timeline
              })
            ]
          })
        ]
      }),
      jsxs15("div", {
        className: "hs-grid hs-grid--wide",
        children: [
          jsxs15(Panel, {
            children: [
              jsx19(SectionTitle, { hint: t("topHint"), title: t("top") }),
              jsxs15("div", {
                style: { display: "flex", flexDirection: "column" },
                children: (insights.top || []).map(
                  (item) => jsxs15(
                    "div",
                    {
                      className: "hs-row",
                      children: [
                        jsx19("span", {
                          className: "truncate",
                          style: { flex: 1, minWidth: 0, fontSize: "0.75rem" },
                          children: item.name
                        }),
                        jsx19("span", {
                          className: "hs-note",
                          children: t(`periods.${item.period || "monthly"}`)
                        }),
                        jsx19("span", {
                          className: "hs-num",
                          style: { flexShrink: 0, textAlign: "right", width: 90, fontSize: "0.75rem" },
                          children: formatMoney(item.base_year, base, locale)
                        })
                      ]
                    },
                    item.name
                  )
                )
              })
            ]
          }),
          jsxs15(Panel, {
            children: [
              jsx19(SectionTitle, { hint: t("insightsHint"), title: t("insights") }),
              jsxs15("div", {
                style: { display: "flex", flexDirection: "column", gap: 6 },
                children: [
                  jsx19(Line, { label: t("perDay"), value: formatMoney(insights.per_day, base, locale) }),
                  jsx19(Line, { label: t("perMonth"), value: formatMoney(insights.per_month, base, locale) }),
                  jsx19(Line, {
                    label: t("perYear"),
                    value: formatMoney(yearly.total.value + yearly.one_off_total.value, base, locale)
                  }),
                  jsx19(Line, {
                    label: t("currencyShare"),
                    value: Object.entries(insights.currency_share || {}).sort((a, b) => b[1] - a[1]).map(([currency, share]) => `${currency} ${formatNumber(share, locale)}%`).join(" \xB7 ") || "\u2014"
                  }),
                  jsx19(Line, {
                    label: t("paid"),
                    value: `${formatMoney(insights.paid_ahead ? insights.paid_ahead.total.value : 0, base, locale)} \xB7 ${t("statPlanned")}: ${formatMoney(insights.unpaid ? insights.unpaid.total.value : 0, base, locale)}`
                  })
                ]
              })
            ]
          }),
          data.frozen && data.frozen.count ? jsxs15(Panel, {
            children: [
              jsx19(SectionTitle, {
                hint: t("frozenHint"),
                right: jsx19("span", {
                  className: "hs-note hs-num",
                  children: `${t("perMonth")}: ${formatMoney(data.frozen.yearly.per_month, base, locale)} \xB7 ${t("perYear")}: ${formatMoney(data.frozen.yearly.total.value, base, locale)}`
                }),
                title: t("frozenPanel")
              }),
              jsxs15("div", {
                style: { display: "flex", flexDirection: "column" },
                children: data.frozen.entries.map(
                  (entry) => jsxs15(
                    "div",
                    {
                      className: "hs-row",
                      style: { opacity: 0.8 },
                      children: [
                        jsx19("span", {
                          className: "truncate",
                          style: { flex: 1, minWidth: 0, fontSize: "0.75rem" },
                          title: entry.frozen_note || entry.name,
                          children: entry.name
                        }),
                        entry.frozen_since ? jsx19("span", {
                          className: "hs-note",
                          children: `${t("frozenSince")} ${entry.frozen_since}`
                        }) : null,
                        jsx19("span", {
                          className: "hs-note hs-num",
                          children: entry.per_year ? formatMoney(entry.per_year, entry.currency, locale) : "\u2014"
                        }),
                        jsx19("span", {
                          className: "hs-num",
                          style: { flexShrink: 0, textAlign: "right", width: 84, fontSize: "0.75rem" },
                          children: formatMoney(entry.base_year, base, locale)
                        }),
                        jsx19(FreezeButton, {
                          disabled: busy,
                          frozen: true,
                          onToggle: (next) => onToggleFrozen && onToggleFrozen(entry, next),
                          t
                        })
                      ].filter(Boolean)
                    },
                    entry.id || entry.name
                  )
                )
              })
            ]
          }) : null,
          jsxs15(Panel, {
            children: [
              jsx19(SectionTitle, {
                hint: data.horizon ? `${data.horizon.days} ${t("daysShort")}` : "",
                title: t("upcoming")
              }),
              jsxs15("div", {
                style: { display: "flex", flexDirection: "column" },
                children: (data.upcoming || []).slice(0, 5).map(
                  (entry) => jsxs15(
                    "div",
                    {
                      className: "hs-row",
                      children: [
                        jsx19("span", {
                          className: "hs-num hs-soft",
                          style: { flexShrink: 0, width: 84, fontSize: "0.6875rem" },
                          children: entry.next_charge
                        }),
                        jsx19("span", {
                          className: "truncate",
                          style: { flex: 1, minWidth: 0, fontSize: "0.75rem" },
                          children: entry.name
                        }),
                        entry.paid_this_month ? jsx19(Chip, { tone: "paid", children: t("paidBadge") }) : null,
                        jsx19("span", {
                          className: "hs-note",
                          children: daysLabel(entry.days_left, t, locale)
                        }),
                        jsx19("span", {
                          className: "hs-num",
                          style: { flexShrink: 0, textAlign: "right", width: 84, fontSize: "0.75rem" },
                          children: formatMoney(entry.amount, entry.currency, locale)
                        })
                      ].filter(Boolean)
                    },
                    `${entry.id || entry.name}-${entry.next_charge}`
                  )
                )
              })
            ]
          })
        ]
      })
    ].filter(Boolean)
  });
}

// desktop/src/pages/UpcomingView.js
import { EmptyState as EmptyState3, SegmentedControl as SegmentedControl3, useValue as useValue7 } from "@hermes/plugin-sdk";
import { useMemo as useMemo2 } from "react";
import { jsx as jsx20, jsxs as jsxs16 } from "react/jsx-runtime";
function UpcomingView({ data, t, locale, busy, onTogglePaid }) {
  const horizon = useValue7($horizon);
  const groups = useMemo2(() => {
    const buckets = /* @__PURE__ */ new Map();
    for (const entry of data.upcoming_all || []) {
      if (entry.days_left === null || entry.days_left === void 0 || entry.days_left > horizon) {
        continue;
      }
      const key = (entry.next_charge || "").slice(0, 7);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(entry);
    }
    return [...buckets.entries()];
  }, [data.upcoming_all, horizon]);
  const rows = groups.flatMap(([, items]) => items);
  const base = data.base_currency;
  const total = rows.reduce((sum, entry) => sum + (entry.base_next || 0), 0);
  const totalPaid = rows.filter((entry) => entry.paid_this_month).reduce((sum, entry) => sum + (entry.base_next || 0), 0);
  return jsxs16("div", {
    style: { display: "flex", flexDirection: "column", gap: 16 },
    children: [
      jsxs16("div", {
        style: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 12 },
        children: [
          jsx20(SegmentedControl3, {
            onChange: (value) => $horizon.set(Number(value)),
            options: HORIZONS.map((days) => ({ id: String(days), label: `${days} ${t("daysShort")}` })),
            value: String(horizon)
          }),
          jsxs16("span", {
            className: "hs-note",
            children: [
              jsx20("span", {
                children: `${t("totalShort")}: ${formatMoney(total, base, locale)}`
              }),
              totalPaid ? jsx20("span", {
                children: ` \xB7 ${t("paid")}: ${formatMoney(totalPaid, base, locale)}`
              }) : null
            ]
          })
        ]
      }),
      groups.length ? groups.map(([key, items]) => {
        const byCurrency = items.reduce((acc, entry) => {
          if (entry.amount === null || entry.amount === void 0) return acc;
          acc[entry.currency] = Math.round(((acc[entry.currency] || 0) + entry.amount) * 100) / 100;
          return acc;
        }, {});
        const monthBase = items.reduce((sum, entry) => sum + (entry.base_next || 0), 0);
        return jsxs16(
          Panel,
          {
            children: [
              jsx20(SectionTitle, {
                right: jsx20("span", {
                  className: "hs-note hs-num",
                  children: `${currencyLine(byCurrency, locale)} \xB7 ${formatMoney(monthBase, base, locale)}`
                }),
                title: monthLabel(Number(key.slice(0, 4)), Number(key.slice(5, 7)), locale)
              }),
              jsx20("div", {
                style: { display: "flex", flexDirection: "column" },
                children: items.map(
                  (entry) => jsxs16(
                    "div",
                    {
                      className: "hs-row",
                      children: [
                        jsx20("span", {
                          className: "hs-num hs-soft",
                          style: { flexShrink: 0, width: 88, fontSize: "0.6875rem" },
                          children: entry.next_charge
                        }),
                        jsx20("span", {
                          className: "hs-note",
                          style: { flexShrink: 0, width: 96 },
                          children: daysLabel(entry.days_left, t, locale)
                        }),
                        jsx20("span", {
                          className: "truncate",
                          style: { flex: 1, minWidth: 0, fontSize: "0.75rem" },
                          children: entry.name
                        }),
                        entry.paid_this_month ? jsx20(Chip, { tone: "paid", children: t("paidBadge") }) : null,
                        jsx20("span", {
                          className: "hs-num",
                          style: {
                            flexShrink: 0,
                            textAlign: "right",
                            width: 92,
                            fontSize: "0.75rem",
                            fontWeight: 500
                          },
                          children: formatMoney(entry.amount, entry.currency, locale)
                        }),
                        jsx20("span", {
                          className: "hs-note hs-num",
                          style: { flexShrink: 0, textAlign: "right", width: 76 },
                          children: entry.base_next ? `\u2248 ${formatMoney(entry.base_next, base, locale)}` : "\u2014"
                        }),
                        entry.month_charge ? jsx20(PaidButton, {
                          disabled: busy,
                          onToggle: (next) => onTogglePaid && onTogglePaid(entry.id, entry.month_charge.slice(0, 7), next),
                          paid: !!entry.paid_this_month,
                          t
                        }) : null
                      ].filter(Boolean)
                    },
                    `${entry.id || entry.name}-${entry.next_charge}`
                  )
                )
              })
            ]
          },
          key
        );
      }) : jsx20(Panel, {
        children: jsx20(EmptyState3, { description: t("emptyHorizonHint"), title: t("empty") })
      })
    ]
  });
}

// desktop/src/pages/YearView.js
import { icons as icons6 } from "@hermes/plugin-sdk";
import { jsx as jsx21, jsxs as jsxs17 } from "react/jsx-runtime";
function YearView({ data, t, locale }) {
  const base = data.base_currency;
  const yearly = data.yearly;
  return jsxs17("div", {
    style: { display: "flex", flexDirection: "column", gap: 16 },
    children: [
      jsxs17("div", {
        className: "hs-grid",
        children: [
          jsx21(StatCard, {
            icon: icons6.RefreshCw,
            label: t("statYearRecurring"),
            sub: currencyLine(yearly.by_currency, locale),
            value: formatMoney(yearly.total.value, base, locale)
          }),
          jsx21(StatCard, {
            icon: icons6.Send,
            label: t("statOneOff"),
            sub: currencyLine(yearly.one_off_by_currency, locale),
            value: formatMoney(yearly.one_off_total.value, base, locale)
          }),
          jsx21(StatCard, {
            icon: icons6.CreditCard,
            label: t("statYearAll"),
            sub: t("yearAllHint"),
            value: formatMoney(yearly.total_all, base, locale)
          })
        ]
      }),
      jsxs17(Panel, {
        children: [
          jsx21(SectionTitle, { hint: t("timelineHint"), title: t("timeline") }),
          jsx21(MonthBars, {
            labels: { paid: t("paid"), planned: t("planned") },
            locale,
            onPick: (label) => {
              $month.set(label);
              $tab.set("month");
            },
            selected: null,
            timeline: data.timeline
          })
        ]
      }),
      jsxs17(Panel, {
        children: [
          jsx21(SectionTitle, { hint: t("monthTableHint"), title: t("monthTable") }),
          jsxs17("div", {
            className: "hs-table",
            role: "table",
            children: [
              jsxs17("div", {
                className: "hs-note",
                role: "row",
                style: {
                  borderBottom: "1px solid var(--ui-stroke-secondary)",
                  display: "flex",
                  gap: 8,
                  padding: "4px 8px"
                },
                children: [
                  jsx21("span", { style: { flex: 1 }, children: t("monthCol") }),
                  jsx21("span", { style: { textAlign: "right", width: 44 }, children: t("countCol") }),
                  jsx21("span", { style: { textAlign: "right", width: 96 }, children: t("totalCol") }),
                  jsx21("span", { style: { textAlign: "right", width: 96 }, children: t("paidCol") }),
                  jsx21("span", { style: { textAlign: "right", width: 96 }, children: t("plannedCol") })
                ]
              }),
              ...data.timeline.map(
                (month) => jsxs17(
                  "button",
                  {
                    "aria-label": `${monthLabel(month.year, month.month, locale)}: ${formatMoney(month.total.value, base, locale)}`,
                    onClick: () => {
                      $month.set(month.label);
                      $tab.set("month");
                    },
                    style: {
                      alignItems: "center",
                      background: "transparent",
                      border: "none",
                      borderRadius: "var(--radius-sm)",
                      color: "inherit",
                      cursor: "pointer",
                      display: "flex",
                      gap: 8,
                      padding: "6px 8px",
                      textAlign: "left",
                      width: "100%"
                    },
                    type: "button",
                    children: [
                      jsx21("span", {
                        className: month.is_current ? "font-semibold" : "",
                        style: {
                          flex: 1,
                          fontSize: "0.6875rem",
                          color: month.is_current ? "var(--ui-text-primary)" : "var(--ui-text-secondary)"
                        },
                        children: monthLabel(month.year, month.month, locale)
                      }),
                      jsx21("span", {
                        className: "hs-note hs-num",
                        style: { textAlign: "right", width: 44 },
                        children: month.charges.length
                      }),
                      jsx21("span", {
                        className: "hs-num",
                        style: { fontSize: "0.6875rem", textAlign: "right", width: 96 },
                        children: formatMoney(month.total.value, base, locale)
                      }),
                      jsx21("span", {
                        className: "hs-num",
                        style: {
                          color: "var(--ui-green)",
                          fontSize: "0.6875rem",
                          textAlign: "right",
                          width: 96
                        },
                        children: month.paid_total.value ? formatMoney(month.paid_total.value, base, locale) : "\u2014"
                      }),
                      jsx21("span", {
                        className: "hs-num hs-soft",
                        style: { fontSize: "0.6875rem", textAlign: "right", width: 96 },
                        children: formatMoney(month.unpaid_total.value, base, locale)
                      })
                    ]
                  },
                  month.label
                )
              )
            ]
          })
        ]
      })
    ]
  });
}

// desktop/src/pages/App.js
var TAB_ICONS = {
  BarChart3: icons7.BarChart3,
  Clock: icons7.Clock,
  Send: icons7.Send,
  CreditCard: icons7.CreditCard,
  Layers3: icons7.Layers3
};
function App({ ctx }) {
  const t = makeT(usePluginI18n(ID));
  const { locale } = useI18n();
  const api = getApi();
  const tab = useValue8($tab);
  const editing = useValue8($editing);
  const removing = useValue8($removing);
  const [busy, setBusy] = useState6("");
  const [copied, setCopied] = useState6(false);
  const overviewQuery = useQuery5({
    queryKey: [ID, "overview"],
    queryFn: () => api.overview({ days: 90, months: 12 }),
    staleTime: 3e4
  });
  const healthQuery = useQuery5({
    queryKey: [ID, "health"],
    queryFn: () => api.health(),
    staleTime: 15e3
  });
  const googleQuery = useQuery5({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const conflicts = useQuery5({
    queryKey: [ID, "conflicts"],
    queryFn: () => api.googleConflicts(),
    staleTime: 1e4
  });
  const legacy = useQuery5({
    queryKey: [ID, "legacy"],
    queryFn: () => api.legacyPreview(),
    staleTime: 6e4
  });
  useEffect6(() => {
    api.setClientLocale(locale).catch(() => {
    });
  }, [api, locale]);
  const autoSyncTried = useRef(false);
  useEffect6(() => {
    if (!google?.connected || google?.needs_import_review || autoSyncTried.current) return;
    const autoSync = google?.policies?.autoSync;
    const lastSyncAt = google?.last_sync?.at;
    if (syncDue(autoSync, lastSyncAt, Date.now())) {
      autoSyncTried.current = true;
      api.sync().then(() => refreshAll()).catch(() => {
      });
    }
  }, [api, google, refreshAll]);
  const refreshAll = useCallback(async () => {
    await queryClient7.invalidateQueries?.({ queryKey: [ID] });
  }, []);
  const run = useCallback(async (key, work) => {
    setBusy(key);
    try {
      return await work();
    } finally {
      setBusy("");
    }
  }, []);
  const data = overviewQuery.data;
  const health = healthQuery.data;
  const google = googleQuery.data;
  const conflictCount = conflicts.data?.items?.length ?? google?.conflicts_count ?? health?.conflicts ?? 0;
  const onTogglePaid = async (id, month, paid) => {
    try {
      await run(`paid:${id}`, () => api.setPaid(id, month, paid));
      host5.notify({ kind: "info", message: paid ? t("markedPaid") : t("unmarkedPaid") });
      await refreshAll();
    } catch (err) {
      toastError(host5, t, err);
    }
  };
  const onToggleFrozen = async (entry, frozen) => {
    try {
      await run(`freeze:${entry.id}`, () => api.freeze(entry.id, frozen, ""));
      await refreshAll();
      host5.notify({ kind: "info", message: frozen ? t("frozenDone") : t("unfrozenDone") });
    } catch (err) {
      toastError(host5, t, err);
    }
  };
  const onMonthPaid = async (month, paid) => {
    try {
      await run("paid:month", () => api.setPaidBulk(month, paid));
      host5.notify({ kind: "info", message: paid ? t("markedWhole") : t("unmarkedWhole") });
      await refreshAll();
    } catch (err) {
      toastError(host5, t, err);
    }
  };
  const doSync = async () => {
    $syncOpen.set(true);
    try {
      await run("sync", () => api.sync());
      host5.notify({ kind: "info", message: t("syncStarted") });
      await refreshAll();
    } catch (err) {
      $syncOpen.set(false);
      toastError(host5, t, err);
    }
  };
  const copySummary = async () => {
    if (!data) return;
    const month = data.month;
    const base = data.base_currency;
    const lines = [
      `${t("pageTitle")} \xB7 ${data.today}`,
      `${monthLabel(month.year, month.month, locale)}: ${currencyLine(month.by_currency, locale)}`,
      `${t("statPaidAhead")}: ${formatMoney(month.paid.total.value, base, locale)} \xB7 ${t("statRemaining")}: ${formatMoney(month.remaining.total.value, base, locale)}`,
      `${t("statYearAll")}: ${formatMoney(data.yearly.total_all, base, locale)}`,
      "",
      `${t("upcoming")}:`,
      ...(data.upcoming || []).slice(0, 8).map(
        (entry) => `  ${entry.next_charge} \xB7 ${entry.name} \xB7 ${formatMoney(entry.amount, entry.currency, locale)}`
      )
    ];
    const writeClipboard = ctx?.os?.writeClipboard;
    const ok = writeClipboard ? await writeClipboard(lines.join("\n")) : false;
    if (ok === false || ok === void 0) {
      host5.notify({ kind: "error", message: t("copyFailed") });
      return;
    }
    setCopied(true);
    host5.notify({ kind: "info", message: t("copied") });
    setTimeout(() => setCopied(false), 2e3);
  };
  if (overviewQuery.isPending && !data) {
    return jsxs18("div", {
      style: { display: "flex", flexDirection: "column", gap: 12, padding: 16 },
      children: [
        jsx22(Skeleton4, { style: { height: 36, width: "100%" } }),
        jsx22(Skeleton4, { style: { height: 96, width: "100%" } }),
        jsx22(Skeleton4, { style: { height: 200, width: "100%" } })
      ]
    });
  }
  if (overviewQuery.error) {
    return jsx22(ErrorView, {
      error: overviewQuery.error,
      onRetry: () => overviewQuery.refetch?.(),
      t
    });
  }
  if (!data) return null;
  const views = {
    all: AllView,
    month: MonthView,
    overview: OverviewView,
    upcoming: UpcomingView,
    year: YearView
  };
  const View = views[tab] || OverviewView;
  const showWelcome = (data.entries || []).length === 0 && !editing;
  return jsxs18("div", {
    className: "hs-page",
    children: [
      jsx22(PageHeader, {
        children: jsxs18("header", {
          className: "hs-header",
          style: { borderBottom: "none", padding: 0, flex: 1 },
          children: [
            jsx22("h1", {
              className: "text-sm font-semibold",
              style: { color: "var(--ui-text-primary)" },
              children: t("pageTitle")
            }),
            jsx22("span", {
              className: "hs-chip hs-num",
              children: data.entries.length
            }),
            jsx22("span", {
              className: "hs-note",
              children: `${t("updated")} ${data.generated_at.replace("T", " ")}`
            }),
            jsxs18("div", {
              className: "hs-header__actions",
              children: [
                google?.connected ? jsxs18(Button13, {
                  disabled: busy === "sync",
                  onClick: () => void doSync(),
                  size: "sm",
                  title: t("syncHint"),
                  variant: "secondary",
                  children: [
                    jsx22(icons7.RefreshCw, {
                      className: busy === "sync" ? "animate-spin" : "",
                      size: 13
                    }),
                    jsx22("span", { children: t("sync") })
                  ]
                }) : null,
                conflictCount ? jsxs18(Button13, {
                  onClick: () => $conflictOpen.set(true),
                  size: "sm",
                  title: t("conflictsTitle"),
                  variant: "secondary",
                  children: [
                    jsx22(icons7.AlertTriangle, { size: 13 }),
                    jsx22("span", { children: conflictCount })
                  ]
                }) : null,
                jsx22(Button13, {
                  "aria-label": t("refresh"),
                  onClick: () => void refreshAll(),
                  size: "icon-xs",
                  title: t("refresh"),
                  variant: "ghost",
                  children: jsx22(icons7.RefreshCw, { size: 13 })
                }),
                jsx22(Button13, {
                  "aria-label": copied ? t("copied") : t("copySummary"),
                  onClick: () => void copySummary(),
                  size: "icon-xs",
                  title: copied ? t("copied") : t("copySummaryHint"),
                  variant: "ghost",
                  children: jsx22(icons7.Copy, { size: 13 })
                }),
                jsxs18(Button13, {
                  onClick: () => $editing.set({}),
                  size: "sm",
                  children: [jsx22(icons7.Plus, { size: 13 }), jsx22("span", { children: t("add") })]
                })
              ].filter(Boolean)
            })
          ]
        })
      }),
      jsx22("div", {
        className: "hs-tabs-bar",
        children: jsx22(Tabs, {
          onValueChange: (value) => $tab.set(value),
          value: tab,
          children: jsx22(TabsList, {
            style: { flexWrap: "wrap", height: "auto", justifyContent: "flex-start" },
            children: TABS.map((item) => {
              const Icon = TAB_ICONS[item.icon] || icons7.CreditCard;
              return jsxs18(
                TabsTrigger,
                {
                  style: { alignItems: "center", display: "inline-flex", gap: 6 },
                  value: item.id,
                  children: [jsx22(Icon, { size: 13 }), jsx22("span", { children: t(item.labelKey) })]
                },
                item.id
              );
            })
          })
        })
      }),
      jsx22(Separator, {}),
      jsx22(ScrollArea, {
        style: { flex: 1, minHeight: 0 },
        children: jsxs18("div", {
          className: "hs-body",
          children: [
            (data.warnings || []).length ? jsx22(Panel, {
              style: { borderColor: "var(--ui-orange)" },
              children: data.warnings.map(
                (warning) => jsxs18(
                  "div",
                  {
                    className: "hs-note",
                    style: { alignItems: "center", display: "flex", gap: 6 },
                    children: [
                      jsx22(icons7.AlertTriangle, {
                        size: 12,
                        style: { color: "var(--ui-orange)" }
                      }),
                      jsx22("span", {
                        children: t(`warnings.${warning.code}`, warning.params || {})
                      })
                    ]
                  },
                  `${warning.code}-${JSON.stringify(warning.params || {})}`
                )
              )
            }) : null,
            legacy.data?.found && (legacy.data.total || 0) > 0 ? jsxs18(Panel, {
              children: [
                jsx22("h2", { className: "hs-card__title", children: t("legacyBannerTitle") }),
                jsx22("p", {
                  className: "hs-note",
                  children: t("legacyBanner", { count: legacy.data.total || 0 })
                }),
                jsx22(Button13, {
                  onClick: () => $legacyOpen.set(true),
                  size: "sm",
                  variant: "secondary",
                  children: t("legacyOpen")
                })
              ]
            }) : null,
            showWelcome ? jsxs18(Panel, {
              children: [
                jsx22("h2", { className: "hs-card__title", children: t("welcomeTitle") }),
                jsx22("p", { className: "hs-note", children: t("welcomeBody") }),
                jsx22("div", {
                  style: { display: "flex", gap: 8, flexWrap: "wrap" },
                  children: jsxs18(Button13, {
                    onClick: () => $editing.set({}),
                    size: "sm",
                    children: [jsx22(icons7.Plus, { size: 13 }), jsx22("span", { children: t("add") })]
                  })
                })
              ]
            }) : null,
            jsx22(ErrorBoundary, {
              t,
              children: jsx22(View, {
                busy,
                data,
                locale,
                onAdd: () => $editing.set({}),
                onEdit: (entry) => $editing.set(entry),
                onMonthPaid,
                onOpenMonth: (label) => {
                  $month.set(label);
                  $tab.set("month");
                },
                onRemove: (entry) => $removing.set(entry),
                onToggleFrozen,
                onTogglePaid,
                t
              })
            })
          ].filter(Boolean)
        })
      }),
      jsx22(SubscriptionEditor, {
        entry: editing,
        locale,
        onClose: () => $editing.set(null),
        open: !!editing,
        t
      }),
      jsx22(ConfirmDelete, {
        entry: removing,
        onClose: () => $removing.set(null),
        open: !!removing,
        t
      }),
      jsx22(ConflictDialog, { t }),
      jsx22(ImportDialog, { t }),
      jsx22(SyncDialog, { t }),
      jsx22(LegacyDialog, { t })
    ]
  });
}

// desktop/src/pages/SettingsPage.js
import { usePluginI18n as usePluginI18n2, useQuery as useQuery12, queryClient as queryClient13 } from "@hermes/plugin-sdk";
import { useCallback as useCallback2, useEffect as useEffect8, useRef as useRef2, useState as useState10 } from "react";
import { jsx as jsx31, jsxs as jsxs27 } from "react/jsx-runtime";

// desktop/src/lib/settings.js
function mergeDeep(base, patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return base;
  const result = { ...base && typeof base === "object" ? base : {} };
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      result[key] = mergeDeep(result[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

// desktop/src/lib/options.js
var AUTO_SYNC = ["off", "6h", "daily", "weekly"];
var SETTINGS_SECTIONS = ["general", "calendars", "data", "about"];

// desktop/src/pages/settings/AboutSection.js
import { Button as Button14, host as host6, useQuery as useQuery6 } from "@hermes/plugin-sdk";
import { jsx as jsx23, jsxs as jsxs19 } from "react/jsx-runtime";
import { ListRow } from "@hermes/plugin-sdk";
var REPO = "https://github.com/NemoKing1210/hermes-subscriptions";
function AboutSection({ t }) {
  const api = getApi();
  const diagnostics = useQuery6({
    queryKey: [ID, "diagnostics"],
    queryFn: () => api.diagnostics(),
    staleTime: 3e4
  });
  return jsxs19("div", {
    className: "hs-settings-section",
    children: [
      jsx23(ListRow, {
        title: t("about_version"),
        description: diagnostics.data?.version || "\u2014"
      }),
      jsx23(ListRow, {
        title: t("about_repository"),
        description: REPO,
        action: jsx23(Button14, {
          onClick: () => host6.openExternal?.(REPO),
          size: "xs",
          variant: "secondary",
          children: t("about_openRepository")
        })
      }),
      jsx23(ListRow, { title: t("about_license"), description: "MIT" }),
      jsx23(ListRow, {
        title: t("about_outbound"),
        description: t("about_outboundHosts")
      }),
      jsx23(ListRow, {
        title: t("about_dataPath"),
        description: diagnostics.data?.data_dir || "\u2014"
      }),
      jsxs19("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx23("div", { className: "hs-note", children: t("about_diagnosticsHint") }),
          jsx23("pre", {
            className: "hs-pre",
            children: diagnostics.data ? JSON.stringify(diagnostics.data, null, 2) : t("appLoading")
          })
        ]
      })
    ]
  });
}

// desktop/src/pages/settings/CalendarsSection.js
import { Button as Button17, ConfirmDialog as ConfirmDialog3, ListRow as ListRow5, Switch as Switch4, host as host9, queryClient as queryClient11, useQuery as useQuery10 } from "@hermes/plugin-sdk";
import { useState as useState9 } from "react";
import { jsx as jsx28, jsxs as jsxs24 } from "react/jsx-runtime";

// desktop/src/components/settings/CalendarPicker.js
import { Button as Button15, Input as Input2, ListRow as ListRow2, queryClient as queryClient8, useQuery as useQuery7 } from "@hermes/plugin-sdk";
import { useState as useState7 } from "react";
import { jsx as jsx24, jsxs as jsxs20 } from "react/jsx-runtime";
function CalendarPicker({ t }) {
  const api = getApi();
  const status = useQuery7({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const calendars = useQuery7({
    queryKey: [ID, "google", "calendars"],
    queryFn: () => api.googleCalendars(),
    staleTime: 3e4
  });
  const [summary, setSummary] = useState7("");
  const [pending, setPending] = useState7(null);
  const [error, setError] = useState7("");
  const current = status.data?.calendar || null;
  const apply = async (body) => {
    setError("");
    try {
      await api.googleCalendar(body);
      await queryClient8.invalidateQueries?.({ queryKey: [ID] });
      setPending(null);
    } catch (err) {
      setError(errorText(t, err));
    }
  };
  const select2 = (id) => {
    if (current?.id && current.id !== id) setPending(id);
    else void apply({ action: "select", calendarId: id });
  };
  const create = () => {
    const name = summary.trim();
    if (!name) return;
    const timeZone2 = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    void apply({ action: "create", summary: name, timeZone: timeZone2 });
    setSummary("");
  };
  const items = calendars.data?.items || [];
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return jsxs20(Panel, {
    children: [
      jsx24(SectionTitle, {
        hint: current ? `${current.summary} \xB7 ${current.id}` : t("calendar_none"),
        title: t("calendar_title")
      }),
      jsx24("div", {
        className: "hs-stack hs-stack--sm",
        children: items.map(
          (item) => jsxs20(
            "div",
            {
              className: "hs-row",
              children: [
                jsxs20("div", {
                  style: { display: "flex", flex: 1, minWidth: 0, flexDirection: "column" },
                  children: [
                    jsx24("span", {
                      className: "hs-note",
                      style: { color: "var(--ui-text-primary)" },
                      children: item.summary
                    }),
                    jsx24("span", {
                      className: "hs-note",
                      children: `${item.timeZone || "UTC"} \xB7 ${item.accessRole || ""}`
                    })
                  ]
                }),
                item.id === current?.id ? jsx24("span", { className: "hs-chip hs-chip--paid", children: t("calendar_selected") }) : jsx24(Button15, {
                  disabled: !status.data?.connected && !status.data?.auth?.has_token,
                  onClick: () => select2(item.id),
                  size: "xs",
                  variant: "secondary",
                  children: t("calendar_select")
                })
              ]
            },
            item.id
          )
        )
      }),
      pending ? jsxs20("div", {
        className: "hs-card",
        children: [
          jsx24("div", { className: "hs-note", children: t("calendar_switchPrompt") }),
          jsxs20("div", {
            style: { display: "flex", gap: 8, flexWrap: "wrap" },
            children: [
              jsx24(Button15, {
                onClick: () => void apply({ action: "select", calendarId: pending, switchMode: "move" }),
                size: "xs",
                variant: "secondary",
                children: t("calendar_switchMove")
              }),
              jsx24(Button15, {
                onClick: () => void apply({ action: "select", calendarId: pending, switchMode: "leave" }),
                size: "xs",
                variant: "ghost",
                children: t("calendar_switchLeave")
              }),
              jsx24(Button15, {
                onClick: () => setPending(null),
                size: "xs",
                variant: "ghost",
                children: t("cancel")
              })
            ]
          })
        ]
      }) : null,
      jsxs20(ListRow2, {
        title: t("calendar_create"),
        description: t("calendar_createHint", { timeZone }),
        action: jsxs20("div", {
          style: { display: "flex", gap: 8, flexWrap: "wrap" },
          children: [
            jsx24(Input2, {
              onChange: (event) => setSummary(event.target.value),
              placeholder: t("calendar_createPlaceholder"),
              value: summary
            }),
            jsx24(Button15, {
              disabled: !summary.trim(),
              onClick: create,
              size: "xs",
              children: t("create")
            })
          ]
        })
      }),
      error ? jsx24("p", { className: "hs-error", children: error }) : null
    ]
  });
}

// desktop/src/components/settings/GoogleWizard.js
import { Button as Button16, Input as Input3, ListRow as ListRow3, Textarea as Textarea2, host as host7, queryClient as queryClient9, useQuery as useQuery8 } from "@hermes/plugin-sdk";
import { useEffect as useEffect7, useState as useState8 } from "react";
import { jsx as jsx25, jsxs as jsxs21 } from "react/jsx-runtime";
var GOOGLE_LINKS = {
  credentials: "https://console.cloud.google.com/apis/credentials",
  audience: "https://console.cloud.google.com/auth/audience",
  library: "https://console.cloud.google.com/apis/library/calendar-json.googleapis.com",
  docs: "https://developers.google.com/identity/protocols/oauth2/native-app"
};
function GoogleWizard({ t, ctx }) {
  const api = getApi();
  const status = useQuery8({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const [clientJson, setClientJson] = useState8("");
  const [tokenJson, setTokenJson] = useState8("");
  const [authUrl, setAuthUrl] = useState8("");
  const [authState, setAuthState] = useState8("idle");
  const [code, setCode] = useState8("");
  const [busy, setBusy] = useState8("");
  const [message, setMessage] = useState8("");
  const openExternal = (url) => {
    if (!url) return;
    if (ctx?.os?.openExternal) ctx.os.openExternal(url);
    else if (host7.openExternal) host7.openExternal(url);
  };
  const refresh = async () => {
    await queryClient9.invalidateQueries?.({ queryKey: [ID, "google"] });
  };
  const run = async (key, work) => {
    setBusy(key);
    setMessage("");
    try {
      const result = await work();
      await refresh();
      return result;
    } catch (err) {
      setMessage(err?.message ? String(err.message) : t("errors.unknown"));
      return null;
    } finally {
      setBusy("");
    }
  };
  useEffect7(() => {
    if (authState !== "pending") return void 0;
    if (ctx?.setInterval) {
      const dispose = ctx.setInterval(
        () => void api.googleAuthStatus().then((state2) => {
          setAuthState(state2.state);
          if (state2.state === "done") void refresh();
        }),
        1500
      );
      return () => dispose?.();
    }
    const timer = setInterval(() => {
      void api.googleAuthStatus().then((state2) => {
        setAuthState(state2.state);
        if (state2.state === "done") void refresh();
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [authState, api, ctx]);
  const saveClient = () => run("client", () => api.saveGoogleClient({ json: clientJson }));
  const saveToken = () => run("token", () => api.saveGoogleToken({ token: tokenJson }));
  const startAuth = async () => {
    const result = await run("start", () => api.googleAuthStart());
    if (result?.url) {
      setAuthUrl(result.url);
      setAuthState("pending");
      openExternal(result.url);
    }
  };
  const submitCode = () => run("code", async () => {
    const state2 = await api.googleAuthCode(code);
    setAuthState(state2.state || "done");
    return state2;
  });
  const cancelAuth = async () => {
    await run("cancel", () => api.googleAuthCancel());
    setAuthState("idle");
  };
  const data = status.data;
  const auth = data?.auth || {};
  const state = data?.state || "not_configured";
  return jsxs21(Panel, {
    children: [
      jsx25(SectionTitle, {
        hint: t("google_statusHint"),
        right: jsx25("span", { className: "hs-chip", children: t(`googleState_${state}`) }),
        title: t("google_status")
      }),
      jsxs21("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx25(ListRow3, {
            title: t("google_client"),
            description: auth.has_client ? t("google_clientReady") : t("google_clientMissing")
          }),
          jsx25(ListRow3, {
            title: t("google_token"),
            description: auth.has_token ? t("google_tokenReady") : t("google_tokenMissing")
          }),
          auth.client_id ? jsx25(ListRow3, { title: t("google_clientId"), description: auth.client_id }) : null,
          auth.scopes?.length ? jsx25(ListRow3, { title: t("google_scopes"), description: auth.scopes.join(", ") }) : null
        ].filter(Boolean)
      }),
      jsxs21("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx25("div", { className: "hs-note", children: t("google_links") }),
          jsxs21("div", {
            style: { display: "flex", flexWrap: "wrap", gap: 8 },
            children: [
              jsx25(Button16, {
                onClick: () => openExternal(GOOGLE_LINKS.credentials),
                size: "xs",
                variant: "secondary",
                children: t("google_openCredentials")
              }),
              jsx25(Button16, {
                onClick: () => openExternal(GOOGLE_LINKS.audience),
                size: "xs",
                variant: "ghost",
                children: t("google_openAudience")
              }),
              jsx25(Button16, {
                onClick: () => openExternal(GOOGLE_LINKS.library),
                size: "xs",
                variant: "ghost",
                children: t("google_openLibrary")
              }),
              jsx25(Button16, {
                onClick: () => openExternal(GOOGLE_LINKS.docs),
                size: "xs",
                variant: "ghost",
                children: t("google_openDocs")
              })
            ]
          })
        ]
      }),
      jsxs21("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx25("div", { className: "hs-note", children: t("google_stepClient") }),
          jsx25(Textarea2, {
            onChange: (event) => setClientJson(event.target.value),
            placeholder: t("google_clientPlaceholder"),
            style: { fontFamily: "var(--font-mono)", fontSize: "0.6875rem", minHeight: 70 },
            value: clientJson
          }),
          jsx25(Button16, {
            disabled: busy === "client" || !clientJson.trim(),
            onClick: () => void saveClient(),
            size: "xs",
            variant: "secondary",
            children: t("google_saveClient")
          })
        ]
      }),
      jsxs21("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx25("div", { className: "hs-note", children: t("google_stepToken") }),
          jsx25(Textarea2, {
            onChange: (event) => setTokenJson(event.target.value),
            placeholder: t("google_tokenPlaceholder"),
            style: { fontFamily: "var(--font-mono)", fontSize: "0.6875rem", minHeight: 70 },
            value: tokenJson
          }),
          jsx25(Button16, {
            disabled: busy === "token" || !tokenJson.trim(),
            onClick: () => void saveToken(),
            size: "xs",
            variant: "secondary",
            children: t("google_saveToken")
          })
        ]
      }),
      jsxs21("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx25("div", { className: "hs-note", children: t("google_stepAuth") }),
          jsxs21("div", {
            style: { display: "flex", flexWrap: "wrap", gap: 8 },
            children: [
              jsx25(Button16, {
                disabled: busy === "start" || !auth.has_client,
                onClick: () => void startAuth(),
                size: "xs",
                children: t("google_startAuth")
              }),
              authUrl ? jsx25(Button16, {
                onClick: () => openExternal(authUrl),
                size: "xs",
                variant: "secondary",
                children: t("google_openAuth")
              }) : null,
              authState === "pending" ? jsx25(Button16, {
                onClick: () => void cancelAuth(),
                size: "xs",
                variant: "ghost",
                children: t("google_cancelAuth")
              }) : null
            ].filter(Boolean)
          }),
          authState === "pending" ? jsx25("div", { className: "hs-note", role: "status", children: t("google_authPending") }) : null,
          authState === "done" ? jsx25("div", {
            className: "hs-note",
            style: { color: "var(--ui-green)" },
            children: t("google_authDone")
          }) : null,
          jsxs21("div", {
            style: { display: "flex", gap: 8, flexWrap: "wrap" },
            children: [
              jsx25(Input3, {
                onChange: (event) => setCode(event.target.value),
                placeholder: t("google_codePlaceholder"),
                value: code
              }),
              jsx25(Button16, {
                disabled: busy === "code" || !code.trim(),
                onClick: () => void submitCode(),
                size: "xs",
                variant: "secondary",
                children: t("google_submitCode")
              })
            ]
          })
        ]
      }),
      message ? jsx25("p", { className: "hs-error", role: "alert", children: message }) : null
    ]
  });
}

// desktop/src/components/settings/PolicyControls.js
import { ListRow as ListRow4, Switch as Switch3, host as host8, queryClient as queryClient10, useQuery as useQuery9 } from "@hermes/plugin-sdk";
import { jsx as jsx27, jsxs as jsxs23 } from "react/jsx-runtime";

// desktop/src/pages/settings/controls.js
import { Input as Input4, Select as Select3, SelectContent as SelectContent3, SelectItem as SelectItem3, SelectTrigger as SelectTrigger3, SelectValue as SelectValue3 } from "@hermes/plugin-sdk";
import { jsx as jsx26, jsxs as jsxs22 } from "react/jsx-runtime";
function select(value, options, onChange) {
  return jsxs22(Select3, {
    value,
    onValueChange: onChange,
    children: [
      jsx26(SelectTrigger3, { className: "hs-select-trigger", children: jsx26(SelectValue3, {}) }),
      jsx26(SelectContent3, {
        children: options.map(([id, label]) => jsx26(SelectItem3, { value: id, children: label }, id))
      })
    ]
  });
}
function numberInput({ value, min, max, onChange }) {
  return jsx26(Input4, {
    type: "number",
    min,
    max,
    value,
    className: "hs-input--num",
    onChange: (event) => {
      const raw = event.target.value;
      if (raw.trim() === "") return;
      const next = Number(raw);
      if (!Number.isFinite(next)) return;
      onChange(Math.max(min, Math.min(max, Math.round(next))));
    }
  });
}

// desktop/src/components/settings/PolicyControls.js
function PolicyControls({ t }) {
  const api = getApi();
  const status = useQuery9({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const policies = status.data?.policies || {};
  const save = async (patch) => {
    try {
      await api.updateGooglePolicy({ ...policies, ...patch });
      await queryClient10.invalidateQueries?.({ queryKey: [ID] });
    } catch (err) {
      host8.notify({ kind: "error", message: errorText(t, err) });
    }
  };
  return jsxs23("div", {
    className: "hs-settings-section",
    children: [
      jsx27(ListRow4, {
        title: t("policy_conflict"),
        description: t("policy_conflictHint"),
        action: select(
          policies.conflictPolicy || "ask",
          [
            ["ask", t("policy_ask")],
            ["local", t("policy_local")],
            ["remote", t("policy_remote")]
          ],
          (value) => void save({ conflictPolicy: value })
        )
      }),
      jsx27(ListRow4, {
        title: t("policy_syncOnChange"),
        description: t("policy_syncOnChangeHint"),
        action: jsx27(Switch3, {
          checked: policies.syncOnChange !== false,
          onCheckedChange: (value) => void save({ syncOnChange: !!value }),
          size: "xs"
        })
      }),
      jsx27(ListRow4, {
        title: t("policy_autoSync"),
        action: select(
          policies.autoSync || "off",
          AUTO_SYNC.map((id) => [id, t(`autoSync_${id}`)]),
          (value) => void save({ autoSync: value })
        )
      }),
      jsx27(ListRow4, {
        title: t("policy_syncDebounceMs"),
        description: t("policy_syncDebounceMsHint"),
        action: numberInput({
          value: policies.syncDebounceMs ?? 1500,
          min: 0,
          max: 1e4,
          onChange: (value) => void save({ syncDebounceMs: value })
        })
      })
    ]
  });
}

// desktop/src/pages/settings/CalendarsSection.js
function CalendarsSection({ t, ctx }) {
  const api = getApi();
  const status = useQuery10({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const [disconnectOpen, setDisconnectOpen] = useState9(false);
  const [removeEvents, setRemoveEvents] = useState9(true);
  const [revoke, setRevoke] = useState9(true);
  const [error, setError] = useState9("");
  const data = status.data;
  const startSync = async () => {
    setError("");
    try {
      await api.sync();
      $syncOpen.set(true);
      await queryClient11.invalidateQueries?.({ queryKey: [ID] });
    } catch (err) {
      setError(errorText(t, err));
    }
  };
  const disconnect = async () => {
    setError("");
    try {
      await api.disconnectGoogle({ confirm: true, removeEvents, revoke });
      setDisconnectOpen(false);
      host9.notify({ kind: "info", message: t("google_disconnected") });
      await queryClient11.invalidateQueries?.({ queryKey: [ID] });
    } catch (err) {
      setError(errorText(t, err));
    }
  };
  return jsxs24("div", {
    className: "hs-stack",
    style: { gap: 16 },
    children: [
      jsxs24("div", {
        className: "hs-card",
        children: [
          jsxs24("div", {
            className: "hs-card__head",
            children: [
              jsx28("h2", { className: "hs-card__title", children: t("google_title") }),
              jsx28("span", {
                className: `hs-chip${data?.connected ? " hs-chip--paid" : ""}`,
                children: data?.connected ? t("google_connected") : t("google_disconnectedState")
              }),
              jsxs24("div", {
                className: "hs-header__actions",
                children: [
                  data?.connected ? jsxs24(Button17, {
                    onClick: () => void startSync(),
                    size: "xs",
                    variant: "secondary",
                    children: t("sync")
                  }) : null,
                  data?.connected ? jsx28(Button17, {
                    onClick: () => $importOpen.set(true),
                    size: "xs",
                    variant: "secondary",
                    children: t("importOpen")
                  }) : null,
                  data?.conflicts_count ? jsxs24(Button17, {
                    onClick: () => $conflictOpen.set(true),
                    size: "xs",
                    variant: "secondary",
                    children: [
                      jsx28("span", { children: t("conflictsTitle") }),
                      jsx28("span", { children: data.conflicts_count })
                    ]
                  }) : null
                ].filter(Boolean)
              })
            ]
          }),
          jsx28(ListRow5, {
            title: t("google_lastSync"),
            description: data?.last_sync?.at ? `${data.last_sync.at} \xB7 ${data.last_sync.status || ""}` : t("google_neverSynced")
          }),
          data?.needs_import_review ? jsx28(ListRow5, {
            title: t("google_importGate"),
            description: t("google_importGateHint"),
            action: jsx28(Button17, {
              onClick: () => $importOpen.set(true),
              size: "xs",
              children: t("importOpen")
            })
          }) : null
        ]
      }),
      jsx28(GoogleWizard, { ctx, t }),
      data?.auth?.has_token ? jsx28(CalendarPicker, { t }) : null,
      data?.auth?.has_token ? jsx28(PolicyControls, { t }) : null,
      data?.auth?.has_token ? jsxs24("div", {
        className: "hs-card hs-danger-zone",
        children: [
          jsx28("h2", { className: "hs-card__title", children: t("google_disconnectTitle") }),
          jsx28("p", { className: "hs-note", children: t("google_disconnectHint") }),
          jsx28(Button17, {
            onClick: () => setDisconnectOpen(true),
            size: "xs",
            variant: "secondary",
            children: t("google_disconnect")
          })
        ]
      }) : null,
      error ? jsx28("p", { className: "hs-error", role: "alert", children: error }) : null,
      jsx28(ConfirmDialog3, {
        confirmLabel: t("google_disconnect"),
        description: t("google_disconnectConfirm"),
        destructive: true,
        onClose: () => setDisconnectOpen(false),
        onConfirm: disconnect,
        open: disconnectOpen,
        title: t("google_disconnectTitle"),
        children: jsxs24("div", {
          className: "hs-stack hs-stack--sm",
          children: [
            jsxs24("div", {
              style: { alignItems: "center", display: "flex", gap: 8 },
              children: [
                jsx28(Switch4, {
                  checked: removeEvents,
                  onCheckedChange: (value) => setRemoveEvents(!!value),
                  size: "xs"
                }),
                jsx28("span", { className: "hs-note", children: t("google_disconnectRemoveEvents") })
              ]
            }),
            jsxs24("div", {
              style: { alignItems: "center", display: "flex", gap: 8 },
              children: [
                jsx28(Switch4, {
                  checked: revoke,
                  onCheckedChange: (value) => setRevoke(!!value),
                  size: "xs"
                }),
                jsx28("span", { className: "hs-note", children: t("google_disconnectRevoke") })
              ]
            })
          ]
        })
      })
    ].filter(Boolean)
  });
}

// desktop/src/pages/settings/DataSection.js
import { Button as Button18, ListRow as ListRow6, host as host10, useQuery as useQuery11, queryClient as queryClient12 } from "@hermes/plugin-sdk";
import { jsx as jsx29, jsxs as jsxs25 } from "react/jsx-runtime";
function DataSection({ t }) {
  const api = getApi();
  const legacy = useQuery11({
    queryKey: [ID, "legacy"],
    queryFn: () => api.legacyPreview(),
    staleTime: 3e4
  });
  const diagnostics = useQuery11({
    queryKey: [ID, "diagnostics"],
    queryFn: () => api.diagnostics(),
    staleTime: 3e4
  });
  const clearRates = async () => {
    try {
      await api.clearCache("rates");
      host10.notify({ kind: "info", message: t("settings_ratesCleared") });
      await queryClient12.invalidateQueries?.({ queryKey: [ID] });
    } catch (err) {
      host10.notify({ kind: "error", message: errorText(t, err) });
    }
  };
  const legacyCount = legacy.data?.total || 0;
  const paths = diagnostics.data?.paths || {};
  return jsxs25("div", {
    className: "hs-settings-section",
    children: [
      jsx29(ListRow6, {
        title: t("settings_legacy"),
        description: legacy.data?.found ? t("settings_legacyFound", { count: legacyCount }) : t("settings_legacyNone"),
        action: jsx29(Button18, {
          disabled: !legacy.data?.found || !legacyCount,
          onClick: () => $legacyOpen.set(true),
          size: "xs",
          variant: "secondary",
          children: t("settings_legacyImport")
        })
      }),
      jsx29(ListRow6, {
        title: t("settings_export"),
        description: t("settings_exportHint"),
        action: jsxs25("div", {
          className: "hs-header__actions",
          children: [
            jsx29(Button18, {
              onClick: () => window.open(api.exportUrl("json"), "_blank", "noopener,noreferrer"),
              size: "xs",
              variant: "secondary",
              children: "JSON"
            }),
            jsx29(Button18, {
              onClick: () => window.open(api.exportUrl("csv"), "_blank", "noopener,noreferrer"),
              size: "xs",
              variant: "secondary",
              children: "CSV"
            })
          ]
        })
      }),
      jsx29(ListRow6, {
        title: t("settings_rates"),
        description: t("settings_ratesHint"),
        action: jsx29(Button18, {
          onClick: () => void clearRates(),
          size: "xs",
          variant: "secondary",
          children: t("settings_clearRates")
        })
      }),
      jsx29(ListRow6, {
        title: t("settings_dataPath"),
        description: diagnostics.data?.data_dir || "\u2014",
        action: diagnostics.data?.legacy_plugin?.present ? jsx29("span", { className: "hs-chip hs-chip--frozen", children: t("settings_legacyPlugin") }) : null
      }),
      jsxs25("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx29("div", { className: "hs-note", children: t("settings_paths") }),
          ...Object.entries(paths).map(
            ([key, value]) => jsxs25(
              "div",
              {
                className: "hs-note hs-code",
                style: { display: "flex", gap: 8 },
                children: [
                  jsx29("span", { style: { flexShrink: 0, minWidth: 140 }, children: key }),
                  jsx29("span", { children: value })
                ]
              },
              key
            )
          )
        ]
      })
    ]
  });
}

// desktop/src/pages/settings/GeneralSection.js
import { ListRow as ListRow7, Switch as Switch5 } from "@hermes/plugin-sdk";
import { jsx as jsx30, jsxs as jsxs26 } from "react/jsx-runtime";
function GeneralSection({ config, save, t }) {
  const general = config?.general ?? {};
  const patch = (values) => save({ general: { ...general, ...values } });
  return jsxs26("div", {
    className: "hs-settings-section",
    children: [
      jsx30(ListRow7, {
        title: t("settings_baseCurrency"),
        description: t("settings_baseCurrencyHint"),
        action: select(
          general.baseCurrency ?? "auto",
          [["auto", t("settings_auto")], ...CURRENCIES.map((code) => [code, code])],
          (value) => patch({ baseCurrency: value })
        )
      }),
      jsx30(ListRow7, {
        title: t("settings_convert"),
        description: t("settings_convertHint"),
        action: jsx30(Switch5, {
          checked: general.convert !== false,
          onCheckedChange: (value) => patch({ convert: !!value }),
          size: "xs"
        })
      }),
      jsx30(ListRow7, {
        title: t("settings_defaultTab"),
        action: select(
          general.defaultTab ?? "overview",
          TAB_IDS.map((id) => [id, t(`tab${id.charAt(0).toUpperCase()}${id.slice(1)}`)]),
          (value) => patch({ defaultTab: value })
        )
      }),
      jsx30(ListRow7, {
        title: t("settings_horizonDays"),
        action: select(
          String(general.horizonDays ?? 30),
          ["14", "30", "60", "90", "180", "365"].map((id) => [id, `${id} ${t("daysShort")}`]),
          (value) => patch({ horizonDays: Number(value) })
        )
      }),
      jsx30(ListRow7, {
        title: t("settings_remindDays"),
        description: t("settings_remindDaysHint"),
        action: jsx30("span", {
          className: "hs-note hs-code",
          children: (general.defaultRemindDays || [3, 1]).join(", ")
        })
      }),
      jsx30(ListRow7, {
        title: t("settings_chatButton"),
        action: jsx30(Switch5, {
          checked: general.chatButton !== false,
          onCheckedChange: (value) => patch({ chatButton: !!value }),
          size: "xs"
        })
      })
    ]
  });
}

// desktop/src/pages/SettingsPage.js
var TITLES = {
  general: "settings_general",
  calendars: "settings_calendars",
  data: "settings_data",
  about: "settings_about"
};
function SettingsPage({ section = "general", ctx }) {
  const t = makeT(usePluginI18n2(ID));
  const api = getApi();
  const config = useQuery12({ queryKey: [ID, "config"], queryFn: () => api.config() });
  const pending = useRef2({});
  const timer = useRef2(null);
  const [status, setStatus] = useState10("idle");
  const flush = useCallback2(async () => {
    const patch = pending.current;
    pending.current = {};
    if (!Object.keys(patch).length) return;
    try {
      const updated = await api.saveConfig(patch);
      if (!Object.keys(pending.current).length) {
        queryClient13.setQueryData?.([ID, "config"], updated);
      }
      setStatus("saved");
    } catch {
      queryClient13.invalidateQueries?.({ queryKey: [ID, "config"] });
      setStatus("error");
    }
  }, [api]);
  const save = useCallback2(
    (patch) => {
      pending.current = mergeDeep(pending.current, patch);
      queryClient13.setQueryData?.([ID, "config"], (current) => mergeDeep(current ?? {}, patch));
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), 400);
    },
    [flush]
  );
  useEffect8(() => {
    return () => {
      clearTimeout(timer.current);
      if (Object.keys(pending.current).length) void flush();
    };
  }, [flush]);
  if (config.error) {
    return jsx31(ErrorView, { error: config.error, onRetry: () => config.refetch?.(), t });
  }
  const renderSection = () => {
    if (config.isPending) {
      return jsx31("p", { className: "hs-note", children: t("appLoading") });
    }
    const shared = { api, config: config.data, t, ctx, save };
    if (section === "calendars") return jsx31(CalendarsSection, shared);
    if (section === "data") return jsx31(DataSection, shared);
    if (section === "about") return jsx31(AboutSection, shared);
    return jsx31(GeneralSection, shared);
  };
  return jsxs27("div", {
    className: "hs-settings-section",
    children: [
      status !== "idle" ? jsx31("div", {
        className: `hs-settings__status${status === "error" ? " hs-settings__error" : ""}`,
        "aria-live": "polite",
        role: "status",
        children: status === "error" ? t("settings_saveFailed") : status === "saving" ? t("settings_saving") : t("settings_saved")
      }) : null,
      renderSection()
    ]
  });
}
function settingsPage(ctx, pick) {
  return {
    id: "settings",
    title: pick("meta.name", "Subscriptions"),
    icon: "credit-card",
    order: 49,
    render: () => jsx31(SettingsPage, { section: "general", ctx }),
    children: SETTINGS_SECTIONS.map((id) => ({
      id,
      title: pick(TITLES[id], id),
      render: () => jsx31(SettingsPage, { section: id, ctx })
    }))
  };
}

// desktop/src/styles.css
var styles_default = "/* Hermes Subscriptions \u2014 desktop surfaces.\n   Every colour, stroke and surface comes from the app's theme tokens, so the\n   plugin follows light/dark and custom themes. Disk plugins are not scanned\n   by Tailwind; this file is bundled into plugin.js and injected at register time. */\n\n.hs-page {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--ui-surface-background);\n  color: var(--ui-text-primary);\n  container-type: inline-size;\n}\n\n.hs-header {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  flex-shrink: 0;\n  padding: 8px 16px;\n  border-bottom: 1px solid var(--ui-stroke-secondary);\n}\n\n.hs-header__actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-left: auto;\n}\n\n.hs-tabs-bar {\n  padding: 0 16px 4px;\n  flex-shrink: 0;\n}\n\n.hs-scroll {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n}\n\n.hs-body {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: 16px;\n}\n\n.hs-grid {\n  display: grid;\n  gap: 12px;\n  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));\n}\n\n.hs-grid--wide {\n  grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));\n}\n\n.hs-card {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 12px;\n  border: 1px solid var(--ui-stroke-secondary);\n  border-radius: var(--radius-md);\n  background: var(--ui-bg-secondary);\n}\n\n.hs-card__head {\n  display: flex;\n  align-items: baseline;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.hs-card__title {\n  font-size: 0.75rem;\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n\n.hs-muted {\n  color: var(--ui-text-tertiary);\n}\n\n.hs-soft {\n  color: var(--ui-text-secondary);\n}\n\n.hs-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 1px 6px;\n  border-radius: 999px;\n  background: var(--ui-bg-quaternary);\n  color: var(--ui-text-tertiary);\n  font-size: 0.625rem;\n}\n\n.hs-chip--paid {\n  background: color-mix(in srgb, var(--ui-green) 22%, transparent);\n  color: var(--ui-text-secondary);\n}\n\n.hs-chip--frozen {\n  background: color-mix(in srgb, var(--ui-orange) 22%, transparent);\n  color: var(--ui-text-secondary);\n}\n\n.hs-chip--danger {\n  background: color-mix(in srgb, var(--ui-red) 22%, transparent);\n  color: var(--ui-text-secondary);\n}\n\n.hs-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 8px;\n  border-radius: var(--radius-sm);\n}\n\n.hs-row:hover {\n  background: var(--ui-row-hover-background);\n}\n\n.hs-row--top {\n  align-items: flex-start;\n}\n\n.hs-num {\n  font-variant-numeric: tabular-nums;\n}\n\n.hs-right {\n  text-align: right;\n}\n\n.hs-stack {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.hs-stack--sm {\n  gap: 4px;\n}\n\n.hs-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 0.6875rem;\n}\n\n.hs-table th {\n  text-align: left;\n  padding: 4px 8px;\n  color: var(--ui-text-tertiary);\n  border-bottom: 1px solid var(--ui-stroke-secondary);\n  font-weight: 500;\n}\n\n.hs-table td {\n  padding: 6px 8px;\n  border-bottom: 1px solid var(--ui-stroke-secondary);\n}\n\n.hs-progress {\n  height: 6px;\n  width: 100%;\n  border-radius: 999px;\n  background: var(--ui-bg-quaternary);\n  overflow: hidden;\n}\n\n.hs-progress__bar {\n  height: 100%;\n  background: var(--ui-green);\n}\n\n.hs-error {\n  color: var(--dt-destructive);\n  font-size: 0.75rem;\n}\n\n.hs-note {\n  color: var(--ui-text-tertiary);\n  font-size: 0.6875rem;\n}\n\n.hs-settings-section {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.hs-settings-group {\n  margin-bottom: 16px;\n}\n\n.hs-settings-group__title {\n  margin-bottom: 6px;\n  font-size: 0.6875rem;\n  font-weight: 600;\n  color: var(--ui-text-secondary);\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n}\n\n.hs-settings__status {\n  font-size: 0.6875rem;\n  color: var(--ui-text-tertiary);\n  margin-bottom: 8px;\n}\n\n.hs-settings__error {\n  color: var(--ui-orange);\n}\n\n.hs-select-trigger {\n  min-width: 160px;\n}\n\n.hs-input--num {\n  width: 96px;\n}\n\n.hs-code {\n  font-family: var(--font-mono);\n  font-size: 0.6875rem;\n  word-break: break-all;\n}\n\n.hs-pre {\n  margin: 0;\n  padding: 8px;\n  border-radius: var(--radius-sm);\n  background: var(--ui-bg-quaternary);\n  color: var(--ui-text-secondary);\n  font-size: 0.625rem;\n  white-space: pre-wrap;\n  max-height: 220px;\n  overflow: auto;\n}\n\n.hs-conflict-diff {\n  display: grid;\n  grid-template-columns: minmax(80px, 1fr) minmax(0, 2fr) minmax(0, 2fr);\n  gap: 8px;\n  align-items: center;\n  font-size: 0.6875rem;\n}\n\n.hs-conflict-diff__label {\n  color: var(--ui-text-tertiary);\n}\n\n.hs-wizard-step {\n  display: flex;\n  gap: 10px;\n}\n\n.hs-wizard-step__num {\n  flex-shrink: 0;\n  width: 18px;\n  height: 18px;\n  line-height: 18px;\n  text-align: center;\n  border-radius: 999px;\n  background: var(--ui-bg-quaternary);\n  color: var(--ui-text-tertiary);\n  font-size: 0.625rem;\n}\n\n.hs-upcoming-row {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 8px;\n  border-radius: var(--radius-sm);\n}\n\n.hs-upcoming-row:hover {\n  background: var(--ui-row-hover-background);\n}\n\n.hs-import-item {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 8px;\n  border: 1px solid var(--ui-stroke-secondary);\n  border-radius: var(--radius-sm);\n}\n\n.hs-danger-zone {\n  border-color: color-mix(in srgb, var(--ui-red) 40%, var(--ui-stroke-secondary));\n}\n\n@container (max-width: 720px) {\n  .hs-body {\n    padding: 12px;\n  }\n\n  .hs-grid--wide {\n    grid-template-columns: 1fr;\n  }\n\n  .hs-conflict-diff {\n    grid-template-columns: 1fr;\n  }\n}\n\n@container (max-width: 520px) {\n  .hs-header {\n    padding: 8px 12px;\n  }\n\n  .hs-header__actions {\n    margin-left: 0;\n  }\n}\n\n.hs-page-header {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  height: 100%;\n  min-width: 0;\n  padding: 0 8px;\n  color: var(--ui-text-secondary);\n  container-type: inline-size;\n}\n\n.hs-page-header--inline {\n  height: auto;\n  flex-shrink: 0;\n  padding: 6px 16px;\n  border-bottom: 1px solid var(--ui-stroke-secondary);\n}\n\n[data-panel-page-header] > [data-slot='pane-tab'] {\n  flex: 1 1 auto;\n  max-width: none;\n}\n";

// desktop/src/index.js
function ComposerButton({ label }) {
  const config = useQuery13({
    queryKey: [ID, "config"],
    queryFn: () => getApi().config(),
    staleTime: 6e4
  });
  if (config.data?.general?.chatButton === false) return null;
  return jsx32(Button19, {
    "aria-label": label,
    onClick: () => host11.navigate(PAGE_PATH),
    size: "icon-sm",
    title: label,
    variant: "ghost",
    children: jsx32(icons8.CreditCard, { size: 14 })
  });
}
function SubscriptionsChip(props) {
  const t = usePluginI18n3(ID);
  const attrs = parseChipAttrs(props?.attrs || {});
  const text = chipText(attrs, t);
  return jsx32("button", {
    "aria-label": text,
    className: "hs-chip",
    onClick: () => {
      if (attrs.filter) $filter.set(attrs.filter);
      $tab.set(attrs.view || (attrs.filter ? "all" : "overview"));
      host11.navigate(PAGE_PATH);
    },
    title: t("openPageTip"),
    type: "button",
    children: text
  });
}
function translate(ctx) {
  return (key, fallback) => {
    const value = ctx.i18n?.t?.(key);
    return value && value !== key ? value : fallback;
  };
}
function contributions(ctx) {
  const pick = translate(ctx);
  const open = (view) => () => {
    if (view && TAB_IDS.includes(view)) $tab.set(view);
    host11.navigate(PAGE_PATH);
  };
  return [
    {
      id: "page",
      area: ROUTES_AREA,
      data: { path: PAGE_PATH },
      render: () => jsx32(App, { ctx })
    },
    {
      id: "nav",
      area: SIDEBAR_NAV_AREA,
      order: 61,
      data: {
        path: PAGE_PATH,
        label: pick("nav.subscriptions", "Subscriptions"),
        codicon: "credit-card"
      }
    },
    {
      id: "open",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.open",
        label: pick("palette.open", "Subscriptions: open page"),
        keywords: ["subscriptions", "billing", "payments"],
        run: open()
      }
    },
    {
      id: "open-month",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.month",
        label: pick("palette.month", "Subscriptions: this month"),
        keywords: ["subscriptions", "month"],
        run: open("month")
      }
    },
    {
      id: "open-upcoming",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.upcoming",
        label: pick("palette.upcoming", "Subscriptions: upcoming charges"),
        keywords: ["subscriptions", "upcoming"],
        run: open("upcoming")
      }
    },
    {
      id: "open-year",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.year",
        label: pick("palette.year", "Subscriptions: year and charts"),
        keywords: ["subscriptions", "year"],
        run: open("year")
      }
    },
    {
      id: "sync",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.sync",
        label: pick("palette.sync", "Subscriptions: sync calendar"),
        keywords: ["subscriptions", "sync", "calendar"],
        run: () => ctx.rest("/integrations/google/sync", { method: "POST", body: {} })
      }
    },
    {
      id: "settings",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.settings",
        label: pick("palette.settings", "Subscriptions: settings"),
        keywords: ["subscriptions", "settings", "google", "calendar"],
        run: () => host11.navigate("/settings?tab=plugins&plugin=hermes-subscriptions")
      }
    },
    {
      id: "composer",
      area: COMPOSER_AREAS.actions,
      render: () => jsx32(ComposerButton, { label: pick("composer.subscriptions", "Subscriptions") })
    },
    {
      id: "directive",
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: { name: "subscriptions", render: (props) => jsx32(SubscriptionsChip, props) }
    },
    {
      id: "directive-subs",
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: { name: "subs", render: (props) => jsx32(SubscriptionsChip, props) }
    }
  ];
}
var index_default = {
  id: "hermes-subscriptions",
  name: "Subscriptions",
  defaultEnabled: false,
  register(ctx) {
    setRest(ctx.rest);
    ctx.i18n?.register?.(BUNDLES);
    const disposeStyles = injectStyles(typeof document === "undefined" ? null : document, styles_default);
    let disposeContributions = null;
    let disposeSettings = null;
    const contribute = () => {
      disposeContributions?.();
      disposeSettings?.();
      disposeContributions = ctx.registerMany(contributions(ctx));
      disposeSettings = ctx.registerSettingsPage?.(settingsPage(ctx, translate(ctx)));
    };
    contribute();
    const disposeLocale = ctx.i18n?.onLocaleChange?.(contribute);
    ctx.onDispose?.(() => {
      disposeLocale?.();
      disposeContributions?.();
      disposeSettings?.();
      disposeStyles?.();
    });
  }
};
export {
  index_default as default
};
