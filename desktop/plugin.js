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
  useQuery as useQuery14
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
    name: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A"
  },
  errors: {
    bad_request: "\u0643\u0627\u0646 \u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D.",
    subscription_not_found: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643.",
    not_found: "\u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.",
    validation_error: "\u0628\u0639\u0636 \u0627\u0644\u062D\u0642\u0648\u0644 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629.",
    invalid_name: "\u0627\u0633\u0645 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u0637\u0644\u0648\u0628.",
    invalid_amount: "\u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u0627\u0644\u0645\u0628\u0644\u063A \u0631\u0642\u0645\u0627\u064B \u063A\u064A\u0631 \u0633\u0627\u0644\u0628.",
    invalid_currency: "\u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 \u0627\u0644\u0639\u0645\u0644\u0629 \u0631\u0645\u0632 ISO \u0645\u0646 3 \u0623\u062D\u0631\u0641.",
    invalid_period: "\u0627\u062E\u062A\u0631 \u0641\u062A\u0631\u0629 \u0645\u062F\u0639\u0648\u0645\u0629.",
    invalid_day: "\u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u064A\u0648\u0645 \u0627\u0644\u0634\u0647\u0631 \u0628\u064A\u0646 1 \u064831.",
    invalid_month: "\u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u0627\u0644\u0634\u0647\u0631 \u0628\u064A\u0646 1 \u064812.",
    invalid_weekday: "\u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u064A\u0648\u0645 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0628\u064A\u0646 \u0627\u0644\u0627\u062B\u0646\u064A\u0646 \u0648\u0627\u0644\u0623\u062D\u062F.",
    invalid_date: "\u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u0627\u0644\u062A\u0627\u0631\u064A\u062E \u062A\u0627\u0631\u064A\u062E\u0627\u064B \u0635\u0627\u0644\u062D\u0627\u064B \u0628\u0635\u064A\u063A\u0629 YYYY-MM-DD.",
    invalid_remind_days: "\u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 \u0623\u064A\u0627\u0645 \u0627\u0644\u062A\u0630\u0643\u064A\u0631 \u0623\u0639\u062F\u0627\u062F\u0627\u064B \u0635\u062D\u064A\u062D\u0629 \u0628\u064A\u0646 0 \u064830.",
    storage_corrupt: "\u062A\u0639\u0630\u0631\u062A \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062E\u0632\u0646\u0629.",
    fx_unavailable: "\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0635\u0631\u0641 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0627\u0644\u0622\u0646.",
    legacy_not_found: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0645\u0644\u0641 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645.",
    legacy_corrupt: "\u062A\u0639\u0630\u0631\u062A \u0642\u0631\u0627\u0621\u0629 \u0645\u0644\u0641 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645.",
    google_not_configured: "Google Calendar \u063A\u064A\u0631 \u0645\u062A\u0635\u0644.",
    google_no_client: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0639\u062A\u0645\u0627\u062F \u0639\u0645\u064A\u0644 Google OAuth \u0645\u0641\u0642\u0648\u062F\u0629.",
    google_needs_auth: "\u064A\u0644\u0632\u0645 \u062A\u0635\u0631\u064A\u062D Google.",
    google_auth_expired: "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u062A\u0635\u0631\u064A\u062D Google. \u0623\u0639\u062F \u0631\u0628\u0637 \u0627\u0644\u062A\u0642\u0648\u064A\u0645.",
    google_auth_failed: "\u0641\u0634\u0644 \u062A\u0635\u0631\u064A\u062D Google.",
    google_bad_client: "\u0647\u0630\u0627 \u0644\u064A\u0633 JSON \u0635\u0627\u0644\u062D\u0627\u064B \u0644\u0639\u0645\u064A\u0644 Google OAuth.",
    google_bad_token: "\u0647\u0630\u0627 \u0644\u064A\u0633 JSON \u0635\u0627\u0644\u062D\u0627\u064B \u0644\u0631\u0645\u0632 Google.",
    google_token_missing_client: "\u064A\u062D\u062A\u0627\u062C \u0627\u0644\u0631\u0645\u0632 \u0625\u0644\u0649 \u0645\u0639\u0631\u0651\u0641 \u0639\u0645\u064A\u0644 OAuth \u0648\u0633\u0631\u0647 \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u064A\u0646.",
    google_scope_missing: "\u0625\u0630\u0646 Google Calendar \u0645\u0641\u0642\u0648\u062F. \u0623\u0639\u062F \u0631\u0628\u0637 \u0627\u0644\u062A\u0642\u0648\u064A\u0645.",
    google_rate_limited: "\u0637\u0644\u0628 \u0645\u0646\u0651\u0627 Google \u0627\u0644\u0625\u0628\u0637\u0627\u0621. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0642\u0631\u064A\u0628\u0627\u064B.",
    google_unavailable: "Google Calendar \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0627\u0644\u0622\u0646.",
    google_bad_response: "\u0623\u0639\u0627\u062F Google \u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u063A\u064A\u0631 \u0645\u062A\u0648\u0642\u0639\u0629.",
    calendar_not_found: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062A\u0642\u0648\u064A\u0645.",
    calendar_no_access: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0627\u0644\u0645\u062D\u062F\u062F.",
    event_not_found: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u062D\u062F\u062B \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0647\u0630\u0627.",
    sync_in_progress: "\u0639\u0645\u0644\u064A\u0629 \u0645\u0632\u0627\u0645\u0646\u0629 \u0642\u064A\u062F \u0627\u0644\u062A\u0634\u063A\u064A\u0644 \u0628\u0627\u0644\u0641\u0639\u0644.",
    sync_cancelled: "\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629.",
    import_review_required: "\u0631\u0627\u062C\u0639 \u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u0642\u0628\u0644 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629.",
    conflict_not_found: "\u0644\u0645 \u064A\u0639\u062F \u0647\u0630\u0627 \u0627\u0644\u062A\u0639\u0627\u0631\u0636 \u0645\u0648\u062C\u0648\u062F\u0627\u064B.",
    conflict_stale: "\u062A\u063A\u064A\u0651\u0631 \u0627\u0644\u062A\u0639\u0627\u0631\u0636 \u0645\u0646\u0630 \u062A\u062D\u0645\u064A\u0644\u0647. \u0631\u0627\u062C\u0639 \u0627\u0644\u0642\u064A\u0645 \u0627\u0644\u0645\u062D\u062F\u062B\u0629.",
    network_error: "\u062A\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645. \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u062A\u0635\u0627\u0644\u0643 \u0648\u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",
    response_too_large: "\u0643\u0627\u0646\u062A \u0627\u0644\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0643\u0628\u064A\u0631\u0629 \u062C\u062F\u0627\u064B.",
    unknown: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0645\u0627."
  },
  warnings: {
    missing_amount: "\u0644\u0627 \u064A\u062D\u062A\u0648\u064A \xAB{name}\xBB \u0639\u0644\u0649 \u0645\u0628\u0644\u063A.",
    legacy_skipped_entry: "\u062A\u0645 \u062A\u062E\u0637\u064A \u0627\u0644\u0625\u062F\u062E\u0627\u0644 {index}.",
    reminder_unsupported: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u062D\u0641\u0638 \u0628\u0639\u0636 \u0623\u064A\u0627\u0645 \u0627\u0644\u062A\u0630\u0643\u064A\u0631 \u0641\u064A \u062A\u0642\u0648\u064A\u0645 Google \u0644\u0640 \xAB{name}\xBB.",
    duplicate_event: "\u062A\u0645 \u062A\u062C\u0627\u0647\u0644 \u062D\u062F\u062B \u062A\u0642\u0648\u064A\u0645 \u0645\u0643\u0631\u0631 ({subscriptionId})."
  },
  periods: {
    monthly: "\u0634\u0647\u0631\u064A",
    quarterly: "\u0631\u0628\u0639 \u0633\u0646\u0648\u064A",
    yearly: "\u0633\u0646\u0648\u064A",
    weekly: "\u0623\u0633\u0628\u0648\u0639\u064A",
    once: "\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629"
  },
  periods_short: {
    monthly: "\u0634\u0647\u0631",
    quarterly: "\u0631\u0628\u0639",
    yearly: "\u0633\u0646\u0629",
    weekly: "\u0623\u0633\u0628\u0648\u0639",
    once: "\u0645\u0631\u0629"
  },
  months: {
    "1": "\u064A\u0646\u0627\u064A\u0631",
    "2": "\u0641\u0628\u0631\u0627\u064A\u0631",
    "3": "\u0645\u0627\u0631\u0633",
    "4": "\u0623\u0628\u0631\u064A\u0644",
    "5": "\u0645\u0627\u064A\u0648",
    "6": "\u064A\u0648\u0646\u064A\u0648",
    "7": "\u064A\u0648\u0644\u064A\u0648",
    "8": "\u0623\u063A\u0633\u0637\u0633",
    "9": "\u0633\u0628\u062A\u0645\u0628\u0631",
    "10": "\u0623\u0643\u062A\u0648\u0628\u0631",
    "11": "\u0646\u0648\u0641\u0645\u0628\u0631",
    "12": "\u062F\u064A\u0633\u0645\u0628\u0631"
  },
  chat: {
    summary: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \xB7 {date}\n\u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631: {month_total}\n\u0647\u0630\u0647 \u0627\u0644\u0633\u0646\u0629 (\u0627\u0644\u0645\u062A\u0643\u0631\u0631\u0629): {year_total}",
    not_configured: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0628\u0639\u062F.",
    status_ok: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: {count}\n\u0627\u0644\u0645\u062C\u0645\u062F\u0629: {frozen}\n\u0627\u0644\u062A\u0642\u0648\u064A\u0645: {calendar}\n\u0622\u062E\u0631 \u0645\u0632\u0627\u0645\u0646\u0629: {last_sync}",
    status_sync: "\u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629: {phase}{detail}",
    upcoming_header: "\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0627\u0644\u0642\u0627\u062F\u0645\u0629",
    month_header: "\u0645\u062F\u0641\u0648\u0639\u0627\u062A {month}",
    year_line: "\u0647\u0630\u0647 \u0627\u0644\u0633\u0646\u0629 (\u0627\u0644\u0645\u062A\u0643\u0631\u0631\u0629): {total}",
    rate_line: "\u0627\u0644\u0633\u0639\u0631: {date} \xB7 {base} ({source})",
    empty: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0645\u0637\u0627\u0628\u0642\u0629.",
    more: "+{count} \u0625\u0636\u0627\u0641\u064A\u0629",
    lang_set: "\u062A\u0645 \u062A\u0639\u064A\u064A\u0646 \u0644\u063A\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0625\u0644\u0649 {locale}.",
    lang_unsupported: "{locale} \u0644\u064A\u0633\u062A \u0644\u063A\u0629 \u0645\u062F\u0639\u0648\u0645\u0629.",
    search_header: "\u0627\u0644\u0646\u062A\u0627\u0626\u062C",
    sync_started: "\u0628\u062F\u0623\u062A \u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u062A\u0642\u0648\u064A\u0645.",
    sync_none: "\u0644\u0627 \u064A\u0648\u062C\u062F \u062A\u0642\u0648\u064A\u0645 \u0645\u062A\u0635\u0644.",
    conflicts: "\u0627\u0644\u062A\u0639\u0627\u0631\u0636\u0627\u062A \u0627\u0644\u0645\u0641\u062A\u0648\u062D\u0629: {count}"
  },
  about_dataPath: "\u0645\u062C\u0644\u062F \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A",
  about_diagnosticsHint: "\u0627\u0644\u062A\u0634\u062E\u064A\u0635 (\u0628\u062F\u0648\u0646 \u0623\u0633\u0631\u0627\u0631)",
  about_license: "\u0627\u0644\u062A\u0631\u062E\u064A\u0635",
  about_openRepository: "\u0641\u062A\u062D \u0627\u0644\u0645\u0633\u062A\u0648\u062F\u0639",
  about_outbound: "\u0627\u0644\u0645\u0636\u064A\u0641\u0627\u062A \u0627\u0644\u0635\u0627\u062F\u0631\u0629",
  about_outboundHosts: "open.er-api.com (\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0635\u0631\u0641)\u060C Google Calendar API (\u0641\u0642\u0637 \u0628\u0639\u062F \u0627\u0644\u0631\u0628\u0637)",
  about_repository: "\u0627\u0644\u0645\u0633\u062A\u0648\u062F\u0639",
  about_version: "\u0627\u0644\u0625\u0635\u062F\u0627\u0631",
  add: "\u0625\u0636\u0627\u0641\u0629 \u0627\u0634\u062A\u0631\u0627\u0643",
  addTitle: "\u0627\u0634\u062A\u0631\u0627\u0643 \u062C\u062F\u064A\u062F",
  added: "\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
  allSubs: "\u062C\u0645\u064A\u0639 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  appLoading: "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644\u2026",
  autoSync_6h: "\u0643\u0644 6 \u0633\u0627\u0639\u0627\u062A",
  autoSync_daily: "\u064A\u0648\u0645\u064A\u0627\u064B",
  autoSync_off: "\u0645\u062A\u0648\u0642\u0641",
  autoSync_weekly: "\u0623\u0633\u0628\u0648\u0639\u064A\u0627\u064B",
  backToOverview: "\u0627\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u0627\u0644\u0646\u0638\u0631\u0629 \u0627\u0644\u0639\u0627\u0645\u0629",
  calendar_create: "\u0625\u0646\u0634\u0627\u0621 \u062A\u0642\u0648\u064A\u0645",
  calendar_createHint: "\u064A\u062D\u0627\u0641\u0638 \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0627\u0644\u0645\u062E\u0635\u0635 \u0639\u0644\u0649 \u0641\u0635\u0644 \u0623\u062D\u062F\u0627\u062B \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A (\u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0632\u0645\u0646\u064A\u0629 {timeZone}).",
  calendar_createPlaceholder: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  calendar_none: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u062E\u062A\u064A\u0627\u0631 \u062A\u0642\u0648\u064A\u0645 \u0628\u0639\u062F",
  calendar_select: "\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0647\u0630\u0627 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  calendar_selected: "\u0645\u062D\u062F\u062F",
  calendar_switchLeave: "\u062A\u0631\u0643 \u0627\u0644\u0623\u062D\u062F\u0627\u062B \u0627\u0644\u0642\u062F\u064A\u0645\u0629",
  calendar_switchMove: "\u0646\u0642\u0644 \u0623\u062D\u062F\u0627\u062B Hermes",
  calendar_switchPrompt: "\u0625\u0644\u0649 \u0623\u064A\u0646 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0646\u062A\u0642\u0644 \u0623\u062D\u062F\u0627\u062B Hermes\u061F",
  calendar_title: "\u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  cancel: "\u0625\u0644\u063A\u0627\u0621",
  categoryHint: "\u0627\u062E\u062A\u064A\u0627\u0631\u064A: \u0628\u0631\u0627\u0645\u062C\u060C \u062A\u0631\u0641\u064A\u0647\u2026",
  clickMonth: "\u0627\u0646\u0642\u0631 \u0639\u0644\u0649 \u0634\u0631\u064A\u0637 \u0644\u0644\u062A\u0641\u0627\u0635\u064A\u0644",
  close: "\u0625\u063A\u0644\u0627\u0642",
  conflictApply: "\u062A\u0637\u0628\u064A\u0642",
  conflictDestructiveConfirm: "\u0633\u064A\u0624\u062F\u064A \u0647\u0630\u0627 \u0625\u0644\u0649 \u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062D\u0644\u064A\u0629 \u0623\u0648 \u0627\u0644\u0628\u0639\u064A\u062F\u0629. \u0647\u0644 \u062A\u0631\u064A\u062F \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629\u061F",
  conflictDestructiveTitle: "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u062D\u0644",
  conflictKind_field_conflict: "\u062A\u0639\u0627\u0631\u0636 \u0627\u0644\u062D\u0642\u0648\u0644",
  conflictKind_local_deleted_remote_changed: "\u0645\u062D\u0630\u0648\u0641 \u0645\u062D\u0644\u064A\u0627\u064B\u060C \u0648\u0645\u0639\u062F\u0651\u0644 \u0641\u064A \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  conflictKind_orphan_event: "\u062D\u062F\u062B \u0641\u064A \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0628\u062F\u0648\u0646 \u0627\u0634\u062A\u0631\u0627\u0643",
  conflictKind_remote_deleted: "\u0645\u062D\u0630\u0648\u0641 \u0641\u064A \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  conflictKind_unparseable_event: "\u062D\u062F\u062B \u062A\u0642\u0648\u064A\u0645 \u063A\u064A\u0631 \u0642\u0627\u0628\u0644 \u0644\u0644\u0642\u0631\u0627\u0621\u0629",
  conflictLocal: "Hermes",
  conflictRemote: "\u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  conflictStaleNotice: "\u062A\u063A\u064A\u0651\u0631 \u0627\u0644\u062A\u0639\u0627\u0631\u0636 \u0645\u0646\u0630 \u062A\u062D\u0645\u064A\u0644\u0647. \u0631\u0627\u062C\u0639 \u0627\u0644\u0642\u064A\u0645 \u0627\u0644\u0645\u062D\u062F\u0651\u062B\u0629.",
  conflict_action_apply: "\u062A\u0637\u0628\u064A\u0642",
  conflict_action_delete_local: "\u062D\u0630\u0641 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0627\u0644\u0645\u062D\u0644\u064A",
  conflict_action_delete_remote: "\u062D\u0630\u0641 \u062D\u062F\u062B \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  conflict_action_ignore: "\u062A\u062C\u0627\u0647\u0644 \u0627\u0644\u062D\u062F\u062B",
  conflict_action_import: "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0643\u0627\u0634\u062A\u0631\u0627\u0643",
  conflict_action_recreate: "\u0625\u0639\u0627\u062F\u0629 \u0625\u0646\u0634\u0627\u0621 \u062D\u062F\u062B \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  conflict_action_restore: "\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
  conflict_action_rewrite: "\u0625\u0639\u0627\u062F\u0629 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u062D\u062F\u062B \u0645\u0646 Hermes",
  conflictsEmpty: "\u0644\u0627 \u062A\u0648\u062C\u062F \u062A\u0639\u0627\u0631\u0636\u0627\u062A \u0645\u0641\u062A\u0648\u062D\u0629.",
  conflictsHint: "\u0627\u062E\u062A\u0631 \u0645\u0627 \u062A\u0631\u064A\u062F \u0627\u0644\u0627\u062D\u062A\u0641\u0627\u0638 \u0628\u0647 \u0644\u0643\u0644 \u0627\u062E\u062A\u0644\u0627\u0641.",
  conflictsTitle: "\u0627\u0644\u062A\u0639\u0627\u0631\u0636\u0627\u062A",
  copied: "\u062A\u0645 \u0627\u0644\u0646\u0633\u062E",
  copyFailed: "\u062A\u0639\u0630\u0631 \u0627\u0644\u0646\u0633\u062E",
  copySummary: "\u0646\u0633\u062E \u0627\u0644\u0645\u0644\u062E\u0635",
  copySummaryHint: "\u0646\u0633\u062E \u0645\u0644\u062E\u0635 \u0646\u0635\u064A \u0644\u0644\u0645\u062C\u0627\u0645\u064A\u0639 \u0648\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0627\u0644\u0642\u0627\u062F\u0645\u0629",
  countCol: "\u0627\u0644\u0639\u062F\u062F",
  create: "\u0625\u0646\u0634\u0627\u0621",
  currencyShare: "\u062D\u0635\u0635 \u0627\u0644\u0639\u0645\u0644\u0627\u062A",
  daysShort: "\u0623\u064A\u0627\u0645",
  edit: "\u062A\u0639\u062F\u064A\u0644",
  editHint: "\u0627\u0644\u0645\u0628\u0644\u063A \u0648\u0627\u0644\u062C\u062F\u0648\u0644 \u0648\u0627\u0644\u062A\u0630\u0643\u064A\u0631\u0627\u062A.",
  editTitle: "\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
  empty: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0634\u064A\u0621 \u0647\u0646\u0627",
  emptyHint: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0634\u064A\u0621 \u064A\u0637\u0627\u0628\u0642 \u0647\u0630\u0627 \u0627\u0644\u0645\u0631\u0634\u062D.",
  emptyHorizonHint: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0641\u062A\u0631\u0629 \u2014 \u062C\u0631\u0651\u0628 \u0646\u0637\u0627\u0642\u0627\u064B \u0623\u0637\u0648\u0644.",
  emptyMonthHint: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631.",
  errorTitle: "\u062A\u0639\u0630\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  fieldAmount: "\u0627\u0644\u0645\u0628\u0644\u063A",
  fieldCategory: "\u0627\u0644\u0641\u0626\u0629",
  fieldCurrency: "\u0627\u0644\u0639\u0645\u0644\u0629",
  fieldDate: "\u0627\u0644\u062A\u0627\u0631\u064A\u062E (YYYY-MM-DD)",
  fieldDay: "\u064A\u0648\u0645 \u0627\u0644\u062E\u0635\u0645",
  fieldFrozen: "\u0645\u062C\u0645\u0651\u062F",
  fieldFrozenHint: "\u064A\u0628\u0642\u0649 \u0641\u064A \u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u0644\u0643\u0646\u0647 \u0645\u0633\u062A\u0628\u0639\u062F \u0645\u0646 \u0627\u0644\u0645\u062C\u0627\u0645\u064A\u0639 \u0648\u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  fieldMonth: "\u0627\u0644\u0634\u0647\u0631",
  fieldName: "\u0627\u0644\u0627\u0633\u0645",
  fieldNote: "\u0645\u0644\u0627\u062D\u0638\u0629",
  fieldPeriod: "\u0627\u0644\u0641\u062A\u0631\u0629",
  fieldRemind: "\u062A\u0630\u0643\u064A\u0631\u064A \u0642\u0628\u0644 (\u0623\u064A\u0627\u0645)",
  fieldWeekday: "\u064A\u0648\u0645 \u0627\u0644\u0623\u0633\u0628\u0648\u0639",
  fields: {
    amount: "\u0627\u0644\u0645\u0628\u0644\u063A",
    currency: "\u0627\u0644\u0639\u0645\u0644\u0629",
    date: "\u0627\u0644\u062A\u0627\u0631\u064A\u062E",
    day: "\u0627\u0644\u064A\u0648\u0645",
    month: "\u0627\u0644\u0634\u0647\u0631",
    name: "\u0627\u0644\u0627\u0633\u0645",
    note: "\u0645\u0644\u0627\u062D\u0638\u0629",
    period: "\u0627\u0644\u0641\u062A\u0631\u0629",
    remind_days: "\u0627\u0644\u062A\u0630\u0643\u064A\u0631\u0627\u062A",
    weekday: "\u064A\u0648\u0645 \u0627\u0644\u0623\u0633\u0628\u0648\u0639"
  },
  freeze: "\u062A\u062C\u0645\u064A\u062F",
  frozenBadge: "\u0645\u062C\u0645\u0651\u062F",
  frozenDone: "\u062A\u0645 \u062A\u062C\u0645\u064A\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
  frozenHint: "\u0645\u0633\u062A\u0628\u0639\u062F \u0645\u0646 \u0627\u0644\u0645\u062C\u0627\u0645\u064A\u0639 \u0648\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0627\u0644\u0642\u0627\u062F\u0645\u0629 \u0648\u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  frozenPanel: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0645\u062C\u0645\u0651\u062F\u0629",
  frozenSince: "\u0645\u062C\u0645\u0651\u062F \u0645\u0646\u0630",
  googleState_error: "\u062E\u0637\u0623",
  googleState_expired: "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u062A\u0635\u0631\u064A\u062D",
  googleState_needs_auth: "\u064A\u0644\u0632\u0645 \u0627\u0644\u062A\u0635\u0631\u064A\u062D",
  googleState_no_client: "\u064A\u0644\u0632\u0645 \u0639\u0645\u064A\u0644 OAuth",
  googleState_not_configured: "\u063A\u064A\u0631 \u0645\u062A\u0635\u0644",
  googleState_ready: "\u0645\u062A\u0635\u0644",
  google_authDone: "\u0627\u0643\u062A\u0645\u0644 \u0627\u0644\u062A\u0635\u0631\u064A\u062D",
  google_authPending: "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u062A\u0635\u0631\u064A\u062D Google\u2026",
  google_cancelAuth: "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062A\u0635\u0631\u064A\u062D",
  google_client: "\u0639\u0645\u064A\u0644 OAuth",
  google_clientId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0639\u0645\u064A\u0644",
  google_clientMissing: "\u0623\u0646\u0634\u0626 \u0639\u0645\u064A\u0644 OAuth \u0645\u0646 \u0646\u0648\u0639 Desktop \u0641\u064A Google Cloud \u0648\u0627\u0644\u0635\u0642 JSON \u0627\u0644\u062E\u0627\u0635 \u0628\u0647 \u0647\u0646\u0627.",
  google_clientPlaceholder: "\u0627\u0644\u0635\u0642 JSON \u0639\u0645\u064A\u0644 OAuth \u0627\u0644\u0630\u064A \u062A\u0645 \u062A\u0646\u0632\u064A\u0644\u0647",
  google_clientReady: "\u062A\u0645 \u062D\u0641\u0638 \u0639\u0645\u064A\u0644 OAuth",
  google_codePlaceholder: "\u0631\u0645\u0632 \u0627\u0644\u062A\u0635\u0631\u064A\u062D \u0623\u0648 \u0631\u0627\u0628\u0637 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u062A\u0648\u062C\u064A\u0647",
  google_connected: "\u0645\u062A\u0635\u0644",
  google_disconnect: "\u0641\u0635\u0644 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  google_disconnectConfirm: "\u0641\u0635\u0644 Google Calendar \u0639\u0646 \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u062D\u0642\u061F",
  google_disconnectHint: "\u062A\u0628\u0642\u0649 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0645\u062D\u0644\u064A\u0629\u061B \u064A\u062A\u0648\u0642\u0641 \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0639\u0646 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629.",
  google_disconnectRemoveEvents: "\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u064A \u0623\u0646\u0634\u0623\u0647\u0627 Hermes",
  google_disconnectRevoke: "\u0625\u0644\u063A\u0627\u0621 \u0631\u0645\u0632 Google",
  google_disconnectTitle: "\u0641\u0635\u0644 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  google_disconnected: "\u062A\u0645 \u0641\u0635\u0644 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  google_disconnectedState: "\u063A\u064A\u0631 \u0645\u062A\u0635\u0644",
  google_importGate: "\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062D\u0627\u0644\u064A\u0629",
  google_importGateHint: "\u064A\u062C\u0628 \u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u0623\u0648 \u062A\u062E\u0637\u064A\u0647\u0627 \u0642\u0628\u0644 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u0623\u0648\u0644\u0649.",
  google_lastSync: "\u0622\u062E\u0631 \u0645\u0632\u0627\u0645\u0646\u0629",
  google_links: "\u0631\u0648\u0627\u0628\u0637 Google Cloud",
  google_neverSynced: "\u0644\u0645 \u062A\u062A\u0645 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0645\u0637\u0644\u0642\u0627\u064B",
  google_openAudience: "\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u0648\u0646 \u0627\u0644\u062A\u062C\u0631\u064A\u0628\u064A\u0648\u0646",
  google_openAuth: "\u0641\u062A\u062D \u0635\u0641\u062D\u0629 \u0627\u0644\u062A\u0635\u0631\u064A\u062D",
  google_openCredentials: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F",
  google_openDocs: "\u0645\u0633\u062A\u0646\u062F\u0627\u062A OAuth",
  google_openLibrary: "\u062A\u0641\u0639\u064A\u0644 Calendar API",
  google_saveClient: "\u062D\u0641\u0638 \u0639\u0645\u064A\u0644 OAuth",
  google_saveToken: "\u062D\u0641\u0638 \u0627\u0644\u0631\u0645\u0632",
  google_scopes: "\u0627\u0644\u0646\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0645\u0645\u0646\u0648\u062D\u0629",
  google_startAuth: "\u0627\u0644\u062A\u0635\u0631\u064A\u062D \u0639\u0628\u0631 Google",
  google_status: "Google Calendar",
  google_statusHint: "\u062A\u0643\u0627\u0645\u0644 \u062A\u0642\u0648\u064A\u0645 \u0627\u062E\u062A\u064A\u0627\u0631\u064A",
  google_stepAuth: "3. \u0627\u0644\u062A\u0635\u0631\u064A\u062D: \u0627\u0641\u062A\u062D \u0631\u0627\u0628\u0637 Google \u0648\u0627\u0644\u0635\u0642 \u0627\u0644\u0631\u0645\u0632 \u0625\u0630\u0627 \u0644\u0632\u0645 \u0627\u0644\u0623\u0645\u0631",
  google_stepClient: "1. \u0623\u0646\u0634\u0626 \u0639\u0645\u064A\u0644 OAuth \u0645\u0646 \u0646\u0648\u0639 Desktop \u0641\u064A Google Cloud \u0648\u0627\u0644\u0635\u0642 JSON",
  google_stepToken: "\u0623\u0648 \u0627\u0644\u0635\u0642 \u0645\u0644\u0641 google_token.json \u0645\u0648\u062C\u0648\u062F\u0627\u064B",
  google_submitCode: "\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0645\u0632",
  google_title: "Google Calendar",
  google_token: "\u0627\u0644\u0631\u0645\u0632",
  google_tokenMissing: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0631\u0645\u0632 \u0628\u0639\u062F",
  google_tokenPlaceholder: "\u0627\u0644\u0635\u0642 google_token.json \u0623\u0648 \u0645\u062D\u062A\u0648\u0627\u0647",
  google_tokenReady: "\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0631\u0645\u0632",
  importAction: "\u0627\u0644\u0625\u062C\u0631\u0627\u0621",
  importAction_create: "\u0625\u0646\u0634\u0627\u0621",
  importAction_link: "\u0631\u0628\u0637",
  importAction_skip: "\u062A\u062E\u0637\u064A",
  importApply: "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0627\u0644\u0645\u062D\u062F\u062F",
  importConfidence_high: "\u062B\u0642\u0629 \u0639\u0627\u0644\u064A\u0629",
  importConfidence_low: "\u062B\u0642\u0629 \u0645\u0646\u062E\u0641\u0636\u0629",
  importConfidence_medium: "\u062B\u0642\u0629 \u0645\u062A\u0648\u0633\u0637\u0629",
  importDone: "\u062A\u0645 \u0627\u0633\u062A\u064A\u0631\u0627\u062F {count} \u0639\u0646\u0635\u0631\u0627\u064B",
  importDuplicate: "\u0645\u0643\u0631\u0631",
  importEmpty: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0623\u062D\u062F\u0627\u062B \u062A\u0642\u0648\u064A\u0645 \u0644\u0644\u0627\u0633\u062A\u064A\u0631\u0627\u062F.",
  importHint: "\u0627\u062E\u062A\u0631 \u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0627\u0644\u062A\u064A \u062A\u0631\u064A\u062F \u062A\u062D\u0648\u064A\u0644\u0647\u0627 \u0625\u0644\u0649 \u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A.",
  importIncludeUnmarked: "\u062A\u0636\u0645\u064A\u0646 \u0627\u0644\u0623\u062D\u062F\u0627\u062B \u063A\u064A\u0631 \u0627\u0644\u0645\u0624\u0634\u0631\u0629",
  importMatched: "\u064A\u0637\u0627\u0628\u0642 \u0627\u0644\u0645\u0648\u062C\u0648\u062F",
  importOpen: "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0645\u0646 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  importSkip: "\u062A\u062E\u0637\u064A \u0627\u0644\u0627\u0633\u062A\u064A\u0631\u0627\u062F",
  importSource_legacy: "\u0627\u0644\u0645\u0644\u062D\u0642 \u0627\u0644\u0642\u062F\u064A\u0645",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u063A\u064A\u0631 \u0645\u0624\u0634\u0631",
  importTitle: "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0645\u0646 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  insights: "\u0631\u0624\u0649",
  insightsHint: "\u0627\u0644\u062A\u0643\u0627\u0644\u064A\u0641 \u0627\u0644\u0633\u0646\u0648\u064A\u0629 \u0648\u0645\u0632\u064A\u062C \u0627\u0644\u0639\u0645\u0644\u0627\u062A",
  keepLocal: "\u0627\u0644\u0625\u0628\u0642\u0627\u0621 \u0639\u0644\u0649 Hermes",
  keepRemote: "\u0627\u0644\u0625\u0628\u0642\u0627\u0621 \u0639\u0644\u0649 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  labels: {
    today: "\u0627\u0644\u064A\u0648\u0645",
    tomorrow: "\u063A\u062F\u0627\u064B",
    days_overdue: {
      one: "\u0645\u062A\u0623\u062E\u0631 \u0628\u0640{count} \u064A\u0648\u0645",
      other: "\u0645\u062A\u0623\u062E\u0631 \u0628\u0640{count} \u064A\u0648\u0645",
      few: "\u0645\u062A\u0623\u062E\u0631 \u0628\u0640{count} \u0623\u064A\u0627\u0645",
      many: "\u0645\u062A\u0623\u062E\u0631 \u0628\u0640{count} \u064A\u0648\u0645\u0627\u064B"
    },
    days_in: {
      one: "\u0628\u0639\u062F {count} \u064A\u0648\u0645",
      other: "\u0628\u0639\u062F {count} \u064A\u0648\u0645",
      few: "\u0628\u0639\u062F {count} \u0623\u064A\u0627\u0645",
      many: "\u0628\u0639\u062F {count} \u064A\u0648\u0645\u0627\u064B"
    }
  },
  legacyBanner: "\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0645\u0644\u0641 \u0627\u0644\u0645\u0644\u062D\u0642 \u0627\u0644\u0642\u062F\u064A\u0645 \u0645\u0639 {count} \u0627\u0634\u062A\u0631\u0627\u0643.",
  legacyBannerTitle: "\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0642\u062F\u064A\u0645\u0629",
  legacyEmpty: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0634\u064A\u0621 \u0644\u0644\u0627\u0633\u062A\u064A\u0631\u0627\u062F.",
  legacyHint: "\u0631\u0627\u062C\u0639 \u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0645\u0644\u062D\u0642 \u0627\u0644\u0634\u062E\u0635\u064A \u0627\u0644\u0642\u062F\u064A\u0645 \u0642\u0628\u0644 \u0627\u0644\u0627\u0633\u062A\u064A\u0631\u0627\u062F.",
  legacyImport: "\u0627\u0633\u062A\u064A\u0631\u0627\u062F",
  legacyImported: "\u062A\u0645 \u0627\u0633\u062A\u064A\u0631\u0627\u062F {count} \u0627\u0634\u062A\u0631\u0627\u0643",
  legacyOpen: "\u0645\u0631\u0627\u062C\u0639\u0629",
  legacyTitle: "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645\u0629",
  markPaid: "\u062A\u0639\u0644\u064A\u0645 \u0643\u0645\u062F\u0641\u0648\u0639",
  markWholeMonth: "\u062A\u0639\u0644\u064A\u0645 \u0627\u0644\u0634\u0647\u0631 \u0643\u0644\u0647 \u0643\u0645\u062F\u0641\u0648\u0639",
  markedPaid: "\u062A\u0645 \u0627\u0644\u062A\u0639\u0644\u064A\u0645 \u0643\u0645\u062F\u0641\u0648\u0639",
  markedWhole: "\u062A\u0645 \u062A\u0639\u0644\u064A\u0645 \u0627\u0644\u0634\u0647\u0631 \u0643\u0644\u0647 \u0643\u0645\u062F\u0641\u0648\u0639",
  monthCol: "\u0627\u0644\u0634\u0647\u0631",
  monthHint: "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u0645\u062D\u062F\u062F",
  monthTable: "\u0627\u0644\u0623\u0634\u0647\u0631",
  monthTableHint: "\u0645\u062F\u0641\u0648\u0639 \u0645\u0642\u062F\u0645\u0627\u064B \u0645\u0642\u0627\u0628\u0644 \u0645\u062E\u0637\u0637",
  monthTotal: "\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0634\u0647\u0631",
  nameHint: "Netflix",
  nextCharge: "\u0627\u0644\u062E\u0635\u0645 \u0627\u0644\u062A\u0627\u0644\u064A",
  noNextCharge: "\u0644\u0627 \u064A\u0648\u062C\u062F \u062E\u0635\u0645 \u062A\u0627\u0644\u064D",
  other: "\u0623\u062E\u0631\u0649",
  pageTitle: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  paid: "\u0645\u062F\u0641\u0648\u0639",
  paidBadge: "\u0645\u062F\u0641\u0648\u0639",
  paidCol: "\u0645\u062F\u0641\u0648\u0639",
  passed: "\u0645\u0636\u0649",
  perDay: "\u064A\u0648\u0645\u064A\u0627\u064B",
  perMonth: "\u0634\u0647\u0631\u064A\u0627\u064B",
  perYear: "\u0633\u0646\u0648\u064A\u0627\u064B",
  perYearTotal: "\u0633\u0646\u0648\u064A\u0627\u064B",
  planned: "\u0645\u062E\u0637\u0637",
  plannedCol: "\u0645\u062E\u0637\u0637",
  policy_ask: "\u0627\u0633\u0623\u0644\u0646\u064A",
  policy_autoSync: "\u0645\u0632\u0627\u0645\u0646\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0629",
  policy_conflict: "\u0633\u064A\u0627\u0633\u0629 \u0627\u0644\u062A\u0639\u0627\u0631\u0636",
  policy_conflictHint: "\u0645\u0627 \u064A\u062C\u0628 \u0641\u0639\u0644\u0647 \u0639\u0646\u062F\u0645\u0627 \u064A\u063A\u064A\u0651\u0631 \u0627\u0644\u062C\u0627\u0646\u0628\u0627\u0646 \u0627\u0644\u062D\u0642\u0644 \u0646\u0641\u0633\u0647",
  policy_local: "Hermes \u064A\u0641\u0648\u0632",
  policy_remote: "\u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u064A\u0641\u0648\u0632",
  policy_syncDebounceMs: "\u062A\u0623\u062E\u064A\u0631 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 (\u0645\u0644\u0644\u064A \u062B\u0627\u0646\u064A\u0629)",
  policy_syncDebounceMsHint: "\u0627\u0644\u062A\u0623\u062E\u064A\u0631 \u0642\u0628\u0644 \u0645\u0632\u0627\u0645\u0646\u0629 \u062A\u063A\u064A\u064A\u0631 \u0645\u062D\u0644\u064A",
  policy_syncOnChange: "\u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0639\u0646\u062F \u0627\u0644\u062A\u063A\u064A\u064A\u0631",
  policy_syncOnChangeHint: "\u062F\u0641\u0639 \u0627\u0644\u062A\u0639\u062F\u064A\u0644\u0627\u062A \u0627\u0644\u0645\u062D\u0644\u064A\u0629 \u0625\u0644\u0649 \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B",
  refresh: "\u062A\u062D\u062F\u064A\u062B",
  reminderOnly: "\u062A\u0630\u0643\u064A\u0631 \u0641\u0642\u0637",
  remove: "\u0625\u0632\u0627\u0644\u0629",
  removeTitle: "\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u061F",
  removed: "\u062A\u0645\u062A \u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
  retry: "\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629",
  save: "\u062D\u0641\u0638",
  saved: "\u062A\u0645 \u0627\u0644\u062D\u0641\u0638",
  saving: "\u062C\u0627\u0631\u064D \u0627\u0644\u062D\u0641\u0638\u2026",
  search: "\u0627\u0644\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  settings_auto: "\u062A\u0644\u0642\u0627\u0626\u064A (\u0645\u0646 \u0627\u0644\u0644\u063A\u0629)",
  settings_baseCurrency: "\u0627\u0644\u0639\u0645\u0644\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629",
  settings_baseCurrencyHint: "\u062A\u064F\u0633\u062A\u062E\u062F\u0645 \u0644\u0644\u0645\u062C\u0627\u0645\u064A\u0639 \u0627\u0644\u0645\u062C\u0645\u0639\u0629 \u0627\u0644\u0645\u062D\u0648\u0651\u0644\u0629",
  settings_chatButton: "\u0625\u0638\u0647\u0627\u0631 \u0632\u0631 \u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u0643\u062A\u0627\u0628\u0629",
  settings_clearRates: "\u0645\u0633\u062D \u0630\u0627\u0643\u0631\u0629 \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0635\u0631\u0641 \u0627\u0644\u0645\u0624\u0642\u062A\u0629",
  settings_convert: "\u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0645\u062C\u0627\u0645\u064A\u0639",
  settings_convertHint: "\u0639\u0631\u0636 \u0625\u062C\u0645\u0627\u0644\u064A \u0645\u062C\u0645\u0651\u0639 \u0628\u0627\u0644\u0639\u0645\u0644\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629",
  settings_dataPath: "\u0645\u062C\u0644\u062F \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0644\u062D\u0642",
  settings_defaultTab: "\u0627\u0644\u062A\u0628\u0648\u064A\u0628 \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A",
  settings_export: "\u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A",
  settings_exportHint: "\u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0628\u0635\u064A\u063A\u0629 JSON \u0623\u0648 CSV",
  settings_horizonDays: "\u0623\u0641\u0642 \u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0627\u0644\u0642\u0627\u062F\u0645\u0629",
  settings_legacy: "\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0642\u062F\u064A\u0645",
  settings_legacyFound: "\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 {count} \u0625\u062F\u062E\u0627\u0644 \u0645\u0646 \u0627\u0644\u0645\u0644\u062D\u0642 \u0627\u0644\u0642\u062F\u064A\u0645",
  settings_legacyImport: "\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0633\u062A\u064A\u0631\u0627\u062F",
  settings_legacyNone: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0645\u0644\u0641 \u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0642\u062F\u064A\u0645",
  settings_legacyPlugin: "\u0627\u0644\u0645\u0644\u062D\u0642 \u0627\u0644\u0642\u062F\u064A\u0645 \u0644\u0627 \u064A\u0632\u0627\u0644 \u0645\u062B\u0628\u062A\u0627\u064B",
  settings_paths: "\u0627\u0644\u0645\u0633\u0627\u0631\u0627\u062A",
  settings_rates: "\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0635\u0631\u0641",
  settings_ratesCleared: "\u062A\u0645 \u0645\u0633\u062D \u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0624\u0642\u062A\u0629",
  settings_ratesHint: "\u0645\u062E\u0632\u0646\u0629 \u0645\u0624\u0642\u062A\u0627\u064B \u0644\u0645\u062F\u0629 12 \u0633\u0627\u0639\u0629 \u0645\u0646 open.er-api.com",
  settings_remindDays: "\u0623\u064A\u0627\u0645 \u0627\u0644\u062A\u0630\u0643\u064A\u0631 \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A\u0629",
  settings_remindDaysHint: "\u062A\u064F\u0633\u062A\u062E\u062F\u0645 \u0644\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u062C\u062F\u064A\u062F\u0629",
  settings_saveFailed: "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",
  settings_saved: "\u062A\u0645 \u0627\u0644\u062D\u0641\u0638",
  settings_saving: "\u062C\u0627\u0631\u064D \u0627\u0644\u062D\u0641\u0638\u2026",
  sortBy: "\u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u062D\u0633\u0628",
  statFrozen: "\u0627\u0644\u0645\u062C\u0645\u0651\u062F \u0633\u0646\u0648\u064A\u0627\u064B",
  statMonth: "\u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631",
  statOneOff: "\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629",
  statPaidAhead: "\u0645\u062F\u0641\u0648\u0639 \u0645\u0642\u062F\u0645\u0627\u064B",
  statPlanned: "\u0645\u062E\u0637\u0637",
  statRemaining: "\u0627\u0644\u0645\u062A\u0628\u0642\u064A \u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631",
  statYear: "\u0627\u0644\u0645\u062A\u0643\u0631\u0631 \u0633\u0646\u0648\u064A\u0627\u064B",
  statYearAll: "\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0633\u0646\u0629",
  statYearRecurring: "\u0627\u0644\u0645\u062A\u0643\u0631\u0631 \u0633\u0646\u0648\u064A\u0627\u064B",
  structure: "\u0647\u064A\u0643\u0644 \u0627\u0644\u0625\u0646\u0641\u0627\u0642",
  structureHint: "\u0627\u0644\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0633\u0646\u0648\u064A\u0629 \u062D\u0633\u0628 \u0627\u0644\u0641\u0626\u0629",
  sync: "\u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  syncCancel: "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629",
  syncCreated: "\u062A\u0645 \u0627\u0644\u0625\u0646\u0634\u0627\u0621",
  syncDeleted: "\u062A\u0645 \u0627\u0644\u062D\u0630\u0641",
  syncDone: "\u0627\u0643\u062A\u0645\u0644\u062A \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629",
  syncHint: "\u062F\u0641\u0639 \u0627\u0644\u062A\u063A\u064A\u064A\u0631\u0627\u062A \u0627\u0644\u0645\u062D\u0644\u064A\u0629 \u0648\u0633\u062D\u0628 \u062A\u0639\u062F\u064A\u0644\u0627\u062A \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  syncPhase: "\u0627\u0644\u0645\u0631\u062D\u0644\u0629",
  syncPulled: "\u062A\u0645 \u0627\u0644\u0633\u062D\u0628",
  syncRunning: "\u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0642\u064A\u062F \u0627\u0644\u062A\u0634\u063A\u064A\u0644\u2026",
  syncStarted: "\u0628\u062F\u0623\u062A \u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  syncTitle: "\u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
  syncUpdated: "\u062A\u0645 \u0627\u0644\u062A\u062D\u062F\u064A\u062B",
  tabAll: "\u062C\u0645\u064A\u0639 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  tabMonth: "\u0627\u0644\u0634\u0647\u0631",
  tabOverview: "\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629",
  tabUpcoming: "\u0627\u0644\u0642\u0627\u062F\u0645\u0629",
  tabYear: "\u0627\u0644\u0633\u0646\u0629",
  thisMonthHint: "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u062D\u0627\u0644\u064A",
  timeline: "\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u062D\u0633\u0628 \u0627\u0644\u0634\u0647\u0631",
  timelineHint: "\u0627\u0644\u0623\u0634\u0647\u0631 \u0627\u0644\u064012 \u0627\u0644\u0642\u0627\u062F\u0645\u0629\u060C \u0627\u0644\u0623\u062E\u0636\u0631 \u064A\u0639\u0646\u064A \u0645\u062F\u0641\u0648\u0639\u0627\u064B \u0645\u0642\u062F\u0645\u0627\u064B",
  top: "\u0627\u0644\u0623\u0643\u062B\u0631 \u062A\u0643\u0644\u0641\u0629 \u0633\u0646\u0648\u064A\u0627\u064B",
  topHint: "\u0623\u0641\u0636\u0644 5 \u062D\u0633\u0628 \u0627\u0644\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0633\u0646\u0648\u064A\u0629",
  totalCol: "\u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A",
  totalShort: "\u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A",
  unfreeze: "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062A\u062C\u0645\u064A\u062F",
  unfrozenDone: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0646\u0634\u0637 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649",
  unmarkPaid: "\u0645\u0633\u062D \u0639\u0644\u0627\u0645\u0629 \u0627\u0644\u062F\u0641\u0639",
  unmarkWholeMonth: "\u0645\u0633\u062D \u0627\u0644\u0634\u0647\u0631 \u0643\u0644\u0647",
  unmarkedPaid: "\u062A\u0645 \u0645\u0633\u062D \u0639\u0644\u0627\u0645\u0629 \u0627\u0644\u062F\u0641\u0639",
  unmarkedWhole: "\u062A\u0645 \u0645\u0633\u062D \u0639\u0644\u0627\u0645\u0627\u062A \u0627\u0644\u0634\u0647\u0631",
  upcoming: "\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0627\u0644\u0642\u0627\u062F\u0645\u0629",
  updated: "\u0645\u062D\u062F\u0651\u062B",
  welcomeBody: "\u0623\u0636\u0641 \u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u0627\u0644\u0623\u0648\u0644 \u0623\u0648 \u0627\u0631\u0628\u0637 \u062A\u0642\u0648\u064A\u0645\u0627\u064B \u0641\u064A \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A.",
  welcomeTitle: "\u0645\u0631\u062D\u0628\u0627\u064B \u0628\u0643 \u0641\u064A \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  yearAllHint: "\u0627\u0644\u0645\u062A\u0643\u0631\u0631 + \u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u062E\u0644\u0627\u0644 12 \u0634\u0647\u0631\u0627\u064B",
  nav: {
    subscriptions: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A"
  },
  palette: {
    open: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: \u0641\u062A\u062D \u0627\u0644\u0635\u0641\u062D\u0629",
    month: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: \u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631",
    upcoming: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: \u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0627\u0644\u0642\u0627\u062F\u0645\u0629",
    year: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: \u0627\u0644\u0633\u0646\u0629 \u0648\u0627\u0644\u0631\u0633\u0648\u0645 \u0627\u0644\u0628\u064A\u0627\u0646\u064A\u0629",
    sync: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: \u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u062A\u0642\u0648\u064A\u0645",
    settings: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A: \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A"
  },
  composer: {
    subscriptions: "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A"
  },
  openPage: "\u0641\u062A\u062D \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  openPageTip: "\u0641\u062A\u062D \u0635\u0641\u062D\u0629 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A",
  filterAll: "\u0627\u0644\u0643\u0644",
  filterRecurring: "\u0627\u0644\u0645\u062A\u0643\u0631\u0631\u0629",
  filterOneOff: "\u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629",
  filterPaid: "\u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0629",
  filterFrozen: "\u0627\u0644\u0645\u062C\u0645\u0651\u062F\u0629",
  sortDate: "\u0627\u0644\u062E\u0635\u0645 \u0627\u0644\u062A\u0627\u0644\u064A",
  sortYear: "\u0627\u0644\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0633\u0646\u0648\u064A\u0629",
  sortAmount: "\u0627\u0644\u0645\u0628\u0644\u063A",
  sortName: "\u0627\u0644\u0627\u0633\u0645",
  ratesIncomplete: "\u062A\u0639\u0630\u0631 \u062A\u062D\u0648\u064A\u0644 \u0628\u0639\u0636 \u0627\u0644\u0639\u0645\u0644\u0627\u062A \u2014 \u064A\u062A\u0645 \u0639\u0631\u0636 \u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A\u0627\u062A \u0644\u0643\u0644 \u0639\u0645\u0644\u0629 \u0628\u062F\u0644\u0627\u064B \u0645\u0646 \u0630\u0644\u0643."
};

// locales/de.json
var de_default = {
  meta: {
    name: "Abonnements"
  },
  errors: {
    bad_request: "Die Anfrage war ung\xFCltig.",
    subscription_not_found: "Dieses Abonnement wurde nicht gefunden.",
    not_found: "Nicht gefunden.",
    validation_error: "Einige Felder sind ung\xFCltig.",
    invalid_name: "Ein Abonnementname ist erforderlich.",
    invalid_amount: "Der Betrag muss eine nicht negative Zahl sein.",
    invalid_currency: "Die W\xE4hrung muss ein 3-buchstabiger ISO-Code sein.",
    invalid_period: "W\xE4hle einen unterst\xFCtzten Zeitraum.",
    invalid_day: "Der Tag des Monats muss zwischen 1 und 31 liegen.",
    invalid_month: "Der Monat muss zwischen 1 und 12 liegen.",
    invalid_weekday: "Der Wochentag muss zwischen Montag und Sonntag liegen.",
    invalid_date: "Das Datum muss ein g\xFCltiges Datum im Format YYYY-MM-DD sein.",
    invalid_remind_days: "Erinnerungstage m\xFCssen ganze Zahlen zwischen 0 und 30 sein.",
    storage_corrupt: "Gespeicherte Daten konnten nicht gelesen werden.",
    fx_unavailable: "Wechselkurse sind derzeit nicht verf\xFCgbar.",
    legacy_not_found: "Keine alte Abonnementdatei gefunden.",
    legacy_corrupt: "Die alte Abonnementdatei konnte nicht gelesen werden.",
    google_not_configured: "Google Calendar ist nicht verbunden.",
    google_no_client: "Anmeldedaten f\xFCr den Google-OAuth-Client fehlen.",
    google_needs_auth: "Google-Autorisierung ist erforderlich.",
    google_auth_expired: "Die Google-Autorisierung ist abgelaufen. Verbinde den Kalender erneut.",
    google_auth_failed: "Die Google-Autorisierung ist fehlgeschlagen.",
    google_bad_client: "Das ist kein g\xFCltiges JSON f\xFCr einen Google-OAuth-Client.",
    google_bad_token: "Das ist kein g\xFCltiges Google-Token-JSON.",
    google_token_missing_client: "Das Token ben\xF6tigt die passende OAuth-Client-ID und das Secret.",
    google_scope_missing: "Die Berechtigung f\xFCr Google Calendar fehlt. Verbinde den Kalender erneut.",
    google_rate_limited: "Google hat uns gebeten, langsamer zu werden. Versuche es gleich noch einmal.",
    google_unavailable: "Google Calendar ist derzeit nicht verf\xFCgbar.",
    google_bad_response: "Google hat eine unerwartete Antwort zur\xFCckgegeben.",
    calendar_not_found: "Dieser Kalender wurde nicht gefunden.",
    calendar_no_access: "Kein Zugriff auf den ausgew\xE4hlten Kalender.",
    event_not_found: "Dieser Kalendertermin wurde nicht gefunden.",
    sync_in_progress: "Eine Synchronisierung l\xE4uft bereits.",
    sync_cancelled: "Die Synchronisierung wurde abgebrochen.",
    import_review_required: "Pr\xFCfe vorhandene Kalendertermine vor der Synchronisierung.",
    conflict_not_found: "Dieser Konflikt existiert nicht mehr.",
    conflict_stale: "Der Konflikt wurde seit dem Laden ge\xE4ndert. Pr\xFCfe die aktualisierten Werte.",
    network_error: "Der Server konnte nicht erreicht werden. Pr\xFCfe deine Verbindung und versuche es erneut.",
    response_too_large: "Die Antwort war zu gro\xDF.",
    unknown: "Etwas ist schiefgelaufen."
  },
  warnings: {
    missing_amount: "\u201E{name}\u201C hat keinen Betrag.",
    legacy_skipped_entry: "Eintrag {index} wurde \xFCbersprungen.",
    reminder_unsupported: "Einige Erinnerungstage k\xF6nnen f\xFCr \u201E{name}\u201C nicht in Google Calendar gespeichert werden.",
    duplicate_event: "Doppeltes Kalenderereignis ignoriert ({subscriptionId})."
  },
  periods: {
    monthly: "monatlich",
    quarterly: "viertelj\xE4hrlich",
    yearly: "j\xE4hrlich",
    weekly: "w\xF6chentlich",
    once: "einmalig"
  },
  periods_short: {
    monthly: "Mon.",
    quarterly: "Qtr.",
    yearly: "Jahr",
    weekly: "Wo.",
    once: "einmalig"
  },
  months: {
    "1": "Januar",
    "2": "Februar",
    "3": "M\xE4rz",
    "4": "April",
    "5": "Mai",
    "6": "Juni",
    "7": "Juli",
    "8": "August",
    "9": "September",
    "10": "Oktober",
    "11": "November",
    "12": "Dezember"
  },
  chat: {
    summary: "Abonnements \xB7 {date}\nDiesen Monat: {month_total}\nDieses Jahr (wiederkehrend): {year_total}",
    not_configured: "Noch keine Abonnements.",
    status_ok: "Abonnements: {count}\nEingefroren: {frozen}\nKalender: {calendar}\nLetzte Synchronisierung: {last_sync}",
    status_sync: "Synchronisierung: {phase}{detail}",
    upcoming_header: "Bevorstehende Zahlungen",
    month_header: "Zahlungen f\xFCr {month}",
    year_line: "Dieses Jahr (wiederkehrend): {total}",
    rate_line: "Kurs: {date} \xB7 {base} ({source})",
    empty: "Keine passenden Abonnements.",
    more: "+{count} weitere",
    lang_set: "Chatsprache auf {locale} gesetzt.",
    lang_unsupported: "{locale} ist keine unterst\xFCtzte Sprache.",
    search_header: "Treffer",
    sync_started: "Kalendersynchronisierung gestartet.",
    sync_none: "Kein Kalender verbunden.",
    conflicts: "Offene Konflikte: {count}"
  },
  about_dataPath: "Datenordner",
  about_diagnosticsHint: "Diagnose (keine Geheimnisse)",
  about_license: "Lizenz",
  about_openRepository: "Repository \xF6ffnen",
  about_outbound: "Ausgehende Hosts",
  about_outboundHosts: "open.er-api.com (Wechselkurse), Google Calendar API (nur nach dem Verbinden)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Abonnement hinzuf\xFCgen",
  addTitle: "Neues Abonnement",
  added: "Abonnement hinzugef\xFCgt",
  allSubs: "Alle Abonnements",
  appLoading: "Wird geladen\u2026",
  autoSync_6h: "Alle 6 Stunden",
  autoSync_daily: "T\xE4glich",
  autoSync_off: "Aus",
  autoSync_weekly: "W\xF6chentlich",
  backToOverview: "Zur\xFCck zur \xDCbersicht",
  calendar_create: "Kalender erstellen",
  calendar_createHint: "Ein eigener Kalender h\xE4lt Abonnementtermine getrennt (Zeitzone {timeZone}).",
  calendar_createPlaceholder: "Abonnements",
  calendar_none: "Noch kein Kalender ausgew\xE4hlt",
  calendar_select: "Diesen Kalender verwenden",
  calendar_selected: "Ausgew\xE4hlt",
  calendar_switchLeave: "Alte Termine belassen",
  calendar_switchMove: "Hermes-Termine verschieben",
  calendar_switchPrompt: "Wohin sollen Hermes-Termine verschoben werden?",
  calendar_title: "Kalender",
  cancel: "Abbrechen",
  categoryHint: "optional: Software, Unterhaltung\u2026",
  clickMonth: "F\xFCr Details auf einen Balken klicken",
  close: "Schlie\xDFen",
  conflictApply: "Anwenden",
  conflictDestructiveConfirm: "Dies \xE4ndert lokale oder entfernte Daten. Fortfahren?",
  conflictDestructiveTitle: "Aufl\xF6sung best\xE4tigen",
  conflictKind_field_conflict: "Feldkonflikt",
  conflictKind_local_deleted_remote_changed: "Lokal gel\xF6scht, im Kalender ge\xE4ndert",
  conflictKind_orphan_event: "Termin im Kalender ohne Abonnement",
  conflictKind_remote_deleted: "Im Kalender gel\xF6scht",
  conflictKind_unparseable_event: "Unlesbarer Kalendertermin",
  conflictLocal: "Hermes",
  conflictRemote: "Kalender",
  conflictStaleNotice: "Der Konflikt wurde seit dem Laden ge\xE4ndert. Pr\xFCfe die aktualisierten Werte.",
  conflict_action_apply: "Anwenden",
  conflict_action_delete_local: "Lokales Abonnement l\xF6schen",
  conflict_action_delete_remote: "Kalendertermin l\xF6schen",
  conflict_action_ignore: "Termin ignorieren",
  conflict_action_import: "Als Abonnement importieren",
  conflict_action_recreate: "Kalendertermin neu erstellen",
  conflict_action_restore: "Abonnement wiederherstellen",
  conflict_action_rewrite: "Termin aus Hermes neu schreiben",
  conflictsEmpty: "Keine offenen Konflikte.",
  conflictsHint: "W\xE4hle f\xFCr jede Abweichung, was behalten werden soll.",
  conflictsTitle: "Konflikte",
  copied: "Kopiert",
  copyFailed: "Kopieren fehlgeschlagen",
  copySummary: "Zusammenfassung kopieren",
  copySummaryHint: "Textzusammenfassung von Summen und bevorstehenden Zahlungen kopieren",
  countCol: "Anzahl",
  create: "Erstellen",
  currencyShare: "W\xE4hrungsanteile",
  daysShort: "Tage",
  edit: "Bearbeiten",
  editHint: "Betrag, Zeitplan und Erinnerungen.",
  editTitle: "Abonnement bearbeiten",
  empty: "Hier ist nichts",
  emptyHint: "Nichts passt zu diesem Filter.",
  emptyHorizonHint: "Keine Zahlungen in diesem Zeitraum \u2013 versuche einen l\xE4ngeren Zeitraum.",
  emptyMonthHint: "Keine Zahlungen in diesem Monat.",
  errorTitle: "Abonnements konnten nicht geladen werden",
  fieldAmount: "Betrag",
  fieldCategory: "Kategorie",
  fieldCurrency: "W\xE4hrung",
  fieldDate: "Datum (YYYY-MM-DD)",
  fieldDay: "Zahlungstag",
  fieldFrozen: "Eingefroren",
  fieldFrozenHint: "bleibt in der Liste, wird aber von Summen und Kalender ausgeschlossen",
  fieldMonth: "Monat",
  fieldName: "Name",
  fieldNote: "Notiz",
  fieldPeriod: "Zeitraum",
  fieldRemind: "Erinnern vor (Tage)",
  fieldWeekday: "Wochentag",
  fields: {
    amount: "Betrag",
    currency: "W\xE4hrung",
    date: "Datum",
    day: "Tag",
    month: "Monat",
    name: "Name",
    note: "Notiz",
    period: "Zeitraum",
    remind_days: "Erinnerungen",
    weekday: "Wochentag"
  },
  freeze: "Einfrieren",
  frozenBadge: "eingefroren",
  frozenDone: "Abonnement eingefroren",
  frozenHint: "Von Summen, bevorstehenden Zahlungen und dem Kalender ausgeschlossen",
  frozenPanel: "Eingefrorene Abonnements",
  frozenSince: "Eingefroren seit",
  googleState_error: "Fehler",
  googleState_expired: "Autorisierung abgelaufen",
  googleState_needs_auth: "Autorisierung erforderlich",
  googleState_no_client: "OAuth-Client erforderlich",
  googleState_not_configured: "Nicht verbunden",
  googleState_ready: "Verbunden",
  google_authDone: "Autorisierung abgeschlossen",
  google_authPending: "Warten auf Google-Autorisierung\u2026",
  google_cancelAuth: "Autorisierung abbrechen",
  google_client: "OAuth-Client",
  google_clientId: "Client-ID",
  google_clientMissing: "Erstelle einen Desktop-OAuth-Client in Google Cloud und f\xFCge hier dessen JSON ein.",
  google_clientPlaceholder: "Heruntergeladenes OAuth-Client-JSON einf\xFCgen",
  google_clientReady: "OAuth-Client gespeichert",
  google_codePlaceholder: "Autorisierungscode oder Umleitungs-URL",
  google_connected: "Verbunden",
  google_disconnect: "Kalender trennen",
  google_disconnectConfirm: "Google Calendar von diesem Plugin trennen?",
  google_disconnectHint: "Lokale Abonnements bleiben erhalten; der Kalender wird nicht mehr synchronisiert.",
  google_disconnectRemoveEvents: "Von Hermes erstellte Termine entfernen",
  google_disconnectRevoke: "Google-Token widerrufen",
  google_disconnectTitle: "Kalender trennen",
  google_disconnected: "Kalender getrennt",
  google_disconnectedState: "Nicht verbunden",
  google_importGate: "Vorhandene Termine pr\xFCfen",
  google_importGateHint: "Vorhandene Kalendertermine m\xFCssen vor der ersten Synchronisierung importiert oder \xFCbersprungen werden.",
  google_lastSync: "Letzte Synchronisierung",
  google_links: "Google Cloud-Links",
  google_neverSynced: "Nie synchronisiert",
  google_openAudience: "Testnutzer",
  google_openAuth: "Autorisierungsseite \xF6ffnen",
  google_openCredentials: "Anmeldedaten",
  google_openDocs: "OAuth-Dokumentation",
  google_openLibrary: "Calendar API aktivieren",
  google_saveClient: "OAuth-Client speichern",
  google_saveToken: "Token speichern",
  google_scopes: "Erteilte Bereiche",
  google_startAuth: "Mit Google autorisieren",
  google_status: "Google Calendar",
  google_statusHint: "Optionale Kalenderintegration",
  google_stepAuth: "3. Autorisieren: Google-Link \xF6ffnen und bei Bedarf den Code einf\xFCgen",
  google_stepClient: "1. Desktop-OAuth-Client in Google Cloud erstellen und JSON einf\xFCgen",
  google_stepToken: "Oder vorhandene google_token.json einf\xFCgen",
  google_submitCode: "Code absenden",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Noch kein Token",
  google_tokenPlaceholder: "google_token.json oder dessen Inhalt einf\xFCgen",
  google_tokenReady: "Token gespeichert",
  importAction: "Aktion",
  importAction_create: "Erstellen",
  importAction_link: "Verkn\xFCpfen",
  importAction_skip: "\xDCberspringen",
  importApply: "Ausgew\xE4hlte importieren",
  importConfidence_high: "Hohe Sicherheit",
  importConfidence_low: "Geringe Sicherheit",
  importConfidence_medium: "Mittlere Sicherheit",
  importDone: "{count} Eintr\xE4ge importiert",
  importDuplicate: "Duplikat",
  importEmpty: "Keine Kalendertermine zum Importieren gefunden.",
  importHint: "W\xE4hle aus, welche Kalendertermine in Abonnements umgewandelt werden sollen.",
  importIncludeUnmarked: "Unmarkierte Termine einschlie\xDFen",
  importMatched: "Passt zu vorhandenem Eintrag",
  importOpen: "Aus Kalender importieren",
  importSkip: "Import \xFCberspringen",
  importSource_legacy: "Altes Plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarkiert",
  importTitle: "Aus Kalender importieren",
  insights: "Einblicke",
  insightsHint: "annualisierte Kosten und W\xE4hrungsmix",
  keepLocal: "Hermes behalten",
  keepRemote: "Kalender behalten",
  labels: {
    today: "heute",
    tomorrow: "morgen",
    days_overdue: {
      one: "{count} Tag \xFCberf\xE4llig",
      other: "{count} Tage \xFCberf\xE4llig",
      few: "{count} Tage \xFCberf\xE4llig",
      many: "{count} Tage \xFCberf\xE4llig"
    },
    days_in: {
      one: "in {count} Tag",
      other: "in {count} Tagen",
      few: "in {count} Tagen",
      many: "in {count} Tagen"
    }
  },
  legacyBanner: "Alte Plugin-Datei mit {count} Abonnements gefunden.",
  legacyBannerTitle: "\xC4ltere Abonnements gefunden",
  legacyEmpty: "Nichts zu importieren.",
  legacyHint: "Pr\xFCfe die Abonnements des alten pers\xF6nlichen Plugins vor dem Import.",
  legacyImport: "Importieren",
  legacyImported: "{count} Abonnements importiert",
  legacyOpen: "Pr\xFCfen",
  legacyTitle: "\xC4ltere Abonnements importieren",
  markPaid: "Als bezahlt markieren",
  markWholeMonth: "Ganzen Monat als bezahlt markieren",
  markedPaid: "Als bezahlt markiert",
  markedWhole: "Ganzer Monat als bezahlt markiert",
  monthCol: "Monat",
  monthHint: "ausgew\xE4hlter Monat",
  monthTable: "Monate",
  monthTableHint: "im Voraus bezahlt vs. geplant",
  monthTotal: "Monatssumme",
  nameHint: "Netflix",
  nextCharge: "N\xE4chste Zahlung",
  noNextCharge: "keine n\xE4chste Zahlung",
  other: "Sonstiges",
  pageTitle: "Abonnements",
  paid: "Bezahlt",
  paidBadge: "bezahlt",
  paidCol: "Bezahlt",
  passed: "vergangen",
  perDay: "Pro Tag",
  perMonth: "Pro Monat",
  perYear: "Pro Jahr",
  perYearTotal: "pro Jahr",
  planned: "Geplant",
  plannedCol: "Geplant",
  policy_ask: "Fragen",
  policy_autoSync: "Automatische Synchronisierung",
  policy_conflict: "Konfliktrichtlinie",
  policy_conflictHint: "Was tun, wenn beide Seiten dasselbe Feld ge\xE4ndert haben",
  policy_local: "Hermes gewinnt",
  policy_remote: "Kalender gewinnt",
  policy_syncDebounceMs: "Synchronisierungsverz\xF6gerung (ms)",
  policy_syncDebounceMsHint: "Verz\xF6gerung vor der Synchronisierung einer lokalen \xC4nderung",
  policy_syncOnChange: "Bei \xC4nderung synchronisieren",
  policy_syncOnChangeHint: "Lokale \xC4nderungen automatisch in den Kalender \xFCbertragen",
  refresh: "Aktualisieren",
  reminderOnly: "nur Erinnerung",
  remove: "Entfernen",
  removeTitle: "Abonnement entfernen?",
  removed: "Abonnement entfernt",
  retry: "Erneut versuchen",
  save: "Speichern",
  saved: "Gespeichert",
  saving: "Wird gespeichert\u2026",
  search: "Abonnements durchsuchen",
  settings_auto: "Automatisch (aus Sprache)",
  settings_baseCurrency: "Basisw\xE4hrung",
  settings_baseCurrencyHint: "Wird f\xFCr kombinierte umgerechnete Summen verwendet",
  settings_chatButton: "Schaltfl\xE4che im Eingabefeld anzeigen",
  settings_clearRates: "Kurscache leeren",
  settings_convert: "Summen umrechnen",
  settings_convertHint: "Eine kombinierte Summe in der Basisw\xE4hrung anzeigen",
  settings_dataPath: "Plugin-Datenordner",
  settings_defaultTab: "Standard-Tab",
  settings_export: "Daten exportieren",
  settings_exportHint: "Abonnements als JSON oder CSV herunterladen",
  settings_horizonDays: "Vorschauzeitraum",
  settings_legacy: "Alt-Datei",
  settings_legacyFound: "{count} Eintr\xE4ge vom alten Plugin gefunden",
  settings_legacyImport: "Pr\xFCfen und importieren",
  settings_legacyNone: "Keine alte Abonnementdatei gefunden",
  settings_legacyPlugin: "Altes Plugin noch installiert",
  settings_paths: "Pfade",
  settings_rates: "Wechselkurse",
  settings_ratesCleared: "Kurscache geleert",
  settings_ratesHint: "12 Stunden lang zwischengespeichert von open.er-api.com",
  settings_remindDays: "Standard-Erinnerungstage",
  settings_remindDaysHint: "Wird f\xFCr neue Abonnements verwendet",
  settings_saveFailed: "Einstellungen konnten nicht gespeichert werden",
  settings_saved: "Gespeichert",
  settings_saving: "Wird gespeichert\u2026",
  sortBy: "Sortieren nach",
  statFrozen: "Eingefroren pro Jahr",
  statMonth: "Diesen Monat",
  statOneOff: "Einmalzahlungen",
  statPaidAhead: "Im Voraus bezahlt",
  statPlanned: "Geplant",
  statRemaining: "Rest dieses Monats",
  statYear: "Wiederkehrend pro Jahr",
  statYearAll: "Jahressumme",
  statYearRecurring: "Wiederkehrend pro Jahr",
  structure: "Ausgabenstruktur",
  structureHint: "Jahreskosten nach Kategorie",
  sync: "Kalender synchronisieren",
  syncCancel: "Synchronisierung abbrechen",
  syncCreated: "Erstellt",
  syncDeleted: "Gel\xF6scht",
  syncDone: "Synchronisierung abgeschlossen",
  syncHint: "Lokale \xC4nderungen \xFCbertragen und Kalender\xE4nderungen abrufen",
  syncPhase: "Phase",
  syncPulled: "Abgerufen",
  syncRunning: "Synchronisierung l\xE4uft\u2026",
  syncStarted: "Kalendersynchronisierung gestartet",
  syncTitle: "Kalendersynchronisierung",
  syncUpdated: "Aktualisiert",
  tabAll: "Alle Abonnements",
  tabMonth: "Monat",
  tabOverview: "\xDCbersicht",
  tabUpcoming: "Bevorstehend",
  tabYear: "Jahr",
  thisMonthHint: "aktueller Monat",
  timeline: "Zahlungen nach Monat",
  timelineHint: "n\xE4chste 12 Monate, gr\xFCn = im Voraus bezahlt",
  top: "Teuerste pro Jahr",
  topHint: "Top 5 nach Jahreskosten",
  totalCol: "Gesamt",
  totalShort: "Gesamt",
  unfreeze: "Auftauen",
  unfrozenDone: "Abonnement ist wieder aktiv",
  unmarkPaid: "Bezahlt-Markierung entfernen",
  unmarkWholeMonth: "Ganzen Monat zur\xFCcksetzen",
  unmarkedPaid: "Bezahlt-Markierung entfernt",
  unmarkedWhole: "Monatsmarkierungen entfernt",
  upcoming: "Bevorstehende Zahlungen",
  updated: "aktualisiert",
  welcomeBody: "F\xFCge dein erstes Abonnement hinzu oder verbinde einen Kalender in den Einstellungen.",
  welcomeTitle: "Willkommen bei Abonnements",
  yearAllHint: "wiederkehrend + einmalig \xFCber 12 Monate",
  nav: {
    subscriptions: "Abonnements"
  },
  palette: {
    open: "Abonnements: Seite \xF6ffnen",
    month: "Abonnements: diesen Monat",
    upcoming: "Abonnements: bevorstehende Zahlungen",
    year: "Abonnements: Jahr und Diagramme",
    sync: "Abonnements: Kalender synchronisieren",
    settings: "Abonnements: Einstellungen"
  },
  composer: {
    subscriptions: "Abonnements"
  },
  openPage: "Abonnements \xF6ffnen",
  openPageTip: "Die Seite \u201EAbonnements\u201C \xF6ffnen",
  filterAll: "Alle",
  filterRecurring: "Wiederkehrend",
  filterOneOff: "Einmalig",
  filterPaid: "Bezahlt",
  filterFrozen: "Eingefroren",
  sortDate: "N\xE4chste Zahlung",
  sortYear: "Jahreskosten",
  sortAmount: "Betrag",
  sortName: "Name",
  ratesIncomplete: "Einige W\xE4hrungen konnten nicht umgerechnet werden \u2014 es werden Summen pro W\xE4hrung angezeigt."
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
    legacy_skipped_entry: "Entry {index} was skipped.",
    reminder_unsupported: "Some reminder days cannot be stored in Google Calendar for \u201C{name}\u201D.",
    duplicate_event: "Duplicate calendar event ignored ({subscriptionId})."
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
      other: "{count} days overdue",
      few: "{count} days overdue",
      many: "{count} days overdue"
    },
    days_in: {
      one: "in {count} day",
      other: "in {count} days",
      few: "in {count} days",
      many: "in {count} days"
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
  openPageTip: "Open the Subscriptions page",
  filterAll: "All",
  filterRecurring: "Recurring",
  filterOneOff: "One-off",
  filterPaid: "Paid",
  filterFrozen: "Frozen",
  sortDate: "Next charge",
  sortYear: "Yearly cost",
  sortAmount: "Amount",
  sortName: "Name",
  ratesIncomplete: "Some currencies could not be converted \u2014 per-currency totals are shown instead."
};

// locales/es.json
var es_default = {
  meta: {
    name: "Suscripciones"
  },
  errors: {
    bad_request: "La solicitud no es v\xE1lida.",
    subscription_not_found: "No se encontr\xF3 esa suscripci\xF3n.",
    not_found: "No encontrado.",
    validation_error: "Algunos campos no son v\xE1lidos.",
    invalid_name: "Se requiere un nombre de suscripci\xF3n.",
    invalid_amount: "El importe debe ser un n\xFAmero no negativo.",
    invalid_currency: "La moneda debe ser un c\xF3digo ISO de 3 letras.",
    invalid_period: "Elige un periodo compatible.",
    invalid_day: "El d\xEDa del mes debe estar entre 1 y 31.",
    invalid_month: "El mes debe estar entre 1 y 12.",
    invalid_weekday: "El d\xEDa de la semana debe estar entre lunes y domingo.",
    invalid_date: "La fecha debe ser una fecha v\xE1lida con formato YYYY-MM-DD.",
    invalid_remind_days: "Los d\xEDas de aviso deben ser n\xFAmeros enteros entre 0 y 30.",
    storage_corrupt: "No se pudieron leer los datos almacenados.",
    fx_unavailable: "Los tipos de cambio no est\xE1n disponibles en este momento.",
    legacy_not_found: "No se encontr\xF3 ning\xFAn archivo de suscripciones antiguo.",
    legacy_corrupt: "No se pudo leer el archivo de suscripciones antiguo.",
    google_not_configured: "Google Calendar no est\xE1 conectado.",
    google_no_client: "Faltan las credenciales del cliente OAuth de Google.",
    google_needs_auth: "Se requiere autorizaci\xF3n de Google.",
    google_auth_expired: "La autorizaci\xF3n de Google ha caducado. Vuelve a conectar el calendario.",
    google_auth_failed: "La autorizaci\xF3n de Google fall\xF3.",
    google_bad_client: "Ese no es un JSON de cliente OAuth de Google v\xE1lido.",
    google_bad_token: "Ese no es un JSON de token de Google v\xE1lido.",
    google_token_missing_client: "El token necesita el id y el secreto del cliente OAuth correspondiente.",
    google_scope_missing: "Falta el permiso de Google Calendar. Vuelve a conectar el calendario.",
    google_rate_limited: "Google nos pidi\xF3 que reduj\xE9ramos la velocidad. Int\xE9ntalo de nuevo en breve.",
    google_unavailable: "Google Calendar no est\xE1 disponible en este momento.",
    google_bad_response: "Google devolvi\xF3 una respuesta inesperada.",
    calendar_not_found: "No se encontr\xF3 ese calendario.",
    calendar_no_access: "Sin acceso al calendario seleccionado.",
    event_not_found: "No se encontr\xF3 ese evento del calendario.",
    sync_in_progress: "Ya hay una sincronizaci\xF3n en curso.",
    sync_cancelled: "Se cancel\xF3 la sincronizaci\xF3n.",
    import_review_required: "Revisa los eventos existentes del calendario antes de sincronizar.",
    conflict_not_found: "Ese conflicto ya no existe.",
    conflict_stale: "El conflicto cambi\xF3 desde que se carg\xF3. Revisa los valores actualizados.",
    network_error: "No se pudo conectar con el servidor. Comprueba tu conexi\xF3n e int\xE9ntalo de nuevo.",
    response_too_large: "La respuesta era demasiado grande.",
    unknown: "Algo sali\xF3 mal."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D no tiene importe.",
    legacy_skipped_entry: "Se omiti\xF3 la entrada {index}.",
    reminder_unsupported: "Algunos d\xEDas de recordatorio no se pueden guardar en Google Calendar para \xAB{name}\xBB.",
    duplicate_event: "Evento de calendario duplicado ignorado ({subscriptionId})."
  },
  periods: {
    monthly: "mensual",
    quarterly: "trimestral",
    yearly: "anual",
    weekly: "semanal",
    once: "\xFAnico"
  },
  periods_short: {
    monthly: "mes",
    quarterly: "trim",
    yearly: "a\xF1o",
    weekly: "sem",
    once: "\xFAnico"
  },
  months: {
    "1": "Enero",
    "2": "Febrero",
    "3": "Marzo",
    "4": "Abril",
    "5": "Mayo",
    "6": "Junio",
    "7": "Julio",
    "8": "Agosto",
    "9": "Septiembre",
    "10": "Octubre",
    "11": "Noviembre",
    "12": "Diciembre"
  },
  chat: {
    summary: "Suscripciones \xB7 {date}\nEste mes: {month_total}\nEste a\xF1o (recurrentes): {year_total}",
    not_configured: "A\xFAn no hay suscripciones.",
    status_ok: "Suscripciones: {count}\nCongeladas: {frozen}\nCalendario: {calendar}\n\xDAltima sincronizaci\xF3n: {last_sync}",
    status_sync: "Sincronizaci\xF3n: {phase}{detail}",
    upcoming_header: "Pr\xF3ximos cargos",
    month_header: "Cargos de {month}",
    year_line: "Este a\xF1o (recurrentes): {total}",
    rate_line: "Tipo de cambio: {date} \xB7 {base} ({source})",
    empty: "No hay suscripciones que coincidan.",
    more: "+{count} m\xE1s",
    lang_set: "Idioma del chat establecido en {locale}.",
    lang_unsupported: "{locale} no es un idioma compatible.",
    search_header: "Coincidencias",
    sync_started: "Sincronizaci\xF3n del calendario iniciada.",
    sync_none: "No hay ning\xFAn calendario conectado.",
    conflicts: "Conflictos abiertos: {count}"
  },
  about_dataPath: "Carpeta de datos",
  about_diagnosticsHint: "Diagn\xF3stico (sin secretos)",
  about_license: "Licencia",
  about_openRepository: "Abrir repositorio",
  about_outbound: "Hosts de salida",
  about_outboundHosts: "open.er-api.com (tipos de cambio), API de Google Calendar (solo despu\xE9s de conectarte)",
  about_repository: "Repositorio",
  about_version: "Versi\xF3n",
  add: "A\xF1adir suscripci\xF3n",
  addTitle: "Nueva suscripci\xF3n",
  added: "Suscripci\xF3n a\xF1adida",
  allSubs: "Todas las suscripciones",
  appLoading: "Cargando\u2026",
  autoSync_6h: "Cada 6 horas",
  autoSync_daily: "Diario",
  autoSync_off: "Desactivado",
  autoSync_weekly: "Semanal",
  backToOverview: "Volver al resumen",
  calendar_create: "Crear un calendario",
  calendar_createHint: "Un calendario dedicado mantiene los eventos de suscripciones separados (zona horaria {timeZone}).",
  calendar_createPlaceholder: "Suscripciones",
  calendar_none: "A\xFAn no hay calendario seleccionado",
  calendar_select: "Usar este calendario",
  calendar_selected: "Seleccionado",
  calendar_switchLeave: "Dejar los eventos antiguos",
  calendar_switchMove: "Mover los eventos de Hermes",
  calendar_switchPrompt: "\xBFD\xF3nde deben ir los eventos de Hermes?",
  calendar_title: "Calendario",
  cancel: "Cancelar",
  categoryHint: "opcional: software, ocio\u2026",
  clickMonth: "haz clic en una barra para ver detalles",
  close: "Cerrar",
  conflictApply: "Aplicar",
  conflictDestructiveConfirm: "Esto cambia datos locales o remotos. \xBFContinuar?",
  conflictDestructiveTitle: "Confirmar resoluci\xF3n",
  conflictKind_field_conflict: "Conflicto de campo",
  conflictKind_local_deleted_remote_changed: "Eliminado localmente, cambiado en el calendario",
  conflictKind_orphan_event: "Evento en el calendario sin suscripci\xF3n",
  conflictKind_remote_deleted: "Eliminado en el calendario",
  conflictKind_unparseable_event: "Evento de calendario ilegible",
  conflictLocal: "Hermes",
  conflictRemote: "Calendario",
  conflictStaleNotice: "El conflicto cambi\xF3 desde que se carg\xF3. Revisa los valores actualizados.",
  conflict_action_apply: "Aplicar",
  conflict_action_delete_local: "Eliminar suscripci\xF3n local",
  conflict_action_delete_remote: "Eliminar evento del calendario",
  conflict_action_ignore: "Ignorar evento",
  conflict_action_import: "Importar como suscripci\xF3n",
  conflict_action_recreate: "Recrear evento del calendario",
  conflict_action_restore: "Restaurar suscripci\xF3n",
  conflict_action_rewrite: "Reescribir evento desde Hermes",
  conflictsEmpty: "No hay conflictos abiertos.",
  conflictsHint: "Elige qu\xE9 conservar para cada diferencia.",
  conflictsTitle: "Conflictos",
  copied: "Copiado",
  copyFailed: "No se pudo copiar",
  copySummary: "Copiar resumen",
  copySummaryHint: "Copia un resumen de texto de los totales y pr\xF3ximos cargos",
  countCol: "Cantidad",
  create: "Crear",
  currencyShare: "Distribuci\xF3n por moneda",
  daysShort: "d\xEDas",
  edit: "Editar",
  editHint: "Importe, programaci\xF3n y recordatorios.",
  editTitle: "Editar suscripci\xF3n",
  empty: "Aqu\xED no hay nada",
  emptyHint: "Nada coincide con este filtro.",
  emptyHorizonHint: "No hay cargos en este horizonte; prueba un rango m\xE1s amplio.",
  emptyMonthHint: "No hay cargos en este mes.",
  errorTitle: "No se pudieron cargar las suscripciones",
  fieldAmount: "Importe",
  fieldCategory: "Categor\xEDa",
  fieldCurrency: "Moneda",
  fieldDate: "Fecha (YYYY-MM-DD)",
  fieldDay: "D\xEDa de cargo",
  fieldFrozen: "Congelada",
  fieldFrozenHint: "permanece en la lista pero se excluye de los totales y del calendario",
  fieldMonth: "Mes",
  fieldName: "Nombre",
  fieldNote: "Nota",
  fieldPeriod: "Periodo",
  fieldRemind: "Avisarme antes (d\xEDas)",
  fieldWeekday: "D\xEDa de la semana",
  fields: {
    amount: "Importe",
    currency: "Moneda",
    date: "Fecha",
    day: "D\xEDa",
    month: "Mes",
    name: "Nombre",
    note: "Nota",
    period: "Periodo",
    remind_days: "Recordatorios",
    weekday: "D\xEDa de la semana"
  },
  freeze: "Congelar",
  frozenBadge: "congelada",
  frozenDone: "Suscripci\xF3n congelada",
  frozenHint: "Excluida de los totales, pr\xF3ximos cargos y el calendario",
  frozenPanel: "Suscripciones congeladas",
  frozenSince: "Congelada desde",
  googleState_error: "Error",
  googleState_expired: "Autorizaci\xF3n caducada",
  googleState_needs_auth: "Autorizaci\xF3n necesaria",
  googleState_no_client: "Se necesita cliente OAuth",
  googleState_not_configured: "No conectado",
  googleState_ready: "Conectado",
  google_authDone: "Autorizaci\xF3n completada",
  google_authPending: "Esperando la autorizaci\xF3n de Google\u2026",
  google_cancelAuth: "Cancelar autorizaci\xF3n",
  google_client: "Cliente OAuth",
  google_clientId: "ID de cliente",
  google_clientMissing: "Crea un cliente OAuth de escritorio en Google Cloud y pega su JSON aqu\xED.",
  google_clientPlaceholder: "Pega el JSON del cliente OAuth descargado",
  google_clientReady: "Cliente OAuth guardado",
  google_codePlaceholder: "C\xF3digo de autorizaci\xF3n o URL de redirecci\xF3n",
  google_connected: "Conectado",
  google_disconnect: "Desconectar calendario",
  google_disconnectConfirm: "\xBFDesconectar Google Calendar de este plugin?",
  google_disconnectHint: "Las suscripciones locales se conservan; el calendario deja de sincronizarse.",
  google_disconnectRemoveEvents: "Eliminar eventos creados por Hermes",
  google_disconnectRevoke: "Revocar el token de Google",
  google_disconnectTitle: "Desconectar calendario",
  google_disconnected: "Calendario desconectado",
  google_disconnectedState: "No conectado",
  google_importGate: "Revisar eventos existentes",
  google_importGateHint: "Los eventos existentes del calendario deben importarse u omitirse antes de la primera sincronizaci\xF3n.",
  google_lastSync: "\xDAltima sincronizaci\xF3n",
  google_links: "Enlaces de Google Cloud",
  google_neverSynced: "Nunca sincronizado",
  google_openAudience: "Usuarios de prueba",
  google_openAuth: "Abrir p\xE1gina de autorizaci\xF3n",
  google_openCredentials: "Credenciales",
  google_openDocs: "Documentaci\xF3n de OAuth",
  google_openLibrary: "Habilitar Calendar API",
  google_saveClient: "Guardar cliente OAuth",
  google_saveToken: "Guardar token",
  google_scopes: "Permisos concedidos",
  google_startAuth: "Autorizar con Google",
  google_status: "Google Calendar",
  google_statusHint: "Integraci\xF3n de calendario opcional",
  google_stepAuth: "3. Autoriza: abre el enlace de Google y pega el c\xF3digo si es necesario",
  google_stepClient: "1. Crea un cliente OAuth de escritorio en Google Cloud y pega el JSON",
  google_stepToken: "O pega un google_token.json existente",
  google_submitCode: "Enviar c\xF3digo",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "A\xFAn no hay token",
  google_tokenPlaceholder: "Pega google_token.json o su contenido",
  google_tokenReady: "Token guardado",
  importAction: "Acci\xF3n",
  importAction_create: "Crear",
  importAction_link: "Vincular",
  importAction_skip: "Omitir",
  importApply: "Importar seleccionados",
  importConfidence_high: "Confianza alta",
  importConfidence_low: "Confianza baja",
  importConfidence_medium: "Confianza media",
  importDone: "Se importaron {count} elementos",
  importDuplicate: "Duplicado",
  importEmpty: "No se encontraron eventos del calendario para importar.",
  importHint: "Elige qu\xE9 eventos del calendario convertir en suscripciones.",
  importIncludeUnmarked: "Incluir eventos sin marcar",
  importMatched: "Coincide con uno existente",
  importOpen: "Importar del calendario",
  importSkip: "Omitir importaci\xF3n",
  importSource_legacy: "Plugin antiguo",
  importSource_managed: "Hermes",
  importSource_unmarked: "Sin marcar",
  importTitle: "Importar del calendario",
  insights: "An\xE1lisis",
  insightsHint: "costes anualizados y mezcla de monedas",
  keepLocal: "Conservar Hermes",
  keepRemote: "Conservar calendario",
  labels: {
    today: "hoy",
    tomorrow: "ma\xF1ana",
    days_overdue: {
      one: "{count} d\xEDa de retraso",
      other: "{count} d\xEDas de retraso",
      few: "{count} d\xEDas de retraso",
      many: "{count} d\xEDas de retraso"
    },
    days_in: {
      one: "dentro de {count} d\xEDa",
      other: "dentro de {count} d\xEDas",
      few: "dentro de {count} d\xEDas",
      many: "dentro de {count} d\xEDas"
    }
  },
  legacyBanner: "Se encontr\xF3 un archivo del plugin antiguo con {count} suscripciones.",
  legacyBannerTitle: "Suscripciones heredadas encontradas",
  legacyEmpty: "Nada que importar.",
  legacyHint: "Revisa las suscripciones del antiguo plugin personal antes de importarlas.",
  legacyImport: "Importar",
  legacyImported: "Se importaron {count} suscripciones",
  legacyOpen: "Revisar",
  legacyTitle: "Importar suscripciones heredadas",
  markPaid: "Marcar como pagado",
  markWholeMonth: "Marcar todo el mes como pagado",
  markedPaid: "Marcado como pagado",
  markedWhole: "Todo el mes marcado como pagado",
  monthCol: "Mes",
  monthHint: "mes seleccionado",
  monthTable: "Meses",
  monthTableHint: "pagado por adelantado frente a planificado",
  monthTotal: "Total del mes",
  nameHint: "Netflix",
  nextCharge: "Pr\xF3ximo cargo",
  noNextCharge: "sin pr\xF3ximo cargo",
  other: "Otros",
  pageTitle: "Suscripciones",
  paid: "Pagado",
  paidBadge: "pagado",
  paidCol: "Pagado",
  passed: "pasado",
  perDay: "Por d\xEDa",
  perMonth: "Por mes",
  perYear: "Por a\xF1o",
  perYearTotal: "al a\xF1o",
  planned: "Planificado",
  plannedCol: "Planificado",
  policy_ask: "Preguntarme",
  policy_autoSync: "Sincronizaci\xF3n autom\xE1tica",
  policy_conflict: "Pol\xEDtica de conflictos",
  policy_conflictHint: "Qu\xE9 hacer cuando ambos lados cambiaron el mismo campo",
  policy_local: "Gana Hermes",
  policy_remote: "Gana el calendario",
  policy_syncDebounceMs: "Retardo de sincronizaci\xF3n (ms)",
  policy_syncDebounceMsHint: "Retraso antes de sincronizar un cambio local",
  policy_syncOnChange: "Sincronizar al cambiar",
  policy_syncOnChangeHint: "Enviar autom\xE1ticamente las ediciones locales al calendario",
  refresh: "Actualizar",
  reminderOnly: "solo recordatorio",
  remove: "Eliminar",
  removeTitle: "\xBFEliminar suscripci\xF3n?",
  removed: "Suscripci\xF3n eliminada",
  retry: "Reintentar",
  save: "Guardar",
  saved: "Guardado",
  saving: "Guardando\u2026",
  search: "Buscar suscripciones",
  settings_auto: "Autom\xE1tico (seg\xFAn el idioma)",
  settings_baseCurrency: "Moneda base",
  settings_baseCurrencyHint: "Se usa para los totales combinados convertidos",
  settings_chatButton: "Mostrar bot\xF3n del compositor",
  settings_clearRates: "Borrar cach\xE9 de tipos de cambio",
  settings_convert: "Convertir totales",
  settings_convertHint: "Mostrar un total combinado en la moneda base",
  settings_dataPath: "Carpeta de datos del plugin",
  settings_defaultTab: "Pesta\xF1a predeterminada",
  settings_export: "Exportar datos",
  settings_exportHint: "Descargar suscripciones como JSON o CSV",
  settings_horizonDays: "Horizonte pr\xF3ximo",
  settings_legacy: "Archivo heredado",
  settings_legacyFound: "Se encontraron {count} entradas del plugin antiguo",
  settings_legacyImport: "Revisar e importar",
  settings_legacyNone: "No se encontr\xF3 ning\xFAn archivo de suscripciones antiguo",
  settings_legacyPlugin: "Plugin antiguo a\xFAn instalado",
  settings_paths: "Rutas",
  settings_rates: "Tipos de cambio",
  settings_ratesCleared: "Cach\xE9 de tipos de cambio borrada",
  settings_ratesHint: "En cach\xE9 durante 12 horas desde open.er-api.com",
  settings_remindDays: "D\xEDas de aviso predeterminados",
  settings_remindDaysHint: "Se usa para nuevas suscripciones",
  settings_saveFailed: "No se pudo guardar la configuraci\xF3n",
  settings_saved: "Guardado",
  settings_saving: "Guardando\u2026",
  sortBy: "Ordenar por",
  statFrozen: "Congelado al a\xF1o",
  statMonth: "Este mes",
  statOneOff: "Pagos \xFAnicos",
  statPaidAhead: "Pagado por adelantado",
  statPlanned: "Planificado",
  statRemaining: "Restante este mes",
  statYear: "Recurrente al a\xF1o",
  statYearAll: "Total del a\xF1o",
  statYearRecurring: "Recurrente al a\xF1o",
  structure: "Estructura del gasto",
  structureHint: "coste anual por categor\xEDa",
  sync: "Sincronizar calendario",
  syncCancel: "Cancelar sincronizaci\xF3n",
  syncCreated: "Creados",
  syncDeleted: "Eliminados",
  syncDone: "Sincronizaci\xF3n finalizada",
  syncHint: "Enviar cambios locales y recibir ediciones del calendario",
  syncPhase: "Fase",
  syncPulled: "Recibidos",
  syncRunning: "Sincronizaci\xF3n en curso\u2026",
  syncStarted: "Sincronizaci\xF3n del calendario iniciada",
  syncTitle: "Sincronizaci\xF3n del calendario",
  syncUpdated: "Actualizados",
  tabAll: "Todas las suscripciones",
  tabMonth: "Mes",
  tabOverview: "Resumen",
  tabUpcoming: "Pr\xF3ximos",
  tabYear: "A\xF1o",
  thisMonthHint: "mes actual",
  timeline: "Pagos por mes",
  timelineHint: "pr\xF3ximos 12 meses, en verde lo pagado por adelantado",
  top: "M\xE1s caros al a\xF1o",
  topHint: "5 principales por coste anual",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Descongelar",
  unfrozenDone: "La suscripci\xF3n vuelve a estar activa",
  unmarkPaid: "Quitar marca de pagado",
  unmarkWholeMonth: "Quitar todo el mes",
  unmarkedPaid: "Marca de pagado eliminada",
  unmarkedWhole: "Marcas del mes eliminadas",
  upcoming: "Pr\xF3ximos cargos",
  updated: "actualizado",
  welcomeBody: "A\xF1ade tu primera suscripci\xF3n o conecta un calendario en Configuraci\xF3n.",
  welcomeTitle: "Bienvenido a Suscripciones",
  yearAllHint: "recurrentes + pagos \xFAnicos en 12 meses",
  nav: {
    subscriptions: "Suscripciones"
  },
  palette: {
    open: "Suscripciones: abrir p\xE1gina",
    month: "Suscripciones: este mes",
    upcoming: "Suscripciones: pr\xF3ximos cargos",
    year: "Suscripciones: a\xF1o y gr\xE1ficos",
    sync: "Suscripciones: sincronizar calendario",
    settings: "Suscripciones: configuraci\xF3n"
  },
  composer: {
    subscriptions: "Suscripciones"
  },
  openPage: "Abrir suscripciones",
  openPageTip: "Abrir la p\xE1gina de Suscripciones",
  filterAll: "Todos",
  filterRecurring: "Recurrentes",
  filterOneOff: "\xDAnicos",
  filterPaid: "Pagados",
  filterFrozen: "Congeladas",
  sortDate: "Pr\xF3ximo cargo",
  sortYear: "Coste anual",
  sortAmount: "Importe",
  sortName: "Nombre",
  ratesIncomplete: "No se pudieron convertir algunas monedas; se muestran los totales por moneda."
};

// locales/fr.json
var fr_default = {
  meta: {
    name: "Abonnements"
  },
  errors: {
    bad_request: "La requ\xEAte n'est pas valide.",
    subscription_not_found: "Cet abonnement est introuvable.",
    not_found: "Introuvable.",
    validation_error: "Certains champs ne sont pas valides.",
    invalid_name: "Un nom d'abonnement est requis.",
    invalid_amount: "Le montant doit \xEAtre un nombre positif ou nul.",
    invalid_currency: "La devise doit \xEAtre un code ISO \xE0 3 lettres.",
    invalid_period: "Choisissez une p\xE9riode prise en charge.",
    invalid_day: "Le jour du mois doit \xEAtre compris entre 1 et 31.",
    invalid_month: "Le mois doit \xEAtre compris entre 1 et 12.",
    invalid_weekday: "Le jour de la semaine doit \xEAtre compris entre lundi et dimanche.",
    invalid_date: "La date doit \xEAtre une date valide au format YYYY-MM-DD.",
    invalid_remind_days: "Les jours de rappel doivent \xEAtre des nombres entiers compris entre 0 et 30.",
    storage_corrupt: "Impossible de lire les donn\xE9es enregistr\xE9es.",
    fx_unavailable: "Les taux de change sont indisponibles pour le moment.",
    legacy_not_found: "Aucun ancien fichier d'abonnements n'a \xE9t\xE9 trouv\xE9.",
    legacy_corrupt: "Impossible de lire l'ancien fichier d'abonnements.",
    google_not_configured: "Google Calendar n'est pas connect\xE9.",
    google_no_client: "Les identifiants du client OAuth Google sont manquants.",
    google_needs_auth: "L'autorisation Google est requise.",
    google_auth_expired: "L'autorisation Google a expir\xE9. Reconnectez le calendrier.",
    google_auth_failed: "L'autorisation Google a \xE9chou\xE9.",
    google_bad_client: "Ce n'est pas un JSON de client OAuth Google valide.",
    google_bad_token: "Ce n'est pas un JSON de jeton Google valide.",
    google_token_missing_client: "Le jeton n\xE9cessite l'id et le secret du client OAuth correspondant.",
    google_scope_missing: "L'autorisation Google Calendar est manquante. Reconnectez le calendrier.",
    google_rate_limited: "Google nous a demand\xE9 de ralentir. R\xE9essayez dans un instant.",
    google_unavailable: "Google Calendar est indisponible pour le moment.",
    google_bad_response: "Google a renvoy\xE9 une r\xE9ponse inattendue.",
    calendar_not_found: "Ce calendrier est introuvable.",
    calendar_no_access: "Aucun acc\xE8s au calendrier s\xE9lectionn\xE9.",
    event_not_found: "Cet \xE9v\xE9nement du calendrier est introuvable.",
    sync_in_progress: "Une synchronisation est d\xE9j\xE0 en cours.",
    sync_cancelled: "La synchronisation a \xE9t\xE9 annul\xE9e.",
    import_review_required: "V\xE9rifiez les \xE9v\xE9nements existants du calendrier avant de synchroniser.",
    conflict_not_found: "Ce conflit n'existe plus.",
    conflict_stale: "Le conflit a chang\xE9 depuis son chargement. V\xE9rifiez les valeurs mises \xE0 jour.",
    network_error: "Impossible de joindre le serveur. V\xE9rifiez votre connexion et r\xE9essayez.",
    response_too_large: "La r\xE9ponse \xE9tait trop volumineuse.",
    unknown: "Une erreur s'est produite."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D n'a pas de montant.",
    legacy_skipped_entry: "L'entr\xE9e {index} a \xE9t\xE9 ignor\xE9e.",
    reminder_unsupported: "Certains jours de rappel ne peuvent pas \xEAtre enregistr\xE9s dans Google Agenda pour \xAB {name} \xBB.",
    duplicate_event: "\xC9v\xE9nement de calendrier en double ignor\xE9 ({subscriptionId})."
  },
  periods: {
    monthly: "mensuel",
    quarterly: "trimestriel",
    yearly: "annuel",
    weekly: "hebdomadaire",
    once: "unique"
  },
  periods_short: {
    monthly: "mois",
    quarterly: "trim",
    yearly: "an",
    weekly: "sem",
    once: "unique"
  },
  months: {
    "1": "Janvier",
    "2": "F\xE9vrier",
    "3": "Mars",
    "4": "Avril",
    "5": "Mai",
    "6": "Juin",
    "7": "Juillet",
    "8": "Ao\xFBt",
    "9": "Septembre",
    "10": "Octobre",
    "11": "Novembre",
    "12": "D\xE9cembre"
  },
  chat: {
    summary: "Abonnements \xB7 {date}\nCe mois-ci : {month_total}\nCette ann\xE9e (r\xE9currents) : {year_total}",
    not_configured: "Aucun abonnement pour l'instant.",
    status_ok: "Abonnements : {count}\nGel\xE9s : {frozen}\nCalendrier : {calendar}\nDerni\xE8re synchronisation : {last_sync}",
    status_sync: "Synchronisation : {phase}{detail}",
    upcoming_header: "Prochains d\xE9bits",
    month_header: "D\xE9bits de {month}",
    year_line: "Cette ann\xE9e (r\xE9currents) : {total}",
    rate_line: "Taux : {date} \xB7 {base} ({source})",
    empty: "Aucun abonnement ne correspond.",
    more: "+{count} de plus",
    lang_set: "Langue du chat d\xE9finie sur {locale}.",
    lang_unsupported: "{locale} n'est pas une langue prise en charge.",
    search_header: "Correspondances",
    sync_started: "Synchronisation du calendrier lanc\xE9e.",
    sync_none: "Aucun calendrier n'est connect\xE9.",
    conflicts: "Conflits ouverts : {count}"
  },
  about_dataPath: "Dossier des donn\xE9es",
  about_diagnosticsHint: "Diagnostic (sans secrets)",
  about_license: "Licence",
  about_openRepository: "Ouvrir le d\xE9p\xF4t",
  about_outbound: "H\xF4tes de sortie",
  about_outboundHosts: "open.er-api.com (taux de change), API Google Calendar (uniquement apr\xE8s connexion)",
  about_repository: "D\xE9p\xF4t",
  about_version: "Version",
  add: "Ajouter un abonnement",
  addTitle: "Nouvel abonnement",
  added: "Abonnement ajout\xE9",
  allSubs: "Tous les abonnements",
  appLoading: "Chargement\u2026",
  autoSync_6h: "Toutes les 6 heures",
  autoSync_daily: "Quotidienne",
  autoSync_off: "D\xE9sactiv\xE9e",
  autoSync_weekly: "Hebdomadaire",
  backToOverview: "Retour \xE0 la vue d'ensemble",
  calendar_create: "Cr\xE9er un calendrier",
  calendar_createHint: "Un calendrier d\xE9di\xE9 s\xE9pare les \xE9v\xE9nements d'abonnement (fuseau horaire {timeZone}).",
  calendar_createPlaceholder: "Abonnements",
  calendar_none: "Aucun calendrier s\xE9lectionn\xE9",
  calendar_select: "Utiliser ce calendrier",
  calendar_selected: "S\xE9lectionn\xE9",
  calendar_switchLeave: "Laisser les anciens \xE9v\xE9nements",
  calendar_switchMove: "D\xE9placer les \xE9v\xE9nements Hermes",
  calendar_switchPrompt: "O\xF9 doivent aller les \xE9v\xE9nements Hermes ?",
  calendar_title: "Calendrier",
  cancel: "Annuler",
  categoryHint: "facultatif : logiciel, divertissement\u2026",
  clickMonth: "cliquez sur une barre pour voir les d\xE9tails",
  close: "Fermer",
  conflictApply: "Appliquer",
  conflictDestructiveConfirm: "Cela modifie des donn\xE9es locales ou distantes. Continuer ?",
  conflictDestructiveTitle: "Confirmer la r\xE9solution",
  conflictKind_field_conflict: "Conflit de champ",
  conflictKind_local_deleted_remote_changed: "Supprim\xE9 localement, modifi\xE9 dans le calendrier",
  conflictKind_orphan_event: "\xC9v\xE9nement dans le calendrier sans abonnement",
  conflictKind_remote_deleted: "Supprim\xE9 dans le calendrier",
  conflictKind_unparseable_event: "\xC9v\xE9nement de calendrier illisible",
  conflictLocal: "Hermes",
  conflictRemote: "Calendrier",
  conflictStaleNotice: "Le conflit a chang\xE9 depuis son chargement. V\xE9rifiez les valeurs actualis\xE9es.",
  conflict_action_apply: "Appliquer",
  conflict_action_delete_local: "Supprimer l'abonnement local",
  conflict_action_delete_remote: "Supprimer l'\xE9v\xE9nement du calendrier",
  conflict_action_ignore: "Ignorer l'\xE9v\xE9nement",
  conflict_action_import: "Importer comme abonnement",
  conflict_action_recreate: "Recr\xE9er l'\xE9v\xE9nement du calendrier",
  conflict_action_restore: "Restaurer l'abonnement",
  conflict_action_rewrite: "R\xE9\xE9crire l'\xE9v\xE9nement depuis Hermes",
  conflictsEmpty: "Aucun conflit ouvert.",
  conflictsHint: "Choisissez ce qu'il faut conserver pour chaque diff\xE9rence.",
  conflictsTitle: "Conflits",
  copied: "Copi\xE9",
  copyFailed: "Impossible de copier",
  copySummary: "Copier le r\xE9sum\xE9",
  copySummaryHint: "Copier un r\xE9sum\xE9 texte des totaux et des prochains d\xE9bits",
  countCol: "Nombre",
  create: "Cr\xE9er",
  currencyShare: "R\xE9partition par devise",
  daysShort: "jours",
  edit: "Modifier",
  editHint: "Montant, \xE9ch\xE9ance et rappels.",
  editTitle: "Modifier l'abonnement",
  empty: "Rien ici",
  emptyHint: "Aucun r\xE9sultat pour ce filtre.",
  emptyHorizonHint: "Aucun d\xE9bit sur cet horizon \u2014 essayez une p\xE9riode plus longue.",
  emptyMonthHint: "Aucun d\xE9bit ce mois-ci.",
  errorTitle: "Impossible de charger les abonnements",
  fieldAmount: "Montant",
  fieldCategory: "Cat\xE9gorie",
  fieldCurrency: "Devise",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Jour de pr\xE9l\xE8vement",
  fieldFrozen: "Gel\xE9",
  fieldFrozenHint: "reste dans la liste mais est exclu des totaux et du calendrier",
  fieldMonth: "Mois",
  fieldName: "Nom",
  fieldNote: "Note",
  fieldPeriod: "P\xE9riode",
  fieldRemind: "Me rappeler avant (jours)",
  fieldWeekday: "Jour de la semaine",
  fields: {
    amount: "Montant",
    currency: "Devise",
    date: "Date",
    day: "Jour",
    month: "Mois",
    name: "Nom",
    note: "Note",
    period: "P\xE9riode",
    remind_days: "Rappels",
    weekday: "Jour de la semaine"
  },
  freeze: "Geler",
  frozenBadge: "gel\xE9",
  frozenDone: "Abonnement gel\xE9",
  frozenHint: "Exclu des totaux, des prochains d\xE9bits et du calendrier",
  frozenPanel: "Abonnements gel\xE9s",
  frozenSince: "Gel\xE9 depuis",
  googleState_error: "Erreur",
  googleState_expired: "Autorisation expir\xE9e",
  googleState_needs_auth: "Autorisation requise",
  googleState_no_client: "Client OAuth requis",
  googleState_not_configured: "Non connect\xE9",
  googleState_ready: "Connect\xE9",
  google_authDone: "Autorisation termin\xE9e",
  google_authPending: "En attente de l'autorisation Google\u2026",
  google_cancelAuth: "Annuler l'autorisation",
  google_client: "Client OAuth",
  google_clientId: "ID client",
  google_clientMissing: "Cr\xE9ez un client OAuth Desktop dans Google Cloud et collez son JSON ici.",
  google_clientPlaceholder: "Collez le JSON du client OAuth t\xE9l\xE9charg\xE9",
  google_clientReady: "Client OAuth enregistr\xE9",
  google_codePlaceholder: "Code d'autorisation ou URL de redirection",
  google_connected: "Connect\xE9",
  google_disconnect: "D\xE9connecter le calendrier",
  google_disconnectConfirm: "D\xE9connecter Google Calendar de ce plugin ?",
  google_disconnectHint: "Les abonnements locaux sont conserv\xE9s ; le calendrier cesse de se synchroniser.",
  google_disconnectRemoveEvents: "Supprimer les \xE9v\xE9nements cr\xE9\xE9s par Hermes",
  google_disconnectRevoke: "R\xE9voquer le jeton Google",
  google_disconnectTitle: "D\xE9connecter le calendrier",
  google_disconnected: "Calendrier d\xE9connect\xE9",
  google_disconnectedState: "Non connect\xE9",
  google_importGate: "V\xE9rifier les \xE9v\xE9nements existants",
  google_importGateHint: "Les \xE9v\xE9nements existants du calendrier doivent \xEAtre import\xE9s ou ignor\xE9s avant la premi\xE8re synchronisation.",
  google_lastSync: "Derni\xE8re synchronisation",
  google_links: "Liens Google Cloud",
  google_neverSynced: "Jamais synchronis\xE9",
  google_openAudience: "Utilisateurs de test",
  google_openAuth: "Ouvrir la page d'autorisation",
  google_openCredentials: "Identifiants",
  google_openDocs: "Documentation OAuth",
  google_openLibrary: "Activer l'API Calendar",
  google_saveClient: "Enregistrer le client OAuth",
  google_saveToken: "Enregistrer le jeton",
  google_scopes: "Port\xE9es accord\xE9es",
  google_startAuth: "Autoriser avec Google",
  google_status: "Google Calendar",
  google_statusHint: "Int\xE9gration calendrier facultative",
  google_stepAuth: "3. Autorisez : ouvrez le lien Google et collez le code si n\xE9cessaire",
  google_stepClient: "1. Cr\xE9ez un client OAuth Desktop dans Google Cloud et collez le JSON",
  google_stepToken: "Ou collez un google_token.json existant",
  google_submitCode: "Envoyer le code",
  google_title: "Google Calendar",
  google_token: "Jeton",
  google_tokenMissing: "Aucun jeton pour l'instant",
  google_tokenPlaceholder: "Collez google_token.json ou son contenu",
  google_tokenReady: "Jeton enregistr\xE9",
  importAction: "Action",
  importAction_create: "Cr\xE9er",
  importAction_link: "Lier",
  importAction_skip: "Ignorer",
  importApply: "Importer la s\xE9lection",
  importConfidence_high: "Confiance \xE9lev\xE9e",
  importConfidence_low: "Confiance faible",
  importConfidence_medium: "Confiance moyenne",
  importDone: "{count} \xE9l\xE9ments import\xE9s",
  importDuplicate: "Doublon",
  importEmpty: "Aucun \xE9v\xE9nement de calendrier trouv\xE9 \xE0 importer.",
  importHint: "Choisissez les \xE9v\xE9nements du calendrier \xE0 transformer en abonnements.",
  importIncludeUnmarked: "Inclure les \xE9v\xE9nements non marqu\xE9s",
  importMatched: "Correspond \xE0 un \xE9l\xE9ment existant",
  importOpen: "Importer depuis le calendrier",
  importSkip: "Ignorer l'importation",
  importSource_legacy: "Ancien plugin",
  importSource_managed: "Hermes",
  importSource_unmarked: "Non marqu\xE9",
  importTitle: "Importer depuis le calendrier",
  insights: "Analyses",
  insightsHint: "co\xFBts annualis\xE9s et r\xE9partition des devises",
  keepLocal: "Garder Hermes",
  keepRemote: "Garder le calendrier",
  labels: {
    today: "aujourd'hui",
    tomorrow: "demain",
    days_overdue: {
      one: "{count} jour de retard",
      other: "{count} jours de retard",
      few: "{count} jours de retard",
      many: "{count} jours de retard"
    },
    days_in: {
      one: "dans {count} jour",
      other: "dans {count} jours",
      few: "dans {count} jours",
      many: "dans {count} jours"
    }
  },
  legacyBanner: "Ancien fichier du plugin trouv\xE9 avec {count} abonnements.",
  legacyBannerTitle: "Abonnements h\xE9rit\xE9s trouv\xE9s",
  legacyEmpty: "Rien \xE0 importer.",
  legacyHint: "V\xE9rifiez les abonnements de l'ancien plugin personnel avant de les importer.",
  legacyImport: "Importer",
  legacyImported: "{count} abonnements import\xE9s",
  legacyOpen: "V\xE9rifier",
  legacyTitle: "Importer les abonnements h\xE9rit\xE9s",
  markPaid: "Marquer comme pay\xE9",
  markWholeMonth: "Marquer tout le mois comme pay\xE9",
  markedPaid: "Marqu\xE9 comme pay\xE9",
  markedWhole: "Mois entier marqu\xE9 comme pay\xE9",
  monthCol: "Mois",
  monthHint: "mois s\xE9lectionn\xE9",
  monthTable: "Mois",
  monthTableHint: "pay\xE9 d'avance vs pr\xE9vu",
  monthTotal: "Total du mois",
  nameHint: "Netflix",
  nextCharge: "Prochain d\xE9bit",
  noNextCharge: "aucun prochain d\xE9bit",
  other: "Autre",
  pageTitle: "Abonnements",
  paid: "Pay\xE9",
  paidBadge: "pay\xE9",
  paidCol: "Pay\xE9",
  passed: "pass\xE9",
  perDay: "Par jour",
  perMonth: "Par mois",
  perYear: "Par an",
  perYearTotal: "par an",
  planned: "Pr\xE9vu",
  plannedCol: "Pr\xE9vu",
  policy_ask: "Me demander",
  policy_autoSync: "Synchronisation auto",
  policy_conflict: "Politique de conflit",
  policy_conflictHint: "Que faire lorsque les deux c\xF4t\xE9s ont modifi\xE9 le m\xEAme champ",
  policy_local: "Hermes gagne",
  policy_remote: "Le calendrier gagne",
  policy_syncDebounceMs: "D\xE9lai de synchronisation (ms)",
  policy_syncDebounceMsHint: "D\xE9lai avant de synchroniser une modification locale",
  policy_syncOnChange: "Synchroniser \xE0 la modification",
  policy_syncOnChangeHint: "Envoyer automatiquement les modifications locales au calendrier",
  refresh: "Actualiser",
  reminderOnly: "rappel uniquement",
  remove: "Supprimer",
  removeTitle: "Supprimer l'abonnement ?",
  removed: "Abonnement supprim\xE9",
  retry: "R\xE9essayer",
  save: "Enregistrer",
  saved: "Enregistr\xE9",
  saving: "Enregistrement\u2026",
  search: "Rechercher des abonnements",
  settings_auto: "Automatique (selon la langue)",
  settings_baseCurrency: "Devise de base",
  settings_baseCurrencyHint: "Utilis\xE9e pour les totaux combin\xE9s convertis",
  settings_chatButton: "Afficher le bouton du compositeur",
  settings_clearRates: "Vider le cache des taux",
  settings_convert: "Convertir les totaux",
  settings_convertHint: "Afficher un total combin\xE9 dans la devise de base",
  settings_dataPath: "Dossier de donn\xE9es du plugin",
  settings_defaultTab: "Onglet par d\xE9faut",
  settings_export: "Exporter les donn\xE9es",
  settings_exportHint: "T\xE9l\xE9charger les abonnements en JSON ou CSV",
  settings_horizonDays: "Horizon \xE0 venir",
  settings_legacy: "Fichier h\xE9rit\xE9",
  settings_legacyFound: "{count} entr\xE9es trouv\xE9es dans l'ancien plugin",
  settings_legacyImport: "V\xE9rifier et importer",
  settings_legacyNone: "Aucun ancien fichier d'abonnements trouv\xE9",
  settings_legacyPlugin: "Ancien plugin toujours install\xE9",
  settings_paths: "Chemins",
  settings_rates: "Taux de change",
  settings_ratesCleared: "Cache des taux vid\xE9",
  settings_ratesHint: "En cache pendant 12 heures depuis open.er-api.com",
  settings_remindDays: "Jours de rappel par d\xE9faut",
  settings_remindDaysHint: "Utilis\xE9s pour les nouveaux abonnements",
  settings_saveFailed: "Impossible d'enregistrer les param\xE8tres",
  settings_saved: "Enregistr\xE9",
  settings_saving: "Enregistrement\u2026",
  sortBy: "Trier par",
  statFrozen: "Gel\xE9 par an",
  statMonth: "Ce mois-ci",
  statOneOff: "Paiements uniques",
  statPaidAhead: "Pay\xE9 d'avance",
  statPlanned: "Pr\xE9vu",
  statRemaining: "Restant ce mois-ci",
  statYear: "R\xE9current par an",
  statYearAll: "Total de l'ann\xE9e",
  statYearRecurring: "R\xE9current par an",
  structure: "Structure des d\xE9penses",
  structureHint: "co\xFBt annuel par cat\xE9gorie",
  sync: "Synchroniser le calendrier",
  syncCancel: "Annuler la synchronisation",
  syncCreated: "Cr\xE9\xE9s",
  syncDeleted: "Supprim\xE9s",
  syncDone: "Synchronisation termin\xE9e",
  syncHint: "Envoyer les modifications locales et r\xE9cup\xE9rer les modifications du calendrier",
  syncPhase: "Phase",
  syncPulled: "R\xE9cup\xE9r\xE9s",
  syncRunning: "Synchronisation en cours\u2026",
  syncStarted: "Synchronisation du calendrier lanc\xE9e",
  syncTitle: "Synchronisation du calendrier",
  syncUpdated: "Mis \xE0 jour",
  tabAll: "Tous les abonnements",
  tabMonth: "Mois",
  tabOverview: "Vue d'ensemble",
  tabUpcoming: "\xC0 venir",
  tabYear: "Ann\xE9e",
  thisMonthHint: "mois en cours",
  timeline: "Paiements par mois",
  timelineHint: "12 prochains mois, en vert ce qui est pay\xE9 d'avance",
  top: "Les plus co\xFBteux par an",
  topHint: "top 5 par co\xFBt annuel",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "D\xE9geler",
  unfrozenDone: "L'abonnement est de nouveau actif",
  unmarkPaid: "Effacer la marque pay\xE9",
  unmarkWholeMonth: "Effacer tout le mois",
  unmarkedPaid: "Marque pay\xE9 effac\xE9e",
  unmarkedWhole: "Marques du mois effac\xE9es",
  upcoming: "Prochains d\xE9bits",
  updated: "mis \xE0 jour",
  welcomeBody: "Ajoutez votre premier abonnement ou connectez un calendrier dans les Param\xE8tres.",
  welcomeTitle: "Bienvenue dans Abonnements",
  yearAllHint: "r\xE9currents + paiements uniques sur 12 mois",
  nav: {
    subscriptions: "Abonnements"
  },
  palette: {
    open: "Abonnements : ouvrir la page",
    month: "Abonnements : ce mois-ci",
    upcoming: "Abonnements : prochains d\xE9bits",
    year: "Abonnements : ann\xE9e et graphiques",
    sync: "Abonnements : synchroniser le calendrier",
    settings: "Abonnements : param\xE8tres"
  },
  composer: {
    subscriptions: "Abonnements"
  },
  openPage: "Ouvrir les abonnements",
  openPageTip: "Ouvrir la page Abonnements",
  filterAll: "Tous",
  filterRecurring: "R\xE9currents",
  filterOneOff: "Uniques",
  filterPaid: "Pay\xE9s",
  filterFrozen: "Gel\xE9s",
  sortDate: "Prochain d\xE9bit",
  sortYear: "Co\xFBt annuel",
  sortAmount: "Montant",
  sortName: "Nom",
  ratesIncomplete: "Certaines devises n\u2019ont pas pu \xEAtre converties \u2014 les totaux par devise sont affich\xE9s."
};

// locales/it.json
var it_default = {
  meta: {
    name: "Abbonamenti"
  },
  errors: {
    bad_request: "La richiesta non \xE8 valida.",
    subscription_not_found: "Quell'abbonamento non \xE8 stato trovato.",
    not_found: "Non trovato.",
    validation_error: "Alcuni campi non sono validi.",
    invalid_name: "\xC8 richiesto un nome per l'abbonamento.",
    invalid_amount: "L'importo deve essere un numero non negativo.",
    invalid_currency: "La valuta deve essere un codice ISO di 3 lettere.",
    invalid_period: "Scegli un periodo supportato.",
    invalid_day: "Il giorno del mese deve essere compreso tra 1 e 31.",
    invalid_month: "Il mese deve essere compreso tra 1 e 12.",
    invalid_weekday: "Il giorno della settimana deve essere compreso tra luned\xEC e domenica.",
    invalid_date: "La data deve essere una data valida nel formato YYYY-MM-DD.",
    invalid_remind_days: "I giorni di promemoria devono essere numeri interi compresi tra 0 e 30.",
    storage_corrupt: "Impossibile leggere i dati archiviati.",
    fx_unavailable: "I tassi di cambio non sono disponibili al momento.",
    legacy_not_found: "Nessun file degli abbonamenti precedenti trovato.",
    legacy_corrupt: "Impossibile leggere il file degli abbonamenti precedenti.",
    google_not_configured: "Google Calendar non \xE8 connesso.",
    google_no_client: "Mancano le credenziali del client OAuth di Google.",
    google_needs_auth: "\xC8 necessaria l'autorizzazione di Google.",
    google_auth_expired: "L'autorizzazione di Google \xE8 scaduta. Riconnetti il calendario.",
    google_auth_failed: "Autorizzazione di Google non riuscita.",
    google_bad_client: "Questo non \xE8 un JSON valido per un client OAuth di Google.",
    google_bad_token: "Questo non \xE8 un JSON valido per un token di Google.",
    google_token_missing_client: "Il token richiede l'id e il segreto del client OAuth corrispondente.",
    google_scope_missing: "Manca l'autorizzazione di Google Calendar. Riconnetti il calendario.",
    google_rate_limited: "Google ci ha chiesto di rallentare. Riprova tra poco.",
    google_unavailable: "Google Calendar non \xE8 disponibile al momento.",
    google_bad_response: "Google ha restituito una risposta inattesa.",
    calendar_not_found: "Quel calendario non \xE8 stato trovato.",
    calendar_no_access: "Nessun accesso al calendario selezionato.",
    event_not_found: "Quell'evento del calendario non \xE8 stato trovato.",
    sync_in_progress: "Una sincronizzazione \xE8 gi\xE0 in corso.",
    sync_cancelled: "La sincronizzazione \xE8 stata annullata.",
    import_review_required: "Controlla gli eventi esistenti del calendario prima di sincronizzare.",
    conflict_not_found: "Quel conflitto non esiste pi\xF9.",
    conflict_stale: "Il conflitto \xE8 cambiato da quando \xE8 stato caricato. Controlla i valori aggiornati.",
    network_error: "Impossibile raggiungere il server. Controlla la connessione e riprova.",
    response_too_large: "La risposta era troppo grande.",
    unknown: "Qualcosa \xE8 andato storto."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D non ha un importo.",
    legacy_skipped_entry: "La voce {index} \xE8 stata ignorata.",
    reminder_unsupported: "Alcuni giorni di promemoria non possono essere salvati in Google Calendar per \xAB{name}\xBB.",
    duplicate_event: "Evento di calendario duplicato ignorato ({subscriptionId})."
  },
  periods: {
    monthly: "mensile",
    quarterly: "trimestrale",
    yearly: "annuale",
    weekly: "settimanale",
    once: "una tantum"
  },
  periods_short: {
    monthly: "mese",
    quarterly: "trim",
    yearly: "anno",
    weekly: "sett",
    once: "una tantum"
  },
  months: {
    "1": "Gennaio",
    "2": "Febbraio",
    "3": "Marzo",
    "4": "Aprile",
    "5": "Maggio",
    "6": "Giugno",
    "7": "Luglio",
    "8": "Agosto",
    "9": "Settembre",
    "10": "Ottobre",
    "11": "Novembre",
    "12": "Dicembre"
  },
  chat: {
    summary: "Abbonamenti \xB7 {date}\nQuesto mese: {month_total}\nQuest'anno (ricorrenti): {year_total}",
    not_configured: "Ancora nessun abbonamento.",
    status_ok: "Abbonamenti: {count}\nCongelati: {frozen}\nCalendario: {calendar}\nUltima sincronizzazione: {last_sync}",
    status_sync: "Sincronizzazione: {phase}{detail}",
    upcoming_header: "Prossimi addebiti",
    month_header: "Addebiti di {month}",
    year_line: "Quest'anno (ricorrenti): {total}",
    rate_line: "Tasso: {date} \xB7 {base} ({source})",
    empty: "Nessun abbonamento corrispondente.",
    more: "+{count} altri",
    lang_set: "Lingua della chat impostata su {locale}.",
    lang_unsupported: "{locale} non \xE8 una lingua supportata.",
    search_header: "Corrispondenze",
    sync_started: "Sincronizzazione del calendario avviata.",
    sync_none: "Nessun calendario \xE8 connesso.",
    conflicts: "Conflitti aperti: {count}"
  },
  about_dataPath: "Cartella dei dati",
  about_diagnosticsHint: "Diagnostica (senza segreti)",
  about_license: "Licenza",
  about_openRepository: "Apri repository",
  about_outbound: "Host in uscita",
  about_outboundHosts: "open.er-api.com (tassi di cambio), API di Google Calendar (solo dopo la connessione)",
  about_repository: "Repository",
  about_version: "Versione",
  add: "Aggiungi abbonamento",
  addTitle: "Nuovo abbonamento",
  added: "Abbonamento aggiunto",
  allSubs: "Tutti gli abbonamenti",
  appLoading: "Caricamento\u2026",
  autoSync_6h: "Ogni 6 ore",
  autoSync_daily: "Giornaliera",
  autoSync_off: "Disattivata",
  autoSync_weekly: "Settimanale",
  backToOverview: "Torna alla panoramica",
  calendar_create: "Crea un calendario",
  calendar_createHint: "Un calendario dedicato mantiene separati gli eventi degli abbonamenti (fuso orario {timeZone}).",
  calendar_createPlaceholder: "Abbonamenti",
  calendar_none: "Nessun calendario selezionato",
  calendar_select: "Usa questo calendario",
  calendar_selected: "Selezionato",
  calendar_switchLeave: "Lascia gli eventi precedenti",
  calendar_switchMove: "Sposta gli eventi di Hermes",
  calendar_switchPrompt: "Dove devono andare gli eventi di Hermes?",
  calendar_title: "Calendario",
  cancel: "Annulla",
  categoryHint: "facoltativo: software, intrattenimento\u2026",
  clickMonth: "fai clic su una barra per i dettagli",
  close: "Chiudi",
  conflictApply: "Applica",
  conflictDestructiveConfirm: "Questo modifica dati locali o remoti. Continuare?",
  conflictDestructiveTitle: "Conferma risoluzione",
  conflictKind_field_conflict: "Conflitto di campo",
  conflictKind_local_deleted_remote_changed: "Eliminato localmente, modificato nel calendario",
  conflictKind_orphan_event: "Evento nel calendario senza abbonamento",
  conflictKind_remote_deleted: "Eliminato nel calendario",
  conflictKind_unparseable_event: "Evento del calendario illeggibile",
  conflictLocal: "Hermes",
  conflictRemote: "Calendario",
  conflictStaleNotice: "Il conflitto \xE8 cambiato da quando \xE8 stato caricato. Controlla i valori aggiornati.",
  conflict_action_apply: "Applica",
  conflict_action_delete_local: "Elimina abbonamento locale",
  conflict_action_delete_remote: "Elimina evento dal calendario",
  conflict_action_ignore: "Ignora evento",
  conflict_action_import: "Importa come abbonamento",
  conflict_action_recreate: "Ricrea evento nel calendario",
  conflict_action_restore: "Ripristina abbonamento",
  conflict_action_rewrite: "Riscrivi evento da Hermes",
  conflictsEmpty: "Nessun conflitto aperto.",
  conflictsHint: "Scegli cosa mantenere per ogni differenza.",
  conflictsTitle: "Conflitti",
  copied: "Copiato",
  copyFailed: "Impossibile copiare",
  copySummary: "Copia riepilogo",
  copySummaryHint: "Copia un riepilogo testuale di totali e prossimi addebiti",
  countCol: "Quantit\xE0",
  create: "Crea",
  currencyShare: "Quote per valuta",
  daysShort: "giorni",
  edit: "Modifica",
  editHint: "Importo, pianificazione e promemoria.",
  editTitle: "Modifica abbonamento",
  empty: "Niente qui",
  emptyHint: "Nessun risultato per questo filtro.",
  emptyHorizonHint: "Nessun addebito in questo orizzonte: prova un intervallo pi\xF9 ampio.",
  emptyMonthHint: "Nessun addebito in questo mese.",
  errorTitle: "Impossibile caricare gli abbonamenti",
  fieldAmount: "Importo",
  fieldCategory: "Categoria",
  fieldCurrency: "Valuta",
  fieldDate: "Data (YYYY-MM-DD)",
  fieldDay: "Giorno di addebito",
  fieldFrozen: "Congelato",
  fieldFrozenHint: "rimane nell'elenco ma \xE8 escluso dai totali e dal calendario",
  fieldMonth: "Mese",
  fieldName: "Nome",
  fieldNote: "Nota",
  fieldPeriod: "Periodo",
  fieldRemind: "Avvisami prima (giorni)",
  fieldWeekday: "Giorno della settimana",
  fields: {
    amount: "Importo",
    currency: "Valuta",
    date: "Data",
    day: "Giorno",
    month: "Mese",
    name: "Nome",
    note: "Nota",
    period: "Periodo",
    remind_days: "Promemoria",
    weekday: "Giorno della settimana"
  },
  freeze: "Congela",
  frozenBadge: "congelato",
  frozenDone: "Abbonamento congelato",
  frozenHint: "Escluso dai totali, dai prossimi addebiti e dal calendario",
  frozenPanel: "Abbonamenti congelati",
  frozenSince: "Congelato dal",
  googleState_error: "Errore",
  googleState_expired: "Autorizzazione scaduta",
  googleState_needs_auth: "Autorizzazione necessaria",
  googleState_no_client: "Client OAuth necessario",
  googleState_not_configured: "Non connesso",
  googleState_ready: "Connesso",
  google_authDone: "Autorizzazione completata",
  google_authPending: "In attesa dell'autorizzazione di Google\u2026",
  google_cancelAuth: "Annulla autorizzazione",
  google_client: "Client OAuth",
  google_clientId: "ID client",
  google_clientMissing: "Crea un client OAuth Desktop in Google Cloud e incolla qui il suo JSON.",
  google_clientPlaceholder: "Incolla il JSON del client OAuth scaricato",
  google_clientReady: "Client OAuth salvato",
  google_codePlaceholder: "Codice di autorizzazione o URL di reindirizzamento",
  google_connected: "Connesso",
  google_disconnect: "Disconnetti calendario",
  google_disconnectConfirm: "Disconnettere Google Calendar da questo plugin?",
  google_disconnectHint: "Gli abbonamenti locali restano; il calendario interrompe la sincronizzazione.",
  google_disconnectRemoveEvents: "Rimuovi eventi creati da Hermes",
  google_disconnectRevoke: "Revoca il token di Google",
  google_disconnectTitle: "Disconnetti calendario",
  google_disconnected: "Calendario disconnesso",
  google_disconnectedState: "Non connesso",
  google_importGate: "Controlla eventi esistenti",
  google_importGateHint: "Gli eventi esistenti del calendario devono essere importati o ignorati prima della prima sincronizzazione.",
  google_lastSync: "Ultima sincronizzazione",
  google_links: "Link di Google Cloud",
  google_neverSynced: "Mai sincronizzato",
  google_openAudience: "Utenti di test",
  google_openAuth: "Apri pagina di autorizzazione",
  google_openCredentials: "Credenziali",
  google_openDocs: "Documentazione OAuth",
  google_openLibrary: "Abilita Calendar API",
  google_saveClient: "Salva client OAuth",
  google_saveToken: "Salva token",
  google_scopes: "Ambiti concessi",
  google_startAuth: "Autorizza con Google",
  google_status: "Google Calendar",
  google_statusHint: "Integrazione calendario facoltativa",
  google_stepAuth: "3. Autorizza: apri il link di Google e incolla il codice se necessario",
  google_stepClient: "1. Crea un client OAuth Desktop in Google Cloud e incolla il JSON",
  google_stepToken: "Oppure incolla un google_token.json esistente",
  google_submitCode: "Invia codice",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Ancora nessun token",
  google_tokenPlaceholder: "Incolla google_token.json o il suo contenuto",
  google_tokenReady: "Token salvato",
  importAction: "Azione",
  importAction_create: "Crea",
  importAction_link: "Collega",
  importAction_skip: "Ignora",
  importApply: "Importa selezionati",
  importConfidence_high: "Confidenza alta",
  importConfidence_low: "Confidenza bassa",
  importConfidence_medium: "Confidenza media",
  importDone: "Importati {count} elementi",
  importDuplicate: "Duplicato",
  importEmpty: "Nessun evento del calendario trovato da importare.",
  importHint: "Scegli quali eventi del calendario trasformare in abbonamenti.",
  importIncludeUnmarked: "Includi eventi non contrassegnati",
  importMatched: "Corrisponde a uno esistente",
  importOpen: "Importa dal calendario",
  importSkip: "Salta importazione",
  importSource_legacy: "Plugin precedente",
  importSource_managed: "Hermes",
  importSource_unmarked: "Non contrassegnato",
  importTitle: "Importa dal calendario",
  insights: "Approfondimenti",
  insightsHint: "costi annualizzati e mix di valute",
  keepLocal: "Mantieni Hermes",
  keepRemote: "Mantieni calendario",
  labels: {
    today: "oggi",
    tomorrow: "domani",
    days_overdue: {
      one: "{count} giorno di ritardo",
      other: "{count} giorni di ritardo",
      few: "{count} giorni di ritardo",
      many: "{count} giorni di ritardo"
    },
    days_in: {
      one: "tra {count} giorno",
      other: "tra {count} giorni",
      few: "tra {count} giorni",
      many: "tra {count} giorni"
    }
  },
  legacyBanner: "Trovato un file del plugin precedente con {count} abbonamenti.",
  legacyBannerTitle: "Abbonamenti precedenti trovati",
  legacyEmpty: "Niente da importare.",
  legacyHint: "Controlla gli abbonamenti del vecchio plugin personale prima di importarli.",
  legacyImport: "Importa",
  legacyImported: "Importati {count} abbonamenti",
  legacyOpen: "Controlla",
  legacyTitle: "Importa abbonamenti precedenti",
  markPaid: "Segna come pagato",
  markWholeMonth: "Segna tutto il mese come pagato",
  markedPaid: "Segnato come pagato",
  markedWhole: "Tutto il mese segnato come pagato",
  monthCol: "Mese",
  monthHint: "mese selezionato",
  monthTable: "Mesi",
  monthTableHint: "pagato in anticipo vs pianificato",
  monthTotal: "Totale del mese",
  nameHint: "Netflix",
  nextCharge: "Prossimo addebito",
  noNextCharge: "nessun prossimo addebito",
  other: "Altro",
  pageTitle: "Abbonamenti",
  paid: "Pagato",
  paidBadge: "pagato",
  paidCol: "Pagato",
  passed: "passato",
  perDay: "Al giorno",
  perMonth: "Al mese",
  perYear: "All'anno",
  perYearTotal: "all'anno",
  planned: "Pianificato",
  plannedCol: "Pianificato",
  policy_ask: "Chiedi a me",
  policy_autoSync: "Sincronizzazione automatica",
  policy_conflict: "Criterio per i conflitti",
  policy_conflictHint: "Cosa fare quando entrambe le parti hanno modificato lo stesso campo",
  policy_local: "Vince Hermes",
  policy_remote: "Vince il calendario",
  policy_syncDebounceMs: "Ritardo di sincronizzazione (ms)",
  policy_syncDebounceMsHint: "Ritardo prima di sincronizzare una modifica locale",
  policy_syncOnChange: "Sincronizza alle modifiche",
  policy_syncOnChangeHint: "Invia automaticamente le modifiche locali al calendario",
  refresh: "Aggiorna",
  reminderOnly: "solo promemoria",
  remove: "Rimuovi",
  removeTitle: "Rimuovere l'abbonamento?",
  removed: "Abbonamento rimosso",
  retry: "Riprova",
  save: "Salva",
  saved: "Salvato",
  saving: "Salvataggio\u2026",
  search: "Cerca abbonamenti",
  settings_auto: "Automatico (dalla lingua)",
  settings_baseCurrency: "Valuta base",
  settings_baseCurrencyHint: "Usata per i totali combinati convertiti",
  settings_chatButton: "Mostra pulsante del compositore",
  settings_clearRates: "Svuota cache dei tassi",
  settings_convert: "Converti totali",
  settings_convertHint: "Mostra un totale combinato nella valuta base",
  settings_dataPath: "Cartella dati del plugin",
  settings_defaultTab: "Scheda predefinita",
  settings_export: "Esporta dati",
  settings_exportHint: "Scarica gli abbonamenti come JSON o CSV",
  settings_horizonDays: "Orizzonte prossimo",
  settings_legacy: "File precedente",
  settings_legacyFound: "Trovate {count} voci dal vecchio plugin",
  settings_legacyImport: "Controlla e importa",
  settings_legacyNone: "Nessun file di abbonamenti precedenti trovato",
  settings_legacyPlugin: "Plugin precedente ancora installato",
  settings_paths: "Percorsi",
  settings_rates: "Tassi di cambio",
  settings_ratesCleared: "Cache dei tassi svuotata",
  settings_ratesHint: "In cache per 12 ore da open.er-api.com",
  settings_remindDays: "Giorni di promemoria predefiniti",
  settings_remindDaysHint: "Usato per i nuovi abbonamenti",
  settings_saveFailed: "Impossibile salvare le impostazioni",
  settings_saved: "Salvato",
  settings_saving: "Salvataggio\u2026",
  sortBy: "Ordina per",
  statFrozen: "Congelato all'anno",
  statMonth: "Questo mese",
  statOneOff: "Pagamenti una tantum",
  statPaidAhead: "Pagato in anticipo",
  statPlanned: "Pianificato",
  statRemaining: "Rimanente questo mese",
  statYear: "Ricorrente all'anno",
  statYearAll: "Totale anno",
  statYearRecurring: "Ricorrente all'anno",
  structure: "Struttura della spesa",
  structureHint: "costo annuale per categoria",
  sync: "Sincronizza calendario",
  syncCancel: "Annulla sincronizzazione",
  syncCreated: "Creati",
  syncDeleted: "Eliminati",
  syncDone: "Sincronizzazione completata",
  syncHint: "Invia modifiche locali e recupera modifiche del calendario",
  syncPhase: "Fase",
  syncPulled: "Recuperati",
  syncRunning: "Sincronizzazione in corso\u2026",
  syncStarted: "Sincronizzazione del calendario avviata",
  syncTitle: "Sincronizzazione del calendario",
  syncUpdated: "Aggiornati",
  tabAll: "Tutti gli abbonamenti",
  tabMonth: "Mese",
  tabOverview: "Panoramica",
  tabUpcoming: "Prossimi",
  tabYear: "Anno",
  thisMonthHint: "mese corrente",
  timeline: "Pagamenti per mese",
  timelineHint: "prossimi 12 mesi, il verde indica il pagato in anticipo",
  top: "Pi\xF9 costosi all'anno",
  topHint: "primi 5 per costo annuale",
  totalCol: "Totale",
  totalShort: "Totale",
  unfreeze: "Scongela",
  unfrozenDone: "L'abbonamento \xE8 di nuovo attivo",
  unmarkPaid: "Rimuovi segno di pagato",
  unmarkWholeMonth: "Rimuovi tutto il mese",
  unmarkedPaid: "Segno di pagato rimosso",
  unmarkedWhole: "Segni del mese rimossi",
  upcoming: "Prossimi addebiti",
  updated: "aggiornato",
  welcomeBody: "Aggiungi il tuo primo abbonamento o connetti un calendario nelle Impostazioni.",
  welcomeTitle: "Benvenuto in Abbonamenti",
  yearAllHint: "ricorrenti + una tantum su 12 mesi",
  nav: {
    subscriptions: "Abbonamenti"
  },
  palette: {
    open: "Abbonamenti: apri pagina",
    month: "Abbonamenti: questo mese",
    upcoming: "Abbonamenti: prossimi addebiti",
    year: "Abbonamenti: anno e grafici",
    sync: "Abbonamenti: sincronizza calendario",
    settings: "Abbonamenti: impostazioni"
  },
  composer: {
    subscriptions: "Abbonamenti"
  },
  openPage: "Apri abbonamenti",
  openPageTip: "Apri la pagina Abbonamenti",
  filterAll: "Tutti",
  filterRecurring: "Ricorrenti",
  filterOneOff: "Una tantum",
  filterPaid: "Pagati",
  filterFrozen: "Congelati",
  sortDate: "Prossimo addebito",
  sortYear: "Costo annuale",
  sortAmount: "Importo",
  sortName: "Nome",
  ratesIncomplete: "Alcune valute non possono essere convertite: vengono mostrati i totali per valuta."
};

// locales/ja.json
var ja_default = {
  meta: {
    name: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3"
  },
  errors: {
    bad_request: "\u30EA\u30AF\u30A8\u30B9\u30C8\u304C\u7121\u52B9\u3067\u3059\u3002",
    subscription_not_found: "\u305D\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    not_found: "\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002",
    validation_error: "\u4E00\u90E8\u306E\u9805\u76EE\u304C\u7121\u52B9\u3067\u3059\u3002",
    invalid_name: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u540D\u306F\u5FC5\u9808\u3067\u3059\u3002",
    invalid_amount: "\u91D1\u984D\u306F 0 \u4EE5\u4E0A\u306E\u6570\u5024\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_currency: "\u901A\u8CA8\u306F 3 \u6587\u5B57\u306E ISO \u30B3\u30FC\u30C9\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_period: "\u5BFE\u5FDC\u3057\u3066\u3044\u308B\u671F\u9593\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_day: "\u65E5\u306F 1 \u304B\u3089 31 \u306E\u9593\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_month: "\u6708\u306F 1 \u304B\u3089 12 \u306E\u9593\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_weekday: "\u66DC\u65E5\u306F\u6708\u66DC\u65E5\u304B\u3089\u65E5\u66DC\u65E5\u306E\u9593\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_date: "\u65E5\u4ED8\u306F\u6709\u52B9\u306A YYYY-MM-DD \u5F62\u5F0F\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    invalid_remind_days: "\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\u65E5\u6570\u306F 0 \u304B\u3089 30 \u306E\u6574\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    storage_corrupt: "\u4FDD\u5B58\u3055\u308C\u305F\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    fx_unavailable: "\u73FE\u5728\u3001\u70BA\u66FF\u30EC\u30FC\u30C8\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093\u3002",
    legacy_not_found: "\u65E7\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    legacy_corrupt: "\u65E7\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    google_not_configured: "Google Calendar \u306F\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",
    google_no_client: "Google OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u8A8D\u8A3C\u60C5\u5831\u304C\u3042\u308A\u307E\u305B\u3093\u3002",
    google_needs_auth: "Google \u306E\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002",
    google_auth_expired: "Google \u306E\u8A8D\u8A3C\u304C\u671F\u9650\u5207\u308C\u3067\u3059\u3002\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u518D\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    google_auth_failed: "Google \u306E\u8A8D\u8A3C\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002",
    google_bad_client: "\u6709\u52B9\u306A Google OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8 JSON \u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    google_bad_token: "\u6709\u52B9\u306A Google \u30C8\u30FC\u30AF\u30F3 JSON \u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    google_token_missing_client: "\u30C8\u30FC\u30AF\u30F3\u306B\u306F\u4E00\u81F4\u3059\u308B OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8 ID \u3068\u30B7\u30FC\u30AF\u30EC\u30C3\u30C8\u304C\u5FC5\u8981\u3067\u3059\u3002",
    google_scope_missing: "Google Calendar \u306E\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u518D\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    google_rate_limited: "Google \u304B\u3089\u30EA\u30AF\u30A8\u30B9\u30C8\u9593\u9694\u3092\u7A7A\u3051\u308B\u3088\u3046\u6C42\u3081\u3089\u308C\u307E\u3057\u305F\u3002\u3057\u3070\u3089\u304F\u3057\u3066\u304B\u3089\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    google_unavailable: "\u73FE\u5728\u3001Google Calendar \u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002",
    google_bad_response: "Google \u304B\u3089\u4E88\u671F\u3057\u306A\u3044\u5FDC\u7B54\u304C\u8FD4\u3055\u308C\u307E\u3057\u305F\u3002",
    calendar_not_found: "\u305D\u306E\u30AB\u30EC\u30F3\u30C0\u30FC\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    calendar_no_access: "\u9078\u629E\u3057\u305F\u30AB\u30EC\u30F3\u30C0\u30FC\u306B\u30A2\u30AF\u30BB\u30B9\u3067\u304D\u307E\u305B\u3093\u3002",
    event_not_found: "\u305D\u306E\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    sync_in_progress: "\u540C\u671F\u306F\u3059\u3067\u306B\u5B9F\u884C\u4E2D\u3067\u3059\u3002",
    sync_cancelled: "\u540C\u671F\u306F\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F\u3002",
    import_review_required: "\u540C\u671F\u3059\u308B\u524D\u306B\u65E2\u5B58\u306E\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    conflict_not_found: "\u305D\u306E\u7AF6\u5408\u306F\u3059\u3067\u306B\u5B58\u5728\u3057\u307E\u305B\u3093\u3002",
    conflict_stale: "\u8AAD\u307F\u8FBC\u307F\u5F8C\u306B\u7AF6\u5408\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3002\u66F4\u65B0\u3055\u308C\u305F\u5024\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    network_error: "\u30B5\u30FC\u30D0\u30FC\u306B\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u63A5\u7D9A\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    response_too_large: "\u5FDC\u7B54\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002",
    unknown: "\u554F\u984C\u304C\u767A\u751F\u3057\u307E\u3057\u305F\u3002"
  },
  warnings: {
    missing_amount: "\u300C{name}\u300D\u306B\u91D1\u984D\u304C\u3042\u308A\u307E\u305B\u3093\u3002",
    legacy_skipped_entry: "\u30A8\u30F3\u30C8\u30EA {index} \u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3057\u305F\u3002",
    reminder_unsupported: "\u300C{name}\u300D\u306E\u4E00\u90E8\u306E\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\u65E5\u306F Google \u30AB\u30EC\u30F3\u30C0\u30FC\u306B\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3002",
    duplicate_event: "\u91CD\u8907\u3057\u305F\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u3092\u7121\u8996\u3057\u307E\u3057\u305F\uFF08{subscriptionId}\uFF09\u3002"
  },
  periods: {
    monthly: "\u6BCE\u6708",
    quarterly: "\u56DB\u534A\u671F\u3054\u3068",
    yearly: "\u6BCE\u5E74",
    weekly: "\u6BCE\u9031",
    once: "\u4E00\u56DE\u6255\u3044"
  },
  periods_short: {
    monthly: "\u6708",
    quarterly: "\u56DB\u534A\u671F",
    yearly: "\u5E74",
    weekly: "\u9031",
    once: "1\u56DE"
  },
  months: {
    "1": "1\u6708",
    "2": "2\u6708",
    "3": "3\u6708",
    "4": "4\u6708",
    "5": "5\u6708",
    "6": "6\u6708",
    "7": "7\u6708",
    "8": "8\u6708",
    "9": "9\u6708",
    "10": "10\u6708",
    "11": "11\u6708",
    "12": "12\u6708"
  },
  chat: {
    summary: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3 \xB7 {date}\n\u4ECA\u6708\uFF1A{month_total}\n\u4ECA\u5E74\uFF08\u5B9A\u671F\uFF09\uFF1A{year_total}",
    not_configured: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093\u3002",
    status_ok: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A{count}\n\u51CD\u7D50\uFF1A{frozen}\n\u30AB\u30EC\u30F3\u30C0\u30FC\uFF1A{calendar}\n\u6700\u7D42\u540C\u671F\uFF1A{last_sync}",
    status_sync: "\u540C\u671F\uFF1A{phase}{detail}",
    upcoming_header: "\u4ECA\u5F8C\u306E\u8ACB\u6C42",
    month_header: "{month}\u306E\u8ACB\u6C42",
    year_line: "\u4ECA\u5E74\uFF08\u5B9A\u671F\uFF09\uFF1A{total}",
    rate_line: "\u30EC\u30FC\u30C8\uFF1A{date} \xB7 {base}\uFF08{source}\uFF09",
    empty: "\u4E00\u81F4\u3059\u308B\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    more: "\u4ED6 {count} \u4EF6",
    lang_set: "\u30C1\u30E3\u30C3\u30C8\u8A00\u8A9E\u3092 {locale} \u306B\u8A2D\u5B9A\u3057\u307E\u3057\u305F\u3002",
    lang_unsupported: "{locale} \u306F\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u306A\u3044\u8A00\u8A9E\u3067\u3059\u3002",
    search_header: "\u691C\u7D22\u7D50\u679C",
    sync_started: "\u30AB\u30EC\u30F3\u30C0\u30FC\u306E\u540C\u671F\u3092\u958B\u59CB\u3057\u307E\u3057\u305F\u3002",
    sync_none: "\u30AB\u30EC\u30F3\u30C0\u30FC\u304C\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",
    conflicts: "\u672A\u89E3\u6C7A\u306E\u7AF6\u5408\uFF1A{count}"
  },
  about_dataPath: "\u30C7\u30FC\u30BF\u30D5\u30A9\u30EB\u30C0\u30FC",
  about_diagnosticsHint: "\u8A3A\u65AD\u60C5\u5831\uFF08\u6A5F\u5BC6\u60C5\u5831\u306A\u3057\uFF09",
  about_license: "\u30E9\u30A4\u30BB\u30F3\u30B9",
  about_openRepository: "\u30EA\u30DD\u30B8\u30C8\u30EA\u3092\u958B\u304F",
  about_outbound: "\u5916\u90E8\u30DB\u30B9\u30C8",
  about_outboundHosts: "open.er-api.com\uFF08\u70BA\u66FF\u30EC\u30FC\u30C8\uFF09\u3001Google Calendar API\uFF08\u63A5\u7D9A\u5F8C\u306E\u307F\uFF09",
  about_repository: "\u30EA\u30DD\u30B8\u30C8\u30EA",
  about_version: "\u30D0\u30FC\u30B8\u30E7\u30F3",
  add: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u8FFD\u52A0",
  addTitle: "\u65B0\u3057\u3044\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3",
  added: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F",
  allSubs: "\u3059\u3079\u3066\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3",
  appLoading: "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026",
  autoSync_6h: "6 \u6642\u9593\u3054\u3068",
  autoSync_daily: "\u6BCE\u65E5",
  autoSync_off: "\u30AA\u30D5",
  autoSync_weekly: "\u6BCE\u9031",
  backToOverview: "\u6982\u8981\u306B\u623B\u308B",
  calendar_create: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u4F5C\u6210",
  calendar_createHint: "\u5C02\u7528\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u4F7F\u3046\u3068\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306E\u30A4\u30D9\u30F3\u30C8\u3092\u5206\u3051\u3066\u7BA1\u7406\u3067\u304D\u307E\u3059\uFF08\u30BF\u30A4\u30E0\u30BE\u30FC\u30F3 {timeZone}\uFF09\u3002",
  calendar_createPlaceholder: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3",
  calendar_none: "\u30AB\u30EC\u30F3\u30C0\u30FC\u304C\u307E\u3060\u9078\u629E\u3055\u308C\u3066\u3044\u307E\u305B\u3093",
  calendar_select: "\u3053\u306E\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u4F7F\u3046",
  calendar_selected: "\u9078\u629E\u6E08\u307F",
  calendar_switchLeave: "\u53E4\u3044\u30A4\u30D9\u30F3\u30C8\u3092\u6B8B\u3059",
  calendar_switchMove: "Hermes \u306E\u30A4\u30D9\u30F3\u30C8\u3092\u79FB\u52D5",
  calendar_switchPrompt: "Hermes \u306E\u30A4\u30D9\u30F3\u30C8\u306F\u3069\u3053\u3078\u79FB\u52D5\u3057\u307E\u3059\u304B\uFF1F",
  calendar_title: "\u30AB\u30EC\u30F3\u30C0\u30FC",
  cancel: "\u30AD\u30E3\u30F3\u30BB\u30EB",
  categoryHint: "\u4EFB\u610F\uFF1A\u30BD\u30D5\u30C8\u30A6\u30A7\u30A2\u3001\u30A8\u30F3\u30BF\u30FC\u30C6\u30A4\u30F3\u30E1\u30F3\u30C8\u2026",
  clickMonth: "\u68D2\u30B0\u30E9\u30D5\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u8A73\u7D30\u3092\u8868\u793A",
  close: "\u9589\u3058\u308B",
  conflictApply: "\u9069\u7528",
  conflictDestructiveConfirm: "\u30ED\u30FC\u30AB\u30EB\u307E\u305F\u306F\u30EA\u30E2\u30FC\u30C8\u306E\u30C7\u30FC\u30BF\u304C\u5909\u66F4\u3055\u308C\u307E\u3059\u3002\u7D9A\u884C\u3057\u307E\u3059\u304B\uFF1F",
  conflictDestructiveTitle: "\u89E3\u6C7A\u306E\u78BA\u8A8D",
  conflictKind_field_conflict: "\u9805\u76EE\u306E\u7AF6\u5408",
  conflictKind_local_deleted_remote_changed: "\u30ED\u30FC\u30AB\u30EB\u3067\u524A\u9664\u3001\u30AB\u30EC\u30F3\u30C0\u30FC\u3067\u5909\u66F4",
  conflictKind_orphan_event: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306E\u306A\u3044\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8",
  conflictKind_remote_deleted: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3067\u524A\u9664",
  conflictKind_unparseable_event: "\u8AAD\u307F\u53D6\u308C\u306A\u3044\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8",
  conflictLocal: "Hermes",
  conflictRemote: "\u30AB\u30EC\u30F3\u30C0\u30FC",
  conflictStaleNotice: "\u8AAD\u307F\u8FBC\u307F\u5F8C\u306B\u7AF6\u5408\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3002\u66F4\u65B0\u3055\u308C\u305F\u5024\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  conflict_action_apply: "\u9069\u7528",
  conflict_action_delete_local: "\u30ED\u30FC\u30AB\u30EB\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u524A\u9664",
  conflict_action_delete_remote: "\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u3092\u524A\u9664",
  conflict_action_ignore: "\u30A4\u30D9\u30F3\u30C8\u3092\u7121\u8996",
  conflict_action_import: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3068\u3057\u3066\u30A4\u30F3\u30DD\u30FC\u30C8",
  conflict_action_recreate: "\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u3092\u518D\u4F5C\u6210",
  conflict_action_restore: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u5FA9\u5143",
  conflict_action_rewrite: "Hermes \u304B\u3089\u30A4\u30D9\u30F3\u30C8\u3092\u66F8\u304D\u76F4\u3059",
  conflictsEmpty: "\u672A\u89E3\u6C7A\u306E\u7AF6\u5408\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
  conflictsHint: "\u5404\u5DEE\u5206\u306B\u3064\u3044\u3066\u6B8B\u3059\u5185\u5BB9\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  conflictsTitle: "\u7AF6\u5408",
  copied: "\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F",
  copyFailed: "\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F",
  copySummary: "\u6982\u8981\u3092\u30B3\u30D4\u30FC",
  copySummaryHint: "\u5408\u8A08\u3068\u4ECA\u5F8C\u306E\u8ACB\u6C42\u306E\u30C6\u30AD\u30B9\u30C8\u6982\u8981\u3092\u30B3\u30D4\u30FC",
  countCol: "\u4EF6\u6570",
  create: "\u4F5C\u6210",
  currencyShare: "\u901A\u8CA8\u306E\u5272\u5408",
  daysShort: "\u65E5",
  edit: "\u7DE8\u96C6",
  editHint: "\u91D1\u984D\u3001\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3001\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\u3002",
  editTitle: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u7DE8\u96C6",
  empty: "\u4F55\u3082\u3042\u308A\u307E\u305B\u3093",
  emptyHint: "\u3053\u306E\u30D5\u30A3\u30EB\u30BF\u30FC\u306B\u4E00\u81F4\u3059\u308B\u3082\u306E\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
  emptyHorizonHint: "\u3053\u306E\u671F\u9593\u306B\u8ACB\u6C42\u306F\u3042\u308A\u307E\u305B\u3093 \u2014 \u3088\u308A\u9577\u3044\u671F\u9593\u3092\u8A66\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  emptyMonthHint: "\u4ECA\u6708\u306E\u8ACB\u6C42\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
  errorTitle: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F",
  fieldAmount: "\u91D1\u984D",
  fieldCategory: "\u30AB\u30C6\u30B4\u30EA",
  fieldCurrency: "\u901A\u8CA8",
  fieldDate: "\u65E5\u4ED8\uFF08YYYY-MM-DD\uFF09",
  fieldDay: "\u8ACB\u6C42\u65E5",
  fieldFrozen: "\u51CD\u7D50",
  fieldFrozenHint: "\u4E00\u89A7\u306B\u306F\u6B8B\u308A\u307E\u3059\u304C\u3001\u5408\u8A08\u3068\u30AB\u30EC\u30F3\u30C0\u30FC\u304B\u3089\u306F\u9664\u5916\u3055\u308C\u307E\u3059",
  fieldMonth: "\u6708",
  fieldName: "\u540D\u524D",
  fieldNote: "\u30E1\u30E2",
  fieldPeriod: "\u671F\u9593",
  fieldRemind: "\u4E8B\u524D\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\uFF08\u65E5\uFF09",
  fieldWeekday: "\u66DC\u65E5",
  fields: {
    amount: "\u91D1\u984D",
    currency: "\u901A\u8CA8",
    date: "\u65E5\u4ED8",
    day: "\u65E5",
    month: "\u6708",
    name: "\u540D\u524D",
    note: "\u30E1\u30E2",
    period: "\u671F\u9593",
    remind_days: "\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC",
    weekday: "\u66DC\u65E5"
  },
  freeze: "\u51CD\u7D50",
  frozenBadge: "\u51CD\u7D50\u4E2D",
  frozenDone: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u51CD\u7D50\u3057\u307E\u3057\u305F",
  frozenHint: "\u5408\u8A08\u3001\u4ECA\u5F8C\u306E\u8ACB\u6C42\u3001\u30AB\u30EC\u30F3\u30C0\u30FC\u304B\u3089\u9664\u5916\u3055\u308C\u307E\u3059",
  frozenPanel: "\u51CD\u7D50\u3057\u305F\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3",
  frozenSince: "\u51CD\u7D50\u65E5",
  googleState_error: "\u30A8\u30E9\u30FC",
  googleState_expired: "\u8A8D\u8A3C\u671F\u9650\u5207\u308C",
  googleState_needs_auth: "\u8A8D\u8A3C\u304C\u5FC5\u8981",
  googleState_no_client: "OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u304C\u5FC5\u8981",
  googleState_not_configured: "\u672A\u63A5\u7D9A",
  googleState_ready: "\u63A5\u7D9A\u6E08\u307F",
  google_authDone: "\u8A8D\u8A3C\u5B8C\u4E86",
  google_authPending: "Google \u306E\u8A8D\u8A3C\u3092\u5F85\u6A5F\u4E2D\u2026",
  google_cancelAuth: "\u8A8D\u8A3C\u3092\u30AD\u30E3\u30F3\u30BB\u30EB",
  google_client: "OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8",
  google_clientId: "\u30AF\u30E9\u30A4\u30A2\u30F3\u30C8 ID",
  google_clientMissing: "Google Cloud \u3067\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u30A2\u30D7\u30EA\u306E OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u3092\u4F5C\u6210\u3057\u3001\u305D\u306E JSON \u3092\u3053\u3053\u306B\u8CBC\u308A\u4ED8\u3051\u3066\u304F\u3060\u3055\u3044\u3002",
  google_clientPlaceholder: "\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u305F OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8 JSON \u3092\u8CBC\u308A\u4ED8\u3051",
  google_clientReady: "OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F",
  google_codePlaceholder: "\u8A8D\u8A3C\u30B3\u30FC\u30C9\u307E\u305F\u306F\u30EA\u30C0\u30A4\u30EC\u30AF\u30C8 URL",
  google_connected: "\u63A5\u7D9A\u6E08\u307F",
  google_disconnect: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u5207\u65AD",
  google_disconnectConfirm: "\u3053\u306E\u30D7\u30E9\u30B0\u30A4\u30F3\u304B\u3089 Google Calendar \u3092\u5207\u65AD\u3057\u307E\u3059\u304B\uFF1F",
  google_disconnectHint: "\u30ED\u30FC\u30AB\u30EB\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306F\u6B8B\u308A\u307E\u3059\u304C\u3001\u30AB\u30EC\u30F3\u30C0\u30FC\u306E\u540C\u671F\u306F\u505C\u6B62\u3057\u307E\u3059\u3002",
  google_disconnectRemoveEvents: "Hermes \u304C\u4F5C\u6210\u3057\u305F\u30A4\u30D9\u30F3\u30C8\u3092\u524A\u9664",
  google_disconnectRevoke: "Google \u30C8\u30FC\u30AF\u30F3\u3092\u53D6\u308A\u6D88\u3059",
  google_disconnectTitle: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u5207\u65AD",
  google_disconnected: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u5207\u65AD\u3057\u307E\u3057\u305F",
  google_disconnectedState: "\u672A\u63A5\u7D9A",
  google_importGate: "\u65E2\u5B58\u306E\u30A4\u30D9\u30F3\u30C8\u3092\u78BA\u8A8D",
  google_importGateHint: "\u521D\u56DE\u540C\u671F\u306E\u524D\u306B\u3001\u65E2\u5B58\u306E\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u307E\u305F\u306F\u30B9\u30AD\u30C3\u30D7\u3059\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002",
  google_lastSync: "\u6700\u7D42\u540C\u671F",
  google_links: "Google Cloud \u30EA\u30F3\u30AF",
  google_neverSynced: "\u672A\u540C\u671F",
  google_openAudience: "\u30C6\u30B9\u30C8\u30E6\u30FC\u30B6\u30FC",
  google_openAuth: "\u8A8D\u8A3C\u30DA\u30FC\u30B8\u3092\u958B\u304F",
  google_openCredentials: "\u8A8D\u8A3C\u60C5\u5831",
  google_openDocs: "OAuth \u30C9\u30AD\u30E5\u30E1\u30F3\u30C8",
  google_openLibrary: "Calendar API \u3092\u6709\u52B9\u306B\u3059\u308B",
  google_saveClient: "OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u3092\u4FDD\u5B58",
  google_saveToken: "\u30C8\u30FC\u30AF\u30F3\u3092\u4FDD\u5B58",
  google_scopes: "\u8A31\u53EF\u3055\u308C\u305F\u30B9\u30B3\u30FC\u30D7",
  google_startAuth: "Google \u3067\u8A8D\u8A3C",
  google_status: "Google Calendar",
  google_statusHint: "\u30AA\u30D7\u30B7\u30E7\u30F3\u306E\u30AB\u30EC\u30F3\u30C0\u30FC\u9023\u643A",
  google_stepAuth: "3. \u8A8D\u8A3C\uFF1AGoogle \u306E\u30EA\u30F3\u30AF\u3092\u958B\u304D\u3001\u5FC5\u8981\u306B\u5FDC\u3058\u3066\u30B3\u30FC\u30C9\u3092\u8CBC\u308A\u4ED8\u3051",
  google_stepClient: "1. Google Cloud \u3067\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u30A2\u30D7\u30EA\u306E OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u3092\u4F5C\u6210\u3057\u3001JSON \u3092\u8CBC\u308A\u4ED8\u3051",
  google_stepToken: "\u307E\u305F\u306F\u65E2\u5B58\u306E google_token.json \u3092\u8CBC\u308A\u4ED8\u3051",
  google_submitCode: "\u30B3\u30FC\u30C9\u3092\u9001\u4FE1",
  google_title: "Google Calendar",
  google_token: "\u30C8\u30FC\u30AF\u30F3",
  google_tokenMissing: "\u30C8\u30FC\u30AF\u30F3\u304C\u3042\u308A\u307E\u305B\u3093",
  google_tokenPlaceholder: "google_token.json \u307E\u305F\u306F\u305D\u306E\u5185\u5BB9\u3092\u8CBC\u308A\u4ED8\u3051",
  google_tokenReady: "\u30C8\u30FC\u30AF\u30F3\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F",
  importAction: "\u64CD\u4F5C",
  importAction_create: "\u4F5C\u6210",
  importAction_link: "\u95A2\u9023\u4ED8\u3051",
  importAction_skip: "\u30B9\u30AD\u30C3\u30D7",
  importApply: "\u9078\u629E\u9805\u76EE\u3092\u30A4\u30F3\u30DD\u30FC\u30C8",
  importConfidence_high: "\u4FE1\u983C\u5EA6\uFF1A\u9AD8",
  importConfidence_low: "\u4FE1\u983C\u5EA6\uFF1A\u4F4E",
  importConfidence_medium: "\u4FE1\u983C\u5EA6\uFF1A\u4E2D",
  importDone: "{count} \u4EF6\u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u3057\u307E\u3057\u305F",
  importDuplicate: "\u91CD\u8907",
  importEmpty: "\u30A4\u30F3\u30DD\u30FC\u30C8\u3067\u304D\u308B\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002",
  importHint: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306B\u5909\u63DB\u3059\u308B\u30AB\u30EC\u30F3\u30C0\u30FC\u30A4\u30D9\u30F3\u30C8\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  importIncludeUnmarked: "\u672A\u30DE\u30FC\u30AF\u306E\u30A4\u30D9\u30F3\u30C8\u3092\u542B\u3081\u308B",
  importMatched: "\u65E2\u5B58\u3068\u4E00\u81F4",
  importOpen: "\u30AB\u30EC\u30F3\u30C0\u30FC\u304B\u3089\u30A4\u30F3\u30DD\u30FC\u30C8",
  importSkip: "\u30A4\u30F3\u30DD\u30FC\u30C8\u3092\u30B9\u30AD\u30C3\u30D7",
  importSource_legacy: "\u65E7\u30D7\u30E9\u30B0\u30A4\u30F3",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u672A\u30DE\u30FC\u30AF",
  importTitle: "\u30AB\u30EC\u30F3\u30C0\u30FC\u304B\u3089\u30A4\u30F3\u30DD\u30FC\u30C8",
  insights: "\u5206\u6790",
  insightsHint: "\u5E74\u9593\u63DB\u7B97\u30B3\u30B9\u30C8\u3068\u901A\u8CA8\u306E\u69CB\u6210",
  keepLocal: "Hermes \u3092\u6B8B\u3059",
  keepRemote: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u6B8B\u3059",
  labels: {
    today: "\u4ECA\u65E5",
    tomorrow: "\u660E\u65E5",
    days_overdue: {
      one: "{count} \u65E5\u8D85\u904E",
      other: "{count} \u65E5\u8D85\u904E",
      few: "{count} \u65E5\u8D85\u904E",
      many: "{count} \u65E5\u8D85\u904E"
    },
    days_in: {
      one: "{count} \u65E5\u5F8C",
      other: "{count} \u65E5\u5F8C",
      few: "{count} \u65E5\u5F8C",
      many: "{count} \u65E5\u5F8C"
    }
  },
  legacyBanner: "{count} \u4EF6\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u542B\u3080\u65E7\u30D7\u30E9\u30B0\u30A4\u30F3\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F\u3002",
  legacyBannerTitle: "\u65E7\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F",
  legacyEmpty: "\u30A4\u30F3\u30DD\u30FC\u30C8\u3059\u308B\u3082\u306E\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
  legacyHint: "\u30A4\u30F3\u30DD\u30FC\u30C8\u3059\u308B\u524D\u306B\u65E7\u500B\u4EBA\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  legacyImport: "\u30A4\u30F3\u30DD\u30FC\u30C8",
  legacyImported: "{count} \u4EF6\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u3057\u307E\u3057\u305F",
  legacyOpen: "\u78BA\u8A8D",
  legacyTitle: "\u65E7\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u30A4\u30F3\u30DD\u30FC\u30C8",
  markPaid: "\u652F\u6255\u3044\u6E08\u307F\u306B\u3059\u308B",
  markWholeMonth: "\u6708\u5168\u4F53\u3092\u652F\u6255\u3044\u6E08\u307F\u306B\u3059\u308B",
  markedPaid: "\u652F\u6255\u3044\u6E08\u307F\u306B\u3057\u307E\u3057\u305F",
  markedWhole: "\u6708\u5168\u4F53\u3092\u652F\u6255\u3044\u6E08\u307F\u306B\u3057\u307E\u3057\u305F",
  monthCol: "\u6708",
  monthHint: "\u9078\u629E\u3057\u305F\u6708",
  monthTable: "\u6708",
  monthTableHint: "\u524D\u6255\u3044\u3068\u4E88\u5B9A\u306E\u6BD4\u8F03",
  monthTotal: "\u6708\u5408\u8A08",
  nameHint: "Netflix",
  nextCharge: "\u6B21\u56DE\u8ACB\u6C42",
  noNextCharge: "\u6B21\u56DE\u8ACB\u6C42\u306A\u3057",
  other: "\u305D\u306E\u4ED6",
  pageTitle: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3",
  paid: "\u652F\u6255\u3044\u6E08\u307F",
  paidBadge: "\u652F\u6255\u3044\u6E08\u307F",
  paidCol: "\u652F\u6255\u3044\u6E08\u307F",
  passed: "\u7D4C\u904E",
  perDay: "1 \u65E5\u3042\u305F\u308A",
  perMonth: "1 \u304B\u6708\u3042\u305F\u308A",
  perYear: "1 \u5E74\u3042\u305F\u308A",
  perYearTotal: "\u5E74\u9593",
  planned: "\u4E88\u5B9A",
  plannedCol: "\u4E88\u5B9A",
  policy_ask: "\u78BA\u8A8D\u3059\u308B",
  policy_autoSync: "\u81EA\u52D5\u540C\u671F",
  policy_conflict: "\u7AF6\u5408\u30DD\u30EA\u30B7\u30FC",
  policy_conflictHint: "\u4E21\u65B9\u3067\u540C\u3058\u9805\u76EE\u304C\u5909\u66F4\u3055\u308C\u305F\u3068\u304D\u306E\u52D5\u4F5C",
  policy_local: "Hermes \u3092\u512A\u5148",
  policy_remote: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u512A\u5148",
  policy_syncDebounceMs: "\u540C\u671F\u306E\u30C7\u30D0\u30A6\u30F3\u30B9\uFF08\u30DF\u30EA\u79D2\uFF09",
  policy_syncDebounceMsHint: "\u30ED\u30FC\u30AB\u30EB\u5909\u66F4\u3092\u540C\u671F\u3059\u308B\u524D\u306E\u5F85\u6A5F\u6642\u9593",
  policy_syncOnChange: "\u5909\u66F4\u6642\u306B\u540C\u671F",
  policy_syncOnChangeHint: "\u30ED\u30FC\u30AB\u30EB\u306E\u7DE8\u96C6\u3092\u30AB\u30EC\u30F3\u30C0\u30FC\u306B\u81EA\u52D5\u3067\u53CD\u6620",
  refresh: "\u66F4\u65B0",
  reminderOnly: "\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\u306E\u307F",
  remove: "\u524A\u9664",
  removeTitle: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F",
  removed: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u524A\u9664\u3057\u307E\u3057\u305F",
  retry: "\u518D\u8A66\u884C",
  save: "\u4FDD\u5B58",
  saved: "\u4FDD\u5B58\u3057\u307E\u3057\u305F",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  search: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u691C\u7D22",
  settings_auto: "\u81EA\u52D5\uFF08\u8A00\u8A9E\u306B\u5408\u308F\u305B\u308B\uFF09",
  settings_baseCurrency: "\u57FA\u6E96\u901A\u8CA8",
  settings_baseCurrencyHint: "\u63DB\u7B97\u5F8C\u306E\u5408\u8A08\u306B\u4F7F\u7528",
  settings_chatButton: "\u5165\u529B\u6B04\u306E\u30DC\u30BF\u30F3\u3092\u8868\u793A",
  settings_clearRates: "\u30EC\u30FC\u30C8\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u30AF\u30EA\u30A2",
  settings_convert: "\u5408\u8A08\u3092\u63DB\u7B97",
  settings_convertHint: "\u5408\u8A08\u3092\u57FA\u6E96\u901A\u8CA8\u3067\u8868\u793A",
  settings_dataPath: "\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u30C7\u30FC\u30BF\u30D5\u30A9\u30EB\u30C0\u30FC",
  settings_defaultTab: "\u30C7\u30D5\u30A9\u30EB\u30C8\u30BF\u30D6",
  settings_export: "\u30C7\u30FC\u30BF\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
  settings_exportHint: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092 JSON \u307E\u305F\u306F CSV \u3067\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9",
  settings_horizonDays: "\u4ECA\u5F8C\u306E\u8868\u793A\u671F\u9593",
  settings_legacy: "\u65E7\u30D5\u30A1\u30A4\u30EB",
  settings_legacyFound: "\u65E7\u30D7\u30E9\u30B0\u30A4\u30F3\u304B\u3089 {count} \u4EF6\u306E\u30A8\u30F3\u30C8\u30EA\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F",
  settings_legacyImport: "\u78BA\u8A8D\u3057\u3066\u30A4\u30F3\u30DD\u30FC\u30C8",
  settings_legacyNone: "\u65E7\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093",
  settings_legacyPlugin: "\u65E7\u30D7\u30E9\u30B0\u30A4\u30F3\u304C\u307E\u3060\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3055\u308C\u3066\u3044\u307E\u3059",
  settings_paths: "\u30D1\u30B9",
  settings_rates: "\u70BA\u66FF\u30EC\u30FC\u30C8",
  settings_ratesCleared: "\u30EC\u30FC\u30C8\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u30AF\u30EA\u30A2\u3057\u307E\u3057\u305F",
  settings_ratesHint: "open.er-api.com \u304B\u3089 12 \u6642\u9593\u30AD\u30E3\u30C3\u30B7\u30E5",
  settings_remindDays: "\u30C7\u30D5\u30A9\u30EB\u30C8\u306E\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\u65E5\u6570",
  settings_remindDaysHint: "\u65B0\u3057\u3044\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u306B\u4F7F\u7528",
  settings_saveFailed: "\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F",
  settings_saved: "\u4FDD\u5B58\u3057\u307E\u3057\u305F",
  settings_saving: "\u4FDD\u5B58\u4E2D\u2026",
  sortBy: "\u4E26\u3073\u66FF\u3048",
  statFrozen: "\u5E74\u9593\u306E\u51CD\u7D50\u984D",
  statMonth: "\u4ECA\u6708",
  statOneOff: "\u5358\u767A\u306E\u652F\u6255\u3044",
  statPaidAhead: "\u524D\u6255\u3044\u6E08\u307F",
  statPlanned: "\u4E88\u5B9A",
  statRemaining: "\u4ECA\u6708\u306E\u6B8B\u308A",
  statYear: "\u5E74\u9593\u306E\u5B9A\u671F\u652F\u51FA",
  statYearAll: "\u5E74\u9593\u5408\u8A08",
  statYearRecurring: "\u5E74\u9593\u306E\u5B9A\u671F\u652F\u51FA",
  structure: "\u652F\u51FA\u306E\u69CB\u6210",
  structureHint: "\u30AB\u30C6\u30B4\u30EA\u5225\u306E\u5E74\u9593\u30B3\u30B9\u30C8",
  sync: "\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u540C\u671F",
  syncCancel: "\u540C\u671F\u3092\u30AD\u30E3\u30F3\u30BB\u30EB",
  syncCreated: "\u4F5C\u6210",
  syncDeleted: "\u524A\u9664",
  syncDone: "\u540C\u671F\u5B8C\u4E86",
  syncHint: "\u30ED\u30FC\u30AB\u30EB\u306E\u5909\u66F4\u3092\u53CD\u6620\u3057\u3001\u30AB\u30EC\u30F3\u30C0\u30FC\u306E\u7DE8\u96C6\u3092\u53D6\u308A\u8FBC\u3080",
  syncPhase: "\u30D5\u30A7\u30FC\u30BA",
  syncPulled: "\u53D6\u5F97",
  syncRunning: "\u540C\u671F\u4E2D\u2026",
  syncStarted: "\u30AB\u30EC\u30F3\u30C0\u30FC\u306E\u540C\u671F\u3092\u958B\u59CB\u3057\u307E\u3057\u305F",
  syncTitle: "\u30AB\u30EC\u30F3\u30C0\u30FC\u540C\u671F",
  syncUpdated: "\u66F4\u65B0",
  tabAll: "\u3059\u3079\u3066\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3",
  tabMonth: "\u6708",
  tabOverview: "\u6982\u8981",
  tabUpcoming: "\u4ECA\u5F8C",
  tabYear: "\u5E74",
  thisMonthHint: "\u73FE\u5728\u306E\u6708",
  timeline: "\u6708\u5225\u306E\u652F\u6255\u3044",
  timelineHint: "\u4ECA\u5F8C 12 \u304B\u6708\u3001\u7DD1\u306F\u524D\u6255\u3044\u6E08\u307F",
  top: "\u5E74\u9593\u3067\u6700\u3082\u9AD8\u984D",
  topHint: "\u5E74\u9593\u30B3\u30B9\u30C8\u4E0A\u4F4D 5 \u4EF6",
  totalCol: "\u5408\u8A08",
  totalShort: "\u5408\u8A08",
  unfreeze: "\u51CD\u7D50\u89E3\u9664",
  unfrozenDone: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u518D\u958B\u3057\u307E\u3057\u305F",
  unmarkPaid: "\u652F\u6255\u3044\u6E08\u307F\u30DE\u30FC\u30AF\u3092\u6D88\u3059",
  unmarkWholeMonth: "\u6708\u5168\u4F53\u306E\u30DE\u30FC\u30AF\u3092\u6D88\u3059",
  unmarkedPaid: "\u652F\u6255\u3044\u6E08\u307F\u30DE\u30FC\u30AF\u3092\u6D88\u3057\u307E\u3057\u305F",
  unmarkedWhole: "\u6708\u306E\u30DE\u30FC\u30AF\u3092\u6D88\u3057\u307E\u3057\u305F",
  upcoming: "\u4ECA\u5F8C\u306E\u8ACB\u6C42",
  updated: "\u66F4\u65B0\u6E08\u307F",
  welcomeBody: "\u6700\u521D\u306E\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u8FFD\u52A0\u3059\u308B\u304B\u3001\u8A2D\u5B9A\u3067\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  welcomeTitle: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3078\u3088\u3046\u3053\u305D",
  yearAllHint: "12 \u304B\u6708\u9593\u306E\u5B9A\u671F + \u5358\u767A",
  nav: {
    subscriptions: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3"
  },
  palette: {
    open: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A\u30DA\u30FC\u30B8\u3092\u958B\u304F",
    month: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A\u4ECA\u6708",
    upcoming: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A\u4ECA\u5F8C\u306E\u8ACB\u6C42",
    year: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A\u5E74\u3068\u30B0\u30E9\u30D5",
    sync: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A\u30AB\u30EC\u30F3\u30C0\u30FC\u3092\u540C\u671F",
    settings: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\uFF1A\u8A2D\u5B9A"
  },
  composer: {
    subscriptions: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3"
  },
  openPage: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u3092\u958B\u304F",
  openPageTip: "\u30B5\u30D6\u30B9\u30AF\u30EA\u30D7\u30B7\u30E7\u30F3\u30DA\u30FC\u30B8\u3092\u958B\u304F",
  filterAll: "\u3059\u3079\u3066",
  filterRecurring: "\u5B9A\u671F",
  filterOneOff: "\u5358\u767A",
  filterPaid: "\u652F\u6255\u3044\u6E08\u307F",
  filterFrozen: "\u51CD\u7D50",
  sortDate: "\u6B21\u56DE\u8ACB\u6C42",
  sortYear: "\u5E74\u9593\u30B3\u30B9\u30C8",
  sortAmount: "\u91D1\u984D",
  sortName: "\u540D\u524D",
  ratesIncomplete: "\u4E00\u90E8\u306E\u901A\u8CA8\u3092\u63DB\u7B97\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u901A\u8CA8\u3054\u3068\u306E\u5408\u8A08\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002"
};

// locales/ko.json
var ko_default = {
  meta: {
    name: "\uAD6C\uB3C5"
  },
  errors: {
    bad_request: "\uC694\uCCAD\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    subscription_not_found: "\uD574\uB2F9 \uAD6C\uB3C5\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    not_found: "\uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    validation_error: "\uC77C\uBD80 \uD544\uB4DC\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    invalid_name: "\uAD6C\uB3C5 \uC774\uB984\uC740 \uD544\uC218\uC785\uB2C8\uB2E4.",
    invalid_amount: "\uAE08\uC561\uC740 0 \uC774\uC0C1\uC758 \uC22B\uC790\uC5EC\uC57C \uD569\uB2C8\uB2E4.",
    invalid_currency: "\uD1B5\uD654\uB294 3\uC790\uB9AC ISO \uCF54\uB4DC\uC5EC\uC57C \uD569\uB2C8\uB2E4.",
    invalid_period: "\uC9C0\uC6D0\uB418\uB294 \uC8FC\uAE30\uB97C \uC120\uD0DD\uD558\uC138\uC694.",
    invalid_day: "\uC77C\uC740 1\uC5D0\uC11C 31 \uC0AC\uC774\uC5EC\uC57C \uD569\uB2C8\uB2E4.",
    invalid_month: "\uC6D4\uC740 1\uC5D0\uC11C 12 \uC0AC\uC774\uC5EC\uC57C \uD569\uB2C8\uB2E4.",
    invalid_weekday: "\uC694\uC77C\uC740 \uC6D4\uC694\uC77C\uC5D0\uC11C \uC77C\uC694\uC77C \uC0AC\uC774\uC5EC\uC57C \uD569\uB2C8\uB2E4.",
    invalid_date: "\uB0A0\uC9DC\uB294 \uC62C\uBC14\uB978 YYYY-MM-DD \uD615\uC2DD\uC774\uC5B4\uC57C \uD569\uB2C8\uB2E4.",
    invalid_remind_days: "\uC54C\uB9BC \uC77C\uC218\uB294 0\uC5D0\uC11C 30 \uC0AC\uC774\uC758 \uC815\uC218\uC5EC\uC57C \uD569\uB2C8\uB2E4.",
    storage_corrupt: "\uC800\uC7A5\uB41C \uB370\uC774\uD130\uB97C \uC77D\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    fx_unavailable: "\uC9C0\uAE08\uC740 \uD658\uC728\uC744 \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    legacy_not_found: "\uC774\uC804 \uAD6C\uB3C5 \uD30C\uC77C\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    legacy_corrupt: "\uC774\uC804 \uAD6C\uB3C5 \uD30C\uC77C\uC744 \uC77D\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    google_not_configured: "Google Calendar\uAC00 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.",
    google_no_client: "Google OAuth \uD074\uB77C\uC774\uC5B8\uD2B8 \uC790\uACA9 \uC99D\uBA85\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
    google_needs_auth: "Google \uC778\uC99D\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.",
    google_auth_expired: "Google \uC778\uC99D\uC774 \uB9CC\uB8CC\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uCE98\uB9B0\uB354\uB97C \uB2E4\uC2DC \uC5F0\uACB0\uD558\uC138\uC694.",
    google_auth_failed: "Google \uC778\uC99D\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4.",
    google_bad_client: "\uC62C\uBC14\uB978 Google OAuth \uD074\uB77C\uC774\uC5B8\uD2B8 JSON\uC774 \uC544\uB2D9\uB2C8\uB2E4.",
    google_bad_token: "\uC62C\uBC14\uB978 Google \uD1A0\uD070 JSON\uC774 \uC544\uB2D9\uB2C8\uB2E4.",
    google_token_missing_client: "\uD1A0\uD070\uC5D0 \uC77C\uCE58\uD558\uB294 OAuth \uD074\uB77C\uC774\uC5B8\uD2B8 ID\uC640 \uC2DC\uD06C\uB9BF\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.",
    google_scope_missing: "Google Calendar \uAD8C\uD55C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uCE98\uB9B0\uB354\uB97C \uB2E4\uC2DC \uC5F0\uACB0\uD558\uC138\uC694.",
    google_rate_limited: "Google\uC5D0\uC11C \uC694\uCCAD \uC18D\uB3C4\uB97C \uB2A6\uCD94\uB77C\uACE0 \uC694\uCCAD\uD588\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.",
    google_unavailable: "\uC9C0\uAE08\uC740 Google Calendar\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    google_bad_response: "Google\uC5D0\uC11C \uC608\uC0C1\uCE58 \uBABB\uD55C \uC751\uB2F5\uC744 \uBC18\uD658\uD588\uC2B5\uB2C8\uB2E4.",
    calendar_not_found: "\uD574\uB2F9 \uCE98\uB9B0\uB354\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    calendar_no_access: "\uC120\uD0DD\uD55C \uCE98\uB9B0\uB354\uC5D0 \uC561\uC138\uC2A4\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    event_not_found: "\uD574\uB2F9 \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    sync_in_progress: "\uB3D9\uAE30\uD654\uAC00 \uC774\uBBF8 \uC2E4\uD589 \uC911\uC785\uB2C8\uB2E4.",
    sync_cancelled: "\uB3D9\uAE30\uD654\uAC00 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",
    import_review_required: "\uB3D9\uAE30\uD654\uD558\uAE30 \uC804\uC5D0 \uAE30\uC874 \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8\uB97C \uAC80\uD1A0\uD558\uC138\uC694.",
    conflict_not_found: "\uD574\uB2F9 \uCDA9\uB3CC\uC774 \uB354 \uC774\uC0C1 \uC874\uC7AC\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    conflict_stale: "\uBD88\uB7EC\uC628 \uD6C4 \uCDA9\uB3CC\uC774 \uBCC0\uACBD\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC5C5\uB370\uC774\uD2B8\uB41C \uAC12\uC744 \uAC80\uD1A0\uD558\uC138\uC694.",
    network_error: "\uC11C\uBC84\uC5D0 \uC5F0\uACB0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.",
    response_too_large: "\uC751\uB2F5\uC774 \uB108\uBB34 \uD07D\uB2C8\uB2E4.",
    unknown: "\uBB38\uC81C\uAC00 \uBC1C\uC0DD\uD588\uC2B5\uB2C8\uB2E4."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D\uC5D0 \uAE08\uC561\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
    legacy_skipped_entry: "\uD56D\uBAA9 {index}\uC744(\uB97C) \uAC74\uB108\uB6F0\uC5C8\uC2B5\uB2C8\uB2E4.",
    reminder_unsupported: "\u201C{name}\u201D\uC758 \uC77C\uBD80 \uC54C\uB9BC \uC77C\uC218\uB294 Google \uCE98\uB9B0\uB354\uC5D0 \uC800\uC7A5\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    duplicate_event: "\uC911\uBCF5\uB41C \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8\uB97C \uBB34\uC2DC\uD588\uC2B5\uB2C8\uB2E4({subscriptionId})."
  },
  periods: {
    monthly: "\uB9E4\uC6D4",
    quarterly: "\uBD84\uAE30\uBCC4",
    yearly: "\uB9E4\uB144",
    weekly: "\uB9E4\uC8FC",
    once: "\uC77C\uD68C\uC131"
  },
  periods_short: {
    monthly: "\uC6D4",
    quarterly: "\uBD84\uAE30",
    yearly: "\uB144",
    weekly: "\uC8FC",
    once: "1\uD68C"
  },
  months: {
    "1": "1\uC6D4",
    "2": "2\uC6D4",
    "3": "3\uC6D4",
    "4": "4\uC6D4",
    "5": "5\uC6D4",
    "6": "6\uC6D4",
    "7": "7\uC6D4",
    "8": "8\uC6D4",
    "9": "9\uC6D4",
    "10": "10\uC6D4",
    "11": "11\uC6D4",
    "12": "12\uC6D4"
  },
  chat: {
    summary: "\uAD6C\uB3C5 \xB7 {date}\n\uC774\uBC88 \uB2EC: {month_total}\n\uC62C\uD574(\uC815\uAE30): {year_total}",
    not_configured: "\uC544\uC9C1 \uAD6C\uB3C5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
    status_ok: "\uAD6C\uB3C5: {count}\n\uB3D9\uACB0\uB428: {frozen}\n\uCE98\uB9B0\uB354: {calendar}\n\uB9C8\uC9C0\uB9C9 \uB3D9\uAE30\uD654: {last_sync}",
    status_sync: "\uB3D9\uAE30\uD654: {phase}{detail}",
    upcoming_header: "\uC608\uC815 \uACB0\uC81C",
    month_header: "{month} \uACB0\uC81C",
    year_line: "\uC62C\uD574(\uC815\uAE30): {total}",
    rate_line: "\uD658\uC728: {date} \xB7 {base} ({source})",
    empty: "\uC77C\uCE58\uD558\uB294 \uAD6C\uB3C5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
    more: "+{count}\uAC1C \uB354",
    lang_set: "\uCC44\uD305 \uC5B8\uC5B4\uAC00 {locale}(\uC73C)\uB85C \uC124\uC815\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",
    lang_unsupported: "{locale}\uC740(\uB294) \uC9C0\uC6D0\uB418\uC9C0 \uC54A\uB294 \uC5B8\uC5B4\uC785\uB2C8\uB2E4.",
    search_header: "\uAC80\uC0C9 \uACB0\uACFC",
    sync_started: "\uCE98\uB9B0\uB354 \uB3D9\uAE30\uD654\uAC00 \uC2DC\uC791\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",
    sync_none: "\uC5F0\uACB0\uB41C \uCE98\uB9B0\uB354\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",
    conflicts: "\uBBF8\uD574\uACB0 \uCDA9\uB3CC: {count}"
  },
  about_dataPath: "\uB370\uC774\uD130 \uD3F4\uB354",
  about_diagnosticsHint: "\uC9C4\uB2E8 \uC815\uBCF4(\uBE44\uBC00 \uC5C6\uC74C)",
  about_license: "\uB77C\uC774\uC120\uC2A4",
  about_openRepository: "\uC800\uC7A5\uC18C \uC5F4\uAE30",
  about_outbound: "\uC678\uBD80 \uD638\uC2A4\uD2B8",
  about_outboundHosts: "open.er-api.com(\uD658\uC728), Google Calendar API(\uC5F0\uACB0 \uD6C4\uC5D0\uB9CC)",
  about_repository: "\uC800\uC7A5\uC18C",
  about_version: "\uBC84\uC804",
  add: "\uAD6C\uB3C5 \uCD94\uAC00",
  addTitle: "\uC0C8 \uAD6C\uB3C5",
  added: "\uAD6C\uB3C5\uC744 \uCD94\uAC00\uD588\uC2B5\uB2C8\uB2E4",
  allSubs: "\uBAA8\uB4E0 \uAD6C\uB3C5",
  appLoading: "\uBD88\uB7EC\uC624\uB294 \uC911\u2026",
  autoSync_6h: "6\uC2DC\uAC04\uB9C8\uB2E4",
  autoSync_daily: "\uB9E4\uC77C",
  autoSync_off: "\uB054",
  autoSync_weekly: "\uB9E4\uC8FC",
  backToOverview: "\uAC1C\uC694\uB85C \uB3CC\uC544\uAC00\uAE30",
  calendar_create: "\uCE98\uB9B0\uB354 \uB9CC\uB4E4\uAE30",
  calendar_createHint: "\uC804\uC6A9 \uCE98\uB9B0\uB354\uB97C \uC0AC\uC6A9\uD558\uBA74 \uAD6C\uB3C5 \uC774\uBCA4\uD2B8\uB97C \uBD84\uB9AC\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4(\uC2DC\uAC04\uB300 {timeZone}).",
  calendar_createPlaceholder: "\uAD6C\uB3C5",
  calendar_none: "\uC544\uC9C1 \uC120\uD0DD\uD55C \uCE98\uB9B0\uB354\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
  calendar_select: "\uC774 \uCE98\uB9B0\uB354 \uC0AC\uC6A9",
  calendar_selected: "\uC120\uD0DD\uB428",
  calendar_switchLeave: "\uC774\uC804 \uC774\uBCA4\uD2B8 \uC720\uC9C0",
  calendar_switchMove: "Hermes \uC774\uBCA4\uD2B8 \uC774\uB3D9",
  calendar_switchPrompt: "Hermes \uC774\uBCA4\uD2B8\uB97C \uC5B4\uB514\uB85C \uC774\uB3D9\uD560\uAE4C\uC694?",
  calendar_title: "\uCE98\uB9B0\uB354",
  cancel: "\uCDE8\uC18C",
  categoryHint: "\uC120\uD0DD \uC0AC\uD56D: \uC18C\uD504\uD2B8\uC6E8\uC5B4, \uC5D4\uD130\uD14C\uC778\uBA3C\uD2B8\u2026",
  clickMonth: "\uB9C9\uB300\uB97C \uD074\uB9AD\uD558\uBA74 \uC138\uBD80\uC815\uBCF4\uB97C \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4",
  close: "\uB2EB\uAE30",
  conflictApply: "\uC801\uC6A9",
  conflictDestructiveConfirm: "\uB85C\uCEEC \uB610\uB294 \uC6D0\uACA9 \uB370\uC774\uD130\uAC00 \uBCC0\uACBD\uB429\uB2C8\uB2E4. \uACC4\uC18D\uD560\uAE4C\uC694?",
  conflictDestructiveTitle: "\uD574\uACB0 \uD655\uC778",
  conflictKind_field_conflict: "\uD544\uB4DC \uCDA9\uB3CC",
  conflictKind_local_deleted_remote_changed: "\uB85C\uCEEC\uC5D0\uC11C \uC0AD\uC81C\uB428, \uCE98\uB9B0\uB354\uC5D0\uC11C \uBCC0\uACBD\uB428",
  conflictKind_orphan_event: "\uAD6C\uB3C5\uC774 \uC5C6\uB294 \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8",
  conflictKind_remote_deleted: "\uCE98\uB9B0\uB354\uC5D0\uC11C \uC0AD\uC81C\uB428",
  conflictKind_unparseable_event: "\uC77D\uC744 \uC218 \uC5C6\uB294 \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8",
  conflictLocal: "Hermes",
  conflictRemote: "\uCE98\uB9B0\uB354",
  conflictStaleNotice: "\uBD88\uB7EC\uC628 \uD6C4 \uCDA9\uB3CC\uC774 \uBCC0\uACBD\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC0C8\uB85C \uACE0\uCE68\uB41C \uAC12\uC744 \uAC80\uD1A0\uD558\uC138\uC694.",
  conflict_action_apply: "\uC801\uC6A9",
  conflict_action_delete_local: "\uB85C\uCEEC \uAD6C\uB3C5 \uC0AD\uC81C",
  conflict_action_delete_remote: "\uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8 \uC0AD\uC81C",
  conflict_action_ignore: "\uC774\uBCA4\uD2B8 \uBB34\uC2DC",
  conflict_action_import: "\uAD6C\uB3C5\uC73C\uB85C \uAC00\uC838\uC624\uAE30",
  conflict_action_recreate: "\uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8 \uB2E4\uC2DC \uB9CC\uB4E4\uAE30",
  conflict_action_restore: "\uAD6C\uB3C5 \uBCF5\uC6D0",
  conflict_action_rewrite: "Hermes\uC5D0\uC11C \uC774\uBCA4\uD2B8 \uB2E4\uC2DC \uC791\uC131",
  conflictsEmpty: "\uBBF8\uD574\uACB0 \uCDA9\uB3CC\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  conflictsHint: "\uAC01 \uCC28\uC774\uC810\uC5D0\uC11C \uC720\uC9C0\uD560 \uD56D\uBAA9\uC744 \uC120\uD0DD\uD558\uC138\uC694.",
  conflictsTitle: "\uCDA9\uB3CC",
  copied: "\uBCF5\uC0AC\uB428",
  copyFailed: "\uBCF5\uC0AC\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
  copySummary: "\uC694\uC57D \uBCF5\uC0AC",
  copySummaryHint: "\uD569\uACC4\uC640 \uC608\uC815 \uACB0\uC81C\uC758 \uD14D\uC2A4\uD2B8 \uC694\uC57D \uBCF5\uC0AC",
  countCol: "\uAC1C\uC218",
  create: "\uB9CC\uB4E4\uAE30",
  currencyShare: "\uD1B5\uD654 \uBE44\uC911",
  daysShort: "\uC77C",
  edit: "\uD3B8\uC9D1",
  editHint: "\uAE08\uC561, \uC77C\uC815 \uBC0F \uC54C\uB9BC.",
  editTitle: "\uAD6C\uB3C5 \uD3B8\uC9D1",
  empty: "\uC5EC\uAE30\uC5D0 \uC544\uBB34\uAC83\uB3C4 \uC5C6\uC2B5\uB2C8\uB2E4",
  emptyHint: "\uC774 \uD544\uD130\uC640 \uC77C\uCE58\uD558\uB294 \uD56D\uBAA9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  emptyHorizonHint: "\uC774 \uAE30\uAC04\uC5D0\uB294 \uACB0\uC81C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uB354 \uAE34 \uBC94\uC704\uB97C \uC2DC\uB3C4\uD558\uC138\uC694.",
  emptyMonthHint: "\uC774\uBC88 \uB2EC\uC5D0\uB294 \uACB0\uC81C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",
  errorTitle: "\uAD6C\uB3C5\uC744 \uBD88\uB7EC\uC62C \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
  fieldAmount: "\uAE08\uC561",
  fieldCategory: "\uCE74\uD14C\uACE0\uB9AC",
  fieldCurrency: "\uD1B5\uD654",
  fieldDate: "\uB0A0\uC9DC(YYYY-MM-DD)",
  fieldDay: "\uACB0\uC81C\uC77C",
  fieldFrozen: "\uB3D9\uACB0",
  fieldFrozenHint: "\uBAA9\uB85D\uC5D0\uB294 \uB0A8\uC9C0\uB9CC \uD569\uACC4\uC640 \uCE98\uB9B0\uB354\uC5D0\uC11C\uB294 \uC81C\uC678\uB429\uB2C8\uB2E4",
  fieldMonth: "\uC6D4",
  fieldName: "\uC774\uB984",
  fieldNote: "\uBA54\uBAA8",
  fieldPeriod: "\uC8FC\uAE30",
  fieldRemind: "\uC0AC\uC804 \uC54C\uB9BC(\uC77C)",
  fieldWeekday: "\uC694\uC77C",
  fields: {
    amount: "\uAE08\uC561",
    currency: "\uD1B5\uD654",
    date: "\uB0A0\uC9DC",
    day: "\uC77C",
    month: "\uC6D4",
    name: "\uC774\uB984",
    note: "\uBA54\uBAA8",
    period: "\uC8FC\uAE30",
    remind_days: "\uC54C\uB9BC",
    weekday: "\uC694\uC77C"
  },
  freeze: "\uB3D9\uACB0",
  frozenBadge: "\uB3D9\uACB0\uB428",
  frozenDone: "\uAD6C\uB3C5\uC744 \uB3D9\uACB0\uD588\uC2B5\uB2C8\uB2E4",
  frozenHint: "\uD569\uACC4, \uC608\uC815 \uACB0\uC81C \uBC0F \uCE98\uB9B0\uB354\uC5D0\uC11C \uC81C\uC678\uB429\uB2C8\uB2E4",
  frozenPanel: "\uB3D9\uACB0\uB41C \uAD6C\uB3C5",
  frozenSince: "\uB3D9\uACB0\uC77C",
  googleState_error: "\uC624\uB958",
  googleState_expired: "\uC778\uC99D \uB9CC\uB8CC\uB428",
  googleState_needs_auth: "\uC778\uC99D \uD544\uC694",
  googleState_no_client: "OAuth \uD074\uB77C\uC774\uC5B8\uD2B8 \uD544\uC694",
  googleState_not_configured: "\uC5F0\uACB0\uB418\uC9C0 \uC54A\uC74C",
  googleState_ready: "\uC5F0\uACB0\uB428",
  google_authDone: "\uC778\uC99D \uC644\uB8CC",
  google_authPending: "Google \uC778\uC99D\uC744 \uAE30\uB2E4\uB9AC\uB294 \uC911\u2026",
  google_cancelAuth: "\uC778\uC99D \uCDE8\uC18C",
  google_client: "OAuth \uD074\uB77C\uC774\uC5B8\uD2B8",
  google_clientId: "\uD074\uB77C\uC774\uC5B8\uD2B8 ID",
  google_clientMissing: "Google Cloud\uC5D0\uC11C \uB370\uC2A4\uD06C\uD1B1 OAuth \uD074\uB77C\uC774\uC5B8\uD2B8\uB97C \uB9CC\uB4E4\uACE0 \uD574\uB2F9 JSON\uC744 \uC5EC\uAE30\uC5D0 \uBD99\uC5EC\uB123\uC73C\uC138\uC694.",
  google_clientPlaceholder: "\uB2E4\uC6B4\uB85C\uB4DC\uD55C OAuth \uD074\uB77C\uC774\uC5B8\uD2B8 JSON \uBD99\uC5EC\uB123\uAE30",
  google_clientReady: "OAuth \uD074\uB77C\uC774\uC5B8\uD2B8\uB97C \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4",
  google_codePlaceholder: "\uC778\uC99D \uCF54\uB4DC \uB610\uB294 \uB9AC\uB514\uB809\uC158 URL",
  google_connected: "\uC5F0\uACB0\uB428",
  google_disconnect: "\uCE98\uB9B0\uB354 \uC5F0\uACB0 \uD574\uC81C",
  google_disconnectConfirm: "\uC774 \uD50C\uB7EC\uADF8\uC778\uC5D0\uC11C Google Calendar \uC5F0\uACB0\uC744 \uD574\uC81C\uD560\uAE4C\uC694?",
  google_disconnectHint: "\uB85C\uCEEC \uAD6C\uB3C5\uC740 \uC720\uC9C0\uB418\uBA70 \uCE98\uB9B0\uB354 \uB3D9\uAE30\uD654\uAC00 \uC911\uC9C0\uB429\uB2C8\uB2E4.",
  google_disconnectRemoveEvents: "Hermes\uC5D0\uC11C \uB9CC\uB4E0 \uC774\uBCA4\uD2B8 \uC0AD\uC81C",
  google_disconnectRevoke: "Google \uD1A0\uD070 \uCDE8\uC18C",
  google_disconnectTitle: "\uCE98\uB9B0\uB354 \uC5F0\uACB0 \uD574\uC81C",
  google_disconnected: "\uCE98\uB9B0\uB354 \uC5F0\uACB0\uC744 \uD574\uC81C\uD588\uC2B5\uB2C8\uB2E4",
  google_disconnectedState: "\uC5F0\uACB0\uB418\uC9C0 \uC54A\uC74C",
  google_importGate: "\uAE30\uC874 \uC774\uBCA4\uD2B8 \uAC80\uD1A0",
  google_importGateHint: "\uCCAB \uB3D9\uAE30\uD654 \uC804\uC5D0 \uAE30\uC874 \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8\uB97C \uAC00\uC838\uC624\uAC70\uB098 \uAC74\uB108\uB6F0\uC5B4\uC57C \uD569\uB2C8\uB2E4.",
  google_lastSync: "\uB9C8\uC9C0\uB9C9 \uB3D9\uAE30\uD654",
  google_links: "Google Cloud \uB9C1\uD06C",
  google_neverSynced: "\uB3D9\uAE30\uD654\uD55C \uC801 \uC5C6\uC74C",
  google_openAudience: "\uD14C\uC2A4\uD2B8 \uC0AC\uC6A9\uC790",
  google_openAuth: "\uC778\uC99D \uD398\uC774\uC9C0 \uC5F4\uAE30",
  google_openCredentials: "\uC790\uACA9 \uC99D\uBA85",
  google_openDocs: "OAuth \uBB38\uC11C",
  google_openLibrary: "Calendar API \uC0AC\uC6A9 \uC124\uC815",
  google_saveClient: "OAuth \uD074\uB77C\uC774\uC5B8\uD2B8 \uC800\uC7A5",
  google_saveToken: "\uD1A0\uD070 \uC800\uC7A5",
  google_scopes: "\uBD80\uC5EC\uB41C \uBC94\uC704",
  google_startAuth: "Google\uB85C \uC778\uC99D",
  google_status: "Google Calendar",
  google_statusHint: "\uC120\uD0DD\uC801 \uCE98\uB9B0\uB354 \uC5F0\uB3D9",
  google_stepAuth: "3. \uC778\uC99D: Google \uB9C1\uD06C\uB97C \uC5F4\uACE0 \uD544\uC694\uD558\uBA74 \uCF54\uB4DC\uB97C \uBD99\uC5EC\uB123\uC73C\uC138\uC694",
  google_stepClient: "1. Google Cloud\uC5D0\uC11C \uB370\uC2A4\uD06C\uD1B1 OAuth \uD074\uB77C\uC774\uC5B8\uD2B8\uB97C \uB9CC\uB4E4\uACE0 JSON\uC744 \uBD99\uC5EC\uB123\uC73C\uC138\uC694",
  google_stepToken: "\uB610\uB294 \uAE30\uC874 google_token.json \uBD99\uC5EC\uB123\uAE30",
  google_submitCode: "\uCF54\uB4DC \uC81C\uCD9C",
  google_title: "Google Calendar",
  google_token: "\uD1A0\uD070",
  google_tokenMissing: "\uC544\uC9C1 \uD1A0\uD070\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
  google_tokenPlaceholder: "google_token.json \uB610\uB294 \uD574\uB2F9 \uB0B4\uC6A9 \uBD99\uC5EC\uB123\uAE30",
  google_tokenReady: "\uD1A0\uD070\uC744 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4",
  importAction: "\uC791\uC5C5",
  importAction_create: "\uB9CC\uB4E4\uAE30",
  importAction_link: "\uC5F0\uACB0",
  importAction_skip: "\uAC74\uB108\uB6F0\uAE30",
  importApply: "\uC120\uD0DD \uD56D\uBAA9 \uAC00\uC838\uC624\uAE30",
  importConfidence_high: "\uC2E0\uB8B0\uB3C4 \uB192\uC74C",
  importConfidence_low: "\uC2E0\uB8B0\uB3C4 \uB0AE\uC74C",
  importConfidence_medium: "\uC2E0\uB8B0\uB3C4 \uC911\uAC04",
  importDone: "{count}\uAC1C \uD56D\uBAA9\uC744 \uAC00\uC838\uC654\uC2B5\uB2C8\uB2E4",
  importDuplicate: "\uC911\uBCF5",
  importEmpty: "\uAC00\uC838\uC62C \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
  importHint: "\uAD6C\uB3C5\uC73C\uB85C \uBCC0\uD658\uD560 \uCE98\uB9B0\uB354 \uC774\uBCA4\uD2B8\uB97C \uC120\uD0DD\uD558\uC138\uC694.",
  importIncludeUnmarked: "\uD45C\uC2DC\uB418\uC9C0 \uC54A\uC740 \uC774\uBCA4\uD2B8 \uD3EC\uD568",
  importMatched: "\uAE30\uC874 \uD56D\uBAA9\uACFC \uC77C\uCE58",
  importOpen: "\uCE98\uB9B0\uB354\uC5D0\uC11C \uAC00\uC838\uC624\uAE30",
  importSkip: "\uAC00\uC838\uC624\uAE30 \uAC74\uB108\uB6F0\uAE30",
  importSource_legacy: "\uC774\uC804 \uD50C\uB7EC\uADF8\uC778",
  importSource_managed: "Hermes",
  importSource_unmarked: "\uD45C\uC2DC \uC548 \uB428",
  importTitle: "\uCE98\uB9B0\uB354\uC5D0\uC11C \uAC00\uC838\uC624\uAE30",
  insights: "\uC778\uC0AC\uC774\uD2B8",
  insightsHint: "\uC5F0\uAC04 \uD658\uC0B0 \uBE44\uC6A9 \uBC0F \uD1B5\uD654 \uAD6C\uC131",
  keepLocal: "Hermes \uC720\uC9C0",
  keepRemote: "\uCE98\uB9B0\uB354 \uC720\uC9C0",
  labels: {
    today: "\uC624\uB298",
    tomorrow: "\uB0B4\uC77C",
    days_overdue: {
      one: "{count}\uC77C \uC5F0\uCCB4",
      other: "{count}\uC77C \uC5F0\uCCB4",
      few: "{count}\uC77C \uC5F0\uCCB4",
      many: "{count}\uC77C \uC5F0\uCCB4"
    },
    days_in: {
      one: "{count}\uC77C \uD6C4",
      other: "{count}\uC77C \uD6C4",
      few: "{count}\uC77C \uD6C4",
      many: "{count}\uC77C \uD6C4"
    }
  },
  legacyBanner: "\uAD6C\uB3C5 {count}\uAC1C\uAC00 \uD3EC\uD568\uB41C \uC774\uC804 \uD50C\uB7EC\uADF8\uC778 \uD30C\uC77C\uC744 \uCC3E\uC558\uC2B5\uB2C8\uB2E4.",
  legacyBannerTitle: "\uC774\uC804 \uAD6C\uB3C5\uC744 \uCC3E\uC558\uC2B5\uB2C8\uB2E4",
  legacyEmpty: "\uAC00\uC838\uC62C \uD56D\uBAA9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  legacyHint: "\uAC00\uC838\uC624\uAE30 \uC804\uC5D0 \uC774\uC804 \uAC1C\uC778 \uD50C\uB7EC\uADF8\uC778\uC758 \uAD6C\uB3C5\uC744 \uAC80\uD1A0\uD558\uC138\uC694.",
  legacyImport: "\uAC00\uC838\uC624\uAE30",
  legacyImported: "\uAD6C\uB3C5 {count}\uAC1C\uB97C \uAC00\uC838\uC654\uC2B5\uB2C8\uB2E4",
  legacyOpen: "\uAC80\uD1A0",
  legacyTitle: "\uC774\uC804 \uAD6C\uB3C5 \uAC00\uC838\uC624\uAE30",
  markPaid: "\uACB0\uC81C \uC644\uB8CC\uB85C \uD45C\uC2DC",
  markWholeMonth: "\uC804\uCCB4 \uC6D4 \uACB0\uC81C \uC644\uB8CC\uB85C \uD45C\uC2DC",
  markedPaid: "\uACB0\uC81C \uC644\uB8CC\uB85C \uD45C\uC2DC\uD588\uC2B5\uB2C8\uB2E4",
  markedWhole: "\uC804\uCCB4 \uC6D4\uC744 \uACB0\uC81C \uC644\uB8CC\uB85C \uD45C\uC2DC\uD588\uC2B5\uB2C8\uB2E4",
  monthCol: "\uC6D4",
  monthHint: "\uC120\uD0DD\uD55C \uC6D4",
  monthTable: "\uC6D4",
  monthTableHint: "\uC120\uACB0\uC81C vs \uC608\uC815",
  monthTotal: "\uC6D4 \uD569\uACC4",
  nameHint: "Netflix",
  nextCharge: "\uB2E4\uC74C \uACB0\uC81C",
  noNextCharge: "\uB2E4\uC74C \uACB0\uC81C \uC5C6\uC74C",
  other: "\uAE30\uD0C0",
  pageTitle: "\uAD6C\uB3C5",
  paid: "\uACB0\uC81C \uC644\uB8CC",
  paidBadge: "\uACB0\uC81C \uC644\uB8CC",
  paidCol: "\uACB0\uC81C \uC644\uB8CC",
  passed: "\uC9C0\uB0A8",
  perDay: "\uC77C\uB2F9",
  perMonth: "\uC6D4\uB2F9",
  perYear: "\uC5F0\uB2F9",
  perYearTotal: "\uC5F0\uAC04",
  planned: "\uC608\uC815",
  plannedCol: "\uC608\uC815",
  policy_ask: "\uBB3C\uC5B4\uBCF4\uAE30",
  policy_autoSync: "\uC790\uB3D9 \uB3D9\uAE30\uD654",
  policy_conflict: "\uCDA9\uB3CC \uC815\uCC45",
  policy_conflictHint: "\uC591\uCABD\uC5D0\uC11C \uAC19\uC740 \uD544\uB4DC\uB97C \uBCC0\uACBD\uD588\uC744 \uB54C\uC758 \uCC98\uB9AC \uBC29\uBC95",
  policy_local: "Hermes \uC6B0\uC120",
  policy_remote: "\uCE98\uB9B0\uB354 \uC6B0\uC120",
  policy_syncDebounceMs: "\uB3D9\uAE30\uD654 \uB514\uBC14\uC6B4\uC2A4(ms)",
  policy_syncDebounceMsHint: "\uB85C\uCEEC \uBCC0\uACBD\uC744 \uB3D9\uAE30\uD654\uD558\uAE30 \uC804 \uC9C0\uC5F0 \uC2DC\uAC04",
  policy_syncOnChange: "\uBCC0\uACBD \uC2DC \uB3D9\uAE30\uD654",
  policy_syncOnChangeHint: "\uB85C\uCEEC \uD3B8\uC9D1\uC744 \uCE98\uB9B0\uB354\uC5D0 \uC790\uB3D9\uC73C\uB85C \uD478\uC2DC",
  refresh: "\uC0C8\uB85C \uACE0\uCE68",
  reminderOnly: "\uC54C\uB9BC\uB9CC",
  remove: "\uC0AD\uC81C",
  removeTitle: "\uAD6C\uB3C5\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?",
  removed: "\uAD6C\uB3C5\uC744 \uC0AD\uC81C\uD588\uC2B5\uB2C8\uB2E4",
  retry: "\uB2E4\uC2DC \uC2DC\uB3C4",
  save: "\uC800\uC7A5",
  saved: "\uC800\uC7A5\uB428",
  saving: "\uC800\uC7A5 \uC911\u2026",
  search: "\uAD6C\uB3C5 \uAC80\uC0C9",
  settings_auto: "\uC790\uB3D9(\uC5B8\uC5B4 \uAE30\uC900)",
  settings_baseCurrency: "\uAE30\uBCF8 \uD1B5\uD654",
  settings_baseCurrencyHint: "\uD658\uC0B0\uB41C \uD569\uACC4\uC5D0 \uC0AC\uC6A9",
  settings_chatButton: "\uC785\uB825\uCC3D \uBC84\uD2BC \uD45C\uC2DC",
  settings_clearRates: "\uD658\uC728 \uCE90\uC2DC \uC9C0\uC6B0\uAE30",
  settings_convert: "\uD569\uACC4 \uD658\uC0B0",
  settings_convertHint: "\uAE30\uBCF8 \uD1B5\uD654\uB85C \uD569\uACC4 \uD45C\uC2DC",
  settings_dataPath: "\uD50C\uB7EC\uADF8\uC778 \uB370\uC774\uD130 \uD3F4\uB354",
  settings_defaultTab: "\uAE30\uBCF8 \uD0ED",
  settings_export: "\uB370\uC774\uD130 \uB0B4\uBCF4\uB0B4\uAE30",
  settings_exportHint: "\uAD6C\uB3C5\uC744 JSON \uB610\uB294 CSV\uB85C \uB2E4\uC6B4\uB85C\uB4DC",
  settings_horizonDays: "\uC608\uC815 \uAE30\uAC04",
  settings_legacy: "\uC774\uC804 \uD30C\uC77C",
  settings_legacyFound: "\uC774\uC804 \uD50C\uB7EC\uADF8\uC778\uC758 \uD56D\uBAA9 {count}\uAC1C\uB97C \uCC3E\uC558\uC2B5\uB2C8\uB2E4",
  settings_legacyImport: "\uAC80\uD1A0 \uBC0F \uAC00\uC838\uC624\uAE30",
  settings_legacyNone: "\uC774\uC804 \uAD6C\uB3C5 \uD30C\uC77C\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
  settings_legacyPlugin: "\uC774\uC804 \uD50C\uB7EC\uADF8\uC778\uC774 \uC544\uC9C1 \uC124\uCE58\uB418\uC5B4 \uC788\uC74C",
  settings_paths: "\uACBD\uB85C",
  settings_rates: "\uD658\uC728",
  settings_ratesCleared: "\uD658\uC728 \uCE90\uC2DC\uB97C \uC9C0\uC6E0\uC2B5\uB2C8\uB2E4",
  settings_ratesHint: "open.er-api.com\uC5D0\uC11C 12\uC2DC\uAC04 \uCE90\uC2DC",
  settings_remindDays: "\uAE30\uBCF8 \uC54C\uB9BC \uC77C\uC218",
  settings_remindDaysHint: "\uC0C8 \uAD6C\uB3C5\uC5D0 \uC0AC\uC6A9",
  settings_saveFailed: "\uC124\uC815\uC744 \uC800\uC7A5\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
  settings_saved: "\uC800\uC7A5\uB428",
  settings_saving: "\uC800\uC7A5 \uC911\u2026",
  sortBy: "\uC815\uB82C \uAE30\uC900",
  statFrozen: "\uC5F0\uAC04 \uB3D9\uACB0 \uAE08\uC561",
  statMonth: "\uC774\uBC88 \uB2EC",
  statOneOff: "\uC77C\uD68C\uC131 \uACB0\uC81C",
  statPaidAhead: "\uC120\uACB0\uC81C",
  statPlanned: "\uC608\uC815",
  statRemaining: "\uC774\uBC88 \uB2EC \uB0A8\uC740 \uAE08\uC561",
  statYear: "\uC5F0\uAC04 \uC815\uAE30 \uC9C0\uCD9C",
  statYearAll: "\uC5F0\uAC04 \uD569\uACC4",
  statYearRecurring: "\uC5F0\uAC04 \uC815\uAE30 \uC9C0\uCD9C",
  structure: "\uC9C0\uCD9C \uAD6C\uC870",
  structureHint: "\uCE74\uD14C\uACE0\uB9AC\uBCC4 \uC5F0\uAC04 \uBE44\uC6A9",
  sync: "\uCE98\uB9B0\uB354 \uB3D9\uAE30\uD654",
  syncCancel: "\uB3D9\uAE30\uD654 \uCDE8\uC18C",
  syncCreated: "\uC0DD\uC131\uB428",
  syncDeleted: "\uC0AD\uC81C\uB428",
  syncDone: "\uB3D9\uAE30\uD654 \uC644\uB8CC",
  syncHint: "\uB85C\uCEEC \uBCC0\uACBD\uC744 \uD478\uC2DC\uD558\uACE0 \uCE98\uB9B0\uB354 \uD3B8\uC9D1\uC744 \uAC00\uC838\uC634",
  syncPhase: "\uB2E8\uACC4",
  syncPulled: "\uAC00\uC838\uC634",
  syncRunning: "\uB3D9\uAE30\uD654 \uC911\u2026",
  syncStarted: "\uCE98\uB9B0\uB354 \uB3D9\uAE30\uD654\uAC00 \uC2DC\uC791\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
  syncTitle: "\uCE98\uB9B0\uB354 \uB3D9\uAE30\uD654",
  syncUpdated: "\uC5C5\uB370\uC774\uD2B8\uB428",
  tabAll: "\uBAA8\uB4E0 \uAD6C\uB3C5",
  tabMonth: "\uC6D4",
  tabOverview: "\uAC1C\uC694",
  tabUpcoming: "\uC608\uC815",
  tabYear: "\uC5F0\uAC04",
  thisMonthHint: "\uD604\uC7AC \uC6D4",
  timeline: "\uC6D4\uBCC4 \uACB0\uC81C",
  timelineHint: "\uB2E4\uC74C 12\uAC1C\uC6D4, \uB179\uC0C9\uC740 \uC120\uACB0\uC81C",
  top: "\uC5F0\uAC04 \uCD5C\uACE0 \uBE44\uC6A9",
  topHint: "\uC5F0\uAC04 \uBE44\uC6A9 \uC0C1\uC704 5\uAC1C",
  totalCol: "\uD569\uACC4",
  totalShort: "\uD569\uACC4",
  unfreeze: "\uB3D9\uACB0 \uD574\uC81C",
  unfrozenDone: "\uAD6C\uB3C5\uC774 \uB2E4\uC2DC \uD65C\uC131\uD654\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
  unmarkPaid: "\uACB0\uC81C \uC644\uB8CC \uD45C\uC2DC \uD574\uC81C",
  unmarkWholeMonth: "\uC804\uCCB4 \uC6D4 \uD45C\uC2DC \uD574\uC81C",
  unmarkedPaid: "\uACB0\uC81C \uC644\uB8CC \uD45C\uC2DC\uB97C \uD574\uC81C\uD588\uC2B5\uB2C8\uB2E4",
  unmarkedWhole: "\uC6D4 \uD45C\uC2DC\uB97C \uD574\uC81C\uD588\uC2B5\uB2C8\uB2E4",
  upcoming: "\uC608\uC815 \uACB0\uC81C",
  updated: "\uC5C5\uB370\uC774\uD2B8\uB428",
  welcomeBody: "\uCCAB \uAD6C\uB3C5\uC744 \uCD94\uAC00\uD558\uAC70\uB098 \uC124\uC815\uC5D0\uC11C \uCE98\uB9B0\uB354\uB97C \uC5F0\uACB0\uD558\uC138\uC694.",
  welcomeTitle: "\uAD6C\uB3C5\uC5D0 \uC624\uC2E0 \uAC83\uC744 \uD658\uC601\uD569\uB2C8\uB2E4",
  yearAllHint: "12\uAC1C\uC6D4\uAC04 \uC815\uAE30 + \uC77C\uD68C\uC131",
  nav: {
    subscriptions: "\uAD6C\uB3C5"
  },
  palette: {
    open: "\uAD6C\uB3C5: \uD398\uC774\uC9C0 \uC5F4\uAE30",
    month: "\uAD6C\uB3C5: \uC774\uBC88 \uB2EC",
    upcoming: "\uAD6C\uB3C5: \uC608\uC815 \uACB0\uC81C",
    year: "\uAD6C\uB3C5: \uC5F0\uAC04 \uBC0F \uCC28\uD2B8",
    sync: "\uAD6C\uB3C5: \uCE98\uB9B0\uB354 \uB3D9\uAE30\uD654",
    settings: "\uAD6C\uB3C5: \uC124\uC815"
  },
  composer: {
    subscriptions: "\uAD6C\uB3C5"
  },
  openPage: "\uAD6C\uB3C5 \uC5F4\uAE30",
  openPageTip: "\uAD6C\uB3C5 \uD398\uC774\uC9C0 \uC5F4\uAE30",
  filterAll: "\uC804\uCCB4",
  filterRecurring: "\uC815\uAE30",
  filterOneOff: "\uC77C\uD68C\uC131",
  filterPaid: "\uACB0\uC81C \uC644\uB8CC",
  filterFrozen: "\uB3D9\uACB0\uB428",
  sortDate: "\uB2E4\uC74C \uACB0\uC81C",
  sortYear: "\uC5F0\uAC04 \uBE44\uC6A9",
  sortAmount: "\uAE08\uC561",
  sortName: "\uC774\uB984",
  ratesIncomplete: "\uC77C\uBD80 \uD1B5\uD654\uB97C \uBCC0\uD658\uD560 \uC218 \uC5C6\uC5B4 \uD1B5\uD654\uBCC4 \uD569\uACC4\uB97C \uD45C\uC2DC\uD569\uB2C8\uB2E4."
};

// locales/pt.json
var pt_default = {
  meta: {
    name: "Assinaturas"
  },
  errors: {
    bad_request: "A solicita\xE7\xE3o \xE9 inv\xE1lida.",
    subscription_not_found: "Essa assinatura n\xE3o foi encontrada.",
    not_found: "N\xE3o encontrado.",
    validation_error: "Alguns campos s\xE3o inv\xE1lidos.",
    invalid_name: "\xC9 obrigat\xF3rio informar um nome para a assinatura.",
    invalid_amount: "O valor deve ser um n\xFAmero n\xE3o negativo.",
    invalid_currency: "A moeda deve ser um c\xF3digo ISO de 3 letras.",
    invalid_period: "Escolha um per\xEDodo compat\xEDvel.",
    invalid_day: "O dia do m\xEAs deve estar entre 1 e 31.",
    invalid_month: "O m\xEAs deve estar entre 1 e 12.",
    invalid_weekday: "O dia da semana deve estar entre segunda-feira e domingo.",
    invalid_date: "A data deve ser uma data v\xE1lida no formato YYYY-MM-DD.",
    invalid_remind_days: "Os dias de lembrete devem ser n\xFAmeros inteiros entre 0 e 30.",
    storage_corrupt: "N\xE3o foi poss\xEDvel ler os dados armazenados.",
    fx_unavailable: "As taxas de c\xE2mbio est\xE3o indispon\xEDveis no momento.",
    legacy_not_found: "Nenhum arquivo de assinaturas antigo foi encontrado.",
    legacy_corrupt: "N\xE3o foi poss\xEDvel ler o arquivo de assinaturas antigo.",
    google_not_configured: "O Google Calendar n\xE3o est\xE1 conectado.",
    google_no_client: "As credenciais do cliente OAuth do Google est\xE3o ausentes.",
    google_needs_auth: "\xC9 necess\xE1ria autoriza\xE7\xE3o do Google.",
    google_auth_expired: "A autoriza\xE7\xE3o do Google expirou. Reconecte o calend\xE1rio.",
    google_auth_failed: "Falha na autoriza\xE7\xE3o do Google.",
    google_bad_client: "Este n\xE3o \xE9 um JSON de cliente OAuth do Google v\xE1lido.",
    google_bad_token: "Este n\xE3o \xE9 um JSON de token do Google v\xE1lido.",
    google_token_missing_client: "O token precisa do id e do segredo do cliente OAuth correspondente.",
    google_scope_missing: "A permiss\xE3o do Google Calendar est\xE1 ausente. Reconecte o calend\xE1rio.",
    google_rate_limited: "O Google pediu para diminuirmos o ritmo. Tente novamente em breve.",
    google_unavailable: "O Google Calendar est\xE1 indispon\xEDvel no momento.",
    google_bad_response: "O Google retornou uma resposta inesperada.",
    calendar_not_found: "Esse calend\xE1rio n\xE3o foi encontrado.",
    calendar_no_access: "Sem acesso ao calend\xE1rio selecionado.",
    event_not_found: "Esse evento do calend\xE1rio n\xE3o foi encontrado.",
    sync_in_progress: "Uma sincroniza\xE7\xE3o j\xE1 est\xE1 em andamento.",
    sync_cancelled: "A sincroniza\xE7\xE3o foi cancelada.",
    import_review_required: "Revise os eventos existentes do calend\xE1rio antes de sincronizar.",
    conflict_not_found: "Esse conflito n\xE3o existe mais.",
    conflict_stale: "O conflito mudou desde que foi carregado. Revise os valores atualizados.",
    network_error: "N\xE3o foi poss\xEDvel acessar o servidor. Verifique sua conex\xE3o e tente novamente.",
    response_too_large: "A resposta era muito grande.",
    unknown: "Algo deu errado."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D n\xE3o tem valor.",
    legacy_skipped_entry: "A entrada {index} foi ignorada.",
    reminder_unsupported: "Alguns dias de lembrete n\xE3o podem ser salvos no Google Agenda para \u201C{name}\u201D.",
    duplicate_event: "Evento de calend\xE1rio duplicado ignorado ({subscriptionId})."
  },
  periods: {
    monthly: "mensal",
    quarterly: "trimestral",
    yearly: "anual",
    weekly: "semanal",
    once: "\xFAnico"
  },
  periods_short: {
    monthly: "m\xEAs",
    quarterly: "trim",
    yearly: "ano",
    weekly: "sem",
    once: "\xFAnico"
  },
  months: {
    "1": "Janeiro",
    "2": "Fevereiro",
    "3": "Mar\xE7o",
    "4": "Abril",
    "5": "Maio",
    "6": "Junho",
    "7": "Julho",
    "8": "Agosto",
    "9": "Setembro",
    "10": "Outubro",
    "11": "Novembro",
    "12": "Dezembro"
  },
  chat: {
    summary: "Assinaturas \xB7 {date}\nEste m\xEAs: {month_total}\nEste ano (recorrentes): {year_total}",
    not_configured: "Ainda n\xE3o h\xE1 assinaturas.",
    status_ok: "Assinaturas: {count}\nCongeladas: {frozen}\nCalend\xE1rio: {calendar}\n\xDAltima sincroniza\xE7\xE3o: {last_sync}",
    status_sync: "Sincroniza\xE7\xE3o: {phase}{detail}",
    upcoming_header: "Pr\xF3ximas cobran\xE7as",
    month_header: "Cobran\xE7as de {month}",
    year_line: "Este ano (recorrentes): {total}",
    rate_line: "Taxa: {date} \xB7 {base} ({source})",
    empty: "Nenhuma assinatura correspondeu.",
    more: "+{count} a mais",
    lang_set: "Idioma do chat definido como {locale}.",
    lang_unsupported: "{locale} n\xE3o \xE9 um idioma compat\xEDvel.",
    search_header: "Correspond\xEAncias",
    sync_started: "Sincroniza\xE7\xE3o do calend\xE1rio iniciada.",
    sync_none: "Nenhum calend\xE1rio est\xE1 conectado.",
    conflicts: "Conflitos abertos: {count}"
  },
  about_dataPath: "Pasta de dados",
  about_diagnosticsHint: "Diagn\xF3stico (sem segredos)",
  about_license: "Licen\xE7a",
  about_openRepository: "Abrir reposit\xF3rio",
  about_outbound: "Hosts de sa\xEDda",
  about_outboundHosts: "open.er-api.com (taxas de c\xE2mbio), API do Google Calendar (apenas depois de conectar)",
  about_repository: "Reposit\xF3rio",
  about_version: "Vers\xE3o",
  add: "Adicionar assinatura",
  addTitle: "Nova assinatura",
  added: "Assinatura adicionada",
  allSubs: "Todas as assinaturas",
  appLoading: "Carregando\u2026",
  autoSync_6h: "A cada 6 horas",
  autoSync_daily: "Diariamente",
  autoSync_off: "Desativado",
  autoSync_weekly: "Semanalmente",
  backToOverview: "Voltar \xE0 vis\xE3o geral",
  calendar_create: "Criar um calend\xE1rio",
  calendar_createHint: "Um calend\xE1rio dedicado mant\xE9m os eventos de assinaturas separados (fuso hor\xE1rio {timeZone}).",
  calendar_createPlaceholder: "Assinaturas",
  calendar_none: "Nenhum calend\xE1rio selecionado ainda",
  calendar_select: "Usar este calend\xE1rio",
  calendar_selected: "Selecionado",
  calendar_switchLeave: "Deixar eventos antigos",
  calendar_switchMove: "Mover eventos do Hermes",
  calendar_switchPrompt: "Para onde devem ir os eventos do Hermes?",
  calendar_title: "Calend\xE1rio",
  cancel: "Cancelar",
  categoryHint: "opcional: software, entretenimento\u2026",
  clickMonth: "clique em uma barra para ver detalhes",
  close: "Fechar",
  conflictApply: "Aplicar",
  conflictDestructiveConfirm: "Isso altera dados locais ou remotos. Continuar?",
  conflictDestructiveTitle: "Confirmar resolu\xE7\xE3o",
  conflictKind_field_conflict: "Conflito de campo",
  conflictKind_local_deleted_remote_changed: "Exclu\xEDdo localmente, alterado no calend\xE1rio",
  conflictKind_orphan_event: "Evento no calend\xE1rio sem assinatura",
  conflictKind_remote_deleted: "Exclu\xEDdo no calend\xE1rio",
  conflictKind_unparseable_event: "Evento de calend\xE1rio ileg\xEDvel",
  conflictLocal: "Hermes",
  conflictRemote: "Calend\xE1rio",
  conflictStaleNotice: "O conflito mudou desde que foi carregado. Revise os valores atualizados.",
  conflict_action_apply: "Aplicar",
  conflict_action_delete_local: "Excluir assinatura local",
  conflict_action_delete_remote: "Excluir evento do calend\xE1rio",
  conflict_action_ignore: "Ignorar evento",
  conflict_action_import: "Importar como assinatura",
  conflict_action_recreate: "Recriar evento do calend\xE1rio",
  conflict_action_restore: "Restaurar assinatura",
  conflict_action_rewrite: "Reescrever evento a partir do Hermes",
  conflictsEmpty: "Nenhum conflito aberto.",
  conflictsHint: "Escolha o que manter para cada diferen\xE7a.",
  conflictsTitle: "Conflitos",
  copied: "Copiado",
  copyFailed: "N\xE3o foi poss\xEDvel copiar",
  copySummary: "Copiar resumo",
  copySummaryHint: "Copie um resumo em texto dos totais e pr\xF3ximas cobran\xE7as",
  countCol: "Quantidade",
  create: "Criar",
  currencyShare: "Distribui\xE7\xE3o por moeda",
  daysShort: "dias",
  edit: "Editar",
  editHint: "Valor, agenda e lembretes.",
  editTitle: "Editar assinatura",
  empty: "Nada por aqui",
  emptyHint: "Nada correspondeu a este filtro.",
  emptyHorizonHint: "Nenhuma cobran\xE7a neste horizonte \u2014 tente um intervalo maior.",
  emptyMonthHint: "Nenhuma cobran\xE7a neste m\xEAs.",
  errorTitle: "N\xE3o foi poss\xEDvel carregar as assinaturas",
  fieldAmount: "Valor",
  fieldCategory: "Categoria",
  fieldCurrency: "Moeda",
  fieldDate: "Data (YYYY-MM-DD)",
  fieldDay: "Dia da cobran\xE7a",
  fieldFrozen: "Congelada",
  fieldFrozenHint: "continua na lista, mas fica fora dos totais e do calend\xE1rio",
  fieldMonth: "M\xEAs",
  fieldName: "Nome",
  fieldNote: "Observa\xE7\xE3o",
  fieldPeriod: "Per\xEDodo",
  fieldRemind: "Lembrar-me antes (dias)",
  fieldWeekday: "Dia da semana",
  fields: {
    amount: "Valor",
    currency: "Moeda",
    date: "Data",
    day: "Dia",
    month: "M\xEAs",
    name: "Nome",
    note: "Observa\xE7\xE3o",
    period: "Per\xEDodo",
    remind_days: "Lembretes",
    weekday: "Dia da semana"
  },
  freeze: "Congelar",
  frozenBadge: "congelada",
  frozenDone: "Assinatura congelada",
  frozenHint: "Fora dos totais, das pr\xF3ximas cobran\xE7as e do calend\xE1rio",
  frozenPanel: "Assinaturas congeladas",
  frozenSince: "Congelada desde",
  googleState_error: "Erro",
  googleState_expired: "Autoriza\xE7\xE3o expirada",
  googleState_needs_auth: "Autoriza\xE7\xE3o necess\xE1ria",
  googleState_no_client: "Cliente OAuth necess\xE1rio",
  googleState_not_configured: "N\xE3o conectado",
  googleState_ready: "Conectado",
  google_authDone: "Autoriza\xE7\xE3o conclu\xEDda",
  google_authPending: "Aguardando autoriza\xE7\xE3o do Google\u2026",
  google_cancelAuth: "Cancelar autoriza\xE7\xE3o",
  google_client: "Cliente OAuth",
  google_clientId: "ID do cliente",
  google_clientMissing: "Crie um cliente OAuth de Desktop no Google Cloud e cole o JSON aqui.",
  google_clientPlaceholder: "Cole o JSON do cliente OAuth baixado",
  google_clientReady: "Cliente OAuth salvo",
  google_codePlaceholder: "C\xF3digo de autoriza\xE7\xE3o ou URL de redirecionamento",
  google_connected: "Conectado",
  google_disconnect: "Desconectar calend\xE1rio",
  google_disconnectConfirm: "Desconectar o Google Calendar deste plugin?",
  google_disconnectHint: "As assinaturas locais s\xE3o mantidas; o calend\xE1rio para de sincronizar.",
  google_disconnectRemoveEvents: "Remover eventos criados pelo Hermes",
  google_disconnectRevoke: "Revogar o token do Google",
  google_disconnectTitle: "Desconectar calend\xE1rio",
  google_disconnected: "Calend\xE1rio desconectado",
  google_disconnectedState: "N\xE3o conectado",
  google_importGate: "Revisar eventos existentes",
  google_importGateHint: "Os eventos existentes do calend\xE1rio devem ser importados ou ignorados antes da primeira sincroniza\xE7\xE3o.",
  google_lastSync: "\xDAltima sincroniza\xE7\xE3o",
  google_links: "Links do Google Cloud",
  google_neverSynced: "Nunca sincronizado",
  google_openAudience: "Usu\xE1rios de teste",
  google_openAuth: "Abrir p\xE1gina de autoriza\xE7\xE3o",
  google_openCredentials: "Credenciais",
  google_openDocs: "Documenta\xE7\xE3o do OAuth",
  google_openLibrary: "Ativar Calendar API",
  google_saveClient: "Salvar cliente OAuth",
  google_saveToken: "Salvar token",
  google_scopes: "Escopos concedidos",
  google_startAuth: "Autorizar com o Google",
  google_status: "Google Calendar",
  google_statusHint: "Integra\xE7\xE3o de calend\xE1rio opcional",
  google_stepAuth: "3. Autorize: abra o link do Google e cole o c\xF3digo se necess\xE1rio",
  google_stepClient: "1. Crie um cliente OAuth de Desktop no Google Cloud e cole o JSON",
  google_stepToken: "Ou cole um google_token.json existente",
  google_submitCode: "Enviar c\xF3digo",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Ainda n\xE3o h\xE1 token",
  google_tokenPlaceholder: "Cole google_token.json ou seu conte\xFAdo",
  google_tokenReady: "Token salvo",
  importAction: "A\xE7\xE3o",
  importAction_create: "Criar",
  importAction_link: "Vincular",
  importAction_skip: "Ignorar",
  importApply: "Importar selecionados",
  importConfidence_high: "Confian\xE7a alta",
  importConfidence_low: "Confian\xE7a baixa",
  importConfidence_medium: "Confian\xE7a m\xE9dia",
  importDone: "{count} itens importados",
  importDuplicate: "Duplicado",
  importEmpty: "Nenhum evento de calend\xE1rio encontrado para importar.",
  importHint: "Escolha quais eventos do calend\xE1rio transformar em assinaturas.",
  importIncludeUnmarked: "Incluir eventos n\xE3o marcados",
  importMatched: "Corresponde a um existente",
  importOpen: "Importar do calend\xE1rio",
  importSkip: "Pular importa\xE7\xE3o",
  importSource_legacy: "Plugin antigo",
  importSource_managed: "Hermes",
  importSource_unmarked: "N\xE3o marcado",
  importTitle: "Importar do calend\xE1rio",
  insights: "An\xE1lises",
  insightsHint: "custos anualizados e mix de moedas",
  keepLocal: "Manter Hermes",
  keepRemote: "Manter calend\xE1rio",
  labels: {
    today: "hoje",
    tomorrow: "amanh\xE3",
    days_overdue: {
      one: "{count} dia de atraso",
      other: "{count} dias de atraso",
      few: "{count} dias de atraso",
      many: "{count} dias de atraso"
    },
    days_in: {
      one: "em {count} dia",
      other: "em {count} dias",
      few: "em {count} dias",
      many: "em {count} dias"
    }
  },
  legacyBanner: "Arquivo do plugin antigo encontrado com {count} assinaturas.",
  legacyBannerTitle: "Assinaturas legadas encontradas",
  legacyEmpty: "Nada para importar.",
  legacyHint: "Revise as assinaturas do antigo plugin pessoal antes de importar.",
  legacyImport: "Importar",
  legacyImported: "{count} assinaturas importadas",
  legacyOpen: "Revisar",
  legacyTitle: "Importar assinaturas legadas",
  markPaid: "Marcar como pago",
  markWholeMonth: "Marcar o m\xEAs inteiro como pago",
  markedPaid: "Marcado como pago",
  markedWhole: "M\xEAs inteiro marcado como pago",
  monthCol: "M\xEAs",
  monthHint: "m\xEAs selecionado",
  monthTable: "Meses",
  monthTableHint: "pago antecipadamente vs. planejado",
  monthTotal: "Total do m\xEAs",
  nameHint: "Netflix",
  nextCharge: "Pr\xF3xima cobran\xE7a",
  noNextCharge: "sem pr\xF3xima cobran\xE7a",
  other: "Outros",
  pageTitle: "Assinaturas",
  paid: "Pago",
  paidBadge: "pago",
  paidCol: "Pago",
  passed: "passado",
  perDay: "Por dia",
  perMonth: "Por m\xEAs",
  perYear: "Por ano",
  perYearTotal: "por ano",
  planned: "Planejado",
  plannedCol: "Planejado",
  policy_ask: "Perguntar-me",
  policy_autoSync: "Sincroniza\xE7\xE3o autom\xE1tica",
  policy_conflict: "Pol\xEDtica de conflitos",
  policy_conflictHint: "O que fazer quando ambos os lados alteraram o mesmo campo",
  policy_local: "Hermes vence",
  policy_remote: "Calend\xE1rio vence",
  policy_syncDebounceMs: "Atraso de sincroniza\xE7\xE3o (ms)",
  policy_syncDebounceMsHint: "Atraso antes de sincronizar uma altera\xE7\xE3o local",
  policy_syncOnChange: "Sincronizar ao alterar",
  policy_syncOnChangeHint: "Enviar edi\xE7\xF5es locais ao calend\xE1rio automaticamente",
  refresh: "Atualizar",
  reminderOnly: "somente lembrete",
  remove: "Remover",
  removeTitle: "Remover assinatura?",
  removed: "Assinatura removida",
  retry: "Tentar novamente",
  save: "Salvar",
  saved: "Salvo",
  saving: "Salvando\u2026",
  search: "Pesquisar assinaturas",
  settings_auto: "Autom\xE1tico (pelo idioma)",
  settings_baseCurrency: "Moeda base",
  settings_baseCurrencyHint: "Usada para totais combinados convertidos",
  settings_chatButton: "Mostrar bot\xE3o do compositor",
  settings_clearRates: "Limpar cache de taxas",
  settings_convert: "Converter totais",
  settings_convertHint: "Mostrar um total combinado na moeda base",
  settings_dataPath: "Pasta de dados do plugin",
  settings_defaultTab: "Aba padr\xE3o",
  settings_export: "Exportar dados",
  settings_exportHint: "Baixar assinaturas como JSON ou CSV",
  settings_horizonDays: "Horizonte futuro",
  settings_legacy: "Arquivo legado",
  settings_legacyFound: "{count} entradas encontradas do plugin antigo",
  settings_legacyImport: "Revisar e importar",
  settings_legacyNone: "Nenhum arquivo de assinaturas antigo encontrado",
  settings_legacyPlugin: "Plugin antigo ainda instalado",
  settings_paths: "Caminhos",
  settings_rates: "Taxas de c\xE2mbio",
  settings_ratesCleared: "Cache de taxas limpo",
  settings_ratesHint: "Em cache por 12 horas de open.er-api.com",
  settings_remindDays: "Dias de lembrete padr\xE3o",
  settings_remindDaysHint: "Usado para novas assinaturas",
  settings_saveFailed: "N\xE3o foi poss\xEDvel salvar as configura\xE7\xF5es",
  settings_saved: "Salvo",
  settings_saving: "Salvando\u2026",
  sortBy: "Ordenar por",
  statFrozen: "Congelado por ano",
  statMonth: "Este m\xEAs",
  statOneOff: "Pagamentos \xFAnicos",
  statPaidAhead: "Pago antecipadamente",
  statPlanned: "Planejado",
  statRemaining: "Restante neste m\xEAs",
  statYear: "Recorrente por ano",
  statYearAll: "Total do ano",
  statYearRecurring: "Recorrente por ano",
  structure: "Estrutura de gastos",
  structureHint: "custo anual por categoria",
  sync: "Sincronizar calend\xE1rio",
  syncCancel: "Cancelar sincroniza\xE7\xE3o",
  syncCreated: "Criados",
  syncDeleted: "Exclu\xEDdos",
  syncDone: "Sincroniza\xE7\xE3o conclu\xEDda",
  syncHint: "Enviar altera\xE7\xF5es locais e receber edi\xE7\xF5es do calend\xE1rio",
  syncPhase: "Fase",
  syncPulled: "Recebidos",
  syncRunning: "Sincroniza\xE7\xE3o em andamento\u2026",
  syncStarted: "Sincroniza\xE7\xE3o do calend\xE1rio iniciada",
  syncTitle: "Sincroniza\xE7\xE3o do calend\xE1rio",
  syncUpdated: "Atualizados",
  tabAll: "Todas as assinaturas",
  tabMonth: "M\xEAs",
  tabOverview: "Vis\xE3o geral",
  tabUpcoming: "Pr\xF3ximas",
  tabYear: "Ano",
  thisMonthHint: "m\xEAs atual",
  timeline: "Pagamentos por m\xEAs",
  timelineHint: "pr\xF3ximos 12 meses, verde \xE9 pago antecipadamente",
  top: "Mais caros por ano",
  topHint: "5 principais por custo anual",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Descongelar",
  unfrozenDone: "A assinatura est\xE1 ativa novamente",
  unmarkPaid: "Limpar marca de pago",
  unmarkWholeMonth: "Limpar m\xEAs inteiro",
  unmarkedPaid: "Marca de pago removida",
  unmarkedWhole: "Marcas do m\xEAs removidas",
  upcoming: "Pr\xF3ximas cobran\xE7as",
  updated: "atualizado",
  welcomeBody: "Adicione sua primeira assinatura ou conecte um calend\xE1rio nas Configura\xE7\xF5es.",
  welcomeTitle: "Bem-vindo \xE0s Assinaturas",
  yearAllHint: "recorrentes + \xFAnicos em 12 meses",
  nav: {
    subscriptions: "Assinaturas"
  },
  palette: {
    open: "Assinaturas: abrir p\xE1gina",
    month: "Assinaturas: este m\xEAs",
    upcoming: "Assinaturas: pr\xF3ximas cobran\xE7as",
    year: "Assinaturas: ano e gr\xE1ficos",
    sync: "Assinaturas: sincronizar calend\xE1rio",
    settings: "Assinaturas: configura\xE7\xF5es"
  },
  composer: {
    subscriptions: "Assinaturas"
  },
  openPage: "Abrir assinaturas",
  openPageTip: "Abrir a p\xE1gina de Assinaturas",
  filterAll: "Todas",
  filterRecurring: "Recorrentes",
  filterOneOff: "\xDAnicas",
  filterPaid: "Pagas",
  filterFrozen: "Congeladas",
  sortDate: "Pr\xF3xima cobran\xE7a",
  sortYear: "Custo anual",
  sortAmount: "Valor",
  sortName: "Nome",
  ratesIncomplete: "Algumas moedas n\xE3o puderam ser convertidas \u2014 os totais por moeda s\xE3o exibidos."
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
    invalid_name: "\u041D\u0443\u0436\u043D\u043E \u0443\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438.",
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
    google_not_configured: "Google Calendar \u043D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D.",
    google_no_client: "\u041E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0442 \u0443\u0447\u0451\u0442\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430 Google.",
    google_needs_auth: "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F Google.",
    google_auth_expired: "\u0421\u0440\u043E\u043A \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u0438 Google \u0438\u0441\u0442\u0451\u043A. \u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0437\u0430\u043D\u043E\u0432\u043E.",
    google_auth_failed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044E Google.",
    google_bad_client: "\u042D\u0442\u043E \u043D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 JSON OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430 Google.",
    google_bad_token: "\u042D\u0442\u043E \u043D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 JSON \u0442\u043E\u043A\u0435\u043D\u0430 Google.",
    google_token_missing_client: "\u0422\u043E\u043A\u0435\u043D\u0443 \u043D\u0443\u0436\u043D\u044B \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 client id \u0438 secret OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430.",
    google_scope_missing: "\u041D\u0435\u0442 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u044F \u043D\u0430 Google Calendar. \u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0437\u0430\u043D\u043E\u0432\u043E.",
    google_rate_limited: "Google \u043F\u043E\u043F\u0440\u043E\u0441\u0438\u043B \u0441\u043D\u0438\u0437\u0438\u0442\u044C \u0447\u0430\u0441\u0442\u043E\u0442\u0443 \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u0447\u0443\u0442\u044C \u043F\u043E\u0437\u0436\u0435.",
    google_unavailable: "Google Calendar \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.",
    google_bad_response: "Google \u0432\u0435\u0440\u043D\u0443\u043B \u043D\u0435\u043E\u0436\u0438\u0434\u0430\u043D\u043D\u044B\u0439 \u043E\u0442\u0432\u0435\u0442.",
    calendar_not_found: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D.",
    calendar_no_access: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u043C\u0443 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044E.",
    event_not_found: "\u0421\u043E\u0431\u044B\u0442\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    sync_in_progress: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0443\u0436\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F.",
    sync_cancelled: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u043E\u0442\u043C\u0435\u043D\u0435\u043D\u0430.",
    import_review_required: "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043F\u0435\u0440\u0435\u0434 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u0435\u0439.",
    conflict_not_found: "\u042D\u0442\u043E\u0433\u043E \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u0430 \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0435\u0442.",
    conflict_stale: "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442 \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043E\u0431\u043D\u043E\u0432\u043B\u0451\u043D\u043D\u044B\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F.",
    network_error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u0432\u044F\u0437\u0430\u0442\u044C\u0441\u044F \u0441 \u0441\u0435\u0440\u0432\u0435\u0440\u043E\u043C. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443.",
    response_too_large: "\u041E\u0442\u0432\u0435\u0442 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u043E\u0439.",
    unknown: "\u0427\u0442\u043E-\u0442\u043E \u043F\u043E\u0448\u043B\u043E \u043D\u0435 \u0442\u0430\u043A."
  },
  warnings: {
    missing_amount: "\xAB{name}\xBB: \u0441\u0443\u043C\u043C\u0430 \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u0430.",
    legacy_skipped_entry: "\u0417\u0430\u043F\u0438\u0441\u044C \u2116{index} \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u0430.",
    reminder_unsupported: "\u041D\u0435\u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0434\u043D\u0438 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439 \u043D\u0435\u043B\u044C\u0437\u044F \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0432 Google \u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0435 \u0434\u043B\u044F \xAB{name}\xBB.",
    duplicate_event: "\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E ({subscriptionId})."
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
    summary: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \xB7 {date}\n\u0412 \u044D\u0442\u043E\u043C \u043C\u0435\u0441\u044F\u0446\u0435: {month_total}\n\u0417\u0430 \u0433\u043E\u0434 (\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435): {year_total}",
    not_configured: "\u041F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u043F\u043E\u043A\u0430 \u043D\u0435\u0442.",
    status_ok: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: {count}\n\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043E: {frozen}\n\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C: {calendar}\n\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F: {last_sync}",
    status_sync: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F: {phase}{detail}",
    upcoming_header: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F",
    month_header: "\u0421\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u0437\u0430 {month}",
    year_line: "\u0417\u0430 \u0433\u043E\u0434 (\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435): {total}",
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
  about_dataPath: "\u041F\u0430\u043F\u043A\u0430 \u0434\u0430\u043D\u043D\u044B\u0445",
  about_diagnosticsHint: "\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430 (\u0431\u0435\u0437 \u0441\u0435\u043A\u0440\u0435\u0442\u043E\u0432)",
  about_license: "\u041B\u0438\u0446\u0435\u043D\u0437\u0438\u044F",
  about_openRepository: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439",
  about_outbound: "\u0412\u043D\u0435\u0448\u043D\u0438\u0435 \u0445\u043E\u0441\u0442\u044B",
  about_outboundHosts: "open.er-api.com (\u043A\u0443\u0440\u0441\u044B \u0432\u0430\u043B\u044E\u0442), Google Calendar API (\u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u0441\u043B\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F)",
  about_repository: "\u0420\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439",
  about_version: "\u0412\u0435\u0440\u0441\u0438\u044F",
  add: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443",
  addTitle: "\u041D\u043E\u0432\u0430\u044F \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430",
  added: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0430",
  allSubs: "\u0412\u0441\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  appLoading: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\u2026",
  autoSync_6h: "\u041A\u0430\u0436\u0434\u044B\u0435 6 \u0447\u0430\u0441\u043E\u0432",
  autoSync_daily: "\u0415\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u043E",
  autoSync_off: "\u0412\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  autoSync_weekly: "\u0415\u0436\u0435\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E",
  backToOverview: "\u041D\u0430\u0437\u0430\u0434 \u043A \u043E\u0431\u0437\u043E\u0440\u0443",
  calendar_create: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  calendar_createHint: "\u041E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043E\u0442\u0434\u0435\u043B\u044F\u0435\u0442 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u043E\u0442 \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0445 (\u0447\u0430\u0441\u043E\u0432\u043E\u0439 \u043F\u043E\u044F\u0441 {timeZone}).",
  calendar_createPlaceholder: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  calendar_none: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0435\u0449\u0451 \u043D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D",
  calendar_select: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u043E\u0442 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  calendar_selected: "\u0412\u044B\u0431\u0440\u0430\u043D",
  calendar_switchLeave: "\u041E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0441\u0442\u0430\u0440\u044B\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F",
  calendar_switchMove: "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0441\u043E\u0431\u044B\u0442\u0438\u044F Hermes",
  calendar_switchPrompt: "\u041A\u0443\u0434\u0430 \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0441\u043E\u0431\u044B\u0442\u0438\u044F Hermes?",
  calendar_title: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  cancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
  categoryHint: "\u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E: \u0441\u043E\u0444\u0442, \u0440\u0430\u0437\u0432\u043B\u0435\u0447\u0435\u043D\u0438\u044F\u2026",
  clickMonth: "\u043D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u0441\u0442\u043E\u043B\u0431\u0435\u0446, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438",
  close: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
  conflictApply: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
  conflictDestructiveConfirm: "\u042D\u0442\u043E \u0438\u0437\u043C\u0435\u043D\u0438\u0442 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0438\u043B\u0438 \u0443\u0434\u0430\u043B\u0451\u043D\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435. \u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C?",
  conflictDestructiveTitle: "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0440\u0435\u0448\u0435\u043D\u0438\u0435",
  conflictKind_field_conflict: "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442 \u043F\u043E\u043B\u0435\u0439",
  conflictKind_local_deleted_remote_changed: "\u0423\u0434\u0430\u043B\u0435\u043D\u043E \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E, \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u043E \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0435",
  conflictKind_orphan_event: "\u0421\u043E\u0431\u044B\u0442\u0438\u0435 \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0435 \u0431\u0435\u0437 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  conflictKind_remote_deleted: "\u0423\u0434\u0430\u043B\u0435\u043D\u043E \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0435",
  conflictKind_unparseable_event: "\u041D\u0435\u0447\u0438\u0442\u0430\u0435\u043C\u043E\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  conflictLocal: "Hermes",
  conflictRemote: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  conflictStaleNotice: "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442 \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043E\u0431\u043D\u043E\u0432\u043B\u0451\u043D\u043D\u044B\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F.",
  conflict_action_apply: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
  conflict_action_delete_local: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0443\u044E \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443",
  conflict_action_delete_remote: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  conflict_action_ignore: "\u0418\u0433\u043D\u043E\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u043E\u0431\u044B\u0442\u0438\u0435",
  conflict_action_import: "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043A\u0430\u043A \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443",
  conflict_action_recreate: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0430\u043D\u043E\u0432\u043E",
  conflict_action_restore: "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443",
  conflict_action_rewrite: "\u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u0438\u0437 Hermes",
  conflictsEmpty: "\u041E\u0442\u043A\u0440\u044B\u0442\u044B\u0445 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u043E\u0432 \u043D\u0435\u0442.",
  conflictsHint: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435, \u0447\u0442\u043E \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0434\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u0440\u0430\u0441\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F.",
  conflictsTitle: "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u044B",
  copied: "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
  copyFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  copySummary: "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0432\u043E\u0434\u043A\u0443",
  copySummaryHint: "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u0443\u044E \u0441\u0432\u043E\u0434\u043A\u0443 \u0438\u0442\u043E\u0433\u043E\u0432 \u0438 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0445 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0439",
  countCol: "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E",
  create: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C",
  currencyShare: "\u0414\u043E\u043B\u0438 \u0432\u0430\u043B\u044E\u0442",
  daysShort: "\u0434\u043D.",
  edit: "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C",
  editHint: "\u0421\u0443\u043C\u043C\u0430, \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0438 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F.",
  editTitle: "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443",
  empty: "\u0417\u0434\u0435\u0441\u044C \u043F\u0443\u0441\u0442\u043E",
  emptyHint: "\u041F\u043E \u044D\u0442\u043E\u043C\u0443 \u0444\u0438\u043B\u044C\u0442\u0440\u0443 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
  emptyHorizonHint: "\u0412 \u044D\u0442\u043E\u043C \u043F\u0435\u0440\u0438\u043E\u0434\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0439 \u043D\u0435\u0442 \u2014 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0443\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D.",
  emptyMonthHint: "\u0412 \u044D\u0442\u043E\u043C \u043C\u0435\u0441\u044F\u0446\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0439 \u043D\u0435\u0442.",
  errorTitle: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  fieldAmount: "\u0421\u0443\u043C\u043C\u0430",
  fieldCategory: "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F",
  fieldCurrency: "\u0412\u0430\u043B\u044E\u0442\u0430",
  fieldDate: "\u0414\u0430\u0442\u0430 (\u0413\u0413\u0413\u0413-\u041C\u041C-\u0414\u0414)",
  fieldDay: "\u0414\u0435\u043D\u044C \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F",
  fieldFrozen: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430",
  fieldFrozenHint: "\u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u0432 \u0441\u043F\u0438\u0441\u043A\u0435, \u043D\u043E \u0438\u0441\u043A\u043B\u044E\u0447\u0430\u0435\u0442\u0441\u044F \u0438\u0437 \u0438\u0442\u043E\u0433\u043E\u0432 \u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  fieldMonth: "\u041C\u0435\u0441\u044F\u0446",
  fieldName: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
  fieldNote: "\u0417\u0430\u043C\u0435\u0442\u043A\u0430",
  fieldPeriod: "\u041F\u0435\u0440\u0438\u043E\u0434",
  fieldRemind: "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0437\u0430\u0440\u0430\u043D\u0435\u0435 (\u0434\u043D\u0435\u0439)",
  fieldWeekday: "\u0414\u0435\u043D\u044C \u043D\u0435\u0434\u0435\u043B\u0438",
  fields: {
    amount: "\u0421\u0443\u043C\u043C\u0430",
    currency: "\u0412\u0430\u043B\u044E\u0442\u0430",
    date: "\u0414\u0430\u0442\u0430",
    day: "\u0414\u0435\u043D\u044C",
    month: "\u041C\u0435\u0441\u044F\u0446",
    name: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
    note: "\u0417\u0430\u043C\u0435\u0442\u043A\u0430",
    period: "\u041F\u0435\u0440\u0438\u043E\u0434",
    remind_days: "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F",
    weekday: "\u0414\u0435\u043D\u044C \u043D\u0435\u0434\u0435\u043B\u0438"
  },
  freeze: "\u0417\u0430\u043C\u043E\u0440\u043E\u0437\u0438\u0442\u044C",
  frozenBadge: "\u0437\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430",
  frozenDone: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u0437\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430",
  frozenHint: "\u0418\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0430 \u0438\u0437 \u0438\u0442\u043E\u0433\u043E\u0432, \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0445 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0439 \u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  frozenPanel: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043D\u044B\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  frozenSince: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430 \u0441",
  googleState_error: "\u041E\u0448\u0438\u0431\u043A\u0430",
  googleState_expired: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0438\u0441\u0442\u0435\u043A\u043B\u0430",
  googleState_needs_auth: "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F",
  googleState_no_client: "\u041D\u0443\u0436\u0435\u043D OAuth-\u043A\u043B\u0438\u0435\u043D\u0442",
  googleState_not_configured: "\u041D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  googleState_ready: "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_authDone: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430",
  google_authPending: "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u0438 Google\u2026",
  google_cancelAuth: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044E",
  google_client: "OAuth-\u043A\u043B\u0438\u0435\u043D\u0442",
  google_clientId: "\u0418\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440 \u043A\u043B\u0438\u0435\u043D\u0442\u0430",
  google_clientMissing: "\u0421\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u043D\u0430\u0441\u0442\u043E\u043B\u044C\u043D\u044B\u0439 OAuth-\u043A\u043B\u0438\u0435\u043D\u0442 \u0432 Google Cloud \u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0441\u044E\u0434\u0430 \u0435\u0433\u043E JSON.",
  google_clientPlaceholder: "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0441\u043A\u0430\u0447\u0430\u043D\u043D\u044B\u0439 JSON OAuth-\u043A\u043B\u0438\u0435\u043D\u0442\u0430",
  google_clientReady: "OAuth-\u043A\u043B\u0438\u0435\u043D\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D",
  google_codePlaceholder: "\u041A\u043E\u0434 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u0438 \u0438\u043B\u0438 URL \u043F\u0435\u0440\u0435\u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F",
  google_connected: "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_disconnect: "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  google_disconnectConfirm: "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C Google Calendar \u043E\u0442 \u044D\u0442\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0438\u043D\u0430?",
  google_disconnectHint: "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \u043E\u0441\u0442\u0430\u043D\u0443\u0442\u0441\u044F; \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0441\u044F.",
  google_disconnectRemoveEvents: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u043E\u0431\u044B\u0442\u0438\u044F, \u0441\u043E\u0437\u0434\u0430\u043D\u043D\u044B\u0435 Hermes",
  google_disconnectRevoke: "\u041E\u0442\u043E\u0437\u0432\u0430\u0442\u044C \u0442\u043E\u043A\u0435\u043D Google",
  google_disconnectTitle: "\u041E\u0442\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  google_disconnected: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043E\u0442\u043A\u043B\u044E\u0447\u0451\u043D",
  google_disconnectedState: "\u041D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_importGate: "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F",
  google_importGateHint: "\u041F\u0435\u0440\u0435\u0434 \u043F\u0435\u0440\u0432\u043E\u0439 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u0435\u0439 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043D\u0443\u0436\u043D\u043E \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0438\u043B\u0438 \u043F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C.",
  google_lastSync: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F",
  google_links: "\u0421\u0441\u044B\u043B\u043A\u0438 Google Cloud",
  google_neverSynced: "\u041D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043B\u043E\u0441\u044C",
  google_openAudience: "\u0422\u0435\u0441\u0442\u043E\u0432\u044B\u0435 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0438",
  google_openAuth: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u0438",
  google_openCredentials: "\u0423\u0447\u0451\u0442\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435",
  google_openDocs: "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0446\u0438\u044F OAuth",
  google_openLibrary: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C Calendar API",
  google_saveClient: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C OAuth-\u043A\u043B\u0438\u0435\u043D\u0442",
  google_saveToken: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0442\u043E\u043A\u0435\u043D",
  google_scopes: "\u041F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u043D\u044B\u0435 \u043F\u0440\u0430\u0432\u0430",
  google_startAuth: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u0442\u044C\u0441\u044F \u0447\u0435\u0440\u0435\u0437 Google",
  google_status: "Google Calendar",
  google_statusHint: "\u041D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u0430\u044F \u0438\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F \u0441 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0451\u043C",
  google_stepAuth: "3. \u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0443\u0439\u0442\u0435\u0441\u044C: \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0441\u0441\u044B\u043B\u043A\u0443 Google \u0438 \u043F\u0440\u0438 \u043D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u043E\u0441\u0442\u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043A\u043E\u0434",
  google_stepClient: "1. \u0421\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u043D\u0430\u0441\u0442\u043E\u043B\u044C\u043D\u044B\u0439 OAuth-\u043A\u043B\u0438\u0435\u043D\u0442 \u0432 Google Cloud \u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 JSON",
  google_stepToken: "\u0418\u043B\u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 google_token.json",
  google_submitCode: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u043A\u043E\u0434",
  google_title: "Google Calendar",
  google_token: "\u0422\u043E\u043A\u0435\u043D",
  google_tokenMissing: "\u0422\u043E\u043A\u0435\u043D\u0430 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442",
  google_tokenPlaceholder: "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 google_token.json \u0438\u043B\u0438 \u0435\u0433\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435",
  google_tokenReady: "\u0422\u043E\u043A\u0435\u043D \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D",
  importAction: "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435",
  importAction_create: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C",
  importAction_link: "\u0421\u0432\u044F\u0437\u0430\u0442\u044C",
  importAction_skip: "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C",
  importApply: "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435",
  importConfidence_high: "\u0412\u044B\u0441\u043E\u043A\u0430\u044F \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C",
  importConfidence_low: "\u041D\u0438\u0437\u043A\u0430\u044F \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C",
  importConfidence_medium: "\u0421\u0440\u0435\u0434\u043D\u044F\u044F \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C",
  importDone: "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u044D\u043B\u0435\u043C\u0435\u043D\u0442\u043E\u0432: {count}",
  importDuplicate: "\u0414\u0443\u0431\u043B\u0438\u043A\u0430\u0442",
  importEmpty: "\u0421\u043E\u0431\u044B\u0442\u0438\u0439 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0434\u043B\u044F \u0438\u043C\u043F\u043E\u0440\u0442\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
  importHint: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u043D\u0443\u0436\u043D\u043E \u043F\u0440\u0435\u0432\u0440\u0430\u0442\u0438\u0442\u044C \u0432 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438.",
  importIncludeUnmarked: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043D\u0435\u043C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F",
  importMatched: "\u0421\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442 \u0441 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0439",
  importOpen: "\u0418\u043C\u043F\u043E\u0440\u0442 \u0438\u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  importSkip: "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0438\u043C\u043F\u043E\u0440\u0442",
  importSource_legacy: "\u0421\u0442\u0430\u0440\u044B\u0439 \u043F\u043B\u0430\u0433\u0438\u043D",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u0411\u0435\u0437 \u043C\u0435\u0442\u043A\u0438",
  importTitle: "\u0418\u043C\u043F\u043E\u0440\u0442 \u0438\u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  insights: "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430",
  insightsHint: "\u0433\u043E\u0434\u043E\u0432\u044B\u0435 \u0437\u0430\u0442\u0440\u0430\u0442\u044B \u0438 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430 \u0432\u0430\u043B\u044E\u0442",
  keepLocal: "\u041E\u0441\u0442\u0430\u0432\u0438\u0442\u044C Hermes",
  keepRemote: "\u041E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  labels: {
    today: "\u0441\u0435\u0433\u043E\u0434\u043D\u044F",
    tomorrow: "\u0437\u0430\u0432\u0442\u0440\u0430",
    days_overdue: {
      one: "\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u0435\u043D\u044C",
      other: "\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u043D\u044F",
      few: "\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u043D\u044F",
      many: "\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u043D\u0435\u0439"
    },
    days_in: {
      one: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u0435\u043D\u044C",
      other: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u043D\u044F",
      few: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u043D\u044F",
      many: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u043D\u0435\u0439"
    }
  },
  legacyBanner: "\u041D\u0430\u0439\u0434\u0435\u043D \u0444\u0430\u0439\u043B \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0438\u043D\u0430: \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u2014 {count}.",
  legacyBannerTitle: "\u041D\u0430\u0439\u0434\u0435\u043D\u044B \u0441\u0442\u0430\u0440\u044B\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  legacyEmpty: "\u041D\u0435\u0447\u0435\u0433\u043E \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C.",
  legacyHint: "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043B\u0438\u0447\u043D\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0438\u043D\u0430 \u043F\u0435\u0440\u0435\u0434 \u0438\u043C\u043F\u043E\u0440\u0442\u043E\u043C.",
  legacyImport: "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  legacyImported: "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A: {count}",
  legacyOpen: "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C",
  legacyTitle: "\u0418\u043C\u043F\u043E\u0440\u0442 \u0441\u0442\u0430\u0440\u044B\u0445 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A",
  markPaid: "\u041E\u0442\u043C\u0435\u0442\u0438\u0442\u044C \u043E\u043F\u043B\u0430\u0442\u0443",
  markWholeMonth: "\u041E\u0442\u043C\u0435\u0442\u0438\u0442\u044C \u043E\u043F\u043B\u0430\u0442\u0443 \u0437\u0430 \u0432\u0435\u0441\u044C \u043C\u0435\u0441\u044F\u0446",
  markedPaid: "\u041E\u043F\u043B\u0430\u0442\u0430 \u043E\u0442\u043C\u0435\u0447\u0435\u043D\u0430",
  markedWhole: "\u041E\u043F\u043B\u0430\u0442\u0430 \u0437\u0430 \u043C\u0435\u0441\u044F\u0446 \u043E\u0442\u043C\u0435\u0447\u0435\u043D\u0430",
  monthCol: "\u041C\u0435\u0441\u044F\u0446",
  monthHint: "\u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u043C\u0435\u0441\u044F\u0446",
  monthTable: "\u041C\u0435\u0441\u044F\u0446\u044B",
  monthTableHint: "\u043E\u043F\u043B\u0430\u0447\u0435\u043D\u043E \u0432\u043F\u0435\u0440\u0451\u0434 \u0438 \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
  monthTotal: "\u0418\u0442\u043E\u0433\u043E \u0437\u0430 \u043C\u0435\u0441\u044F\u0446",
  nameHint: "Netflix",
  nextCharge: "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435",
  noNextCharge: "\u043D\u0435\u0442 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F",
  other: "\u0414\u0440\u0443\u0433\u043E\u0435",
  pageTitle: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  paid: "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  paidBadge: "\u043E\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  paidCol: "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  passed: "\u043F\u0440\u043E\u0448\u043B\u043E",
  perDay: "\u0412 \u0434\u0435\u043D\u044C",
  perMonth: "\u0412 \u043C\u0435\u0441\u044F\u0446",
  perYear: "\u0412 \u0433\u043E\u0434",
  perYearTotal: "\u0432 \u0433\u043E\u0434",
  planned: "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
  plannedCol: "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
  policy_ask: "\u0421\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u0442\u044C \u043C\u0435\u043D\u044F",
  policy_autoSync: "\u0410\u0432\u0442\u043E\u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F",
  policy_conflict: "\u041F\u043E\u043B\u0438\u0442\u0438\u043A\u0430 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u043E\u0432",
  policy_conflictHint: "\u0427\u0442\u043E \u0434\u0435\u043B\u0430\u0442\u044C, \u0435\u0441\u043B\u0438 \u043E\u0431\u0435 \u0441\u0442\u043E\u0440\u043E\u043D\u044B \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0438 \u043E\u0434\u043D\u043E \u0438 \u0442\u043E \u0436\u0435 \u043F\u043E\u043B\u0435",
  policy_local: "\u041F\u043E\u0431\u0435\u0436\u0434\u0430\u0435\u0442 Hermes",
  policy_remote: "\u041F\u043E\u0431\u0435\u0436\u0434\u0430\u0435\u0442 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  policy_syncDebounceMs: "\u0417\u0430\u0434\u0435\u0440\u0436\u043A\u0430 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u0438 (\u043C\u0441)",
  policy_syncDebounceMsHint: "\u0417\u0430\u0434\u0435\u0440\u0436\u043A\u0430 \u043F\u0435\u0440\u0435\u0434 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u0435\u0439 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F",
  policy_syncOnChange: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u0440\u0438 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0438",
  policy_syncOnChangeHint: "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u043F\u0440\u0430\u0432\u043A\u0438 \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  refresh: "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C",
  reminderOnly: "\u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435",
  remove: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
  removeTitle: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443?",
  removed: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0430",
  retry: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C",
  save: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C",
  saved: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E",
  saving: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435\u2026",
  search: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A",
  settings_auto: "\u0410\u0432\u0442\u043E (\u043F\u043E \u044F\u0437\u044B\u043A\u0443)",
  settings_baseCurrency: "\u0411\u0430\u0437\u043E\u0432\u0430\u044F \u0432\u0430\u043B\u044E\u0442\u0430",
  settings_baseCurrencyHint: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0434\u043B\u044F \u043F\u0435\u0440\u0435\u0441\u0447\u0438\u0442\u0430\u043D\u043D\u044B\u0445 \u043E\u0431\u0449\u0438\u0445 \u0438\u0442\u043E\u0433\u043E\u0432",
  settings_chatButton: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043A\u043D\u043E\u043F\u043A\u0443 \u0432 \u043F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430",
  settings_clearRates: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043A\u044D\u0448 \u043A\u0443\u0440\u0441\u043E\u0432",
  settings_convert: "\u041F\u0435\u0440\u0435\u0441\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C \u0438\u0442\u043E\u0433\u0438",
  settings_convertHint: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043E\u0431\u0449\u0438\u0439 \u0438\u0442\u043E\u0433 \u0432 \u0431\u0430\u0437\u043E\u0432\u043E\u0439 \u0432\u0430\u043B\u044E\u0442\u0435",
  settings_dataPath: "\u041F\u0430\u043F\u043A\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043F\u043B\u0430\u0433\u0438\u043D\u0430",
  settings_defaultTab: "\u0412\u043A\u043B\u0430\u0434\u043A\u0430 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E",
  settings_export: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 \u0434\u0430\u043D\u043D\u044B\u0445",
  settings_exportHint: "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \u0432 JSON \u0438\u043B\u0438 CSV",
  settings_horizonDays: "\u0413\u043E\u0440\u0438\u0437\u043E\u043D\u0442 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0445 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0439",
  settings_legacy: "\u0421\u0442\u0430\u0440\u044B\u0439 \u0444\u0430\u0439\u043B",
  settings_legacyFound: "\u041D\u0430\u0439\u0434\u0435\u043D\u043E \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0438\u043D\u0430: {count}",
  settings_legacyImport: "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0438 \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  settings_legacyNone: "\u0421\u0442\u0430\u0440\u044B\u0439 \u0444\u0430\u0439\u043B \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D",
  settings_legacyPlugin: "\u0421\u0442\u0430\u0440\u044B\u0439 \u043F\u043B\u0430\u0433\u0438\u043D \u0432\u0441\u0451 \u0435\u0449\u0451 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D",
  settings_paths: "\u041F\u0443\u0442\u0438",
  settings_rates: "\u041A\u0443\u0440\u0441\u044B \u0432\u0430\u043B\u044E\u0442",
  settings_ratesCleared: "\u041A\u044D\u0448 \u043A\u0443\u0440\u0441\u043E\u0432 \u043E\u0447\u0438\u0449\u0435\u043D",
  settings_ratesHint: "\u041A\u044D\u0448\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u043D\u0430 12 \u0447\u0430\u0441\u043E\u0432 \u0438\u0437 open.er-api.com",
  settings_remindDays: "\u0414\u043D\u0438 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E",
  settings_remindDaysHint: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442\u0441\u044F \u0434\u043B\u044F \u043D\u043E\u0432\u044B\u0445 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A",
  settings_saveFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
  settings_saved: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E",
  settings_saving: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435\u2026",
  sortBy: "\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E",
  statFrozen: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043E \u0437\u0430 \u0433\u043E\u0434",
  statMonth: "\u0412 \u044D\u0442\u043E\u043C \u043C\u0435\u0441\u044F\u0446\u0435",
  statOneOff: "\u0420\u0430\u0437\u043E\u0432\u044B\u0435 \u043F\u043B\u0430\u0442\u0435\u0436\u0438",
  statPaidAhead: "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E \u0432\u043F\u0435\u0440\u0451\u0434",
  statPlanned: "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
  statRemaining: "\u041E\u0441\u0442\u0430\u0442\u043E\u043A \u0437\u0430 \u043C\u0435\u0441\u044F\u0446",
  statYear: "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435 \u0437\u0430 \u0433\u043E\u0434",
  statYearAll: "\u0418\u0442\u043E\u0433\u043E \u0437\u0430 \u0433\u043E\u0434",
  statYearRecurring: "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435 \u0437\u0430 \u0433\u043E\u0434",
  structure: "\u0421\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430 \u0440\u0430\u0441\u0445\u043E\u0434\u043E\u0432",
  structureHint: "\u0433\u043E\u0434\u043E\u0432\u044B\u0435 \u0437\u0430\u0442\u0440\u0430\u0442\u044B \u043F\u043E \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F\u043C",
  sync: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
  syncCancel: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044E",
  syncCreated: "\u0421\u043E\u0437\u0434\u0430\u043D\u043E",
  syncDeleted: "\u0423\u0434\u0430\u043B\u0435\u043D\u043E",
  syncDone: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430",
  syncHint: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u0438 \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043F\u0440\u0430\u0432\u043A\u0438 \u0438\u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  syncPhase: "\u0424\u0430\u0437\u0430",
  syncPulled: "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E",
  syncRunning: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F\u2026",
  syncStarted: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u0430",
  syncTitle: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  syncUpdated: "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E",
  tabAll: "\u0412\u0441\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  tabMonth: "\u041C\u0435\u0441\u044F\u0446",
  tabOverview: "\u041E\u0431\u0437\u043E\u0440",
  tabUpcoming: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435",
  tabYear: "\u0413\u043E\u0434",
  thisMonthHint: "\u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u043C\u0435\u0441\u044F\u0446",
  timeline: "\u041F\u043B\u0430\u0442\u0435\u0436\u0438 \u043F\u043E \u043C\u0435\u0441\u044F\u0446\u0430\u043C",
  timelineHint: "\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0435 12 \u043C\u0435\u0441\u044F\u0446\u0435\u0432, \u0437\u0435\u043B\u0451\u043D\u044B\u043C \u2014 \u043E\u043F\u043B\u0430\u0447\u0435\u043D\u043E \u0432\u043F\u0435\u0440\u0451\u0434",
  top: "\u0421\u0430\u043C\u044B\u0435 \u0434\u043E\u0440\u043E\u0433\u0438\u0435 \u0437\u0430 \u0433\u043E\u0434",
  topHint: "\u0442\u043E\u043F-5 \u043F\u043E \u0433\u043E\u0434\u043E\u0432\u043E\u0439 \u0441\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u0438",
  totalCol: "\u0418\u0442\u043E\u0433\u043E",
  totalShort: "\u0418\u0442\u043E\u0433\u043E",
  unfreeze: "\u0420\u0430\u0437\u043C\u043E\u0440\u043E\u0437\u0438\u0442\u044C",
  unfrozenDone: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u0441\u043D\u043E\u0432\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u0430",
  unmarkPaid: "\u0421\u043D\u044F\u0442\u044C \u043E\u0442\u043C\u0435\u0442\u043A\u0443 \u043E\u043F\u043B\u0430\u0442\u044B",
  unmarkWholeMonth: "\u0421\u043D\u044F\u0442\u044C \u043E\u0442\u043C\u0435\u0442\u043A\u0443 \u0437\u0430 \u043C\u0435\u0441\u044F\u0446",
  unmarkedPaid: "\u041E\u0442\u043C\u0435\u0442\u043A\u0430 \u043E\u043F\u043B\u0430\u0442\u044B \u0441\u043D\u044F\u0442\u0430",
  unmarkedWhole: "\u041E\u0442\u043C\u0435\u0442\u043A\u0438 \u0437\u0430 \u043C\u0435\u0441\u044F\u0446 \u0441\u043D\u044F\u0442\u044B",
  upcoming: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F",
  updated: "\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E",
  welcomeBody: "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043F\u0435\u0440\u0432\u0443\u044E \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443 \u0438\u043B\u0438 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445.",
  welcomeTitle: "\u0414\u043E\u0431\u0440\u043E \u043F\u043E\u0436\u0430\u043B\u043E\u0432\u0430\u0442\u044C \u0432 \xAB\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438\xBB",
  yearAllHint: "\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435 + \u0440\u0430\u0437\u043E\u0432\u044B\u0435 \u0437\u0430 12 \u043C\u0435\u0441\u044F\u0446\u0435\u0432",
  nav: {
    subscriptions: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438"
  },
  palette: {
    open: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443",
    month: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: \u044D\u0442\u043E\u0442 \u043C\u0435\u0441\u044F\u0446",
    upcoming: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F",
    year: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: \u0433\u043E\u0434 \u0438 \u0433\u0440\u0430\u0444\u0438\u043A\u0438",
    sync: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C",
    settings: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438: \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"
  },
  composer: {
    subscriptions: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438"
  },
  openPage: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438",
  openPageTip: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443 \xAB\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438\xBB",
  filterAll: "\u0412\u0441\u0435",
  filterRecurring: "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435",
  filterOneOff: "\u0420\u0430\u0437\u043E\u0432\u044B\u0435",
  filterPaid: "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043D\u044B\u0435",
  filterFrozen: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043D\u044B\u0435",
  sortDate: "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435",
  sortYear: "\u0413\u043E\u0434\u043E\u0432\u0430\u044F \u0441\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C",
  sortAmount: "\u0421\u0443\u043C\u043C\u0430",
  sortName: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
  ratesIncomplete: "\u041D\u0435 \u0432\u0441\u0435 \u0432\u0430\u043B\u044E\u0442\u044B \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0435\u0440\u0435\u0441\u0447\u0438\u0442\u0430\u0442\u044C \u2014 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u044B \u0438\u0442\u043E\u0433\u0438 \u043F\u043E \u0432\u0430\u043B\u044E\u0442\u0430\u043C."
};

// locales/tr.json
var tr_default = {
  meta: {
    name: "Abonelikler"
  },
  errors: {
    bad_request: "\u0130stek ge\xE7ersizdi.",
    subscription_not_found: "Bu abonelik bulunamad\u0131.",
    not_found: "Bulunamad\u0131.",
    validation_error: "Baz\u0131 alanlar ge\xE7ersiz.",
    invalid_name: "Bir abonelik ad\u0131 gerekli.",
    invalid_amount: "Tutar negatif olmayan bir say\u0131 olmal\u0131d\u0131r.",
    invalid_currency: "Para birimi 3 harfli bir ISO kodu olmal\u0131d\u0131r.",
    invalid_period: "Desteklenen bir d\xF6nem se\xE7in.",
    invalid_day: "Ay\u0131n g\xFCn\xFC 1 ile 31 aras\u0131nda olmal\u0131d\u0131r.",
    invalid_month: "Ay 1 ile 12 aras\u0131nda olmal\u0131d\u0131r.",
    invalid_weekday: "Haftan\u0131n g\xFCn\xFC Pazartesi ile Pazar aras\u0131nda olmal\u0131d\u0131r.",
    invalid_date: "Tarih ge\xE7erli bir YYYY-MM-DD tarihi olmal\u0131d\u0131r.",
    invalid_remind_days: "Hat\u0131rlatma g\xFCnleri 0 ile 30 aras\u0131nda tam say\u0131lar olmal\u0131d\u0131r.",
    storage_corrupt: "Kay\u0131tl\u0131 veriler okunamad\u0131.",
    fx_unavailable: "D\xF6viz kurlar\u0131 \u015Fu anda kullan\u0131lam\u0131yor.",
    legacy_not_found: "Eski abonelik dosyas\u0131 bulunamad\u0131.",
    legacy_corrupt: "Eski abonelik dosyas\u0131 okunamad\u0131.",
    google_not_configured: "Google Calendar ba\u011Fl\u0131 de\u011Fil.",
    google_no_client: "Google OAuth istemci kimlik bilgileri eksik.",
    google_needs_auth: "Google yetkilendirmesi gerekli.",
    google_auth_expired: "Google yetkilendirmesinin s\xFCresi doldu. Takvimi yeniden ba\u011Flay\u0131n.",
    google_auth_failed: "Google yetkilendirmesi ba\u015Far\u0131s\u0131z oldu.",
    google_bad_client: "Bu ge\xE7erli bir Google OAuth istemci JSON'u de\u011Fil.",
    google_bad_token: "Bu ge\xE7erli bir Google token JSON'u de\u011Fil.",
    google_token_missing_client: "Token, e\u015Fle\u015Fen OAuth istemci kimli\u011Fi ve gizli anahtar\u0131n\u0131 gerektirir.",
    google_scope_missing: "Google Calendar izni eksik. Takvimi yeniden ba\u011Flay\u0131n.",
    google_rate_limited: "Google bizden yava\u015Flamam\u0131z\u0131 istedi. Birazdan tekrar deneyin.",
    google_unavailable: "Google Calendar \u015Fu anda kullan\u0131lam\u0131yor.",
    google_bad_response: "Google beklenmeyen bir yan\u0131t d\xF6nd\xFCrd\xFC.",
    calendar_not_found: "Bu takvim bulunamad\u0131.",
    calendar_no_access: "Se\xE7ilen takvime eri\u015Fim yok.",
    event_not_found: "Bu takvim etkinli\u011Fi bulunamad\u0131.",
    sync_in_progress: "Zaten \xE7al\u0131\u015Fan bir senkronizasyon var.",
    sync_cancelled: "Senkronizasyon iptal edildi.",
    import_review_required: "Senkronizasyon \xF6ncesinde mevcut takvim etkinliklerini inceleyin.",
    conflict_not_found: "Bu \xE7ak\u0131\u015Fma art\u0131k mevcut de\u011Fil.",
    conflict_stale: "\xC7ak\u0131\u015Fma y\xFCklendi\u011Finden beri de\u011Fi\u015Fti. G\xFCncellenen de\u011Ferleri inceleyin.",
    network_error: "Sunucuya ula\u015F\u0131lamad\u0131. Ba\u011Flant\u0131n\u0131z\u0131 kontrol edip tekrar deneyin.",
    response_too_large: "Yan\u0131t \xE7ok b\xFCy\xFCkt\xFC.",
    unknown: "Bir \u015Feyler ters gitti."
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D i\xE7in tutar yok.",
    legacy_skipped_entry: "{index} numaral\u0131 giri\u015F atland\u0131.",
    reminder_unsupported: "Baz\u0131 hat\u0131rlatma g\xFCnleri \u201C{name}\u201D i\xE7in Google Takvim\u2019de saklanamaz.",
    duplicate_event: "Yinelenen takvim etkinli\u011Fi yok say\u0131ld\u0131 ({subscriptionId})."
  },
  periods: {
    monthly: "ayl\u0131k",
    quarterly: "\xFC\xE7 ayl\u0131k",
    yearly: "y\u0131ll\u0131k",
    weekly: "haftal\u0131k",
    once: "tek seferlik"
  },
  periods_short: {
    monthly: "ay",
    quarterly: "\xE7yr.",
    yearly: "y\u0131l",
    weekly: "hf.",
    once: "tek"
  },
  months: {
    "1": "Ocak",
    "2": "\u015Eubat",
    "3": "Mart",
    "4": "Nisan",
    "5": "May\u0131s",
    "6": "Haziran",
    "7": "Temmuz",
    "8": "A\u011Fustos",
    "9": "Eyl\xFCl",
    "10": "Ekim",
    "11": "Kas\u0131m",
    "12": "Aral\u0131k"
  },
  chat: {
    summary: "Abonelikler \xB7 {date}\nBu ay: {month_total}\nBu y\u0131l (yinelenen): {year_total}",
    not_configured: "Hen\xFCz abonelik yok.",
    status_ok: "Abonelikler: {count}\nDondurulmu\u015F: {frozen}\nTakvim: {calendar}\nSon senkronizasyon: {last_sync}",
    status_sync: "Senkronizasyon: {phase}{detail}",
    upcoming_header: "Yakla\u015Fan \xF6demeler",
    month_header: "{month} \xF6demeleri",
    year_line: "Bu y\u0131l (yinelenen): {total}",
    rate_line: "Kur: {date} \xB7 {base} ({source})",
    empty: "E\u015Fle\u015Fen abonelik yok.",
    more: "+{count} daha",
    lang_set: "Sohbet dili {locale} olarak ayarland\u0131.",
    lang_unsupported: "{locale} desteklenen bir dil de\u011Fil.",
    search_header: "E\u015Fle\u015Fmeler",
    sync_started: "Takvim senkronizasyonu ba\u015Flad\u0131.",
    sync_none: "Ba\u011Fl\u0131 takvim yok.",
    conflicts: "A\xE7\u0131k \xE7ak\u0131\u015Fmalar: {count}"
  },
  about_dataPath: "Veri klas\xF6r\xFC",
  about_diagnosticsHint: "Tan\u0131lama (gizli bilgi yok)",
  about_license: "Lisans",
  about_openRepository: "Depoyu a\xE7",
  about_outbound: "Giden ana bilgisayarlar",
  about_outboundHosts: "open.er-api.com (d\xF6viz kurlar\u0131), Google Calendar API (yaln\u0131zca ba\u011Flad\u0131ktan sonra)",
  about_repository: "Depo",
  about_version: "S\xFCr\xFCm",
  add: "Abonelik ekle",
  addTitle: "Yeni abonelik",
  added: "Abonelik eklendi",
  allSubs: "T\xFCm abonelikler",
  appLoading: "Y\xFCkleniyor\u2026",
  autoSync_6h: "Her 6 saatte",
  autoSync_daily: "G\xFCnl\xFCk",
  autoSync_off: "Kapal\u0131",
  autoSync_weekly: "Haftal\u0131k",
  backToOverview: "Genel bak\u0131\u015Fa d\xF6n",
  calendar_create: "Takvim olu\u015Ftur",
  calendar_createHint: "Ayr\u0131 bir takvim abonelik etkinliklerini ayr\u0131 tutar (saat dilimi {timeZone}).",
  calendar_createPlaceholder: "Abonelikler",
  calendar_none: "Hen\xFCz takvim se\xE7ilmedi",
  calendar_select: "Bu takvimi kullan",
  calendar_selected: "Se\xE7ildi",
  calendar_switchLeave: "Eski etkinlikleri b\u0131rak",
  calendar_switchMove: "Hermes etkinliklerini ta\u015F\u0131",
  calendar_switchPrompt: "Hermes etkinlikleri nereye ta\u015F\u0131nmal\u0131?",
  calendar_title: "Takvim",
  cancel: "\u0130ptal",
  categoryHint: "iste\u011Fe ba\u011Fl\u0131: yaz\u0131l\u0131m, e\u011Flence\u2026",
  clickMonth: "ayr\u0131nt\u0131lar i\xE7in bir \xE7ubu\u011Fa t\u0131klay\u0131n",
  close: "Kapat",
  conflictApply: "Uygula",
  conflictDestructiveConfirm: "Bu, yerel veya uzak verileri de\u011Fi\u015Ftirir. Devam edilsin mi?",
  conflictDestructiveTitle: "\xC7\xF6z\xFCm\xFC onayla",
  conflictKind_field_conflict: "Alan \xE7ak\u0131\u015Fmas\u0131",
  conflictKind_local_deleted_remote_changed: "Yerelde silindi, takvimde de\u011Fi\u015Ftirildi",
  conflictKind_orphan_event: "Abonelik olmadan takvimdeki etkinlik",
  conflictKind_remote_deleted: "Takvimde silindi",
  conflictKind_unparseable_event: "Okunamayan takvim etkinli\u011Fi",
  conflictLocal: "Hermes",
  conflictRemote: "Takvim",
  conflictStaleNotice: "\xC7ak\u0131\u015Fma y\xFCklendi\u011Finden beri de\u011Fi\u015Fti. Yenilenen de\u011Ferleri inceleyin.",
  conflict_action_apply: "Uygula",
  conflict_action_delete_local: "Yerel aboneli\u011Fi sil",
  conflict_action_delete_remote: "Takvim etkinli\u011Fini sil",
  conflict_action_ignore: "Etkinli\u011Fi yoksay",
  conflict_action_import: "Abonelik olarak i\xE7e aktar",
  conflict_action_recreate: "Takvim etkinli\u011Fini yeniden olu\u015Ftur",
  conflict_action_restore: "Aboneli\u011Fi geri y\xFCkle",
  conflict_action_rewrite: "Etkinli\u011Fi Hermes'ten yeniden yaz",
  conflictsEmpty: "A\xE7\u0131k \xE7ak\u0131\u015Fma yok.",
  conflictsHint: "Her farkl\u0131l\u0131k i\xE7in neyin korunaca\u011F\u0131n\u0131 se\xE7in.",
  conflictsTitle: "\xC7ak\u0131\u015Fmalar",
  copied: "Kopyaland\u0131",
  copyFailed: "Kopyalanamad\u0131",
  copySummary: "\xD6zeti kopyala",
  copySummaryHint: "Toplamlar\u0131n ve yakla\u015Fan \xF6demelerin metin \xF6zetini kopyala",
  countCol: "Adet",
  create: "Olu\u015Ftur",
  currencyShare: "Para birimi paylar\u0131",
  daysShort: "g\xFCn",
  edit: "D\xFCzenle",
  editHint: "Tutar, zamanlama ve hat\u0131rlat\u0131c\u0131lar.",
  editTitle: "Aboneli\u011Fi d\xFCzenle",
  empty: "Burada bir \u015Fey yok",
  emptyHint: "Bu filtreyle e\u015Fle\u015Fen bir \u015Fey yok.",
  emptyHorizonHint: "Bu aral\u0131kta \xF6deme yok \u2014 daha uzun bir aral\u0131k deneyin.",
  emptyMonthHint: "Bu ayda \xF6deme yok.",
  errorTitle: "Abonelikler y\xFCklenemedi",
  fieldAmount: "Tutar",
  fieldCategory: "Kategori",
  fieldCurrency: "Para birimi",
  fieldDate: "Tarih (YYYY-MM-DD)",
  fieldDay: "\xD6deme g\xFCn\xFC",
  fieldFrozen: "Dondurulmu\u015F",
  fieldFrozenHint: "listede kal\u0131r ancak toplamlardan ve takvimden hari\xE7 tutulur",
  fieldMonth: "Ay",
  fieldName: "Ad",
  fieldNote: "Not",
  fieldPeriod: "D\xF6nem",
  fieldRemind: "\xD6ncesinde hat\u0131rlat (g\xFCn)",
  fieldWeekday: "Haftan\u0131n g\xFCn\xFC",
  fields: {
    amount: "Tutar",
    currency: "Para birimi",
    date: "Tarih",
    day: "G\xFCn",
    month: "Ay",
    name: "Ad",
    note: "Not",
    period: "D\xF6nem",
    remind_days: "Hat\u0131rlat\u0131c\u0131lar",
    weekday: "Haftan\u0131n g\xFCn\xFC"
  },
  freeze: "Dondur",
  frozenBadge: "donduruldu",
  frozenDone: "Abonelik donduruldu",
  frozenHint: "Toplamlardan, yakla\u015Fan \xF6demelerden ve takvimden hari\xE7 tutulur",
  frozenPanel: "Dondurulmu\u015F abonelikler",
  frozenSince: "Dondurulma tarihi",
  googleState_error: "Hata",
  googleState_expired: "Yetkilendirme s\xFCresi doldu",
  googleState_needs_auth: "Yetkilendirme gerekli",
  googleState_no_client: "OAuth istemcisi gerekli",
  googleState_not_configured: "Ba\u011Fl\u0131 de\u011Fil",
  googleState_ready: "Ba\u011Fl\u0131",
  google_authDone: "Yetkilendirme tamamland\u0131",
  google_authPending: "Google yetkilendirmesi bekleniyor\u2026",
  google_cancelAuth: "Yetkilendirmeyi iptal et",
  google_client: "OAuth istemcisi",
  google_clientId: "\u0130stemci kimli\u011Fi",
  google_clientMissing: "Google Cloud'da bir Masa\xFCst\xFC OAuth istemcisi olu\u015Fturun ve JSON'unu buraya yap\u0131\u015Ft\u0131r\u0131n.",
  google_clientPlaceholder: "\u0130ndirilen OAuth istemci JSON'unu yap\u0131\u015Ft\u0131r\u0131n",
  google_clientReady: "OAuth istemcisi kaydedildi",
  google_codePlaceholder: "Yetkilendirme kodu veya y\xF6nlendirme URL'si",
  google_connected: "Ba\u011Fl\u0131",
  google_disconnect: "Takvimin ba\u011Flant\u0131s\u0131n\u0131 kes",
  google_disconnectConfirm: "Google Calendar bu eklentiden ayr\u0131ls\u0131n m\u0131?",
  google_disconnectHint: "Yerel abonelikler kal\u0131r; takvim senkronizasyonu durur.",
  google_disconnectRemoveEvents: "Hermes taraf\u0131ndan olu\u015Fturulan etkinlikleri kald\u0131r",
  google_disconnectRevoke: "Google token'\u0131n\u0131 iptal et",
  google_disconnectTitle: "Takvimin ba\u011Flant\u0131s\u0131n\u0131 kes",
  google_disconnected: "Takvim ba\u011Flant\u0131s\u0131 kesildi",
  google_disconnectedState: "Ba\u011Fl\u0131 de\u011Fil",
  google_importGate: "Mevcut etkinlikleri incele",
  google_importGateHint: "Mevcut takvim etkinlikleri ilk senkronizasyondan \xF6nce i\xE7e aktar\u0131lmal\u0131 veya atlanmal\u0131d\u0131r.",
  google_lastSync: "Son senkronizasyon",
  google_links: "Google Cloud ba\u011Flant\u0131lar\u0131",
  google_neverSynced: "Hi\xE7 senkronize edilmedi",
  google_openAudience: "Test kullan\u0131c\u0131lar\u0131",
  google_openAuth: "Yetkilendirme sayfas\u0131n\u0131 a\xE7",
  google_openCredentials: "Kimlik bilgileri",
  google_openDocs: "OAuth belgeleri",
  google_openLibrary: "Calendar API'yi etkinle\u015Ftir",
  google_saveClient: "OAuth istemcisini kaydet",
  google_saveToken: "Token'\u0131 kaydet",
  google_scopes: "Verilen kapsamlar",
  google_startAuth: "Google ile yetkilendir",
  google_status: "Google Calendar",
  google_statusHint: "\u0130ste\u011Fe ba\u011Fl\u0131 takvim entegrasyonu",
  google_stepAuth: "3. Yetkilendirin: Google ba\u011Flant\u0131s\u0131n\u0131 a\xE7\u0131n ve gerekirse kodu yap\u0131\u015Ft\u0131r\u0131n",
  google_stepClient: "1. Google Cloud'da bir Masa\xFCst\xFC OAuth istemcisi olu\u015Fturun ve JSON'u yap\u0131\u015Ft\u0131r\u0131n",
  google_stepToken: "Veya mevcut bir google_token.json dosyas\u0131n\u0131 yap\u0131\u015Ft\u0131r\u0131n",
  google_submitCode: "Kodu g\xF6nder",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Hen\xFCz token yok",
  google_tokenPlaceholder: "google_token.json veya i\xE7eri\u011Fini yap\u0131\u015Ft\u0131r\u0131n",
  google_tokenReady: "Token kaydedildi",
  importAction: "Eylem",
  importAction_create: "Olu\u015Ftur",
  importAction_link: "Ba\u011Fla",
  importAction_skip: "Atla",
  importApply: "Se\xE7ilenleri i\xE7e aktar",
  importConfidence_high: "Y\xFCksek g\xFCven",
  importConfidence_low: "D\xFC\u015F\xFCk g\xFCven",
  importConfidence_medium: "Orta g\xFCven",
  importDone: "{count} \xF6\u011Fe i\xE7e aktar\u0131ld\u0131",
  importDuplicate: "Yinelenen",
  importEmpty: "\u0130\xE7e aktar\u0131lacak takvim etkinli\u011Fi bulunamad\u0131.",
  importHint: "Hangi takvim etkinliklerinin aboneli\u011Fe d\xF6n\xFC\u015Ft\xFCr\xFClece\u011Fini se\xE7in.",
  importIncludeUnmarked: "\u0130\u015Faretlenmemi\u015F etkinlikleri dahil et",
  importMatched: "Mevcutla e\u015Fle\u015Fiyor",
  importOpen: "Takvimden i\xE7e aktar",
  importSkip: "\u0130\xE7e aktarmay\u0131 atla",
  importSource_legacy: "Eski eklenti",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u0130\u015Faretlenmemi\u015F",
  importTitle: "Takvimden i\xE7e aktar",
  insights: "\u0130\xE7g\xF6r\xFCler",
  insightsHint: "y\u0131ll\u0131kland\u0131r\u0131lm\u0131\u015F maliyetler ve para birimi kar\u0131\u015F\u0131m\u0131",
  keepLocal: "Hermes'i koru",
  keepRemote: "Takvimi koru",
  labels: {
    today: "bug\xFCn",
    tomorrow: "yar\u0131n",
    days_overdue: {
      one: "{count} g\xFCn gecikmi\u015F",
      other: "{count} g\xFCn gecikmi\u015F",
      few: "{count} g\xFCn gecikmi\u015F",
      many: "{count} g\xFCn gecikmi\u015F"
    },
    days_in: {
      one: "{count} g\xFCn sonra",
      other: "{count} g\xFCn sonra",
      few: "{count} g\xFCn sonra",
      many: "{count} g\xFCn sonra"
    }
  },
  legacyBanner: "Eski eklenti dosyas\u0131nda {count} abonelik bulundu.",
  legacyBannerTitle: "Eski abonelikler bulundu",
  legacyEmpty: "\u0130\xE7e aktar\u0131lacak bir \u015Fey yok.",
  legacyHint: "\u0130\xE7e aktarmadan \xF6nce eski ki\u015Fisel eklentinin aboneliklerini inceleyin.",
  legacyImport: "\u0130\xE7e aktar",
  legacyImported: "{count} abonelik i\xE7e aktar\u0131ld\u0131",
  legacyOpen: "\u0130ncele",
  legacyTitle: "Eski abonelikleri i\xE7e aktar",
  markPaid: "\xD6dendi olarak i\u015Faretle",
  markWholeMonth: "T\xFCm ay\u0131 \xF6dendi olarak i\u015Faretle",
  markedPaid: "\xD6dendi olarak i\u015Faretlendi",
  markedWhole: "T\xFCm ay \xF6dendi olarak i\u015Faretlendi",
  monthCol: "Ay",
  monthHint: "se\xE7ili ay",
  monthTable: "Aylar",
  monthTableHint: "pe\u015Fin \xF6denen vs planlanan",
  monthTotal: "Ay toplam\u0131",
  nameHint: "Netflix",
  nextCharge: "Sonraki \xF6deme",
  noNextCharge: "sonraki \xF6deme yok",
  other: "Di\u011Fer",
  pageTitle: "Abonelikler",
  paid: "\xD6dendi",
  paidBadge: "\xF6dendi",
  paidCol: "\xD6dendi",
  passed: "ge\xE7ti",
  perDay: "G\xFCnl\xFCk",
  perMonth: "Ayl\u0131k",
  perYear: "Y\u0131ll\u0131k",
  perYearTotal: "y\u0131ll\u0131k",
  planned: "Planlanan",
  plannedCol: "Planlanan",
  policy_ask: "Bana sor",
  policy_autoSync: "Otomatik senkronizasyon",
  policy_conflict: "\xC7ak\u0131\u015Fma politikas\u0131",
  policy_conflictHint: "\u0130ki taraf da ayn\u0131 alan\u0131 de\u011Fi\u015Ftirdi\u011Finde ne yap\u0131laca\u011F\u0131",
  policy_local: "Hermes kazan\u0131r",
  policy_remote: "Takvim kazan\u0131r",
  policy_syncDebounceMs: "Senkronizasyon gecikmesi (ms)",
  policy_syncDebounceMsHint: "Yerel bir de\u011Fi\u015Fikli\u011Fi senkronize etmeden \xF6nceki gecikme",
  policy_syncOnChange: "De\u011Fi\u015Fiklikte senkronize et",
  policy_syncOnChangeHint: "Yerel d\xFCzenlemeleri takvime otomatik olarak g\xF6nder",
  refresh: "Yenile",
  reminderOnly: "yaln\u0131zca hat\u0131rlat\u0131c\u0131",
  remove: "Kald\u0131r",
  removeTitle: "Abonelik kald\u0131r\u0131ls\u0131n m\u0131?",
  removed: "Abonelik kald\u0131r\u0131ld\u0131",
  retry: "Tekrar dene",
  save: "Kaydet",
  saved: "Kaydedildi",
  saving: "Kaydediliyor\u2026",
  search: "Aboneliklerde ara",
  settings_auto: "Otomatik (dilden)",
  settings_baseCurrency: "Temel para birimi",
  settings_baseCurrencyHint: "D\xF6n\xFC\u015Ft\xFCr\xFClm\xFC\u015F birle\u015Fik toplamlar i\xE7in kullan\u0131l\u0131r",
  settings_chatButton: "Yazma alan\u0131 d\xFC\u011Fmesini g\xF6ster",
  settings_clearRates: "Kur \xF6nbelle\u011Fini temizle",
  settings_convert: "Toplamlar\u0131 d\xF6n\xFC\u015Ft\xFCr",
  settings_convertHint: "Temel para biriminde birle\u015Fik toplam g\xF6ster",
  settings_dataPath: "Eklenti veri klas\xF6r\xFC",
  settings_defaultTab: "Varsay\u0131lan sekme",
  settings_export: "Verileri d\u0131\u015Fa aktar",
  settings_exportHint: "Abonelikleri JSON veya CSV olarak indir",
  settings_horizonDays: "Yakla\u015Fan d\xF6nem",
  settings_legacy: "Eski dosya",
  settings_legacyFound: "Eski eklentiden {count} giri\u015F bulundu",
  settings_legacyImport: "\u0130ncele ve i\xE7e aktar",
  settings_legacyNone: "Eski abonelik dosyas\u0131 bulunamad\u0131",
  settings_legacyPlugin: "Eski eklenti h\xE2l\xE2 y\xFCkl\xFC",
  settings_paths: "Yollar",
  settings_rates: "D\xF6viz kurlar\u0131",
  settings_ratesCleared: "Kur \xF6nbelle\u011Fi temizlendi",
  settings_ratesHint: "open.er-api.com'dan 12 saat boyunca \xF6nbelle\u011Fe al\u0131n\u0131r",
  settings_remindDays: "Varsay\u0131lan hat\u0131rlatma g\xFCnleri",
  settings_remindDaysHint: "Yeni abonelikler i\xE7in kullan\u0131l\u0131r",
  settings_saveFailed: "Ayarlar kaydedilemedi",
  settings_saved: "Kaydedildi",
  settings_saving: "Kaydediliyor\u2026",
  sortBy: "S\u0131ralama \xF6l\xE7\xFCt\xFC",
  statFrozen: "Y\u0131ll\u0131k dondurulmu\u015F",
  statMonth: "Bu ay",
  statOneOff: "Tek seferlik \xF6demeler",
  statPaidAhead: "Pe\u015Fin \xF6denen",
  statPlanned: "Planlanan",
  statRemaining: "Bu ay kalan",
  statYear: "Y\u0131ll\u0131k yinelenen",
  statYearAll: "Y\u0131l toplam\u0131",
  statYearRecurring: "Y\u0131ll\u0131k yinelenen",
  structure: "Harcama yap\u0131s\u0131",
  structureHint: "kategoriye g\xF6re y\u0131ll\u0131k maliyet",
  sync: "Takvimi senkronize et",
  syncCancel: "Senkronizasyonu iptal et",
  syncCreated: "Olu\u015Fturulan",
  syncDeleted: "Silinen",
  syncDone: "Senkronizasyon tamamland\u0131",
  syncHint: "Yerel de\u011Fi\u015Fiklikleri g\xF6nder ve takvim d\xFCzenlemelerini \xE7ek",
  syncPhase: "A\u015Fama",
  syncPulled: "\xC7ekilen",
  syncRunning: "Senkronizasyon \xE7al\u0131\u015F\u0131yor\u2026",
  syncStarted: "Takvim senkronizasyonu ba\u015Flad\u0131",
  syncTitle: "Takvim senkronizasyonu",
  syncUpdated: "G\xFCncellenen",
  tabAll: "T\xFCm abonelikler",
  tabMonth: "Ay",
  tabOverview: "Genel bak\u0131\u015F",
  tabUpcoming: "Yakla\u015Fan",
  tabYear: "Y\u0131l",
  thisMonthHint: "mevcut ay",
  timeline: "Aylara g\xF6re \xF6demeler",
  timelineHint: "sonraki 12 ay, ye\u015Fil pe\u015Fin \xF6denen demektir",
  top: "Y\u0131ll\u0131k en pahal\u0131lar",
  topHint: "y\u0131ll\u0131k maliyete g\xF6re ilk 5",
  totalCol: "Toplam",
  totalShort: "Toplam",
  unfreeze: "\xC7\xF6z",
  unfrozenDone: "Abonelik yeniden etkin",
  unmarkPaid: "\xD6dendi i\u015Faretini kald\u0131r",
  unmarkWholeMonth: "T\xFCm ay\u0131 temizle",
  unmarkedPaid: "\xD6dendi i\u015Fareti kald\u0131r\u0131ld\u0131",
  unmarkedWhole: "Ay i\u015Faretleri temizlendi",
  upcoming: "Yakla\u015Fan \xF6demeler",
  updated: "g\xFCncellendi",
  welcomeBody: "\u0130lk aboneli\u011Finizi ekleyin veya Ayarlar'da bir takvim ba\u011Flay\u0131n.",
  welcomeTitle: "Aboneliklere Ho\u015F Geldiniz",
  yearAllHint: "12 ay boyunca yinelenen + tek seferlik",
  nav: {
    subscriptions: "Abonelikler"
  },
  palette: {
    open: "Abonelikler: sayfay\u0131 a\xE7",
    month: "Abonelikler: bu ay",
    upcoming: "Abonelikler: yakla\u015Fan \xF6demeler",
    year: "Abonelikler: y\u0131l ve grafikler",
    sync: "Abonelikler: takvimi senkronize et",
    settings: "Abonelikler: ayarlar"
  },
  composer: {
    subscriptions: "Abonelikler"
  },
  openPage: "Abonelikleri a\xE7",
  openPageTip: "Abonelikler sayfas\u0131n\u0131 a\xE7",
  filterAll: "T\xFCm\xFC",
  filterRecurring: "Yinelenen",
  filterOneOff: "Tek seferlik",
  filterPaid: "\xD6dendi",
  filterFrozen: "Dondurulmu\u015F",
  sortDate: "Sonraki \xF6deme",
  sortYear: "Y\u0131ll\u0131k maliyet",
  sortAmount: "Tutar",
  sortName: "Ad",
  ratesIncomplete: "Baz\u0131 para birimleri d\xF6n\xFC\u015Ft\xFCr\xFClemedi \u2014 para birimi baz\u0131nda toplamlar g\xF6steriliyor."
};

// locales/uk.json
var uk_default = {
  meta: {
    name: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438"
  },
  errors: {
    bad_request: "\u041D\u0435\u043A\u043E\u0440\u0435\u043A\u0442\u043D\u0438\u0439 \u0437\u0430\u043F\u0438\u0442.",
    subscription_not_found: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0443 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    not_found: "\u041D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    validation_error: "\u0414\u0435\u044F\u043A\u0456 \u043F\u043E\u043B\u044F \u0437\u0430\u043F\u043E\u0432\u043D\u0435\u043D\u043E \u043D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E.",
    invalid_name: "\u041F\u043E\u0442\u0440\u0456\u0431\u043D\u043E \u0432\u043A\u0430\u0437\u0430\u0442\u0438 \u043D\u0430\u0437\u0432\u0443 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438.",
    invalid_amount: "\u0421\u0443\u043C\u0430 \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u043D\u0435\u0432\u0456\u0434\u2019\u0454\u043C\u043D\u0438\u043C \u0447\u0438\u0441\u043B\u043E\u043C.",
    invalid_currency: "\u0412\u0430\u043B\u044E\u0442\u0430 \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0442\u0440\u0438\u043B\u0456\u0442\u0435\u0440\u043D\u0438\u043C \u043A\u043E\u0434\u043E\u043C ISO.",
    invalid_period: "\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0432\u0430\u043D\u0438\u0439 \u043F\u0435\u0440\u0456\u043E\u0434.",
    invalid_day: "\u0414\u0435\u043D\u044C \u043C\u0456\u0441\u044F\u0446\u044F \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0432\u0456\u0434 1 \u0434\u043E 31.",
    invalid_month: "\u041C\u0456\u0441\u044F\u0446\u044C \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0432\u0456\u0434 1 \u0434\u043E 12.",
    invalid_weekday: "\u0414\u0435\u043D\u044C \u0442\u0438\u0436\u043D\u044F \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0432\u0456\u0434 \u043F\u043E\u043D\u0435\u0434\u0456\u043B\u043A\u0430 \u0434\u043E \u043D\u0435\u0434\u0456\u043B\u0456.",
    invalid_date: "\u0414\u0430\u0442\u0430 \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0443 \u0444\u043E\u0440\u043C\u0430\u0442\u0456 \u0420\u0420\u0420\u0420-\u041C\u041C-\u0414\u0414.",
    invalid_remind_days: "\u0414\u043D\u0456 \u043D\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043D\u044C \u043C\u0430\u044E\u0442\u044C \u0431\u0443\u0442\u0438 \u0446\u0456\u043B\u0438\u043C\u0438 \u0447\u0438\u0441\u043B\u0430\u043C\u0438 \u0432\u0456\u0434 0 \u0434\u043E 30.",
    storage_corrupt: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u0438 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u0456 \u0434\u0430\u043D\u0456.",
    fx_unavailable: "\u041A\u0443\u0440\u0441\u0438 \u0432\u0430\u043B\u044E\u0442 \u0437\u0430\u0440\u0430\u0437 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0456.",
    legacy_not_found: "\u0421\u0442\u0430\u0440\u0438\u0439 \u0444\u0430\u0439\u043B \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    legacy_corrupt: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u0438 \u0441\u0442\u0430\u0440\u0438\u0439 \u0444\u0430\u0439\u043B \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A.",
    google_not_configured: "Google Calendar \u043D\u0435 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E.",
    google_no_client: "\u0412\u0456\u0434\u0441\u0443\u0442\u043D\u0456 \u043E\u0431\u043B\u0456\u043A\u043E\u0432\u0456 \u0434\u0430\u043D\u0456 OAuth-\u043A\u043B\u0456\u0454\u043D\u0442\u0430 Google.",
    google_needs_auth: "\u041F\u043E\u0442\u0440\u0456\u0431\u043D\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F Google.",
    google_auth_expired: "\u0422\u0435\u0440\u043C\u0456\u043D \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u0457 Google \u043C\u0438\u043D\u0443\u0432. \u041F\u0456\u0434\u043A\u043B\u044E\u0447\u0456\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u0437\u043D\u043E\u0432\u0443.",
    google_auth_failed: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0432\u0438\u043A\u043E\u043D\u0430\u0442\u0438 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044E Google.",
    google_bad_client: "\u0426\u0435 \u043D\u0435\u043A\u043E\u0440\u0435\u043A\u0442\u043D\u0438\u0439 JSON OAuth-\u043A\u043B\u0456\u0454\u043D\u0442\u0430 Google.",
    google_bad_token: "\u0426\u0435 \u043D\u0435\u043A\u043E\u0440\u0435\u043A\u0442\u043D\u0438\u0439 JSON \u0442\u043E\u043A\u0435\u043D\u0430 Google.",
    google_token_missing_client: "\u0422\u043E\u043A\u0435\u043D\u0443 \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u0456 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u043D\u0456 client id \u0456 secret OAuth-\u043A\u043B\u0456\u0454\u043D\u0442\u0430.",
    google_scope_missing: "\u041D\u0435\u043C\u0430\u0454 \u0434\u043E\u0437\u0432\u043E\u043B\u0443 \u043D\u0430 Google Calendar. \u041F\u0456\u0434\u043A\u043B\u044E\u0447\u0456\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u0437\u043D\u043E\u0432\u0443.",
    google_rate_limited: "Google \u043F\u043E\u043F\u0440\u043E\u0441\u0438\u0432 \u0441\u043F\u043E\u0432\u0456\u043B\u044C\u043D\u0438\u0442\u0438\u0441\u044F. \u0421\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0449\u0435 \u0440\u0430\u0437 \u0442\u0440\u043E\u0445\u0438 \u0437\u0433\u043E\u0434\u043E\u043C.",
    google_unavailable: "Google Calendar \u0437\u0430\u0440\u0430\u0437 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0438\u0439.",
    google_bad_response: "Google \u043F\u043E\u0432\u0435\u0440\u043D\u0443\u0432 \u043D\u0435\u043E\u0447\u0456\u043A\u0443\u0432\u0430\u043D\u0443 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u044C.",
    calendar_not_found: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    calendar_no_access: "\u041D\u0435\u043C\u0430\u0454 \u0434\u043E\u0441\u0442\u0443\u043F\u0443 \u0434\u043E \u0432\u0438\u0431\u0440\u0430\u043D\u043E\u0433\u043E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F.",
    event_not_found: "\u041F\u043E\u0434\u0456\u044E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
    sync_in_progress: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F \u0432\u0436\u0435 \u0432\u0438\u043A\u043E\u043D\u0443\u0454\u0442\u044C\u0441\u044F.",
    sync_cancelled: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044E \u0441\u043A\u0430\u0441\u043E\u0432\u0430\u043D\u043E.",
    import_review_required: "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u044C\u0442\u0435 \u043D\u0430\u044F\u0432\u043D\u0456 \u043F\u043E\u0434\u0456\u0457 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043F\u0435\u0440\u0435\u0434 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u0454\u044E.",
    conflict_not_found: "\u0426\u044C\u043E\u0433\u043E \u043A\u043E\u043D\u0444\u043B\u0456\u043A\u0442\u0443 \u0431\u0456\u043B\u044C\u0448\u0435 \u043D\u0435\u043C\u0430\u0454.",
    conflict_stale: "\u041A\u043E\u043D\u0444\u043B\u0456\u043A\u0442 \u0437\u043C\u0456\u043D\u0438\u0432\u0441\u044F \u043F\u0456\u0441\u043B\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043E\u043D\u043E\u0432\u043B\u0435\u043D\u0456 \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F.",
    network_error: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0432\u2019\u044F\u0437\u0430\u0442\u0438\u0441\u044F \u0456\u0437 \u0441\u0435\u0440\u0432\u0435\u0440\u043E\u043C. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u0437\u2019\u0454\u0434\u043D\u0430\u043D\u043D\u044F \u0442\u0430 \u0441\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0449\u0435 \u0440\u0430\u0437.",
    response_too_large: "\u0412\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u044C \u0437\u0430\u0432\u0435\u043B\u0438\u043A\u0430.",
    unknown: "\u0429\u043E\u0441\u044C \u043F\u0456\u0448\u043B\u043E \u043D\u0435 \u0442\u0430\u043A."
  },
  warnings: {
    missing_amount: "\xAB{name}\xBB: \u0441\u0443\u043C\u0443 \u043D\u0435 \u0432\u043A\u0430\u0437\u0430\u043D\u043E.",
    legacy_skipped_entry: "\u0417\u0430\u043F\u0438\u0441 \u2116{index} \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E.",
    reminder_unsupported: "\u0414\u0435\u044F\u043A\u0456 \u0434\u043D\u0456 \u043D\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043D\u044C \u043D\u0435 \u043C\u043E\u0436\u043D\u0430 \u0437\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u0432 Google \u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0456 \u0434\u043B\u044F \xAB{name}\xBB.",
    duplicate_event: "\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u0443 \u043F\u043E\u0434\u0456\u044E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E ({subscriptionId})."
  },
  periods: {
    monthly: "\u0449\u043E\u043C\u0456\u0441\u044F\u0446\u044F",
    quarterly: "\u0449\u043E\u043A\u0432\u0430\u0440\u0442\u0430\u043B\u044C\u043D\u043E",
    yearly: "\u0449\u043E\u0440\u0456\u0447\u043D\u043E",
    weekly: "\u0449\u043E\u0442\u0438\u0436\u043D\u044F",
    once: "\u043E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u043E"
  },
  periods_short: {
    monthly: "\u043C\u0456\u0441",
    quarterly: "\u043A\u0432",
    yearly: "\u0440\u0456\u043A",
    weekly: "\u0442\u0438\u0436",
    once: "\u0440\u0430\u0437"
  },
  months: {
    "1": "\u0441\u0456\u0447\u0435\u043D\u044C",
    "2": "\u043B\u044E\u0442\u0438\u0439",
    "3": "\u0431\u0435\u0440\u0435\u0437\u0435\u043D\u044C",
    "4": "\u043A\u0432\u0456\u0442\u0435\u043D\u044C",
    "5": "\u0442\u0440\u0430\u0432\u0435\u043D\u044C",
    "6": "\u0447\u0435\u0440\u0432\u0435\u043D\u044C",
    "7": "\u043B\u0438\u043F\u0435\u043D\u044C",
    "8": "\u0441\u0435\u0440\u043F\u0435\u043D\u044C",
    "9": "\u0432\u0435\u0440\u0435\u0441\u0435\u043D\u044C",
    "10": "\u0436\u043E\u0432\u0442\u0435\u043D\u044C",
    "11": "\u043B\u0438\u0441\u0442\u043E\u043F\u0430\u0434",
    "12": "\u0433\u0440\u0443\u0434\u0435\u043D\u044C"
  },
  chat: {
    summary: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438 \xB7 {date}\n\u0426\u044C\u043E\u0433\u043E \u043C\u0456\u0441\u044F\u0446\u044F: {month_total}\n\u0417\u0430 \u0440\u0456\u043A (\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0456): {year_total}",
    not_configured: "\u041F\u0456\u0434\u043F\u0438\u0441\u043E\u043A \u0449\u0435 \u043D\u0435\u043C\u0430\u0454.",
    status_ok: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: {count}\n\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043E: {frozen}\n\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440: {calendar}\n\u041E\u0441\u0442\u0430\u043D\u043D\u044F \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F: {last_sync}",
    status_sync: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F: {phase}{detail}",
    upcoming_header: "\u041D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0456 \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
    month_header: "\u0421\u043F\u0438\u0441\u0430\u043D\u043D\u044F \u0437\u0430 {month}",
    year_line: "\u0417\u0430 \u0440\u0456\u043A (\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0456): {total}",
    rate_line: "\u041A\u0443\u0440\u0441: {date} \xB7 {base} ({source})",
    empty: "\u0412\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u043D\u0438\u0445 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A \u043D\u0435\u043C\u0430\u0454.",
    more: "\u0449\u0435 +{count}",
    lang_set: "\u041C\u043E\u0432\u0443 \u0447\u0430\u0442\u0443 \u0432\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E: {locale}.",
    lang_unsupported: "{locale} \u043D\u0435 \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0454\u0442\u044C\u0441\u044F.",
    search_header: "\u0417\u0431\u0456\u0433\u0438",
    sync_started: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u043E.",
    sync_none: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u043D\u0435 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E.",
    conflicts: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438\u0445 \u043A\u043E\u043D\u0444\u043B\u0456\u043A\u0442\u0456\u0432: {count}"
  },
  about_dataPath: "\u041F\u0430\u043F\u043A\u0430 \u0434\u0430\u043D\u0438\u0445",
  about_diagnosticsHint: "\u0414\u0456\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430 (\u0431\u0435\u0437 \u0441\u0435\u043A\u0440\u0435\u0442\u0456\u0432)",
  about_license: "\u041B\u0456\u0446\u0435\u043D\u0437\u0456\u044F",
  about_openRepository: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0456\u0439",
  about_outbound: "\u0417\u043E\u0432\u043D\u0456\u0448\u043D\u0456 \u0445\u043E\u0441\u0442\u0438",
  about_outboundHosts: "open.er-api.com (\u043A\u0443\u0440\u0441\u0438 \u0432\u0430\u043B\u044E\u0442), Google Calendar API (\u043B\u0438\u0448\u0435 \u043F\u0456\u0441\u043B\u044F \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044F)",
  about_repository: "\u0420\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0456\u0439",
  about_version: "\u0412\u0435\u0440\u0441\u0456\u044F",
  add: "\u0414\u043E\u0434\u0430\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443",
  addTitle: "\u041D\u043E\u0432\u0430 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0430",
  added: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0443 \u0434\u043E\u0434\u0430\u043D\u043E",
  allSubs: "\u0423\u0441\u0456 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  appLoading: "\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F\u2026",
  autoSync_6h: "\u041A\u043E\u0436\u043D\u0456 6 \u0433\u043E\u0434\u0438\u043D",
  autoSync_daily: "\u0429\u043E\u0434\u043D\u044F",
  autoSync_off: "\u0412\u0438\u043C\u043A\u043D\u0435\u043D\u043E",
  autoSync_weekly: "\u0429\u043E\u0442\u0438\u0436\u043D\u044F",
  backToOverview: "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u043E\u0433\u043B\u044F\u0434\u0443",
  calendar_create: "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  calendar_createHint: "\u041E\u043A\u0440\u0435\u043C\u0438\u0439 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u0432\u0456\u0434\u043E\u043A\u0440\u0435\u043C\u043B\u044E\u0454 \u043F\u043E\u0434\u0456\u0457 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A \u0432\u0456\u0434 \u0456\u043D\u0448\u0438\u0445 (\u0447\u0430\u0441\u043E\u0432\u0438\u0439 \u043F\u043E\u044F\u0441 {timeZone}).",
  calendar_createPlaceholder: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  calendar_none: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u0449\u0435 \u043D\u0435 \u0432\u0438\u0431\u0440\u0430\u043D\u043E",
  calendar_select: "\u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u0430\u0442\u0438 \u0446\u0435\u0439 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  calendar_selected: "\u0412\u0438\u0431\u0440\u0430\u043D\u043E",
  calendar_switchLeave: "\u0417\u0430\u043B\u0438\u0448\u0438\u0442\u0438 \u0441\u0442\u0430\u0440\u0456 \u043F\u043E\u0434\u0456\u0457",
  calendar_switchMove: "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u043F\u043E\u0434\u0456\u0457 Hermes",
  calendar_switchPrompt: "\u041A\u0443\u0434\u0438 \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u043F\u043E\u0434\u0456\u0457 Hermes?",
  calendar_title: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  cancel: "\u0421\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438",
  categoryHint: "\u043D\u0435\u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u043E: \u0441\u043E\u0444\u0442, \u0440\u043E\u0437\u0432\u0430\u0433\u0438\u2026",
  clickMonth: "\u043D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u043D\u0430 \u0441\u0442\u043E\u0432\u043F\u0435\u0446\u044C, \u0449\u043E\u0431 \u043F\u043E\u0431\u0430\u0447\u0438\u0442\u0438 \u043F\u043E\u0434\u0440\u043E\u0431\u0438\u0446\u0456",
  close: "\u0417\u0430\u043A\u0440\u0438\u0442\u0438",
  conflictApply: "\u0417\u0430\u0441\u0442\u043E\u0441\u0443\u0432\u0430\u0442\u0438",
  conflictDestructiveConfirm: "\u0426\u0435 \u0437\u043C\u0456\u043D\u0438\u0442\u044C \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0456 \u0430\u0431\u043E \u0432\u0456\u0434\u0434\u0430\u043B\u0435\u043D\u0456 \u0434\u0430\u043D\u0456. \u041F\u0440\u043E\u0434\u043E\u0432\u0436\u0438\u0442\u0438?",
  conflictDestructiveTitle: "\u041F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0456\u0442\u044C \u0440\u0456\u0448\u0435\u043D\u043D\u044F",
  conflictKind_field_conflict: "\u041A\u043E\u043D\u0444\u043B\u0456\u043A\u0442 \u043F\u043E\u043B\u0456\u0432",
  conflictKind_local_deleted_remote_changed: "\u0412\u0438\u0434\u0430\u043B\u0435\u043D\u043E \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E, \u0437\u043C\u0456\u043D\u0435\u043D\u043E \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0456",
  conflictKind_orphan_event: "\u041F\u043E\u0434\u0456\u044F \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0456 \u0431\u0435\u0437 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  conflictKind_remote_deleted: "\u0412\u0438\u0434\u0430\u043B\u0435\u043D\u043E \u0432 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0456",
  conflictKind_unparseable_event: "\u041D\u0435\u0447\u0438\u0442\u0430\u0431\u0435\u043B\u044C\u043D\u0430 \u043F\u043E\u0434\u0456\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  conflictLocal: "Hermes",
  conflictRemote: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  conflictStaleNotice: "\u041A\u043E\u043D\u0444\u043B\u0456\u043A\u0442 \u0437\u043C\u0456\u043D\u0438\u0432\u0441\u044F \u043F\u0456\u0441\u043B\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043E\u043D\u043E\u0432\u043B\u0435\u043D\u0456 \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F.",
  conflict_action_apply: "\u0417\u0430\u0441\u0442\u043E\u0441\u0443\u0432\u0430\u0442\u0438",
  conflict_action_delete_local: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0443 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443",
  conflict_action_delete_remote: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043F\u043E\u0434\u0456\u044E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  conflict_action_ignore: "\u0406\u0433\u043D\u043E\u0440\u0443\u0432\u0430\u0442\u0438 \u043F\u043E\u0434\u0456\u044E",
  conflict_action_import: "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u044F\u043A \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443",
  conflict_action_recreate: "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u043F\u043E\u0434\u0456\u044E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0430\u043D\u043E\u0432\u043E",
  conflict_action_restore: "\u0412\u0456\u0434\u043D\u043E\u0432\u0438\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443",
  conflict_action_rewrite: "\u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u0430\u0442\u0438 \u043F\u043E\u0434\u0456\u044E \u0437 Hermes",
  conflictsEmpty: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438\u0445 \u043A\u043E\u043D\u0444\u043B\u0456\u043A\u0442\u0456\u0432 \u043D\u0435\u043C\u0430\u0454.",
  conflictsHint: "\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C, \u0449\u043E \u0437\u0430\u043B\u0438\u0448\u0438\u0442\u0438 \u0434\u043B\u044F \u043A\u043E\u0436\u043D\u043E\u0457 \u0440\u043E\u0437\u0431\u0456\u0436\u043D\u043E\u0441\u0442\u0456.",
  conflictsTitle: "\u041A\u043E\u043D\u0444\u043B\u0456\u043A\u0442\u0438",
  copied: "\u0421\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E",
  copyFailed: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0441\u043A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438",
  copySummary: "\u0421\u043A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438 \u0437\u0432\u0435\u0434\u0435\u043D\u043D\u044F",
  copySummaryHint: "\u0421\u043A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438 \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u0435 \u0437\u0432\u0435\u0434\u0435\u043D\u043D\u044F \u043F\u0456\u0434\u0441\u0443\u043C\u043A\u0456\u0432 \u0456 \u043D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0438\u0445 \u0441\u043F\u0438\u0441\u0430\u043D\u044C",
  countCol: "\u041A\u0456\u043B\u044C\u043A\u0456\u0441\u0442\u044C",
  create: "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438",
  currencyShare: "\u0427\u0430\u0441\u0442\u043A\u0438 \u0432\u0430\u043B\u044E\u0442",
  daysShort: "\u0434\u043D.",
  edit: "\u0420\u0435\u0434\u0430\u0433\u0443\u0432\u0430\u0442\u0438",
  editHint: "\u0421\u0443\u043C\u0430, \u0440\u043E\u0437\u043A\u043B\u0430\u0434 \u0456 \u043D\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043D\u043D\u044F.",
  editTitle: "\u0420\u0435\u0434\u0430\u0433\u0443\u0432\u0430\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443",
  empty: "\u0422\u0443\u0442 \u043F\u043E\u0440\u043E\u0436\u043D\u044C\u043E",
  emptyHint: "\u0417\u0430 \u0446\u0438\u043C \u0444\u0456\u043B\u044C\u0442\u0440\u043E\u043C \u043D\u0456\u0447\u043E\u0433\u043E \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
  emptyHorizonHint: "\u0423 \u0446\u044C\u043E\u043C\u0443 \u043F\u0435\u0440\u0456\u043E\u0434\u0456 \u0441\u043F\u0438\u0441\u0430\u043D\u044C \u043D\u0435\u043C\u0430\u0454 \u2014 \u0441\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0431\u0456\u043B\u044C\u0448\u0438\u0439 \u0434\u0456\u0430\u043F\u0430\u0437\u043E\u043D.",
  emptyMonthHint: "\u0426\u044C\u043E\u0433\u043E \u043C\u0456\u0441\u044F\u0446\u044F \u0441\u043F\u0438\u0441\u0430\u043D\u044C \u043D\u0435\u043C\u0430\u0454.",
  errorTitle: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  fieldAmount: "\u0421\u0443\u043C\u0430",
  fieldCategory: "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0456\u044F",
  fieldCurrency: "\u0412\u0430\u043B\u044E\u0442\u0430",
  fieldDate: "\u0414\u0430\u0442\u0430 (\u0420\u0420\u0420\u0420-\u041C\u041C-\u0414\u0414)",
  fieldDay: "\u0414\u0435\u043D\u044C \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
  fieldFrozen: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430",
  fieldFrozenHint: "\u0437\u0430\u043B\u0438\u0448\u0430\u0454\u0442\u044C\u0441\u044F \u0432 \u0441\u043F\u0438\u0441\u043A\u0443, \u0430\u043B\u0435 \u043D\u0435 \u0432\u0440\u0430\u0445\u043E\u0432\u0443\u0454\u0442\u044C\u0441\u044F \u0432 \u043F\u0456\u0434\u0441\u0443\u043C\u043A\u0430\u0445 \u0456 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0456",
  fieldMonth: "\u041C\u0456\u0441\u044F\u0446\u044C",
  fieldName: "\u041D\u0430\u0437\u0432\u0430",
  fieldNote: "\u041D\u043E\u0442\u0430\u0442\u043A\u0430",
  fieldPeriod: "\u041F\u0435\u0440\u0456\u043E\u0434",
  fieldRemind: "\u041D\u0430\u0433\u0430\u0434\u0430\u0442\u0438 \u0437\u0430\u0437\u0434\u0430\u043B\u0435\u0433\u0456\u0434\u044C (\u0434\u043D\u0456\u0432)",
  fieldWeekday: "\u0414\u0435\u043D\u044C \u0442\u0438\u0436\u043D\u044F",
  fields: {
    amount: "\u0421\u0443\u043C\u0430",
    currency: "\u0412\u0430\u043B\u044E\u0442\u0430",
    date: "\u0414\u0430\u0442\u0430",
    day: "\u0414\u0435\u043D\u044C",
    month: "\u041C\u0456\u0441\u044F\u0446\u044C",
    name: "\u041D\u0430\u0437\u0432\u0430",
    note: "\u041D\u043E\u0442\u0430\u0442\u043A\u0430",
    period: "\u041F\u0435\u0440\u0456\u043E\u0434",
    remind_days: "\u041D\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043D\u043D\u044F",
    weekday: "\u0414\u0435\u043D\u044C \u0442\u0438\u0436\u043D\u044F"
  },
  freeze: "\u0417\u0430\u043C\u043E\u0440\u043E\u0437\u0438\u0442\u0438",
  frozenBadge: "\u0437\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430",
  frozenDone: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0443 \u0437\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043E",
  frozenHint: "\u0412\u0438\u043A\u043B\u044E\u0447\u0435\u043D\u0430 \u0437 \u043F\u0456\u0434\u0441\u0443\u043C\u043A\u0456\u0432, \u043D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0438\u0445 \u0441\u043F\u0438\u0441\u0430\u043D\u044C \u0456 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  frozenPanel: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0456 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  frozenSince: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0430 \u0437",
  googleState_error: "\u041F\u043E\u043C\u0438\u043B\u043A\u0430",
  googleState_expired: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F \u043C\u0438\u043D\u0443\u043B\u0430",
  googleState_needs_auth: "\u041F\u043E\u0442\u0440\u0456\u0431\u043D\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F",
  googleState_no_client: "\u041F\u043E\u0442\u0440\u0456\u0431\u0435\u043D OAuth-\u043A\u043B\u0456\u0454\u043D\u0442",
  googleState_not_configured: "\u041D\u0435 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  googleState_ready: "\u041F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_authDone: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u043E",
  google_authPending: "\u041E\u0447\u0456\u043A\u0443\u0432\u0430\u043D\u043D\u044F \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u0457 Google\u2026",
  google_cancelAuth: "\u0421\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044E",
  google_client: "OAuth-\u043A\u043B\u0456\u0454\u043D\u0442",
  google_clientId: "\u0406\u0434\u0435\u043D\u0442\u0438\u0444\u0456\u043A\u0430\u0442\u043E\u0440 \u043A\u043B\u0456\u0454\u043D\u0442\u0430",
  google_clientMissing: "\u0421\u0442\u0432\u043E\u0440\u0456\u0442\u044C \u043D\u0430\u0441\u0442\u0456\u043B\u044C\u043D\u0438\u0439 OAuth-\u043A\u043B\u0456\u0454\u043D\u0442 \u0443 Google Cloud \u0456 \u0432\u0441\u0442\u0430\u0432\u0442\u0435 \u0441\u044E\u0434\u0438 \u0439\u043E\u0433\u043E JSON.",
  google_clientPlaceholder: "\u0412\u0441\u0442\u0430\u0432\u0442\u0435 \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u0438\u0439 JSON OAuth-\u043A\u043B\u0456\u0454\u043D\u0442\u0430",
  google_clientReady: "OAuth-\u043A\u043B\u0456\u0454\u043D\u0442 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E",
  google_codePlaceholder: "\u041A\u043E\u0434 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u0457 \u0430\u0431\u043E URL \u043F\u0435\u0440\u0435\u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u044F",
  google_connected: "\u041F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_disconnect: "\u0412\u0456\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  google_disconnectConfirm: "\u0412\u0456\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0438 Google Calendar \u0432\u0456\u0434 \u0446\u044C\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0456\u043D\u0430?",
  google_disconnectHint: "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u0456 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438 \u0437\u0430\u043B\u0438\u0448\u0430\u0442\u044C\u0441\u044F; \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0443\u043F\u0438\u043D\u0438\u0442\u044C\u0441\u044F.",
  google_disconnectRemoveEvents: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043F\u043E\u0434\u0456\u0457, \u0441\u0442\u0432\u043E\u0440\u0435\u043D\u0456 Hermes",
  google_disconnectRevoke: "\u0412\u0456\u0434\u043A\u043B\u0438\u043A\u0430\u0442\u0438 \u0442\u043E\u043A\u0435\u043D Google",
  google_disconnectTitle: "\u0412\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  google_disconnected: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u0432\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_disconnectedState: "\u041D\u0435 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
  google_importGate: "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u043D\u0430\u044F\u0432\u043D\u0456 \u043F\u043E\u0434\u0456\u0457",
  google_importGateHint: "\u041F\u0435\u0440\u0435\u0434 \u043F\u0435\u0440\u0448\u043E\u044E \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u0454\u044E \u043D\u0430\u044F\u0432\u043D\u0456 \u043F\u043E\u0434\u0456\u0457 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u043E \u0456\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0430\u0431\u043E \u043F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u0438.",
  google_lastSync: "\u041E\u0441\u0442\u0430\u043D\u043D\u044F \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F",
  google_links: "\u041F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F Google Cloud",
  google_neverSynced: "\u0429\u0435 \u043D\u0435 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u043E\u0432\u0430\u043D\u043E",
  google_openAudience: "\u0422\u0435\u0441\u0442\u043E\u0432\u0456 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0456",
  google_openAuth: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u0441\u0442\u043E\u0440\u0456\u043D\u043A\u0443 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u0457",
  google_openCredentials: "\u041E\u0431\u043B\u0456\u043A\u043E\u0432\u0456 \u0434\u0430\u043D\u0456",
  google_openDocs: "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0446\u0456\u044F OAuth",
  google_openLibrary: "\u0423\u0432\u0456\u043C\u043A\u043D\u0443\u0442\u0438 Calendar API",
  google_saveClient: "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 OAuth-\u043A\u043B\u0456\u0454\u043D\u0442",
  google_saveToken: "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u0442\u043E\u043A\u0435\u043D",
  google_scopes: "\u041D\u0430\u0434\u0430\u043D\u0456 \u0434\u043E\u0437\u0432\u043E\u043B\u0438",
  google_startAuth: "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0443\u0432\u0430\u0442\u0438\u0441\u044F \u0447\u0435\u0440\u0435\u0437 Google",
  google_status: "Google Calendar",
  google_statusHint: "\u041D\u0435\u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u0430 \u0456\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0456\u044F \u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0435\u043C",
  google_stepAuth: "3. \u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0443\u0439\u0442\u0435\u0441\u044F: \u0432\u0456\u0434\u043A\u0440\u0438\u0439\u0442\u0435 \u043F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F Google \u0456 \u0437\u0430 \u043F\u043E\u0442\u0440\u0435\u0431\u0438 \u0432\u0441\u0442\u0430\u0432\u0442\u0435 \u043A\u043E\u0434",
  google_stepClient: "1. \u0421\u0442\u0432\u043E\u0440\u0456\u0442\u044C \u043D\u0430\u0441\u0442\u0456\u043B\u044C\u043D\u0438\u0439 OAuth-\u043A\u043B\u0456\u0454\u043D\u0442 \u0443 Google Cloud \u0456 \u0432\u0441\u0442\u0430\u0432\u0442\u0435 JSON",
  google_stepToken: "\u0410\u0431\u043E \u0432\u0441\u0442\u0430\u0432\u0442\u0435 \u043D\u0430\u044F\u0432\u043D\u0438\u0439 google_token.json",
  google_submitCode: "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438 \u043A\u043E\u0434",
  google_title: "Google Calendar",
  google_token: "\u0422\u043E\u043A\u0435\u043D",
  google_tokenMissing: "\u0422\u043E\u043A\u0435\u043D\u0430 \u0449\u0435 \u043D\u0435\u043C\u0430\u0454",
  google_tokenPlaceholder: "\u0412\u0441\u0442\u0430\u0432\u0442\u0435 google_token.json \u0430\u0431\u043E \u0439\u043E\u0433\u043E \u0432\u043C\u0456\u0441\u0442",
  google_tokenReady: "\u0422\u043E\u043A\u0435\u043D \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E",
  importAction: "\u0414\u0456\u044F",
  importAction_create: "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438",
  importAction_link: "\u0417\u0432\u2019\u044F\u0437\u0430\u0442\u0438",
  importAction_skip: "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u0438",
  importApply: "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0432\u0438\u0431\u0440\u0430\u043D\u0456",
  importConfidence_high: "\u0412\u0438\u0441\u043E\u043A\u0430 \u0432\u043F\u0435\u0432\u043D\u0435\u043D\u0456\u0441\u0442\u044C",
  importConfidence_low: "\u041D\u0438\u0437\u044C\u043A\u0430 \u0432\u043F\u0435\u0432\u043D\u0435\u043D\u0456\u0441\u0442\u044C",
  importConfidence_medium: "\u0421\u0435\u0440\u0435\u0434\u043D\u044F \u0432\u043F\u0435\u0432\u043D\u0435\u043D\u0456\u0441\u0442\u044C",
  importDone: "\u0406\u043C\u043F\u043E\u0440\u0442\u043E\u0432\u0430\u043D\u043E \u0435\u043B\u0435\u043C\u0435\u043D\u0442\u0456\u0432: {count}",
  importDuplicate: "\u0414\u0443\u0431\u043B\u0456\u043A\u0430\u0442",
  importEmpty: "\u041F\u043E\u0434\u0456\u0439 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0434\u043B\u044F \u0456\u043C\u043F\u043E\u0440\u0442\u0443 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",
  importHint: "\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043F\u043E\u0434\u0456\u0457 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F, \u044F\u043A\u0456 \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u043E \u043F\u0435\u0440\u0435\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u043D\u0430 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438.",
  importIncludeUnmarked: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u0438 \u043D\u0435\u043C\u0430\u0440\u043A\u043E\u0432\u0430\u043D\u0456 \u043F\u043E\u0434\u0456\u0457",
  importMatched: "\u0417\u0431\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F \u0437 \u043D\u0430\u044F\u0432\u043D\u043E\u044E",
  importOpen: "\u0406\u043C\u043F\u043E\u0440\u0442 \u0456\u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  importSkip: "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u0438 \u0456\u043C\u043F\u043E\u0440\u0442",
  importSource_legacy: "\u0421\u0442\u0430\u0440\u0438\u0439 \u043F\u043B\u0430\u0433\u0456\u043D",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u0411\u0435\u0437 \u043C\u0456\u0442\u043A\u0438",
  importTitle: "\u0406\u043C\u043F\u043E\u0440\u0442 \u0456\u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  insights: "\u0410\u043D\u0430\u043B\u0456\u0442\u0438\u043A\u0430",
  insightsHint: "\u0440\u0456\u0447\u043D\u0456 \u0432\u0438\u0442\u0440\u0430\u0442\u0438 \u0442\u0430 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430 \u0432\u0430\u043B\u044E\u0442",
  keepLocal: "\u0417\u0430\u043B\u0438\u0448\u0438\u0442\u0438 Hermes",
  keepRemote: "\u0417\u0430\u043B\u0438\u0448\u0438\u0442\u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  labels: {
    today: "\u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456",
    tomorrow: "\u0437\u0430\u0432\u0442\u0440\u0430",
    days_overdue: {
      one: "\u043F\u0440\u043E\u0441\u0442\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u0435\u043D\u044C",
      other: "\u043F\u0440\u043E\u0441\u0442\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u043D\u044F",
      few: "\u043F\u0440\u043E\u0441\u0442\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u043D\u0456",
      many: "\u043F\u0440\u043E\u0441\u0442\u0440\u043E\u0447\u0435\u043D\u043E \u043D\u0430 {count} \u0434\u043D\u0456\u0432"
    },
    days_in: {
      one: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u0435\u043D\u044C",
      other: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u043D\u044F",
      few: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u043D\u0456",
      many: "\u0447\u0435\u0440\u0435\u0437 {count} \u0434\u043D\u0456\u0432"
    }
  },
  legacyBanner: "\u0417\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0444\u0430\u0439\u043B \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0456\u043D\u0430: \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A \u2014 {count}.",
  legacyBannerTitle: "\u0417\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0441\u0442\u0430\u0440\u0456 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  legacyEmpty: "\u041D\u0456\u0447\u043E\u0433\u043E \u0456\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438.",
  legacyHint: "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u044C\u0442\u0435 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438 \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043E\u0441\u043E\u0431\u0438\u0441\u0442\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0456\u043D\u0430 \u043F\u0435\u0440\u0435\u0434 \u0456\u043C\u043F\u043E\u0440\u0442\u043E\u043C.",
  legacyImport: "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438",
  legacyImported: "\u0406\u043C\u043F\u043E\u0440\u0442\u043E\u0432\u0430\u043D\u043E \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A: {count}",
  legacyOpen: "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438",
  legacyTitle: "\u0406\u043C\u043F\u043E\u0440\u0442 \u0441\u0442\u0430\u0440\u0438\u0445 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A",
  markPaid: "\u041F\u043E\u0437\u043D\u0430\u0447\u0438\u0442\u0438 \u043E\u043F\u043B\u0430\u0442\u0443",
  markWholeMonth: "\u041F\u043E\u0437\u043D\u0430\u0447\u0438\u0442\u0438 \u043E\u043F\u043B\u0430\u0442\u0443 \u0437\u0430 \u0432\u0435\u0441\u044C \u043C\u0456\u0441\u044F\u0446\u044C",
  markedPaid: "\u041E\u043F\u043B\u0430\u0442\u0443 \u043F\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u043E",
  markedWhole: "\u041E\u043F\u043B\u0430\u0442\u0443 \u0437\u0430 \u043C\u0456\u0441\u044F\u0446\u044C \u043F\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u043E",
  monthCol: "\u041C\u0456\u0441\u044F\u0446\u044C",
  monthHint: "\u0432\u0438\u0431\u0440\u0430\u043D\u0438\u0439 \u043C\u0456\u0441\u044F\u0446\u044C",
  monthTable: "\u041C\u0456\u0441\u044F\u0446\u0456",
  monthTableHint: "\u0441\u043F\u043B\u0430\u0447\u0435\u043D\u043E \u043D\u0430\u043F\u0435\u0440\u0435\u0434 \u0456 \u0437\u0430\u043F\u043B\u0430\u043D\u043E\u0432\u0430\u043D\u043E",
  monthTotal: "\u041F\u0456\u0434\u0441\u0443\u043C\u043E\u043A \u0437\u0430 \u043C\u0456\u0441\u044F\u0446\u044C",
  nameHint: "Netflix",
  nextCharge: "\u041D\u0430\u0441\u0442\u0443\u043F\u043D\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
  noNextCharge: "\u043D\u0435\u043C\u0430\u0454 \u043D\u0430\u0441\u0442\u0443\u043F\u043D\u043E\u0433\u043E \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
  other: "\u0406\u043D\u0448\u0435",
  pageTitle: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  paid: "\u0421\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  paidBadge: "\u0441\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  paidCol: "\u0421\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  passed: "\u043C\u0438\u043D\u0443\u043B\u043E",
  perDay: "\u0417\u0430 \u0434\u0435\u043D\u044C",
  perMonth: "\u0417\u0430 \u043C\u0456\u0441\u044F\u0446\u044C",
  perYear: "\u0417\u0430 \u0440\u0456\u043A",
  perYearTotal: "\u043D\u0430 \u0440\u0456\u043A",
  planned: "\u0417\u0430\u043F\u043B\u0430\u043D\u043E\u0432\u0430\u043D\u043E",
  plannedCol: "\u0417\u0430\u043F\u043B\u0430\u043D\u043E\u0432\u0430\u043D\u043E",
  policy_ask: "\u041F\u0438\u0442\u0430\u0442\u0438 \u043C\u0435\u043D\u0435",
  policy_autoSync: "\u0410\u0432\u0442\u043E\u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F",
  policy_conflict: "\u041F\u043E\u043B\u0456\u0442\u0438\u043A\u0430 \u043A\u043E\u043D\u0444\u043B\u0456\u043A\u0442\u0456\u0432",
  policy_conflictHint: "\u0429\u043E \u0440\u043E\u0431\u0438\u0442\u0438, \u044F\u043A\u0449\u043E \u043E\u0431\u0438\u0434\u0432\u0456 \u0441\u0442\u043E\u0440\u043E\u043D\u0438 \u0437\u043C\u0456\u043D\u0438\u043B\u0438 \u0442\u0435 \u0441\u0430\u043C\u0435 \u043F\u043E\u043B\u0435",
  policy_local: "\u041F\u0435\u0440\u0435\u043C\u0430\u0433\u0430\u0454 Hermes",
  policy_remote: "\u041F\u0435\u0440\u0435\u043C\u0430\u0433\u0430\u0454 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  policy_syncDebounceMs: "\u0417\u0430\u0442\u0440\u0438\u043C\u043A\u0430 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u0457 (\u043C\u0441)",
  policy_syncDebounceMsHint: "\u0417\u0430\u0442\u0440\u0438\u043C\u043A\u0430 \u043F\u0435\u0440\u0435\u0434 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u0454\u044E \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0457 \u0437\u043C\u0456\u043D\u0438",
  policy_syncOnChange: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0443\u0432\u0430\u0442\u0438 \u043F\u0456\u0434 \u0447\u0430\u0441 \u0437\u043C\u0456\u043D\u0438",
  policy_syncOnChangeHint: "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u043E \u043D\u0430\u0434\u0441\u0438\u043B\u0430\u0442\u0438 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0456 \u043F\u0440\u0430\u0432\u043A\u0438 \u0434\u043E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  refresh: "\u041E\u043D\u043E\u0432\u0438\u0442\u0438",
  reminderOnly: "\u043B\u0438\u0448\u0435 \u043D\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043D\u043D\u044F",
  remove: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438",
  removeTitle: "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443?",
  removed: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0443 \u0432\u0438\u0434\u0430\u043B\u0435\u043D\u043E",
  retry: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0438",
  save: "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438",
  saved: "\u0417\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E",
  saving: "\u0417\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043D\u044F\u2026",
  search: "\u041F\u043E\u0448\u0443\u043A \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A",
  settings_auto: "\u0410\u0432\u0442\u043E (\u0437\u0430 \u043C\u043E\u0432\u043E\u044E)",
  settings_baseCurrency: "\u0411\u0430\u0437\u043E\u0432\u0430 \u0432\u0430\u043B\u044E\u0442\u0430",
  settings_baseCurrencyHint: "\u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0454\u0442\u044C\u0441\u044F \u0434\u043B\u044F \u043F\u0435\u0440\u0435\u0440\u0430\u0445\u043E\u0432\u0430\u043D\u0438\u0445 \u0437\u0430\u0433\u0430\u043B\u044C\u043D\u0438\u0445 \u043F\u0456\u0434\u0441\u0443\u043C\u043A\u0456\u0432",
  settings_chatButton: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u043A\u043D\u043E\u043F\u043A\u0443 \u0432 \u043F\u043E\u043B\u0456 \u0432\u0432\u0435\u0434\u0435\u043D\u043D\u044F",
  settings_clearRates: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u0438 \u043A\u0435\u0448 \u043A\u0443\u0440\u0441\u0456\u0432",
  settings_convert: "\u041F\u0435\u0440\u0435\u0440\u0430\u0445\u043E\u0432\u0443\u0432\u0430\u0442\u0438 \u043F\u0456\u0434\u0441\u0443\u043C\u043A\u0438",
  settings_convertHint: "\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0437\u0430\u0433\u0430\u043B\u044C\u043D\u0438\u0439 \u043F\u0456\u0434\u0441\u0443\u043C\u043E\u043A \u0443 \u0431\u0430\u0437\u043E\u0432\u0456\u0439 \u0432\u0430\u043B\u044E\u0442\u0456",
  settings_dataPath: "\u041F\u0430\u043F\u043A\u0430 \u0434\u0430\u043D\u0438\u0445 \u043F\u043B\u0430\u0433\u0456\u043D\u0430",
  settings_defaultTab: "\u0412\u043A\u043B\u0430\u0434\u043A\u0430 \u0437\u0430 \u0437\u0430\u043C\u043E\u0432\u0447\u0443\u0432\u0430\u043D\u043D\u044F\u043C",
  settings_export: "\u0415\u043A\u0441\u043F\u043E\u0440\u0442 \u0434\u0430\u043D\u0438\u0445",
  settings_exportHint: "\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438 \u0443 JSON \u0430\u0431\u043E CSV",
  settings_horizonDays: "\u0413\u043E\u0440\u0438\u0437\u043E\u043D\u0442 \u043D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0438\u0445 \u0441\u043F\u0438\u0441\u0430\u043D\u044C",
  settings_legacy: "\u0421\u0442\u0430\u0440\u0438\u0439 \u0444\u0430\u0439\u043B",
  settings_legacyFound: "\u0417\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0437\u0430\u043F\u0438\u0441\u0456\u0432 \u0441\u0442\u0430\u0440\u043E\u0433\u043E \u043F\u043B\u0430\u0433\u0456\u043D\u0430: {count}",
  settings_legacyImport: "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0439 \u0456\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438",
  settings_legacyNone: "\u0421\u0442\u0430\u0440\u0438\u0439 \u0444\u0430\u0439\u043B \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E",
  settings_legacyPlugin: "\u0421\u0442\u0430\u0440\u0438\u0439 \u043F\u043B\u0430\u0433\u0456\u043D \u0434\u043E\u0441\u0456 \u0432\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E",
  settings_paths: "\u0428\u043B\u044F\u0445\u0438",
  settings_rates: "\u041A\u0443\u0440\u0441\u0438 \u0432\u0430\u043B\u044E\u0442",
  settings_ratesCleared: "\u041A\u0435\u0448 \u043A\u0443\u0440\u0441\u0456\u0432 \u043E\u0447\u0438\u0449\u0435\u043D\u043E",
  settings_ratesHint: "\u041A\u0435\u0448\u0443\u044E\u0442\u044C\u0441\u044F \u043D\u0430 12 \u0433\u043E\u0434\u0438\u043D \u0456\u0437 open.er-api.com",
  settings_remindDays: "\u0414\u043D\u0456 \u043D\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043D\u044C \u0437\u0430 \u0437\u0430\u043C\u043E\u0432\u0447\u0443\u0432\u0430\u043D\u043D\u044F\u043C",
  settings_remindDaysHint: "\u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u044E\u0442\u044C\u0441\u044F \u0434\u043B\u044F \u043D\u043E\u0432\u0438\u0445 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043A",
  settings_saveFailed: "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F",
  settings_saved: "\u0417\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E",
  settings_saving: "\u0417\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043D\u044F\u2026",
  sortBy: "\u0421\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0437\u0430",
  statFrozen: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043E \u0437\u0430 \u0440\u0456\u043A",
  statMonth: "\u0426\u044C\u043E\u0433\u043E \u043C\u0456\u0441\u044F\u0446\u044F",
  statOneOff: "\u041E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u0456 \u043F\u043B\u0430\u0442\u0435\u0436\u0456",
  statPaidAhead: "\u0421\u043F\u043B\u0430\u0447\u0435\u043D\u043E \u043D\u0430\u043F\u0435\u0440\u0435\u0434",
  statPlanned: "\u0417\u0430\u043F\u043B\u0430\u043D\u043E\u0432\u0430\u043D\u043E",
  statRemaining: "\u0417\u0430\u043B\u0438\u0448\u043E\u043A \u0437\u0430 \u043C\u0456\u0441\u044F\u0446\u044C",
  statYear: "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0456 \u0437\u0430 \u0440\u0456\u043A",
  statYearAll: "\u041F\u0456\u0434\u0441\u0443\u043C\u043E\u043A \u0437\u0430 \u0440\u0456\u043A",
  statYearRecurring: "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0456 \u0437\u0430 \u0440\u0456\u043A",
  structure: "\u0421\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430 \u0432\u0438\u0442\u0440\u0430\u0442",
  structureHint: "\u0440\u0456\u0447\u043D\u0456 \u0432\u0438\u0442\u0440\u0430\u0442\u0438 \u0437\u0430 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0456\u044F\u043C\u0438",
  sync: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0443\u0432\u0430\u0442\u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
  syncCancel: "\u0421\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044E",
  syncCreated: "\u0421\u0442\u0432\u043E\u0440\u0435\u043D\u043E",
  syncDeleted: "\u0412\u0438\u0434\u0430\u043B\u0435\u043D\u043E",
  syncDone: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u043E",
  syncHint: "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0456 \u0437\u043C\u0456\u043D\u0438 \u0439 \u043E\u0442\u0440\u0438\u043C\u0430\u0442\u0438 \u043F\u0440\u0430\u0432\u043A\u0438 \u0437 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  syncPhase: "\u0424\u0430\u0437\u0430",
  syncPulled: "\u041E\u0442\u0440\u0438\u043C\u0430\u043D\u043E",
  syncRunning: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F\u2026",
  syncStarted: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u043E",
  syncTitle: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044F",
  syncUpdated: "\u041E\u043D\u043E\u0432\u043B\u0435\u043D\u043E",
  tabAll: "\u0423\u0441\u0456 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  tabMonth: "\u041C\u0456\u0441\u044F\u0446\u044C",
  tabOverview: "\u041E\u0433\u043B\u044F\u0434",
  tabUpcoming: "\u041D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0456",
  tabYear: "\u0420\u0456\u043A",
  thisMonthHint: "\u043F\u043E\u0442\u043E\u0447\u043D\u0438\u0439 \u043C\u0456\u0441\u044F\u0446\u044C",
  timeline: "\u041F\u043B\u0430\u0442\u0435\u0436\u0456 \u0437\u0430 \u043C\u0456\u0441\u044F\u0446\u044F\u043C\u0438",
  timelineHint: "\u043D\u0430\u0441\u0442\u0443\u043F\u043D\u0456 12 \u043C\u0456\u0441\u044F\u0446\u0456\u0432, \u0437\u0435\u043B\u0435\u043D\u0438\u043C \u2014 \u0441\u043F\u043B\u0430\u0447\u0435\u043D\u043E \u043D\u0430\u043F\u0435\u0440\u0435\u0434",
  top: "\u041D\u0430\u0439\u0434\u043E\u0440\u043E\u0436\u0447\u0456 \u0437\u0430 \u0440\u0456\u043A",
  topHint: "\u0442\u043E\u043F-5 \u0437\u0430 \u0440\u0456\u0447\u043D\u043E\u044E \u0432\u0430\u0440\u0442\u0456\u0441\u0442\u044E",
  totalCol: "\u0420\u0430\u0437\u043E\u043C",
  totalShort: "\u0420\u0430\u0437\u043E\u043C",
  unfreeze: "\u0420\u043E\u0437\u043C\u043E\u0440\u043E\u0437\u0438\u0442\u0438",
  unfrozenDone: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0430 \u0437\u043D\u043E\u0432\u0443 \u0430\u043A\u0442\u0438\u0432\u043D\u0430",
  unmarkPaid: "\u0417\u043D\u044F\u0442\u0438 \u043F\u043E\u0437\u043D\u0430\u0447\u043A\u0443 \u043E\u043F\u043B\u0430\u0442\u0438",
  unmarkWholeMonth: "\u0417\u043D\u044F\u0442\u0438 \u043F\u043E\u0437\u043D\u0430\u0447\u043A\u0443 \u0437\u0430 \u043C\u0456\u0441\u044F\u0446\u044C",
  unmarkedPaid: "\u041F\u043E\u0437\u043D\u0430\u0447\u043A\u0443 \u043E\u043F\u043B\u0430\u0442\u0438 \u0437\u043D\u044F\u0442\u043E",
  unmarkedWhole: "\u041F\u043E\u0437\u043D\u0430\u0447\u043A\u0438 \u0437\u0430 \u043C\u0456\u0441\u044F\u0446\u044C \u0437\u043D\u044F\u0442\u043E",
  upcoming: "\u041D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0456 \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
  updated: "\u043E\u043D\u043E\u0432\u043B\u0435\u043D\u043E",
  welcomeBody: "\u0414\u043E\u0434\u0430\u0439\u0442\u0435 \u043F\u0435\u0440\u0448\u0443 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0443 \u0430\u0431\u043E \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0456\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440 \u0443 \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F\u0445.",
  welcomeTitle: "\u0412\u0456\u0442\u0430\u0454\u043C\u043E \u0432 \xAB\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0430\u0445\xBB",
  yearAllHint: "\u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0456 + \u043E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u0456 \u0437\u0430 12 \u043C\u0456\u0441\u044F\u0446\u0456\u0432",
  nav: {
    subscriptions: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438"
  },
  palette: {
    open: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: \u0432\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u0441\u0442\u043E\u0440\u0456\u043D\u043A\u0443",
    month: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: \u0446\u0435\u0439 \u043C\u0456\u0441\u044F\u0446\u044C",
    upcoming: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: \u043D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0456 \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
    year: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: \u0440\u0456\u043A \u0456 \u0433\u0440\u0430\u0444\u0456\u043A\u0438",
    sync: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0443\u0432\u0430\u0442\u0438 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440",
    settings: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438: \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F"
  },
  composer: {
    subscriptions: "\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438"
  },
  openPage: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u043A\u0438",
  openPageTip: "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u0441\u0442\u043E\u0440\u0456\u043D\u043A\u0443 \xAB\u041F\u0456\u0434\u043F\u0438\u0441\u043A\u0438\xBB",
  filterAll: "\u0423\u0441\u0456",
  filterRecurring: "\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0456",
  filterOneOff: "\u041E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u0456",
  filterPaid: "\u0421\u043F\u043B\u0430\u0447\u0435\u043D\u0456",
  filterFrozen: "\u0417\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u0456",
  sortDate: "\u041D\u0430\u0441\u0442\u0443\u043F\u043D\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u043D\u044F",
  sortYear: "\u0420\u0456\u0447\u043D\u0430 \u0432\u0430\u0440\u0442\u0456\u0441\u0442\u044C",
  sortAmount: "\u0421\u0443\u043C\u0430",
  sortName: "\u041D\u0430\u0437\u0432\u0430",
  ratesIncomplete: "\u041D\u0435 \u0432\u0441\u0456 \u0432\u0430\u043B\u044E\u0442\u0438 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043F\u0435\u0440\u0435\u0440\u0430\u0445\u0443\u0432\u0430\u0442\u0438 \u2014 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u043E \u043F\u0456\u0434\u0441\u0443\u043C\u043A\u0438 \u0437\u0430 \u0432\u0430\u043B\u044E\u0442\u0430\u043C\u0438."
};

// locales/zh.json
var zh_default = {
  meta: {
    name: "\u8BA2\u9605"
  },
  errors: {
    bad_request: "\u8BF7\u6C42\u65E0\u6548\u3002",
    subscription_not_found: "\u672A\u627E\u5230\u8BE5\u8BA2\u9605\u3002",
    not_found: "\u672A\u627E\u5230\u3002",
    validation_error: "\u90E8\u5206\u5B57\u6BB5\u65E0\u6548\u3002",
    invalid_name: "\u5FC5\u987B\u586B\u5199\u8BA2\u9605\u540D\u79F0\u3002",
    invalid_amount: "\u91D1\u989D\u5FC5\u987B\u4E3A\u975E\u8D1F\u6570\u3002",
    invalid_currency: "\u8D27\u5E01\u5FC5\u987B\u4E3A 3 \u4F4D ISO \u4EE3\u7801\u3002",
    invalid_period: "\u8BF7\u9009\u62E9\u652F\u6301\u7684\u5468\u671F\u3002",
    invalid_day: "\u6BCF\u6708\u65E5\u671F\u5FC5\u987B\u5728 1 \u5230 31 \u4E4B\u95F4\u3002",
    invalid_month: "\u6708\u4EFD\u5FC5\u987B\u5728 1 \u5230 12 \u4E4B\u95F4\u3002",
    invalid_weekday: "\u661F\u671F\u5FC5\u987B\u5728\u5468\u4E00\u5230\u5468\u65E5\u4E4B\u95F4\u3002",
    invalid_date: "\u65E5\u671F\u5FC5\u987B\u4E3A\u6709\u6548\u7684 YYYY-MM-DD \u683C\u5F0F\u3002",
    invalid_remind_days: "\u63D0\u9192\u5929\u6570\u5FC5\u987B\u4E3A 0 \u5230 30 \u4E4B\u95F4\u7684\u6574\u6570\u3002",
    storage_corrupt: "\u65E0\u6CD5\u8BFB\u53D6\u5DF2\u5B58\u50A8\u7684\u6570\u636E\u3002",
    fx_unavailable: "\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u6C47\u7387\u3002",
    legacy_not_found: "\u672A\u627E\u5230\u65E7\u7248\u8BA2\u9605\u6587\u4EF6\u3002",
    legacy_corrupt: "\u65E0\u6CD5\u8BFB\u53D6\u65E7\u7248\u8BA2\u9605\u6587\u4EF6\u3002",
    google_not_configured: "Google Calendar \u5C1A\u672A\u8FDE\u63A5\u3002",
    google_no_client: "\u7F3A\u5C11 Google OAuth \u5BA2\u6237\u7AEF\u51ED\u636E\u3002",
    google_needs_auth: "\u9700\u8981 Google \u6388\u6743\u3002",
    google_auth_expired: "Google \u6388\u6743\u5DF2\u8FC7\u671F\u3002\u8BF7\u91CD\u65B0\u8FDE\u63A5\u65E5\u5386\u3002",
    google_auth_failed: "Google \u6388\u6743\u5931\u8D25\u3002",
    google_bad_client: "\u8FD9\u4E0D\u662F\u6709\u6548\u7684 Google OAuth \u5BA2\u6237\u7AEF JSON\u3002",
    google_bad_token: "\u8FD9\u4E0D\u662F\u6709\u6548\u7684 Google \u4EE4\u724C JSON\u3002",
    google_token_missing_client: "\u4EE4\u724C\u9700\u8981\u5339\u914D\u7684 OAuth \u5BA2\u6237\u7AEF ID \u548C\u5BC6\u94A5\u3002",
    google_scope_missing: "\u7F3A\u5C11 Google Calendar \u6743\u9650\u3002\u8BF7\u91CD\u65B0\u8FDE\u63A5\u65E5\u5386\u3002",
    google_rate_limited: "Google \u8981\u6C42\u6211\u4EEC\u653E\u6162\u8BF7\u6C42\u901F\u5EA6\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
    google_unavailable: "\u6682\u65F6\u65E0\u6CD5\u4F7F\u7528 Google Calendar\u3002",
    google_bad_response: "Google \u8FD4\u56DE\u4E86\u610F\u5916\u7684\u54CD\u5E94\u3002",
    calendar_not_found: "\u672A\u627E\u5230\u8BE5\u65E5\u5386\u3002",
    calendar_no_access: "\u65E0\u6CD5\u8BBF\u95EE\u6240\u9009\u65E5\u5386\u3002",
    event_not_found: "\u672A\u627E\u5230\u8BE5\u65E5\u5386\u4E8B\u4EF6\u3002",
    sync_in_progress: "\u540C\u6B65\u5DF2\u5728\u8FD0\u884C\u4E2D\u3002",
    sync_cancelled: "\u540C\u6B65\u5DF2\u53D6\u6D88\u3002",
    import_review_required: "\u540C\u6B65\u524D\u8BF7\u5148\u67E5\u770B\u73B0\u6709\u65E5\u5386\u4E8B\u4EF6\u3002",
    conflict_not_found: "\u8BE5\u51B2\u7A81\u5DF2\u4E0D\u5B58\u5728\u3002",
    conflict_stale: "\u52A0\u8F7D\u540E\u51B2\u7A81\u5DF2\u66F4\u6539\u3002\u8BF7\u67E5\u770B\u66F4\u65B0\u540E\u7684\u503C\u3002",
    network_error: "\u65E0\u6CD5\u8FDE\u63A5\u5230\u670D\u52A1\u5668\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u5E76\u91CD\u8BD5\u3002",
    response_too_large: "\u54CD\u5E94\u5185\u5BB9\u8FC7\u5927\u3002",
    unknown: "\u51FA\u73B0\u4E86\u4E00\u4E9B\u95EE\u9898\u3002"
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D\u6CA1\u6709\u91D1\u989D\u3002",
    legacy_skipped_entry: "\u5DF2\u8DF3\u8FC7\u6761\u76EE {index}\u3002",
    reminder_unsupported: "\u201C{name}\u201D \u7684\u90E8\u5206\u63D0\u9192\u5929\u6570\u65E0\u6CD5\u4FDD\u5B58\u5230 Google \u65E5\u5386\u3002",
    duplicate_event: "\u5DF2\u5FFD\u7565\u91CD\u590D\u7684\u65E5\u5386\u4E8B\u4EF6\uFF08{subscriptionId}\uFF09\u3002"
  },
  periods: {
    monthly: "\u6BCF\u6708",
    quarterly: "\u6BCF\u5B63\u5EA6",
    yearly: "\u6BCF\u5E74",
    weekly: "\u6BCF\u5468",
    once: "\u4E00\u6B21\u6027"
  },
  periods_short: {
    monthly: "\u6708",
    quarterly: "\u5B63",
    yearly: "\u5E74",
    weekly: "\u5468",
    once: "\u5355\u6B21"
  },
  months: {
    "1": "\u4E00\u6708",
    "2": "\u4E8C\u6708",
    "3": "\u4E09\u6708",
    "4": "\u56DB\u6708",
    "5": "\u4E94\u6708",
    "6": "\u516D\u6708",
    "7": "\u4E03\u6708",
    "8": "\u516B\u6708",
    "9": "\u4E5D\u6708",
    "10": "\u5341\u6708",
    "11": "\u5341\u4E00\u6708",
    "12": "\u5341\u4E8C\u6708"
  },
  chat: {
    summary: "\u8BA2\u9605 \xB7 {date}\n\u672C\u6708\uFF1A{month_total}\n\u4ECA\u5E74\uFF08\u5468\u671F\u8BA2\u9605\uFF09\uFF1A{year_total}",
    not_configured: "\u6682\u65E0\u8BA2\u9605\u3002",
    status_ok: "\u8BA2\u9605\uFF1A{count}\n\u5DF2\u51BB\u7ED3\uFF1A{frozen}\n\u65E5\u5386\uFF1A{calendar}\n\u4E0A\u6B21\u540C\u6B65\uFF1A{last_sync}",
    status_sync: "\u540C\u6B65\uFF1A{phase}{detail}",
    upcoming_header: "\u5373\u5C06\u6263\u8D39",
    month_header: "{month}\u7684\u6263\u8D39",
    year_line: "\u4ECA\u5E74\uFF08\u5468\u671F\u8BA2\u9605\uFF09\uFF1A{total}",
    rate_line: "\u6C47\u7387\uFF1A{date} \xB7 {base}\uFF08{source}\uFF09",
    empty: "\u6CA1\u6709\u5339\u914D\u7684\u8BA2\u9605\u3002",
    more: "+{count} \u66F4\u591A",
    lang_set: "\u804A\u5929\u8BED\u8A00\u5DF2\u8BBE\u7F6E\u4E3A {locale}\u3002",
    lang_unsupported: "{locale} \u4E0D\u662F\u53D7\u652F\u6301\u7684\u8BED\u8A00\u3002",
    search_header: "\u5339\u914D\u7ED3\u679C",
    sync_started: "\u65E5\u5386\u540C\u6B65\u5DF2\u5F00\u59CB\u3002",
    sync_none: "\u672A\u8FDE\u63A5\u65E5\u5386\u3002",
    conflicts: "\u672A\u89E3\u51B3\u7684\u51B2\u7A81\uFF1A{count}"
  },
  about_dataPath: "\u6570\u636E\u6587\u4EF6\u5939",
  about_diagnosticsHint: "\u8BCA\u65AD\u4FE1\u606F\uFF08\u4E0D\u542B\u673A\u5BC6\uFF09",
  about_license: "\u8BB8\u53EF\u8BC1",
  about_openRepository: "\u6253\u5F00\u4ED3\u5E93",
  about_outbound: "\u5916\u90E8\u4E3B\u673A",
  about_outboundHosts: "open.er-api.com\uFF08\u6C47\u7387\uFF09\u3001Google Calendar API\uFF08\u4EC5\u5728\u8FDE\u63A5\u540E\uFF09",
  about_repository: "\u4ED3\u5E93",
  about_version: "\u7248\u672C",
  add: "\u6DFB\u52A0\u8BA2\u9605",
  addTitle: "\u65B0\u5EFA\u8BA2\u9605",
  added: "\u8BA2\u9605\u5DF2\u6DFB\u52A0",
  allSubs: "\u5168\u90E8\u8BA2\u9605",
  appLoading: "\u52A0\u8F7D\u4E2D\u2026",
  autoSync_6h: "\u6BCF 6 \u5C0F\u65F6",
  autoSync_daily: "\u6BCF\u5929",
  autoSync_off: "\u5173\u95ED",
  autoSync_weekly: "\u6BCF\u5468",
  backToOverview: "\u8FD4\u56DE\u6982\u89C8",
  calendar_create: "\u521B\u5EFA\u65E5\u5386",
  calendar_createHint: "\u4E13\u7528\u65E5\u5386\u53EF\u8BA9\u8BA2\u9605\u4E8B\u4EF6\u4FDD\u6301\u72EC\u7ACB\uFF08\u65F6\u533A {timeZone}\uFF09\u3002",
  calendar_createPlaceholder: "\u8BA2\u9605",
  calendar_none: "\u5C1A\u672A\u9009\u62E9\u65E5\u5386",
  calendar_select: "\u4F7F\u7528\u6B64\u65E5\u5386",
  calendar_selected: "\u5DF2\u9009\u62E9",
  calendar_switchLeave: "\u4FDD\u7559\u65E7\u4E8B\u4EF6",
  calendar_switchMove: "\u79FB\u52A8 Hermes \u4E8B\u4EF6",
  calendar_switchPrompt: "Hermes \u4E8B\u4EF6\u5E94\u79FB\u5230\u4F55\u5904\uFF1F",
  calendar_title: "\u65E5\u5386",
  cancel: "\u53D6\u6D88",
  categoryHint: "\u53EF\u9009\uFF1A\u8F6F\u4EF6\u3001\u5A31\u4E50\u2026",
  clickMonth: "\u70B9\u51FB\u67F1\u72B6\u56FE\u67E5\u770B\u8BE6\u60C5",
  close: "\u5173\u95ED",
  conflictApply: "\u5E94\u7528",
  conflictDestructiveConfirm: "\u8FD9\u4F1A\u66F4\u6539\u672C\u5730\u6216\u8FDC\u7A0B\u6570\u636E\u3002\u662F\u5426\u7EE7\u7EED\uFF1F",
  conflictDestructiveTitle: "\u786E\u8BA4\u89E3\u51B3",
  conflictKind_field_conflict: "\u5B57\u6BB5\u51B2\u7A81",
  conflictKind_local_deleted_remote_changed: "\u672C\u5730\u5DF2\u5220\u9664\uFF0C\u65E5\u5386\u4E2D\u5DF2\u66F4\u6539",
  conflictKind_orphan_event: "\u65E5\u5386\u4E2D\u6709\u65E0\u8BA2\u9605\u5BF9\u5E94\u7684\u4E8B\u4EF6",
  conflictKind_remote_deleted: "\u65E5\u5386\u4E2D\u5DF2\u5220\u9664",
  conflictKind_unparseable_event: "\u65E0\u6CD5\u8BFB\u53D6\u7684\u65E5\u5386\u4E8B\u4EF6",
  conflictLocal: "Hermes",
  conflictRemote: "\u65E5\u5386",
  conflictStaleNotice: "\u52A0\u8F7D\u540E\u51B2\u7A81\u5DF2\u66F4\u6539\u3002\u8BF7\u67E5\u770B\u5237\u65B0\u540E\u7684\u503C\u3002",
  conflict_action_apply: "\u5E94\u7528",
  conflict_action_delete_local: "\u5220\u9664\u672C\u5730\u8BA2\u9605",
  conflict_action_delete_remote: "\u5220\u9664\u65E5\u5386\u4E8B\u4EF6",
  conflict_action_ignore: "\u5FFD\u7565\u4E8B\u4EF6",
  conflict_action_import: "\u5BFC\u5165\u4E3A\u8BA2\u9605",
  conflict_action_recreate: "\u91CD\u65B0\u521B\u5EFA\u65E5\u5386\u4E8B\u4EF6",
  conflict_action_restore: "\u6062\u590D\u8BA2\u9605",
  conflict_action_rewrite: "\u4ECE Hermes \u91CD\u5199\u4E8B\u4EF6",
  conflictsEmpty: "\u6CA1\u6709\u672A\u89E3\u51B3\u7684\u51B2\u7A81\u3002",
  conflictsHint: "\u4E3A\u6BCF\u5904\u5DEE\u5F02\u9009\u62E9\u8981\u4FDD\u7559\u7684\u5185\u5BB9\u3002",
  conflictsTitle: "\u51B2\u7A81",
  copied: "\u5DF2\u590D\u5236",
  copyFailed: "\u65E0\u6CD5\u590D\u5236",
  copySummary: "\u590D\u5236\u6458\u8981",
  copySummaryHint: "\u590D\u5236\u603B\u8BA1\u548C\u5373\u5C06\u6263\u8D39\u7684\u6587\u672C\u6458\u8981",
  countCol: "\u6570\u91CF",
  create: "\u521B\u5EFA",
  currencyShare: "\u8D27\u5E01\u5360\u6BD4",
  daysShort: "\u5929",
  edit: "\u7F16\u8F91",
  editHint: "\u91D1\u989D\u3001\u8BA1\u5212\u548C\u63D0\u9192\u3002",
  editTitle: "\u7F16\u8F91\u8BA2\u9605",
  empty: "\u8FD9\u91CC\u6CA1\u6709\u5185\u5BB9",
  emptyHint: "\u6CA1\u6709\u7B26\u5408\u6B64\u7B5B\u9009\u6761\u4EF6\u7684\u5185\u5BB9\u3002",
  emptyHorizonHint: "\u6B64\u65F6\u95F4\u8303\u56F4\u5185\u6CA1\u6709\u6263\u8D39 \u2014 \u8BF7\u5C1D\u8BD5\u66F4\u957F\u7684\u65F6\u95F4\u8303\u56F4\u3002",
  emptyMonthHint: "\u672C\u6708\u6CA1\u6709\u6263\u8D39\u3002",
  errorTitle: "\u65E0\u6CD5\u52A0\u8F7D\u8BA2\u9605",
  fieldAmount: "\u91D1\u989D",
  fieldCategory: "\u5206\u7C7B",
  fieldCurrency: "\u8D27\u5E01",
  fieldDate: "\u65E5\u671F\uFF08YYYY-MM-DD\uFF09",
  fieldDay: "\u6263\u8D39\u65E5",
  fieldFrozen: "\u51BB\u7ED3",
  fieldFrozenHint: "\u4FDD\u7559\u5728\u5217\u8868\u4E2D\uFF0C\u4F46\u4E0D\u8BA1\u5165\u603B\u8BA1\u548C\u65E5\u5386",
  fieldMonth: "\u6708\u4EFD",
  fieldName: "\u540D\u79F0",
  fieldNote: "\u5907\u6CE8",
  fieldPeriod: "\u5468\u671F",
  fieldRemind: "\u63D0\u524D\u63D0\u9192\uFF08\u5929\uFF09",
  fieldWeekday: "\u661F\u671F",
  fields: {
    amount: "\u91D1\u989D",
    currency: "\u8D27\u5E01",
    date: "\u65E5\u671F",
    day: "\u65E5",
    month: "\u6708\u4EFD",
    name: "\u540D\u79F0",
    note: "\u5907\u6CE8",
    period: "\u5468\u671F",
    remind_days: "\u63D0\u9192",
    weekday: "\u661F\u671F"
  },
  freeze: "\u51BB\u7ED3",
  frozenBadge: "\u5DF2\u51BB\u7ED3",
  frozenDone: "\u8BA2\u9605\u5DF2\u51BB\u7ED3",
  frozenHint: "\u4E0D\u8BA1\u5165\u603B\u8BA1\u3001\u5373\u5C06\u6263\u8D39\u548C\u65E5\u5386",
  frozenPanel: "\u5DF2\u51BB\u7ED3\u7684\u8BA2\u9605",
  frozenSince: "\u51BB\u7ED3\u81EA",
  googleState_error: "\u9519\u8BEF",
  googleState_expired: "\u6388\u6743\u5DF2\u8FC7\u671F",
  googleState_needs_auth: "\u9700\u8981\u6388\u6743",
  googleState_no_client: "\u9700\u8981 OAuth \u5BA2\u6237\u7AEF",
  googleState_not_configured: "\u672A\u8FDE\u63A5",
  googleState_ready: "\u5DF2\u8FDE\u63A5",
  google_authDone: "\u6388\u6743\u5B8C\u6210",
  google_authPending: "\u6B63\u5728\u7B49\u5F85 Google \u6388\u6743\u2026",
  google_cancelAuth: "\u53D6\u6D88\u6388\u6743",
  google_client: "OAuth \u5BA2\u6237\u7AEF",
  google_clientId: "\u5BA2\u6237\u7AEF ID",
  google_clientMissing: "\u5728 Google Cloud \u4E2D\u521B\u5EFA\u684C\u9762\u5E94\u7528 OAuth \u5BA2\u6237\u7AEF\uFF0C\u5E76\u5C06\u5176 JSON \u7C98\u8D34\u5230\u6B64\u5904\u3002",
  google_clientPlaceholder: "\u7C98\u8D34\u4E0B\u8F7D\u7684 OAuth \u5BA2\u6237\u7AEF JSON",
  google_clientReady: "OAuth \u5BA2\u6237\u7AEF\u5DF2\u4FDD\u5B58",
  google_codePlaceholder: "\u6388\u6743\u7801\u6216\u91CD\u5B9A\u5411 URL",
  google_connected: "\u5DF2\u8FDE\u63A5",
  google_disconnect: "\u65AD\u5F00\u65E5\u5386\u8FDE\u63A5",
  google_disconnectConfirm: "\u8981\u4ECE\u6B64\u63D2\u4EF6\u65AD\u5F00 Google Calendar \u5417\uFF1F",
  google_disconnectHint: "\u672C\u5730\u8BA2\u9605\u4F1A\u4FDD\u7559\uFF1B\u65E5\u5386\u5C06\u505C\u6B62\u540C\u6B65\u3002",
  google_disconnectRemoveEvents: "\u5220\u9664\u7531 Hermes \u521B\u5EFA\u7684\u4E8B\u4EF6",
  google_disconnectRevoke: "\u64A4\u9500 Google \u4EE4\u724C",
  google_disconnectTitle: "\u65AD\u5F00\u65E5\u5386\u8FDE\u63A5",
  google_disconnected: "\u65E5\u5386\u5DF2\u65AD\u5F00\u8FDE\u63A5",
  google_disconnectedState: "\u672A\u8FDE\u63A5",
  google_importGate: "\u67E5\u770B\u73B0\u6709\u4E8B\u4EF6",
  google_importGateHint: "\u9996\u6B21\u540C\u6B65\u524D\u5FC5\u987B\u5148\u5BFC\u5165\u6216\u8DF3\u8FC7\u73B0\u6709\u65E5\u5386\u4E8B\u4EF6\u3002",
  google_lastSync: "\u4E0A\u6B21\u540C\u6B65",
  google_links: "Google Cloud \u94FE\u63A5",
  google_neverSynced: "\u4ECE\u672A\u540C\u6B65",
  google_openAudience: "\u6D4B\u8BD5\u7528\u6237",
  google_openAuth: "\u6253\u5F00\u6388\u6743\u9875\u9762",
  google_openCredentials: "\u51ED\u636E",
  google_openDocs: "OAuth \u6587\u6863",
  google_openLibrary: "\u542F\u7528 Calendar API",
  google_saveClient: "\u4FDD\u5B58 OAuth \u5BA2\u6237\u7AEF",
  google_saveToken: "\u4FDD\u5B58\u4EE4\u724C",
  google_scopes: "\u5DF2\u6388\u4E88\u7684\u8303\u56F4",
  google_startAuth: "\u4F7F\u7528 Google \u6388\u6743",
  google_status: "Google Calendar",
  google_statusHint: "\u53EF\u9009\u65E5\u5386\u96C6\u6210",
  google_stepAuth: "3. \u6388\u6743\uFF1A\u6253\u5F00 Google \u94FE\u63A5\uFF0C\u5982\u6709\u9700\u8981\u8BF7\u7C98\u8D34\u4EE3\u7801",
  google_stepClient: "1. \u5728 Google Cloud \u4E2D\u521B\u5EFA\u684C\u9762\u5E94\u7528 OAuth \u5BA2\u6237\u7AEF\u5E76\u7C98\u8D34 JSON",
  google_stepToken: "\u6216\u7C98\u8D34\u73B0\u6709\u7684 google_token.json",
  google_submitCode: "\u63D0\u4EA4\u4EE3\u7801",
  google_title: "Google Calendar",
  google_token: "\u4EE4\u724C",
  google_tokenMissing: "\u5C1A\u65E0\u4EE4\u724C",
  google_tokenPlaceholder: "\u7C98\u8D34 google_token.json \u6216\u5176\u5185\u5BB9",
  google_tokenReady: "\u4EE4\u724C\u5DF2\u4FDD\u5B58",
  importAction: "\u64CD\u4F5C",
  importAction_create: "\u521B\u5EFA",
  importAction_link: "\u5173\u8054",
  importAction_skip: "\u8DF3\u8FC7",
  importApply: "\u5BFC\u5165\u6240\u9009",
  importConfidence_high: "\u9AD8\u7F6E\u4FE1\u5EA6",
  importConfidence_low: "\u4F4E\u7F6E\u4FE1\u5EA6",
  importConfidence_medium: "\u4E2D\u7F6E\u4FE1\u5EA6",
  importDone: "\u5DF2\u5BFC\u5165 {count} \u9879",
  importDuplicate: "\u91CD\u590D",
  importEmpty: "\u672A\u627E\u5230\u53EF\u5BFC\u5165\u7684\u65E5\u5386\u4E8B\u4EF6\u3002",
  importHint: "\u9009\u62E9\u8981\u8F6C\u6362\u4E3A\u8BA2\u9605\u7684\u65E5\u5386\u4E8B\u4EF6\u3002",
  importIncludeUnmarked: "\u5305\u542B\u672A\u6807\u8BB0\u7684\u4E8B\u4EF6",
  importMatched: "\u4E0E\u73B0\u6709\u5339\u914D",
  importOpen: "\u4ECE\u65E5\u5386\u5BFC\u5165",
  importSkip: "\u8DF3\u8FC7\u5BFC\u5165",
  importSource_legacy: "\u65E7\u63D2\u4EF6",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u672A\u6807\u8BB0",
  importTitle: "\u4ECE\u65E5\u5386\u5BFC\u5165",
  insights: "\u6D1E\u5BDF",
  insightsHint: "\u5E74\u5316\u6210\u672C\u548C\u8D27\u5E01\u7EC4\u5408",
  keepLocal: "\u4FDD\u7559 Hermes",
  keepRemote: "\u4FDD\u7559\u65E5\u5386",
  labels: {
    today: "\u4ECA\u5929",
    tomorrow: "\u660E\u5929",
    days_overdue: {
      one: "{count} \u5929\u903E\u671F",
      other: "{count} \u5929\u903E\u671F",
      few: "{count} \u5929\u903E\u671F",
      many: "{count} \u5929\u903E\u671F"
    },
    days_in: {
      one: "{count} \u5929\u540E",
      other: "{count} \u5929\u540E",
      few: "{count} \u5929\u540E",
      many: "{count} \u5929\u540E"
    }
  },
  legacyBanner: "\u53D1\u73B0\u65E7\u63D2\u4EF6\u6587\u4EF6\uFF0C\u5305\u542B {count} \u4E2A\u8BA2\u9605\u3002",
  legacyBannerTitle: "\u53D1\u73B0\u65E7\u7248\u8BA2\u9605",
  legacyEmpty: "\u6CA1\u6709\u53EF\u5BFC\u5165\u7684\u5185\u5BB9\u3002",
  legacyHint: "\u5BFC\u5165\u524D\u8BF7\u67E5\u770B\u65E7\u4E2A\u4EBA\u63D2\u4EF6\u4E2D\u7684\u8BA2\u9605\u3002",
  legacyImport: "\u5BFC\u5165",
  legacyImported: "\u5DF2\u5BFC\u5165 {count} \u4E2A\u8BA2\u9605",
  legacyOpen: "\u67E5\u770B",
  legacyTitle: "\u5BFC\u5165\u65E7\u7248\u8BA2\u9605",
  markPaid: "\u6807\u8BB0\u4E3A\u5DF2\u4ED8",
  markWholeMonth: "\u6807\u8BB0\u6574\u6708\u5DF2\u4ED8",
  markedPaid: "\u5DF2\u6807\u8BB0\u4E3A\u5DF2\u4ED8",
  markedWhole: "\u6574\u6708\u5DF2\u6807\u8BB0\u4E3A\u5DF2\u4ED8",
  monthCol: "\u6708\u4EFD",
  monthHint: "\u6240\u9009\u6708\u4EFD",
  monthTable: "\u6708\u4EFD",
  monthTableHint: "\u9884\u4ED8\u4E0E\u8BA1\u5212\u5BF9\u6BD4",
  monthTotal: "\u672C\u6708\u5408\u8BA1",
  nameHint: "Netflix",
  nextCharge: "\u4E0B\u6B21\u6263\u8D39",
  noNextCharge: "\u65E0\u4E0B\u6B21\u6263\u8D39",
  other: "\u5176\u4ED6",
  pageTitle: "\u8BA2\u9605",
  paid: "\u5DF2\u4ED8",
  paidBadge: "\u5DF2\u4ED8",
  paidCol: "\u5DF2\u4ED8",
  passed: "\u5DF2\u8FC7",
  perDay: "\u6BCF\u5929",
  perMonth: "\u6BCF\u6708",
  perYear: "\u6BCF\u5E74",
  perYearTotal: "\u6BCF\u5E74",
  planned: "\u8BA1\u5212",
  plannedCol: "\u8BA1\u5212",
  policy_ask: "\u8BE2\u95EE\u6211",
  policy_autoSync: "\u81EA\u52A8\u540C\u6B65",
  policy_conflict: "\u51B2\u7A81\u7B56\u7565",
  policy_conflictHint: "\u53CC\u65B9\u4FEE\u6539\u540C\u4E00\u5B57\u6BB5\u65F6\u7684\u5904\u7406\u65B9\u5F0F",
  policy_local: "Hermes \u4F18\u5148",
  policy_remote: "\u65E5\u5386\u4F18\u5148",
  policy_syncDebounceMs: "\u540C\u6B65\u9632\u6296\uFF08\u6BEB\u79D2\uFF09",
  policy_syncDebounceMsHint: "\u540C\u6B65\u672C\u5730\u66F4\u6539\u524D\u7684\u5EF6\u8FDF",
  policy_syncOnChange: "\u66F4\u6539\u65F6\u540C\u6B65",
  policy_syncOnChangeHint: "\u81EA\u52A8\u5C06\u672C\u5730\u7F16\u8F91\u63A8\u9001\u5230\u65E5\u5386",
  refresh: "\u5237\u65B0",
  reminderOnly: "\u4EC5\u63D0\u9192",
  remove: "\u5220\u9664",
  removeTitle: "\u5220\u9664\u8BA2\u9605\uFF1F",
  removed: "\u8BA2\u9605\u5DF2\u5220\u9664",
  retry: "\u91CD\u8BD5",
  save: "\u4FDD\u5B58",
  saved: "\u5DF2\u4FDD\u5B58",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  search: "\u641C\u7D22\u8BA2\u9605",
  settings_auto: "\u81EA\u52A8\uFF08\u6839\u636E\u8BED\u8A00\uFF09",
  settings_baseCurrency: "\u57FA\u7840\u8D27\u5E01",
  settings_baseCurrencyHint: "\u7528\u4E8E\u6362\u7B97\u540E\u7684\u5408\u8BA1\u603B\u989D",
  settings_chatButton: "\u663E\u793A\u8F93\u5165\u6846\u6309\u94AE",
  settings_clearRates: "\u6E05\u9664\u6C47\u7387\u7F13\u5B58",
  settings_convert: "\u6362\u7B97\u603B\u8BA1",
  settings_convertHint: "\u4EE5\u57FA\u7840\u8D27\u5E01\u663E\u793A\u5408\u8BA1\u603B\u989D",
  settings_dataPath: "\u63D2\u4EF6\u6570\u636E\u6587\u4EF6\u5939",
  settings_defaultTab: "\u9ED8\u8BA4\u6807\u7B7E\u9875",
  settings_export: "\u5BFC\u51FA\u6570\u636E",
  settings_exportHint: "\u5C06\u8BA2\u9605\u4E0B\u8F7D\u4E3A JSON \u6216 CSV",
  settings_horizonDays: "\u5373\u5C06\u5230\u671F\u8303\u56F4",
  settings_legacy: "\u65E7\u7248\u6587\u4EF6",
  settings_legacyFound: "\u627E\u5230\u6765\u81EA\u65E7\u63D2\u4EF6\u7684 {count} \u6761\u8BB0\u5F55",
  settings_legacyImport: "\u67E5\u770B\u5E76\u5BFC\u5165",
  settings_legacyNone: "\u672A\u627E\u5230\u65E7\u8BA2\u9605\u6587\u4EF6",
  settings_legacyPlugin: "\u4ECD\u5B89\u88C5\u4E86\u65E7\u63D2\u4EF6",
  settings_paths: "\u8DEF\u5F84",
  settings_rates: "\u6C47\u7387",
  settings_ratesCleared: "\u6C47\u7387\u7F13\u5B58\u5DF2\u6E05\u9664",
  settings_ratesHint: "\u4ECE open.er-api.com \u7F13\u5B58 12 \u5C0F\u65F6",
  settings_remindDays: "\u9ED8\u8BA4\u63D0\u9192\u5929\u6570",
  settings_remindDaysHint: "\u7528\u4E8E\u65B0\u8BA2\u9605",
  settings_saveFailed: "\u65E0\u6CD5\u4FDD\u5B58\u8BBE\u7F6E",
  settings_saved: "\u5DF2\u4FDD\u5B58",
  settings_saving: "\u4FDD\u5B58\u4E2D\u2026",
  sortBy: "\u6392\u5E8F\u65B9\u5F0F",
  statFrozen: "\u6BCF\u5E74\u5DF2\u51BB\u7ED3",
  statMonth: "\u672C\u6708",
  statOneOff: "\u4E00\u6B21\u6027\u4ED8\u6B3E",
  statPaidAhead: "\u9884\u4ED8",
  statPlanned: "\u8BA1\u5212",
  statRemaining: "\u672C\u6708\u5269\u4F59",
  statYear: "\u6BCF\u5E74\u5468\u671F\u652F\u51FA",
  statYearAll: "\u5E74\u603B\u8BA1",
  statYearRecurring: "\u6BCF\u5E74\u5468\u671F\u652F\u51FA",
  structure: "\u652F\u51FA\u7ED3\u6784",
  structureHint: "\u6309\u5206\u7C7B\u7684\u5E74\u5EA6\u6210\u672C",
  sync: "\u540C\u6B65\u65E5\u5386",
  syncCancel: "\u53D6\u6D88\u540C\u6B65",
  syncCreated: "\u5DF2\u521B\u5EFA",
  syncDeleted: "\u5DF2\u5220\u9664",
  syncDone: "\u540C\u6B65\u5B8C\u6210",
  syncHint: "\u63A8\u9001\u672C\u5730\u66F4\u6539\u5E76\u62C9\u53D6\u65E5\u5386\u7F16\u8F91",
  syncPhase: "\u9636\u6BB5",
  syncPulled: "\u5DF2\u62C9\u53D6",
  syncRunning: "\u6B63\u5728\u540C\u6B65\u2026",
  syncStarted: "\u65E5\u5386\u540C\u6B65\u5DF2\u5F00\u59CB",
  syncTitle: "\u65E5\u5386\u540C\u6B65",
  syncUpdated: "\u5DF2\u66F4\u65B0",
  tabAll: "\u5168\u90E8\u8BA2\u9605",
  tabMonth: "\u6708\u4EFD",
  tabOverview: "\u6982\u89C8",
  tabUpcoming: "\u5373\u5C06\u5230\u6765",
  tabYear: "\u5E74\u4EFD",
  thisMonthHint: "\u5F53\u524D\u6708\u4EFD",
  timeline: "\u6309\u6708\u4ED8\u6B3E",
  timelineHint: "\u672A\u6765 12 \u4E2A\u6708\uFF0C\u7EFF\u8272\u8868\u793A\u9884\u4ED8",
  top: "\u6BCF\u5E74\u6700\u6602\u8D35",
  topHint: "\u6309\u5E74\u5EA6\u6210\u672C\u524D 5 \u540D",
  totalCol: "\u603B\u8BA1",
  totalShort: "\u603B\u8BA1",
  unfreeze: "\u53D6\u6D88\u51BB\u7ED3",
  unfrozenDone: "\u8BA2\u9605\u5DF2\u6062\u590D\u6D3B\u52A8",
  unmarkPaid: "\u6E05\u9664\u5DF2\u4ED8\u6807\u8BB0",
  unmarkWholeMonth: "\u6E05\u9664\u6574\u6708\u6807\u8BB0",
  unmarkedPaid: "\u5DF2\u4ED8\u6807\u8BB0\u5DF2\u6E05\u9664",
  unmarkedWhole: "\u6708\u4EFD\u6807\u8BB0\u5DF2\u6E05\u9664",
  upcoming: "\u5373\u5C06\u6263\u8D39",
  updated: "\u5DF2\u66F4\u65B0",
  welcomeBody: "\u6DFB\u52A0\u7B2C\u4E00\u4E2A\u8BA2\u9605\uFF0C\u6216\u5728\u8BBE\u7F6E\u4E2D\u8FDE\u63A5\u65E5\u5386\u3002",
  welcomeTitle: "\u6B22\u8FCE\u4F7F\u7528\u8BA2\u9605",
  yearAllHint: "12 \u4E2A\u6708\u5185\u5468\u671F + \u4E00\u6B21\u6027",
  nav: {
    subscriptions: "\u8BA2\u9605"
  },
  palette: {
    open: "\u8BA2\u9605\uFF1A\u6253\u5F00\u9875\u9762",
    month: "\u8BA2\u9605\uFF1A\u672C\u6708",
    upcoming: "\u8BA2\u9605\uFF1A\u5373\u5C06\u6263\u8D39",
    year: "\u8BA2\u9605\uFF1A\u5E74\u4EFD\u548C\u56FE\u8868",
    sync: "\u8BA2\u9605\uFF1A\u540C\u6B65\u65E5\u5386",
    settings: "\u8BA2\u9605\uFF1A\u8BBE\u7F6E"
  },
  composer: {
    subscriptions: "\u8BA2\u9605"
  },
  openPage: "\u6253\u5F00\u8BA2\u9605",
  openPageTip: "\u6253\u5F00\u8BA2\u9605\u9875\u9762",
  filterAll: "\u5168\u90E8",
  filterRecurring: "\u5468\u671F",
  filterOneOff: "\u4E00\u6B21\u6027",
  filterPaid: "\u5DF2\u4ED8",
  filterFrozen: "\u5DF2\u51BB\u7ED3",
  sortDate: "\u4E0B\u6B21\u6263\u8D39",
  sortYear: "\u5E74\u5EA6\u6210\u672C",
  sortAmount: "\u91D1\u989D",
  sortName: "\u540D\u79F0",
  ratesIncomplete: "\u90E8\u5206\u8D27\u5E01\u65E0\u6CD5\u6362\u7B97\u2014\u2014\u5DF2\u6539\u4E3A\u663E\u793A\u5404\u5E01\u79CD\u6C47\u603B\u3002"
};

// locales/zh-hant.json
var zh_hant_default = {
  meta: {
    name: "\u8A02\u95B1"
  },
  errors: {
    bad_request: "\u8981\u6C42\u7121\u6548\u3002",
    subscription_not_found: "\u627E\u4E0D\u5230\u8A72\u8A02\u95B1\u3002",
    not_found: "\u627E\u4E0D\u5230\u3002",
    validation_error: "\u90E8\u5206\u6B04\u4F4D\u7121\u6548\u3002",
    invalid_name: "\u5FC5\u9808\u586B\u5BEB\u8A02\u95B1\u540D\u7A31\u3002",
    invalid_amount: "\u91D1\u984D\u5FC5\u9808\u70BA\u975E\u8CA0\u6578\u3002",
    invalid_currency: "\u8CA8\u5E63\u5FC5\u9808\u70BA 3 \u78BC ISO \u4EE3\u78BC\u3002",
    invalid_period: "\u8ACB\u9078\u64C7\u652F\u63F4\u7684\u9031\u671F\u3002",
    invalid_day: "\u6BCF\u6708\u65E5\u671F\u5FC5\u9808\u4ECB\u65BC 1 \u5230 31 \u4E4B\u9593\u3002",
    invalid_month: "\u6708\u4EFD\u5FC5\u9808\u4ECB\u65BC 1 \u5230 12 \u4E4B\u9593\u3002",
    invalid_weekday: "\u661F\u671F\u5FC5\u9808\u4ECB\u65BC\u9031\u4E00\u5230\u9031\u65E5\u4E4B\u9593\u3002",
    invalid_date: "\u65E5\u671F\u5FC5\u9808\u70BA\u6709\u6548\u7684 YYYY-MM-DD \u683C\u5F0F\u3002",
    invalid_remind_days: "\u63D0\u9192\u5929\u6578\u5FC5\u9808\u70BA 0 \u5230 30 \u4E4B\u9593\u7684\u6574\u6578\u3002",
    storage_corrupt: "\u7121\u6CD5\u8B80\u53D6\u5DF2\u5132\u5B58\u7684\u8CC7\u6599\u3002",
    fx_unavailable: "\u76EE\u524D\u7121\u6CD5\u53D6\u5F97\u532F\u7387\u3002",
    legacy_not_found: "\u627E\u4E0D\u5230\u820A\u7248\u8A02\u95B1\u6A94\u6848\u3002",
    legacy_corrupt: "\u7121\u6CD5\u8B80\u53D6\u820A\u7248\u8A02\u95B1\u6A94\u6848\u3002",
    google_not_configured: "Google Calendar \u5C1A\u672A\u9023\u7DDA\u3002",
    google_no_client: "\u7F3A\u5C11 Google OAuth \u7528\u6236\u7AEF\u6191\u8B49\u3002",
    google_needs_auth: "\u9700\u8981 Google \u6388\u6B0A\u3002",
    google_auth_expired: "Google \u6388\u6B0A\u5DF2\u904E\u671F\u3002\u8ACB\u91CD\u65B0\u9023\u7DDA\u884C\u4E8B\u66C6\u3002",
    google_auth_failed: "Google \u6388\u6B0A\u5931\u6557\u3002",
    google_bad_client: "\u9019\u4E0D\u662F\u6709\u6548\u7684 Google OAuth \u7528\u6236\u7AEF JSON\u3002",
    google_bad_token: "\u9019\u4E0D\u662F\u6709\u6548\u7684 Google \u6B0A\u6756 JSON\u3002",
    google_token_missing_client: "\u6B0A\u6756\u9700\u8981\u76F8\u7B26\u7684 OAuth \u7528\u6236\u7AEF ID \u8207\u5BC6\u9470\u3002",
    google_scope_missing: "\u7F3A\u5C11 Google Calendar \u6B0A\u9650\u3002\u8ACB\u91CD\u65B0\u9023\u7DDA\u884C\u4E8B\u66C6\u3002",
    google_rate_limited: "Google \u8981\u6C42\u6211\u5011\u653E\u6162\u8ACB\u6C42\u901F\u5EA6\u3002\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",
    google_unavailable: "\u76EE\u524D\u7121\u6CD5\u4F7F\u7528 Google Calendar\u3002",
    google_bad_response: "Google \u50B3\u56DE\u4E86\u672A\u9810\u671F\u7684\u56DE\u61C9\u3002",
    calendar_not_found: "\u627E\u4E0D\u5230\u8A72\u884C\u4E8B\u66C6\u3002",
    calendar_no_access: "\u7121\u6CD5\u5B58\u53D6\u6240\u9078\u884C\u4E8B\u66C6\u3002",
    event_not_found: "\u627E\u4E0D\u5230\u8A72\u884C\u4E8B\u66C6\u4E8B\u4EF6\u3002",
    sync_in_progress: "\u540C\u6B65\u5DF2\u5728\u57F7\u884C\u4E2D\u3002",
    sync_cancelled: "\u540C\u6B65\u5DF2\u53D6\u6D88\u3002",
    import_review_required: "\u540C\u6B65\u524D\u8ACB\u5148\u6AA2\u8996\u73FE\u6709\u7684\u884C\u4E8B\u66C6\u4E8B\u4EF6\u3002",
    conflict_not_found: "\u8A72\u885D\u7A81\u5DF2\u4E0D\u5B58\u5728\u3002",
    conflict_stale: "\u8F09\u5165\u5F8C\u885D\u7A81\u5DF2\u8B8A\u66F4\u3002\u8ACB\u6AA2\u8996\u66F4\u65B0\u5F8C\u7684\u503C\u3002",
    network_error: "\u7121\u6CD5\u9023\u7DDA\u81F3\u4F3A\u670D\u5668\u3002\u8ACB\u6AA2\u67E5\u7DB2\u8DEF\u9023\u7DDA\u4E26\u91CD\u8A66\u3002",
    response_too_large: "\u56DE\u61C9\u5167\u5BB9\u904E\u5927\u3002",
    unknown: "\u767C\u751F\u4E86\u4E00\u4E9B\u554F\u984C\u3002"
  },
  warnings: {
    missing_amount: "\u201C{name}\u201D\u6C92\u6709\u91D1\u984D\u3002",
    legacy_skipped_entry: "\u5DF2\u7565\u904E\u9805\u76EE {index}\u3002",
    reminder_unsupported: "\u300C{name}\u300D\u7684\u90E8\u5206\u63D0\u9192\u5929\u6578\u7121\u6CD5\u5132\u5B58\u5230 Google \u65E5\u66C6\u3002",
    duplicate_event: "\u5DF2\u5FFD\u7565\u91CD\u8907\u7684\u65E5\u66C6\u4E8B\u4EF6\uFF08{subscriptionId}\uFF09\u3002"
  },
  periods: {
    monthly: "\u6BCF\u6708",
    quarterly: "\u6BCF\u5B63",
    yearly: "\u6BCF\u5E74",
    weekly: "\u6BCF\u9031",
    once: "\u4E00\u6B21\u6027"
  },
  periods_short: {
    monthly: "\u6708",
    quarterly: "\u5B63",
    yearly: "\u5E74",
    weekly: "\u9031",
    once: "\u55AE\u6B21"
  },
  months: {
    "1": "\u4E00\u6708",
    "2": "\u4E8C\u6708",
    "3": "\u4E09\u6708",
    "4": "\u56DB\u6708",
    "5": "\u4E94\u6708",
    "6": "\u516D\u6708",
    "7": "\u4E03\u6708",
    "8": "\u516B\u6708",
    "9": "\u4E5D\u6708",
    "10": "\u5341\u6708",
    "11": "\u5341\u4E00\u6708",
    "12": "\u5341\u4E8C\u6708"
  },
  chat: {
    summary: "\u8A02\u95B1 \xB7 {date}\n\u672C\u6708\uFF1A{month_total}\n\u4ECA\u5E74\uFF08\u9031\u671F\u8A02\u95B1\uFF09\uFF1A{year_total}",
    not_configured: "\u5C1A\u7121\u8A02\u95B1\u3002",
    status_ok: "\u8A02\u95B1\uFF1A{count}\n\u5DF2\u51CD\u7D50\uFF1A{frozen}\n\u884C\u4E8B\u66C6\uFF1A{calendar}\n\u4E0A\u6B21\u540C\u6B65\uFF1A{last_sync}",
    status_sync: "\u540C\u6B65\uFF1A{phase}{detail}",
    upcoming_header: "\u5373\u5C07\u6263\u6B3E",
    month_header: "{month}\u7684\u6263\u6B3E",
    year_line: "\u4ECA\u5E74\uFF08\u9031\u671F\u8A02\u95B1\uFF09\uFF1A{total}",
    rate_line: "\u532F\u7387\uFF1A{date} \xB7 {base}\uFF08{source}\uFF09",
    empty: "\u6C92\u6709\u7B26\u5408\u7684\u8A02\u95B1\u3002",
    more: "+{count} \u66F4\u591A",
    lang_set: "\u804A\u5929\u8A9E\u8A00\u5DF2\u8A2D\u70BA {locale}\u3002",
    lang_unsupported: "{locale} \u4E0D\u662F\u652F\u63F4\u7684\u8A9E\u8A00\u3002",
    search_header: "\u7B26\u5408\u9805\u76EE",
    sync_started: "\u884C\u4E8B\u66C6\u540C\u6B65\u5DF2\u958B\u59CB\u3002",
    sync_none: "\u5C1A\u672A\u9023\u7DDA\u884C\u4E8B\u66C6\u3002",
    conflicts: "\u672A\u89E3\u6C7A\u7684\u885D\u7A81\uFF1A{count}"
  },
  about_dataPath: "\u8CC7\u6599\u8CC7\u6599\u593E",
  about_diagnosticsHint: "\u8A3A\u65B7\u8CC7\u8A0A\uFF08\u4E0D\u542B\u6A5F\u5BC6\uFF09",
  about_license: "\u6388\u6B0A\u689D\u6B3E",
  about_openRepository: "\u958B\u555F\u5132\u5B58\u5EAB",
  about_outbound: "\u5916\u90E8\u4E3B\u6A5F",
  about_outboundHosts: "open.er-api.com\uFF08\u532F\u7387\uFF09\u3001Google Calendar API\uFF08\u50C5\u5728\u9023\u7DDA\u5F8C\uFF09",
  about_repository: "\u5132\u5B58\u5EAB",
  about_version: "\u7248\u672C",
  add: "\u65B0\u589E\u8A02\u95B1",
  addTitle: "\u65B0\u589E\u8A02\u95B1",
  added: "\u5DF2\u65B0\u589E\u8A02\u95B1",
  allSubs: "\u6240\u6709\u8A02\u95B1",
  appLoading: "\u8F09\u5165\u4E2D\u2026",
  autoSync_6h: "\u6BCF 6 \u5C0F\u6642",
  autoSync_daily: "\u6BCF\u5929",
  autoSync_off: "\u95DC\u9589",
  autoSync_weekly: "\u6BCF\u9031",
  backToOverview: "\u8FD4\u56DE\u7E3D\u89BD",
  calendar_create: "\u5EFA\u7ACB\u884C\u4E8B\u66C6",
  calendar_createHint: "\u5C08\u7528\u884C\u4E8B\u66C6\u53EF\u8B93\u8A02\u95B1\u4E8B\u4EF6\u5F7C\u6B64\u7368\u7ACB\uFF08\u6642\u5340 {timeZone}\uFF09\u3002",
  calendar_createPlaceholder: "\u8A02\u95B1",
  calendar_none: "\u5C1A\u672A\u9078\u64C7\u884C\u4E8B\u66C6",
  calendar_select: "\u4F7F\u7528\u6B64\u884C\u4E8B\u66C6",
  calendar_selected: "\u5DF2\u9078\u64C7",
  calendar_switchLeave: "\u4FDD\u7559\u820A\u4E8B\u4EF6",
  calendar_switchMove: "\u79FB\u52D5 Hermes \u4E8B\u4EF6",
  calendar_switchPrompt: "Hermes \u4E8B\u4EF6\u61C9\u79FB\u81F3\u4F55\u8655\uFF1F",
  calendar_title: "\u884C\u4E8B\u66C6",
  cancel: "\u53D6\u6D88",
  categoryHint: "\u9078\u586B\uFF1A\u8EDF\u9AD4\u3001\u5A1B\u6A02\u2026",
  clickMonth: "\u9EDE\u6309\u9577\u689D\u5716\u67E5\u770B\u8A73\u7D30\u8CC7\u8A0A",
  close: "\u95DC\u9589",
  conflictApply: "\u5957\u7528",
  conflictDestructiveConfirm: "\u9019\u6703\u8B8A\u66F4\u672C\u6A5F\u6216\u9060\u7AEF\u8CC7\u6599\u3002\u662F\u5426\u7E7C\u7E8C\uFF1F",
  conflictDestructiveTitle: "\u78BA\u8A8D\u89E3\u6C7A\u65B9\u5F0F",
  conflictKind_field_conflict: "\u6B04\u4F4D\u885D\u7A81",
  conflictKind_local_deleted_remote_changed: "\u672C\u6A5F\u5DF2\u522A\u9664\uFF0C\u884C\u4E8B\u66C6\u4E2D\u5DF2\u8B8A\u66F4",
  conflictKind_orphan_event: "\u884C\u4E8B\u66C6\u4E2D\u6709\u7121\u8A02\u95B1\u5C0D\u61C9\u7684\u4E8B\u4EF6",
  conflictKind_remote_deleted: "\u884C\u4E8B\u66C6\u4E2D\u5DF2\u522A\u9664",
  conflictKind_unparseable_event: "\u7121\u6CD5\u8B80\u53D6\u7684\u884C\u4E8B\u66C6\u4E8B\u4EF6",
  conflictLocal: "Hermes",
  conflictRemote: "\u884C\u4E8B\u66C6",
  conflictStaleNotice: "\u8F09\u5165\u5F8C\u885D\u7A81\u5DF2\u8B8A\u66F4\u3002\u8ACB\u6AA2\u8996\u91CD\u65B0\u6574\u7406\u5F8C\u7684\u503C\u3002",
  conflict_action_apply: "\u5957\u7528",
  conflict_action_delete_local: "\u522A\u9664\u672C\u6A5F\u8A02\u95B1",
  conflict_action_delete_remote: "\u522A\u9664\u884C\u4E8B\u66C6\u4E8B\u4EF6",
  conflict_action_ignore: "\u7565\u904E\u4E8B\u4EF6",
  conflict_action_import: "\u532F\u5165\u70BA\u8A02\u95B1",
  conflict_action_recreate: "\u91CD\u65B0\u5EFA\u7ACB\u884C\u4E8B\u66C6\u4E8B\u4EF6",
  conflict_action_restore: "\u9084\u539F\u8A02\u95B1",
  conflict_action_rewrite: "\u5F9E Hermes \u91CD\u5BEB\u4E8B\u4EF6",
  conflictsEmpty: "\u6C92\u6709\u672A\u89E3\u6C7A\u7684\u885D\u7A81\u3002",
  conflictsHint: "\u70BA\u6BCF\u9805\u5DEE\u7570\u9078\u64C7\u8981\u4FDD\u7559\u7684\u5167\u5BB9\u3002",
  conflictsTitle: "\u885D\u7A81",
  copied: "\u5DF2\u8907\u88FD",
  copyFailed: "\u7121\u6CD5\u8907\u88FD",
  copySummary: "\u8907\u88FD\u6458\u8981",
  copySummaryHint: "\u8907\u88FD\u7E3D\u8A08\u8207\u5373\u5C07\u6263\u6B3E\u7684\u6587\u5B57\u6458\u8981",
  countCol: "\u6578\u91CF",
  create: "\u5EFA\u7ACB",
  currencyShare: "\u8CA8\u5E63\u4F54\u6BD4",
  daysShort: "\u5929",
  edit: "\u7DE8\u8F2F",
  editHint: "\u91D1\u984D\u3001\u6392\u7A0B\u8207\u63D0\u9192\u3002",
  editTitle: "\u7DE8\u8F2F\u8A02\u95B1",
  empty: "\u9019\u88E1\u6C92\u6709\u5167\u5BB9",
  emptyHint: "\u6C92\u6709\u7B26\u5408\u6B64\u7BE9\u9078\u689D\u4EF6\u7684\u5167\u5BB9\u3002",
  emptyHorizonHint: "\u6B64\u671F\u9593\u5167\u6C92\u6709\u6263\u6B3E \u2014 \u8ACB\u5617\u8A66\u66F4\u9577\u7684\u7BC4\u570D\u3002",
  emptyMonthHint: "\u672C\u6708\u6C92\u6709\u6263\u6B3E\u3002",
  errorTitle: "\u7121\u6CD5\u8F09\u5165\u8A02\u95B1",
  fieldAmount: "\u91D1\u984D",
  fieldCategory: "\u5206\u985E",
  fieldCurrency: "\u8CA8\u5E63",
  fieldDate: "\u65E5\u671F\uFF08YYYY-MM-DD\uFF09",
  fieldDay: "\u6263\u6B3E\u65E5",
  fieldFrozen: "\u51CD\u7D50",
  fieldFrozenHint: "\u4FDD\u7559\u5728\u6E05\u55AE\u4E2D\uFF0C\u4F46\u4E0D\u8A08\u5165\u7E3D\u8A08\u8207\u884C\u4E8B\u66C6",
  fieldMonth: "\u6708\u4EFD",
  fieldName: "\u540D\u7A31",
  fieldNote: "\u5099\u8A3B",
  fieldPeriod: "\u9031\u671F",
  fieldRemind: "\u63D0\u524D\u63D0\u9192\uFF08\u5929\uFF09",
  fieldWeekday: "\u661F\u671F",
  fields: {
    amount: "\u91D1\u984D",
    currency: "\u8CA8\u5E63",
    date: "\u65E5\u671F",
    day: "\u65E5",
    month: "\u6708\u4EFD",
    name: "\u540D\u7A31",
    note: "\u5099\u8A3B",
    period: "\u9031\u671F",
    remind_days: "\u63D0\u9192",
    weekday: "\u661F\u671F"
  },
  freeze: "\u51CD\u7D50",
  frozenBadge: "\u5DF2\u51CD\u7D50",
  frozenDone: "\u8A02\u95B1\u5DF2\u51CD\u7D50",
  frozenHint: "\u4E0D\u8A08\u5165\u7E3D\u8A08\u3001\u5373\u5C07\u6263\u6B3E\u8207\u884C\u4E8B\u66C6",
  frozenPanel: "\u5DF2\u51CD\u7D50\u7684\u8A02\u95B1",
  frozenSince: "\u51CD\u7D50\u81EA",
  googleState_error: "\u932F\u8AA4",
  googleState_expired: "\u6388\u6B0A\u5DF2\u904E\u671F",
  googleState_needs_auth: "\u9700\u8981\u6388\u6B0A",
  googleState_no_client: "\u9700\u8981 OAuth \u7528\u6236\u7AEF",
  googleState_not_configured: "\u672A\u9023\u7DDA",
  googleState_ready: "\u5DF2\u9023\u7DDA",
  google_authDone: "\u6388\u6B0A\u5B8C\u6210",
  google_authPending: "\u6B63\u5728\u7B49\u5F85 Google \u6388\u6B0A\u2026",
  google_cancelAuth: "\u53D6\u6D88\u6388\u6B0A",
  google_client: "OAuth \u7528\u6236\u7AEF",
  google_clientId: "\u7528\u6236\u7AEF ID",
  google_clientMissing: "\u5728 Google Cloud \u4E2D\u5EFA\u7ACB\u684C\u9762\u61C9\u7528\u7A0B\u5F0F OAuth \u7528\u6236\u7AEF\uFF0C\u4E26\u5C07\u5176 JSON \u8CBC\u5728\u6B64\u8655\u3002",
  google_clientPlaceholder: "\u8CBC\u4E0A\u4E0B\u8F09\u7684 OAuth \u7528\u6236\u7AEF JSON",
  google_clientReady: "OAuth \u7528\u6236\u7AEF\u5DF2\u5132\u5B58",
  google_codePlaceholder: "\u6388\u6B0A\u78BC\u6216\u91CD\u65B0\u5C0E\u5411 URL",
  google_connected: "\u5DF2\u9023\u7DDA",
  google_disconnect: "\u4E2D\u65B7\u884C\u4E8B\u66C6\u9023\u7DDA",
  google_disconnectConfirm: "\u8981\u5F9E\u6B64\u5916\u639B\u7A0B\u5F0F\u4E2D\u65B7 Google Calendar \u9023\u7DDA\u55CE\uFF1F",
  google_disconnectHint: "\u672C\u6A5F\u8A02\u95B1\u6703\u4FDD\u7559\uFF1B\u884C\u4E8B\u66C6\u5C07\u505C\u6B62\u540C\u6B65\u3002",
  google_disconnectRemoveEvents: "\u79FB\u9664\u7531 Hermes \u5EFA\u7ACB\u7684\u4E8B\u4EF6",
  google_disconnectRevoke: "\u64A4\u92B7 Google \u6B0A\u6756",
  google_disconnectTitle: "\u4E2D\u65B7\u884C\u4E8B\u66C6\u9023\u7DDA",
  google_disconnected: "\u884C\u4E8B\u66C6\u5DF2\u4E2D\u65B7\u9023\u7DDA",
  google_disconnectedState: "\u672A\u9023\u7DDA",
  google_importGate: "\u6AA2\u8996\u73FE\u6709\u4E8B\u4EF6",
  google_importGateHint: "\u9996\u6B21\u540C\u6B65\u524D\u5FC5\u9808\u5148\u532F\u5165\u6216\u7565\u904E\u73FE\u6709\u7684\u884C\u4E8B\u66C6\u4E8B\u4EF6\u3002",
  google_lastSync: "\u4E0A\u6B21\u540C\u6B65",
  google_links: "Google Cloud \u9023\u7D50",
  google_neverSynced: "\u5F9E\u672A\u540C\u6B65",
  google_openAudience: "\u6E2C\u8A66\u4F7F\u7528\u8005",
  google_openAuth: "\u958B\u555F\u6388\u6B0A\u9801\u9762",
  google_openCredentials: "\u6191\u8B49",
  google_openDocs: "OAuth \u6587\u4EF6",
  google_openLibrary: "\u555F\u7528 Calendar API",
  google_saveClient: "\u5132\u5B58 OAuth \u7528\u6236\u7AEF",
  google_saveToken: "\u5132\u5B58\u6B0A\u6756",
  google_scopes: "\u5DF2\u6388\u4E88\u7684\u7BC4\u570D",
  google_startAuth: "\u4F7F\u7528 Google \u6388\u6B0A",
  google_status: "Google Calendar",
  google_statusHint: "\u9078\u7528\u7684\u884C\u4E8B\u66C6\u6574\u5408",
  google_stepAuth: "3. \u6388\u6B0A\uFF1A\u958B\u555F Google \u9023\u7D50\uFF0C\u5982\u6709\u9700\u8981\u8ACB\u8CBC\u4E0A\u6388\u6B0A\u78BC",
  google_stepClient: "1. \u5728 Google Cloud \u4E2D\u5EFA\u7ACB\u684C\u9762\u61C9\u7528\u7A0B\u5F0F OAuth \u7528\u6236\u7AEF\u4E26\u8CBC\u4E0A JSON",
  google_stepToken: "\u6216\u8CBC\u4E0A\u73FE\u6709\u7684 google_token.json",
  google_submitCode: "\u63D0\u4EA4\u6388\u6B0A\u78BC",
  google_title: "Google Calendar",
  google_token: "\u6B0A\u6756",
  google_tokenMissing: "\u5C1A\u7121\u6B0A\u6756",
  google_tokenPlaceholder: "\u8CBC\u4E0A google_token.json \u6216\u5176\u5167\u5BB9",
  google_tokenReady: "\u6B0A\u6756\u5DF2\u5132\u5B58",
  importAction: "\u52D5\u4F5C",
  importAction_create: "\u5EFA\u7ACB",
  importAction_link: "\u9023\u7D50",
  importAction_skip: "\u7565\u904E",
  importApply: "\u532F\u5165\u6240\u9078\u9805\u76EE",
  importConfidence_high: "\u9AD8\u4FE1\u5FC3\u5EA6",
  importConfidence_low: "\u4F4E\u4FE1\u5FC3\u5EA6",
  importConfidence_medium: "\u4E2D\u4FE1\u5FC3\u5EA6",
  importDone: "\u5DF2\u532F\u5165 {count} \u500B\u9805\u76EE",
  importDuplicate: "\u91CD\u8907",
  importEmpty: "\u627E\u4E0D\u5230\u53EF\u532F\u5165\u7684\u884C\u4E8B\u66C6\u4E8B\u4EF6\u3002",
  importHint: "\u9078\u64C7\u8981\u8F49\u63DB\u70BA\u8A02\u95B1\u7684\u884C\u4E8B\u66C6\u4E8B\u4EF6\u3002",
  importIncludeUnmarked: "\u5305\u542B\u672A\u6A19\u8A18\u7684\u4E8B\u4EF6",
  importMatched: "\u8207\u73FE\u6709\u9805\u76EE\u76F8\u7B26",
  importOpen: "\u5F9E\u884C\u4E8B\u66C6\u532F\u5165",
  importSkip: "\u7565\u904E\u532F\u5165",
  importSource_legacy: "\u820A\u5916\u639B\u7A0B\u5F0F",
  importSource_managed: "Hermes",
  importSource_unmarked: "\u672A\u6A19\u8A18",
  importTitle: "\u5F9E\u884C\u4E8B\u66C6\u532F\u5165",
  insights: "\u6D1E\u5BDF",
  insightsHint: "\u5E74\u5316\u6210\u672C\u8207\u8CA8\u5E63\u7D44\u5408",
  keepLocal: "\u4FDD\u7559 Hermes",
  keepRemote: "\u4FDD\u7559\u884C\u4E8B\u66C6",
  labels: {
    today: "\u4ECA\u5929",
    tomorrow: "\u660E\u5929",
    days_overdue: {
      one: "\u903E\u671F {count} \u5929",
      other: "\u903E\u671F {count} \u5929",
      few: "\u903E\u671F {count} \u5929",
      many: "\u903E\u671F {count} \u5929"
    },
    days_in: {
      one: "{count} \u5929\u5F8C",
      other: "{count} \u5929\u5F8C",
      few: "{count} \u5929\u5F8C",
      many: "{count} \u5929\u5F8C"
    }
  },
  legacyBanner: "\u627E\u5230\u820A\u5916\u639B\u7A0B\u5F0F\u6A94\u6848\uFF0C\u5305\u542B {count} \u500B\u8A02\u95B1\u3002",
  legacyBannerTitle: "\u627E\u5230\u820A\u7248\u8A02\u95B1",
  legacyEmpty: "\u6C92\u6709\u53EF\u532F\u5165\u7684\u5167\u5BB9\u3002",
  legacyHint: "\u532F\u5165\u524D\u8ACB\u5148\u6AA2\u8996\u820A\u500B\u4EBA\u5916\u639B\u7A0B\u5F0F\u4E2D\u7684\u8A02\u95B1\u3002",
  legacyImport: "\u532F\u5165",
  legacyImported: "\u5DF2\u532F\u5165 {count} \u500B\u8A02\u95B1",
  legacyOpen: "\u6AA2\u8996",
  legacyTitle: "\u532F\u5165\u820A\u7248\u8A02\u95B1",
  markPaid: "\u6A19\u8A18\u70BA\u5DF2\u4ED8\u6B3E",
  markWholeMonth: "\u6A19\u8A18\u6574\u6708\u5DF2\u4ED8\u6B3E",
  markedPaid: "\u5DF2\u6A19\u8A18\u70BA\u5DF2\u4ED8\u6B3E",
  markedWhole: "\u6574\u6708\u5DF2\u6A19\u8A18\u70BA\u5DF2\u4ED8\u6B3E",
  monthCol: "\u6708\u4EFD",
  monthHint: "\u6240\u9078\u6708\u4EFD",
  monthTable: "\u6708\u4EFD",
  monthTableHint: "\u9810\u4ED8\u6B3E\u9805\u8207\u898F\u5283\u5C0D\u6BD4",
  monthTotal: "\u672C\u6708\u5408\u8A08",
  nameHint: "Netflix",
  nextCharge: "\u4E0B\u6B21\u6263\u6B3E",
  noNextCharge: "\u7121\u4E0B\u6B21\u6263\u6B3E",
  other: "\u5176\u4ED6",
  pageTitle: "\u8A02\u95B1",
  paid: "\u5DF2\u4ED8\u6B3E",
  paidBadge: "\u5DF2\u4ED8\u6B3E",
  paidCol: "\u5DF2\u4ED8\u6B3E",
  passed: "\u5DF2\u904E",
  perDay: "\u6BCF\u5929",
  perMonth: "\u6BCF\u6708",
  perYear: "\u6BCF\u5E74",
  perYearTotal: "\u6BCF\u5E74",
  planned: "\u898F\u5283",
  plannedCol: "\u898F\u5283",
  policy_ask: "\u8A62\u554F\u6211",
  policy_autoSync: "\u81EA\u52D5\u540C\u6B65",
  policy_conflict: "\u885D\u7A81\u7B56\u7565",
  policy_conflictHint: "\u96D9\u65B9\u4FEE\u6539\u540C\u4E00\u6B04\u4F4D\u6642\u7684\u8655\u7406\u65B9\u5F0F",
  policy_local: "Hermes \u512A\u5148",
  policy_remote: "\u884C\u4E8B\u66C6\u512A\u5148",
  policy_syncDebounceMs: "\u540C\u6B65\u9632\u6296\uFF08\u6BEB\u79D2\uFF09",
  policy_syncDebounceMsHint: "\u540C\u6B65\u672C\u6A5F\u8B8A\u66F4\u524D\u7684\u5EF6\u9072",
  policy_syncOnChange: "\u8B8A\u66F4\u6642\u540C\u6B65",
  policy_syncOnChangeHint: "\u81EA\u52D5\u5C07\u672C\u6A5F\u7DE8\u8F2F\u63A8\u9001\u81F3\u884C\u4E8B\u66C6",
  refresh: "\u91CD\u65B0\u6574\u7406",
  reminderOnly: "\u50C5\u63D0\u9192",
  remove: "\u79FB\u9664",
  removeTitle: "\u79FB\u9664\u8A02\u95B1\uFF1F",
  removed: "\u5DF2\u79FB\u9664\u8A02\u95B1",
  retry: "\u91CD\u8A66",
  save: "\u5132\u5B58",
  saved: "\u5DF2\u5132\u5B58",
  saving: "\u5132\u5B58\u4E2D\u2026",
  search: "\u641C\u5C0B\u8A02\u95B1",
  settings_auto: "\u81EA\u52D5\uFF08\u4F9D\u8A9E\u8A00\uFF09",
  settings_baseCurrency: "\u57FA\u790E\u8CA8\u5E63",
  settings_baseCurrencyHint: "\u7528\u65BC\u63DB\u7B97\u5F8C\u7684\u5408\u8A08\u7E3D\u984D",
  settings_chatButton: "\u986F\u793A\u8F38\u5165\u6846\u6309\u9215",
  settings_clearRates: "\u6E05\u9664\u532F\u7387\u5FEB\u53D6",
  settings_convert: "\u63DB\u7B97\u7E3D\u8A08",
  settings_convertHint: "\u4EE5\u57FA\u790E\u8CA8\u5E63\u986F\u793A\u5408\u8A08\u7E3D\u984D",
  settings_dataPath: "\u5916\u639B\u7A0B\u5F0F\u8CC7\u6599\u8CC7\u6599\u593E",
  settings_defaultTab: "\u9810\u8A2D\u5206\u9801",
  settings_export: "\u532F\u51FA\u8CC7\u6599",
  settings_exportHint: "\u5C07\u8A02\u95B1\u4E0B\u8F09\u70BA JSON \u6216 CSV",
  settings_horizonDays: "\u5373\u5C07\u5230\u671F\u7BC4\u570D",
  settings_legacy: "\u820A\u7248\u6A94\u6848",
  settings_legacyFound: "\u627E\u5230\u4F86\u81EA\u820A\u5916\u639B\u7A0B\u5F0F\u7684 {count} \u500B\u9805\u76EE",
  settings_legacyImport: "\u6AA2\u8996\u4E26\u532F\u5165",
  settings_legacyNone: "\u627E\u4E0D\u5230\u820A\u8A02\u95B1\u6A94\u6848",
  settings_legacyPlugin: "\u4ECD\u5B89\u88DD\u820A\u5916\u639B\u7A0B\u5F0F",
  settings_paths: "\u8DEF\u5F91",
  settings_rates: "\u532F\u7387",
  settings_ratesCleared: "\u532F\u7387\u5FEB\u53D6\u5DF2\u6E05\u9664",
  settings_ratesHint: "\u5F9E open.er-api.com \u5FEB\u53D6 12 \u5C0F\u6642",
  settings_remindDays: "\u9810\u8A2D\u63D0\u9192\u5929\u6578",
  settings_remindDaysHint: "\u7528\u65BC\u65B0\u8A02\u95B1",
  settings_saveFailed: "\u7121\u6CD5\u5132\u5B58\u8A2D\u5B9A",
  settings_saved: "\u5DF2\u5132\u5B58",
  settings_saving: "\u5132\u5B58\u4E2D\u2026",
  sortBy: "\u6392\u5E8F\u65B9\u5F0F",
  statFrozen: "\u6BCF\u5E74\u5DF2\u51CD\u7D50",
  statMonth: "\u672C\u6708",
  statOneOff: "\u4E00\u6B21\u6027\u4ED8\u6B3E",
  statPaidAhead: "\u9810\u4ED8\u6B3E\u9805",
  statPlanned: "\u898F\u5283",
  statRemaining: "\u672C\u6708\u5269\u9918",
  statYear: "\u6BCF\u5E74\u9031\u671F\u652F\u51FA",
  statYearAll: "\u5E74\u5EA6\u7E3D\u8A08",
  statYearRecurring: "\u6BCF\u5E74\u9031\u671F\u652F\u51FA",
  structure: "\u652F\u51FA\u7D50\u69CB",
  structureHint: "\u4F9D\u5206\u985E\u7684\u5E74\u5EA6\u6210\u672C",
  sync: "\u540C\u6B65\u884C\u4E8B\u66C6",
  syncCancel: "\u53D6\u6D88\u540C\u6B65",
  syncCreated: "\u5DF2\u5EFA\u7ACB",
  syncDeleted: "\u5DF2\u522A\u9664",
  syncDone: "\u540C\u6B65\u5B8C\u6210",
  syncHint: "\u63A8\u9001\u672C\u6A5F\u8B8A\u66F4\u4E26\u62C9\u53D6\u884C\u4E8B\u66C6\u7DE8\u8F2F",
  syncPhase: "\u968E\u6BB5",
  syncPulled: "\u5DF2\u62C9\u53D6",
  syncRunning: "\u6B63\u5728\u540C\u6B65\u2026",
  syncStarted: "\u884C\u4E8B\u66C6\u540C\u6B65\u5DF2\u958B\u59CB",
  syncTitle: "\u884C\u4E8B\u66C6\u540C\u6B65",
  syncUpdated: "\u5DF2\u66F4\u65B0",
  tabAll: "\u6240\u6709\u8A02\u95B1",
  tabMonth: "\u6708\u4EFD",
  tabOverview: "\u7E3D\u89BD",
  tabUpcoming: "\u5373\u5C07\u5230\u4F86",
  tabYear: "\u5E74\u5EA6",
  thisMonthHint: "\u76EE\u524D\u6708\u4EFD",
  timeline: "\u6309\u6708\u4ED8\u6B3E",
  timelineHint: "\u672A\u4F86 12 \u500B\u6708\uFF0C\u7DA0\u8272\u8868\u793A\u9810\u4ED8\u6B3E\u9805",
  top: "\u6BCF\u5E74\u6700\u6602\u8CB4",
  topHint: "\u4F9D\u5E74\u5EA6\u6210\u672C\u524D 5 \u540D",
  totalCol: "\u7E3D\u8A08",
  totalShort: "\u7E3D\u8A08",
  unfreeze: "\u89E3\u9664\u51CD\u7D50",
  unfrozenDone: "\u8A02\u95B1\u5DF2\u6062\u5FA9\u555F\u7528",
  unmarkPaid: "\u6E05\u9664\u5DF2\u4ED8\u6B3E\u6A19\u8A18",
  unmarkWholeMonth: "\u6E05\u9664\u6574\u6708\u6A19\u8A18",
  unmarkedPaid: "\u5DF2\u6E05\u9664\u5DF2\u4ED8\u6B3E\u6A19\u8A18",
  unmarkedWhole: "\u5DF2\u6E05\u9664\u6708\u4EFD\u6A19\u8A18",
  upcoming: "\u5373\u5C07\u6263\u6B3E",
  updated: "\u5DF2\u66F4\u65B0",
  welcomeBody: "\u65B0\u589E\u7B2C\u4E00\u500B\u8A02\u95B1\uFF0C\u6216\u5728\u8A2D\u5B9A\u4E2D\u9023\u7DDA\u884C\u4E8B\u66C6\u3002",
  welcomeTitle: "\u6B61\u8FCE\u4F7F\u7528\u8A02\u95B1",
  yearAllHint: "12 \u500B\u6708\u5167\u9031\u671F + \u4E00\u6B21\u6027",
  nav: {
    subscriptions: "\u8A02\u95B1"
  },
  palette: {
    open: "\u8A02\u95B1\uFF1A\u958B\u555F\u9801\u9762",
    month: "\u8A02\u95B1\uFF1A\u672C\u6708",
    upcoming: "\u8A02\u95B1\uFF1A\u5373\u5C07\u6263\u6B3E",
    year: "\u8A02\u95B1\uFF1A\u5E74\u5EA6\u8207\u5716\u8868",
    sync: "\u8A02\u95B1\uFF1A\u540C\u6B65\u884C\u4E8B\u66C6",
    settings: "\u8A02\u95B1\uFF1A\u8A2D\u5B9A"
  },
  composer: {
    subscriptions: "\u8A02\u95B1"
  },
  openPage: "\u958B\u555F\u8A02\u95B1",
  openPageTip: "\u958B\u555F\u8A02\u95B1\u9801\u9762",
  filterAll: "\u5168\u90E8",
  filterRecurring: "\u9031\u671F",
  filterOneOff: "\u4E00\u6B21\u6027",
  filterPaid: "\u5DF2\u4ED8\u6B3E",
  filterFrozen: "\u5DF2\u51CD\u7D50",
  sortDate: "\u4E0B\u6B21\u6263\u6B3E",
  sortYear: "\u5E74\u5EA6\u6210\u672C",
  sortAmount: "\u91D1\u984D",
  sortName: "\u540D\u7A31",
  ratesIncomplete: "\u90E8\u5206\u8CA8\u5E63\u7121\u6CD5\u63DB\u7B97\u2014\u2014\u5DF2\u6539\u70BA\u986F\u793A\u5404\u5E63\u7A2E\u5F59\u7E3D\u3002"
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
  useQuery as useQuery6,
  useValue as useValue8
} from "@hermes/plugin-sdk";
import { useCallback, useEffect as useEffect6, useRef, useState as useState6 } from "react";
import { jsx as jsx22, jsxs as jsxs18 } from "react/jsx-runtime";

// desktop/src/components/dialogs/ConfirmDelete.js
import { ConfirmDialog, host, queryClient } from "@hermes/plugin-sdk";
import { jsx } from "react/jsx-runtime";

// desktop/src/lib/ui.js
var FALLBACK = {
  "meta.name": "Subscriptions",
  "errors.bad_request": "The request was invalid.",
  "errors.subscription_not_found": "That subscription was not found.",
  "errors.not_found": "Not found.",
  "errors.validation_error": "Some fields are invalid.",
  "errors.invalid_name": "A subscription name is required.",
  "errors.invalid_amount": "Amount must be a non-negative number.",
  "errors.invalid_currency": "Currency must be a 3-letter ISO code.",
  "errors.invalid_period": "Choose a supported period.",
  "errors.invalid_day": "Day of month must be between 1 and 31.",
  "errors.invalid_month": "Month must be between 1 and 12.",
  "errors.invalid_weekday": "Weekday must be between Monday and Sunday.",
  "errors.invalid_date": "Date must be a valid YYYY-MM-DD date.",
  "errors.invalid_remind_days": "Reminder days must be whole numbers between 0 and 30.",
  "errors.storage_corrupt": "Stored data could not be read.",
  "errors.fx_unavailable": "Exchange rates are unavailable right now.",
  "errors.legacy_not_found": "No old subscriptions file was found.",
  "errors.legacy_corrupt": "The old subscriptions file could not be read.",
  "errors.google_not_configured": "Google Calendar is not connected.",
  "errors.google_no_client": "Google OAuth client credentials are missing.",
  "errors.google_needs_auth": "Google authorisation is required.",
  "errors.google_auth_expired": "Google authorisation expired. Reconnect the calendar.",
  "errors.google_auth_failed": "Google authorisation failed.",
  "errors.google_bad_client": "That is not a valid Google OAuth client JSON.",
  "errors.google_bad_token": "That is not a valid Google token JSON.",
  "errors.google_token_missing_client": "The token needs the matching OAuth client id and secret.",
  "errors.google_scope_missing": "Google Calendar permission is missing. Reconnect the calendar.",
  "errors.google_rate_limited": "Google asked us to slow down. Try again shortly.",
  "errors.google_unavailable": "Google Calendar is unavailable right now.",
  "errors.google_bad_response": "Google returned an unexpected response.",
  "errors.calendar_not_found": "That calendar was not found.",
  "errors.calendar_no_access": "No access to the selected calendar.",
  "errors.event_not_found": "That calendar event was not found.",
  "errors.sync_in_progress": "A sync is already running.",
  "errors.sync_cancelled": "The sync was cancelled.",
  "errors.import_review_required": "Review existing calendar events before syncing.",
  "errors.conflict_not_found": "That conflict no longer exists.",
  "errors.conflict_stale": "The conflict changed since it was loaded. Review the updated values.",
  "errors.network_error": "Could not reach the server. Check your connection and try again.",
  "errors.response_too_large": "The response was too large.",
  "errors.unknown": "Something went wrong.",
  "warnings.missing_amount": "\u201C{name}\u201D has no amount.",
  "warnings.legacy_skipped_entry": "Entry {index} was skipped.",
  "warnings.reminder_unsupported": "Some reminder days cannot be stored in Google Calendar for \u201C{name}\u201D.",
  "warnings.duplicate_event": "Duplicate calendar event ignored ({subscriptionId}).",
  "periods.monthly": "monthly",
  "periods.quarterly": "quarterly",
  "periods.yearly": "yearly",
  "periods.weekly": "weekly",
  "periods.once": "one-time",
  "periods_short.monthly": "mo",
  "periods_short.quarterly": "qtr",
  "periods_short.yearly": "yr",
  "periods_short.weekly": "wk",
  "periods_short.once": "once",
  "months.1": "January",
  "months.2": "February",
  "months.3": "March",
  "months.4": "April",
  "months.5": "May",
  "months.6": "June",
  "months.7": "July",
  "months.8": "August",
  "months.9": "September",
  "months.10": "October",
  "months.11": "November",
  "months.12": "December",
  "chat.summary": "Subscriptions \xB7 {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
  "chat.not_configured": "No subscriptions yet.",
  "chat.status_ok": "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
  "chat.status_sync": "Sync: {phase}{detail}",
  "chat.upcoming_header": "Upcoming charges",
  "chat.month_header": "Charges for {month}",
  "chat.year_line": "This year (recurring): {total}",
  "chat.rate_line": "Rate: {date} \xB7 {base} ({source})",
  "chat.empty": "No subscriptions matched.",
  "chat.more": "+{count} more",
  "chat.lang_set": "Chat language set to {locale}.",
  "chat.lang_unsupported": "{locale} is not a supported language.",
  "chat.search_header": "Matches",
  "chat.sync_started": "Calendar sync started.",
  "chat.sync_none": "No calendar is connected.",
  "chat.conflicts": "Open conflicts: {count}",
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
  "fields.amount": "Amount",
  "fields.currency": "Currency",
  "fields.date": "Date",
  "fields.day": "Day",
  "fields.month": "Month",
  "fields.name": "Name",
  "fields.note": "Note",
  "fields.period": "Period",
  "fields.remind_days": "Reminders",
  "fields.weekday": "Weekday",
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
  "labels.today": "today",
  "labels.tomorrow": "tomorrow",
  "labels.days_overdue.one": "{count} day overdue",
  "labels.days_overdue.other": "{count} days overdue",
  "labels.days_overdue.few": "{count} days overdue",
  "labels.days_overdue.many": "{count} days overdue",
  "labels.days_in.one": "in {count} day",
  "labels.days_in.other": "in {count} days",
  "labels.days_in.few": "in {count} days",
  "labels.days_in.many": "in {count} days",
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
  "nav.subscriptions": "Subscriptions",
  "palette.open": "Subscriptions: open page",
  "palette.month": "Subscriptions: this month",
  "palette.upcoming": "Subscriptions: upcoming charges",
  "palette.year": "Subscriptions: year and charts",
  "palette.sync": "Subscriptions: sync calendar",
  "palette.settings": "Subscriptions: settings",
  "composer.subscriptions": "Subscriptions",
  openPage: "Open subscriptions",
  openPageTip: "Open the Subscriptions page",
  filterAll: "All",
  filterRecurring: "Recurring",
  filterOneOff: "One-off",
  filterPaid: "Paid",
  filterFrozen: "Frozen",
  sortDate: "Next charge",
  sortYear: "Yearly cost",
  sortAmount: "Amount",
  sortName: "Name",
  ratesIncomplete: "Some currencies could not be converted \u2014 per-currency totals are shown instead."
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
  queryClient as queryClient6,
  useQuery as useQuery5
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
function draftFromEntry(entry = {}, options = {}) {
  const defaultRemind = options.defaultRemindDays || [3, 1];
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
    remind_days: (entry.remind_days || defaultRemind).join(","),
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
  const configQuery = useQuery5({
    queryKey: [ID, "config"],
    queryFn: () => api.config(),
    staleTime: 6e4
  });
  const defaultRemindDays = configQuery.data?.general?.defaultRemindDays || [3, 1];
  const isNew = !entry || !entry.id;
  const [draft, setDraft] = useState4(draftFromEntry({}, { defaultRemindDays }));
  const [error, setError] = useState4("");
  const [saving, setSaving] = useState4(false);
  useEffect4(() => {
    if (!open) return;
    setDraft(draftFromEntry(entry || {}, { defaultRemindDays }));
    setError("");
  }, [entry, open, defaultRemindDays]);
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
      setError(errorText(t, err));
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
function monthKeyFromLabel(label) {
  const text = String(label || "").trim();
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(text)) return text;
  const match = /^(\d{2})\.(\d{4})$/.exec(text);
  return match ? `${match[2]}-${match[1]}` : text;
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
  const totalPaid = rows.filter((entry) => entry.next_paid).reduce((sum, entry) => sum + (entry.base_next || 0), 0);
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
                        entry.next_paid ? jsx20(Chip, { tone: "paid", children: t("paidBadge") }) : null,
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
                        entry.next_month ? jsx20(PaidButton, {
                          disabled: busy,
                          onToggle: (next) => onTogglePaid && onTogglePaid(entry.id, entry.next_month, next),
                          paid: !!entry.next_paid,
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
  const horizon = useValue8($horizon);
  const editing = useValue8($editing);
  const removing = useValue8($removing);
  const [busy, setBusy] = useState6("");
  const [copied, setCopied] = useState6(false);
  const configQuery = useQuery6({
    queryKey: [ID, "config"],
    queryFn: () => api.config(),
    staleTime: 6e4
  });
  const overviewQuery = useQuery6({
    queryKey: [ID, "overview", horizon],
    queryFn: () => api.overview({ days: horizon, months: 12 }),
    staleTime: 3e4
  });
  const healthQuery = useQuery6({
    queryKey: [ID, "health"],
    queryFn: () => api.health(),
    staleTime: 15e3
  });
  const googleQuery = useQuery6({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const conflicts = useQuery6({
    queryKey: [ID, "conflicts"],
    queryFn: () => api.googleConflicts(),
    staleTime: 1e4
  });
  const legacy = useQuery6({
    queryKey: [ID, "legacy"],
    queryFn: () => api.legacyPreview(),
    staleTime: 6e4
  });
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
  const configApplied = useRef(false);
  useEffect6(() => {
    const general = configQuery.data?.general;
    if (!general || configApplied.current) return;
    configApplied.current = true;
    if (general.horizonDays) $horizon.set(Number(general.horizonDays));
    if (general.defaultTab) $tab.set(general.defaultTab);
  }, [configQuery.data]);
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
      await run("paid:month", () => api.setPaidBulk(monthKeyFromLabel(month), paid));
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
            data.rates && data.convert !== false ? jsx22("div", {
              className: "hs-note",
              children: data.rates.error ? t("errors.fx_unavailable") : t("chat.rate_line", {
                date: data.rates.date || "\u2014",
                base: data.rates.base || data.base_currency,
                source: data.rates.source || ""
              })
            }) : null,
            data.convert !== false && (data.month?.total && data.month.total.complete === false || data.yearly?.total && data.yearly.total.complete === false) ? jsx22("div", { className: "hs-note", children: t("ratesIncomplete") }) : null,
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
                        children: (() => {
                          const key = `warnings.${warning.code}`;
                          const text = t(key, warning.params || {});
                          return text !== key ? text : t(`errors.${warning.code}`, warning.params || {});
                        })()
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
                jsxs18("div", {
                  style: { display: "flex", gap: 8, flexWrap: "wrap" },
                  children: [
                    jsxs18(Button13, {
                      onClick: () => $editing.set({}),
                      size: "sm",
                      children: [jsx22(icons7.Plus, { size: 13 }), jsx22("span", { children: t("add") })]
                    }),
                    google?.connected ? jsx22(Button13, {
                      onClick: () => $importOpen.set(true),
                      size: "sm",
                      variant: "secondary",
                      children: t("importOpen")
                    }) : null
                  ].filter(Boolean)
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
import { usePluginI18n as usePluginI18n2, useQuery as useQuery13, queryClient as queryClient13 } from "@hermes/plugin-sdk";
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
import { Button as Button14, host as host6, useQuery as useQuery7 } from "@hermes/plugin-sdk";
import { jsx as jsx23, jsxs as jsxs19 } from "react/jsx-runtime";
import { ListRow } from "@hermes/plugin-sdk";
var REPO = "https://github.com/NemoKing1210/hermes-subscriptions";
function AboutSection({ t }) {
  const api = getApi();
  const diagnostics = useQuery7({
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
import { Button as Button17, ConfirmDialog as ConfirmDialog3, ListRow as ListRow5, Switch as Switch4, host as host9, queryClient as queryClient11, useQuery as useQuery11 } from "@hermes/plugin-sdk";
import { useState as useState9 } from "react";
import { jsx as jsx28, jsxs as jsxs24 } from "react/jsx-runtime";

// desktop/src/components/settings/CalendarPicker.js
import { Button as Button15, Input as Input2, ListRow as ListRow2, queryClient as queryClient8, useQuery as useQuery8 } from "@hermes/plugin-sdk";
import { useState as useState7 } from "react";
import { jsx as jsx24, jsxs as jsxs20 } from "react/jsx-runtime";
function CalendarPicker({ t }) {
  const api = getApi();
  const status = useQuery8({
    queryKey: [ID, "google"],
    queryFn: () => api.googleStatus(),
    staleTime: 1e4
  });
  const calendars = useQuery8({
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
    if (current?.id && current.id !== id) setPending({ action: "select", id });
    else void apply({ action: "select", calendarId: id });
  };
  const create = () => {
    const name = summary.trim();
    if (!name) return;
    const timeZone2 = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    if (current?.id) {
      setPending({ action: "create", summary: name, timeZone: timeZone2 });
      return;
    }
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
                onClick: () => {
                  if (pending.action === "create") {
                    void apply({ ...pending, switchMode: "move" });
                    setSummary("");
                  } else {
                    void apply({ action: "select", calendarId: pending.id, switchMode: "move" });
                  }
                },
                size: "xs",
                variant: "secondary",
                children: t("calendar_switchMove")
              }),
              jsx24(Button15, {
                onClick: () => {
                  if (pending.action === "create") {
                    void apply({ ...pending, switchMode: "leave" });
                    setSummary("");
                  } else {
                    void apply({ action: "select", calendarId: pending.id, switchMode: "leave" });
                  }
                },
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
import { Button as Button16, Input as Input3, ListRow as ListRow3, Textarea as Textarea2, host as host7, queryClient as queryClient9, useQuery as useQuery9 } from "@hermes/plugin-sdk";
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
  const status = useQuery9({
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
import { ListRow as ListRow4, Switch as Switch3, host as host8, queryClient as queryClient10, useQuery as useQuery10 } from "@hermes/plugin-sdk";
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
  const status = useQuery10({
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
  const status = useQuery11({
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
import { Button as Button18, ListRow as ListRow6, host as host10, useQuery as useQuery12, queryClient as queryClient12 } from "@hermes/plugin-sdk";
import { jsx as jsx29, jsxs as jsxs25 } from "react/jsx-runtime";
function DataSection({ t }) {
  const api = getApi();
  const legacy = useQuery12({
    queryKey: [ID, "legacy"],
    queryFn: () => api.legacyPreview(),
    staleTime: 3e4
  });
  const diagnostics = useQuery12({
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
import { Input as Input5, ListRow as ListRow7, Switch as Switch5 } from "@hermes/plugin-sdk";
import { jsx as jsx30, jsxs as jsxs26 } from "react/jsx-runtime";
function GeneralSection({ config, save, t }) {
  const general = config?.general ?? {};
  const patch = (values) => save({ general: values });
  const remindValue = (general.defaultRemindDays || [3, 1]).join(",");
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
        action: jsx30(Input5, {
          className: "hs-input--num",
          defaultValue: remindValue,
          key: remindValue,
          onChange: (event) => {
            const text = String(event.target.value || "").trim();
            if (text === "") {
              patch({ defaultRemindDays: [] });
              return;
            }
            if (!/^[\d,\s]+$/.test(text)) return;
            const days = [
              ...new Set(
                text.split(/[,\s]+/).filter(Boolean).map(Number)
              )
            ];
            if (days.some((day) => !Number.isInteger(day) || day < 0 || day > 30)) return;
            patch({ defaultRemindDays: days.sort((a, b) => a - b) });
          }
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
  const config = useQuery13({ queryKey: [ID, "config"], queryFn: () => api.config() });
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
  const config = useQuery14({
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
