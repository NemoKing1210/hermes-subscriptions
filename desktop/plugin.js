// desktop/src/index.js
import {
  Button as Button21,
  COMPOSER_AREAS,
  PALETTE_AREA,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  Tip as Tip6,
  TRANSCRIPT_DIRECTIVE_AREA,
  host as host12,
  icons as icons8,
  useI18n as useI18n4,
  usePluginI18n as usePluginI18n3,
  useQuery as useQuery14
} from "@hermes/plugin-sdk";
import { jsx as jsx35 } from "react/jsx-runtime";

// desktop/src/const.js
var ID = "hermes-subscriptions";
var PAGE_PATH = "/subscriptions";
var EXPORT_BASE_URL = "/api/plugins/hermes-subscriptions";
var TABS = [
  { id: "overview", labelKey: "tabOverview", icon: "BarChart3" },
  { id: "month", labelKey: "tabMonth", icon: "Clock" },
  { id: "calendar", labelKey: "tabCalendar", icon: "Calendar" },
  { id: "upcoming", labelKey: "tabUpcoming", icon: "Send" },
  { id: "year", labelKey: "tabYear", icon: "CreditCard" },
  { id: "all", labelKey: "tabAll", icon: "Layers3" }
];
var TAB_IDS = TABS.map((tab) => tab.id);
var FILTERS = ["all", "recurring", "oneoff", "paid", "frozen"];
var SORTS = ["date", "year", "amount", "name"];
var PERIODS = ["monthly", "quarterly", "yearly", "weekly", "once"];
var HORIZONS = [14, 30, 60, 90, 180, 365];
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
    clearCache: (kind) => post("/cache/clear", { kind }),
    importData: (body) => post("/import", body),
    listBackups: () => get("/backups"),
    restoreBackup: (name) => post(`/backups/${encodeURIComponent(name)}/restore`),
    deleteBackup: (name) => call(`/backups/${encodeURIComponent(name)}`, { method: "DELETE" }),
    trash: () => get("/trash"),
    restoreTrash: (id) => post(`/trash/${encodeURIComponent(id)}/restore`),
    deleteTrash: (id) => call(`/trash/${encodeURIComponent(id)}`, { method: "DELETE" }),
    exportUrl: (format2 = "json") => `${EXPORT_BASE_URL}/export?format=${encodeURIComponent(format2)}`,
    diagnostics: () => get("/diagnostics"),
    telegramStatus: () => get("/integrations/telegram"),
    saveTelegram: (body) => post("/integrations/telegram", body),
    sendTelegramTest: () => post("/integrations/telegram/test"),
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
    name: "الاشتراكات"
  },
  errors: {
    bad_request: "كان الطلب غير صالح.",
    subscription_not_found: "لا يوجد اشتراك يطابق «{query}».",
    not_found: "غير موجود.",
    validation_error: "تحقق من الحقل «{field}».",
    invalid_name: "اسم الاشتراك مطلوب.",
    invalid_amount: "يجب أن يكون المبلغ رقماً غير سالب.",
    invalid_currency: "يجب أن تكون العملة رمز ISO من 3 أحرف.",
    invalid_period: "اختر فترة مدعومة.",
    invalid_day: "يجب أن يكون يوم الشهر بين 1 و31.",
    invalid_month: "يجب أن يكون الشهر بين 1 و12.",
    invalid_weekday: "يجب أن يكون يوم الأسبوع بين الاثنين والأحد.",
    invalid_date: "يجب أن يكون التاريخ تاريخاً صالحاً بصيغة YYYY-MM-DD.",
    invalid_remind_days: "يجب أن تكون أيام التذكير أعداداً صحيحة بين 0 و30.",
    storage_corrupt: "تعذرت قراءة البيانات المخزنة.",
    fx_unavailable: "أسعار الصرف غير متاحة الآن.",
    google_not_configured: "Google Calendar غير متصل.",
    google_no_client: "بيانات اعتماد عميل Google OAuth مفقودة.",
    google_needs_auth: "يلزم تصريح Google.",
    google_auth_expired: "انتهت صلاحية تصريح Google. أعد ربط التقويم.",
    google_auth_failed: "فشل تصريح Google.",
    google_bad_client: "هذا ليس JSON صالحاً لعميل Google OAuth.",
    google_bad_token: "هذا ليس JSON صالحاً لرمز Google.",
    google_token_missing_client: "يحتاج الرمز إلى معرّف عميل OAuth وسره المطابقين.",
    google_scope_missing: "إذن Google Calendar مفقود. أعد ربط التقويم.",
    google_rate_limited: "طلب منّا Google الإبطاء. حاول مرة أخرى قريباً.",
    google_unavailable: "Google Calendar غير متاح الآن.",
    google_bad_response: "أعاد Google استجابة غير متوقعة.",
    calendar_not_found: "لم يتم العثور على هذا التقويم.",
    calendar_no_access: "لا يوجد وصول إلى التقويم المحدد.",
    event_not_found: "لم يتم العثور على حدث التقويم هذا.",
    sync_in_progress: "عملية مزامنة قيد التشغيل بالفعل.",
    sync_cancelled: "تم إلغاء المزامنة.",
    import_review_required: "راجع أحداث التقويم الحالية قبل المزامنة.",
    conflict_not_found: "لم يعد هذا التعارض موجوداً.",
    conflict_stale: "تغيّر التعارض منذ تحميله. راجع القيم المحدثة.",
    network_error: "تعذر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى.",
    response_too_large: "كانت الاستجابة كبيرة جداً.",
    unknown: "حدث خطأ ما.",
    invalid_time: "الوقت «{value}» غير صالح. استخدم الصيغة HH:MM بين 00:00 و23:59.",
    invalid_target: "«{value}» ليس هدف تسليم صالحًا. اختر «telegram» أو هدفًا مثل «telegram:<chat_id>».",
    telegram_unavailable: "إشعارات Telegram غير متاحة في تثبيت Hermes هذا.",
    telegram_failed: "تعذّر إرسال إشعارات Telegram أو جدولتها.",
    subscription_exists: "الاشتراك «{name}» موجود بالفعل.",
    subscription_ambiguous: "عدة اشتراكات تطابق «{query}»: {names}. استخدم الاسم الكامل أو المعرّف.",
    storage_error: "تعذّر قراءة بيانات الإضافة أو حفظها. تحقق من مساحة القرص والأذونات ومجلد البيانات.",
    import_invalid_json: "ملف الاستيراد ليس JSON صالحًا.",
    import_invalid_csv: "ملف الاستيراد ليس CSV صالحًا يحتوي على عمود «name».",
    import_too_large: "ملف الاستيراد كبير جدًا ({actual} حرفًا؛ الحد {limit}).",
    import_too_many: "الاستيراد يحتوي على عدد كبير جدًا من العناصر ({count}؛ الحد {limit}).",
    import_invalid_shape: "يجب أن يكون JSON الاستيراد قائمة اشتراكات أو كائنًا يحتوي على قائمة «subscriptions».",
    google_auth_cancelled: "تم إلغاء تفويض Google أو انتهت مهلته."
  },
  warnings: {
    missing_amount: "لا يحتوي «{name}» على مبلغ.",
    reminder_unsupported: "لا يمكن حفظ بعض أيام التذكير في تقويم Google لـ «{name}».",
    duplicate_event: "تم تجاهل حدث تقويم مكرر ({subscriptionId})."
  },
  periods: {
    monthly: "شهري",
    quarterly: "ربع سنوي",
    yearly: "سنوي",
    weekly: "أسبوعي",
    once: "مرة واحدة"
  },
  periods_short: {
    monthly: "شهر",
    quarterly: "ربع",
    yearly: "سنة",
    weekly: "أسبوع",
    once: "مرة"
  },
  months: {
    "1": "يناير",
    "2": "فبراير",
    "3": "مارس",
    "4": "أبريل",
    "5": "مايو",
    "6": "يونيو",
    "7": "يوليو",
    "8": "أغسطس",
    "9": "سبتمبر",
    "10": "أكتوبر",
    "11": "نوفمبر",
    "12": "ديسمبر"
  },
  chat: {
    summary: "الاشتراكات · {date}\nهذا الشهر: {month_total}\nهذه السنة (المتكررة): {year_total}",
    not_configured: "لا توجد اشتراكات بعد.",
    status_ok: "الاشتراكات: {count}\nالمجمدة: {frozen}\nالتقويم: {calendar}\nآخر مزامنة: {last_sync}",
    status_sync: "المزامنة: {phase}{detail}",
    upcoming_header: "المدفوعات القادمة",
    month_header: "مدفوعات {month}",
    year_line: "هذه السنة (المتكررة): {total}",
    rate_line: "السعر: {date} · {base} ({source})",
    empty: "لا توجد اشتراكات مطابقة.",
    more: "+{count} إضافية",
    lang_set: "تم تعيين لغة المحادثة إلى {locale}.",
    lang_unsupported: "{locale} ليست لغة مدعومة.",
    search_header: "النتائج",
    sync_started: "بدأت مزامنة التقويم.",
    sync_none: "لا يوجد تقويم متصل.",
    conflicts: "التعارضات المفتوحة: {count}",
    added: "تمت إضافة {name} — {amount} ({period}).",
    updated: "تم تحديث {name} — {amount} ({period}).",
    deleted: "تم حذف {name}.",
    not_found: "لا يوجد اشتراك يطابق «{query}».",
    ambiguous: "عدة اشتراكات تطابق «{query}»: {names}. استخدم الاسم الكامل أو المعرّف.",
    exists: "الاشتراك «{name}» موجود بالفعل.",
    list_header: "الاشتراكات ({count}):",
    paid_set: "تم وضع علامة مدفوع على {name} لشهر {month}.",
    unpaid_set: "تمت إزالة علامة الدفع عن {name} لشهر {month}.",
    frozen_set: "تم تجميد {name}.",
    unfrozen_set: "تم إلغاء تجميد {name}.",
    edit_hint: "لا يوجد شيء للتغيير. استخدم field=value، مثل amount=20 currency=USD period=monthly day=15.",
    help: "الأوامر:\n• list — كل الاشتراكات\n• add <الاسم> [المبلغ] [العملة] [الفترة] [اليوم] — إضافة اشتراك\n• edit <الاسم> field=value — تعديل الحقول\n• delete <الاسم> — حذف اشتراك\n• paid|unpaid <الاسم> [YYYY-MM] — تعليم شهر كمدفوع\n• freeze|unfreeze <الاسم> [note=...] — إيقاف مؤقت أو استئناف\n• status — العدد والتقويم وحالة المزامنة\n• upcoming [أيام] — الرسوم القادمة\n• month [YYYY-MM] — رسوم شهر\n• sync — بدء مزامنة التقويم\n• lang <الرمز> — لغة ردود المحادثة\n• <نص> — البحث في الاشتراكات",
    paid_bulk_set: "تم تعليم {count} اشتراكات كمدفوعة لشهر {month}.",
    unpaid_bulk_set: "تم إلغاء تعليم {count} اشتراكات كمدفوعة لشهر {month}."
  },
  about_dataPath: "مجلد البيانات",
  about_diagnosticsHint: "التشخيص (بدون أسرار)",
  about_license: "الترخيص",
  about_openRepository: "فتح المستودع",
  about_outbound: "المضيفات الصادرة",
  about_outboundHosts: "open.er-api.com (أسعار الصرف)، Google Calendar API (فقط بعد الربط)",
  about_repository: "المستودع",
  about_version: "الإصدار",
  add: "إضافة اشتراك",
  addTitle: "اشتراك جديد",
  added: "تمت إضافة الاشتراك",
  allSubs: "جميع الاشتراكات",
  appLoading: "جارٍ التحميل…",
  autoSync_6h: "كل 6 ساعات",
  autoSync_daily: "يومياً",
  autoSync_off: "متوقف",
  autoSync_weekly: "أسبوعياً",
  backToOverview: "العودة إلى النظرة العامة",
  calendar_create: "إنشاء تقويم",
  calendar_createHint: "يحافظ التقويم المخصص على فصل أحداث الاشتراكات (المنطقة الزمنية {timeZone}).",
  calendar_createPlaceholder: "الاشتراكات",
  calendar_none: "لم يتم اختيار تقويم بعد",
  calendar_select: "استخدام هذا التقويم",
  calendar_selected: "محدد",
  calendar_switchLeave: "ترك الأحداث القديمة",
  calendar_switchMove: "نقل أحداث Hermes",
  calendar_switchPrompt: "إلى أين يجب أن تنتقل أحداث Hermes؟",
  calendar_title: "التقويم",
  cancel: "إلغاء",
  categoryHint: "اختياري: برامج، ترفيه…",
  clickMonth: "انقر على شريط للتفاصيل",
  close: "إغلاق",
  conflictApply: "تطبيق",
  conflictDestructiveConfirm: "سيؤدي هذا إلى تغيير البيانات المحلية أو البعيدة. هل تريد المتابعة؟",
  conflictDestructiveTitle: "تأكيد الحل",
  conflictKind_field_conflict: "تعارض الحقول",
  conflictKind_local_deleted_remote_changed: "محذوف محلياً، ومعدّل في التقويم",
  conflictKind_orphan_event: "حدث في التقويم بدون اشتراك",
  conflictKind_remote_deleted: "محذوف في التقويم",
  conflictKind_unparseable_event: "حدث تقويم غير قابل للقراءة",
  conflictLocal: "Hermes",
  conflictRemote: "التقويم",
  conflictStaleNotice: "تغيّر التعارض منذ تحميله. راجع القيم المحدّثة.",
  conflict_action_apply: "تطبيق",
  conflict_action_delete_local: "حذف الاشتراك المحلي",
  conflict_action_delete_remote: "حذف حدث التقويم",
  conflict_action_ignore: "تجاهل الحدث",
  conflict_action_import: "استيراد كاشتراك",
  conflict_action_recreate: "إعادة إنشاء حدث التقويم",
  conflict_action_restore: "استعادة الاشتراك",
  conflict_action_rewrite: "إعادة كتابة الحدث من Hermes",
  conflictsEmpty: "لا توجد تعارضات مفتوحة.",
  conflictsHint: "اختر ما تريد الاحتفاظ به لكل اختلاف.",
  conflictsTitle: "التعارضات",
  copied: "تم النسخ",
  copyFailed: "تعذر النسخ",
  copySummary: "نسخ الملخص",
  copySummaryHint: "نسخ ملخص نصي للمجاميع والمدفوعات القادمة",
  countCol: "العدد",
  create: "إنشاء",
  currencyShare: "حصص العملات",
  daysShort: "أيام",
  edit: "تعديل",
  editHint: "المبلغ والجدول والتذكيرات.",
  editTitle: "تعديل الاشتراك",
  empty: "لا يوجد شيء هنا",
  emptyHint: "لا يوجد شيء يطابق هذا المرشح.",
  emptyHorizonHint: "لا توجد مدفوعات في هذه الفترة — جرّب نطاقاً أطول.",
  emptyMonthHint: "لا توجد مدفوعات في هذا الشهر.",
  errorTitle: "تعذر تحميل الاشتراكات",
  fieldAmount: "المبلغ",
  fieldCategory: "الفئة",
  fieldCurrency: "العملة",
  fieldDate: "التاريخ (YYYY-MM-DD)",
  fieldDay: "يوم الخصم",
  fieldFrozen: "مجمّد",
  fieldFrozenHint: "يبقى في القائمة لكنه مستبعد من المجاميع والتقويم",
  fieldMonth: "الشهر",
  fieldName: "الاسم",
  fieldNote: "ملاحظة",
  fieldPeriod: "الفترة",
  fieldRemind: "تذكيري قبل (أيام)",
  fieldWeekday: "يوم الأسبوع",
  fields: {
    amount: "المبلغ",
    currency: "العملة",
    date: "التاريخ",
    day: "اليوم",
    month: "الشهر",
    name: "الاسم",
    note: "ملاحظة",
    period: "الفترة",
    remind_days: "التذكيرات",
    weekday: "يوم الأسبوع"
  },
  freeze: "تجميد",
  frozenBadge: "مجمّد",
  frozenDone: "تم تجميد الاشتراك",
  frozenHint: "مستبعد من المجاميع والمدفوعات القادمة والتقويم",
  frozenPanel: "الاشتراكات المجمّدة",
  frozenSince: "مجمّد منذ",
  googleState_error: "خطأ",
  googleState_expired: "انتهت صلاحية التصريح",
  googleState_needs_auth: "يلزم التصريح",
  googleState_no_client: "يلزم عميل OAuth",
  googleState_not_configured: "غير متصل",
  googleState_ready: "متصل",
  google_authDone: "اكتمل التصريح",
  google_authPending: "بانتظار تصريح Google…",
  google_cancelAuth: "إلغاء التصريح",
  google_client: "عميل OAuth",
  google_clientId: "معرّف العميل",
  google_clientMissing: "أنشئ عميل OAuth من نوع Desktop في Google Cloud والصق JSON الخاص به هنا.",
  google_clientPlaceholder: "الصق JSON عميل OAuth الذي تم تنزيله",
  google_clientReady: "تم حفظ عميل OAuth",
  google_codePlaceholder: "رمز التصريح أو رابط إعادة التوجيه",
  google_connected: "متصل",
  google_disconnect: "فصل التقويم",
  google_disconnectConfirm: "فصل Google Calendar عن هذا الملحق؟",
  google_disconnectHint: "تبقى الاشتراكات المحلية؛ يتوقف التقويم عن المزامنة.",
  google_disconnectRemoveEvents: "إزالة الأحداث التي أنشأها Hermes",
  google_disconnectRevoke: "إلغاء رمز Google",
  google_disconnectTitle: "فصل التقويم",
  google_disconnected: "تم فصل التقويم",
  google_disconnectedState: "غير متصل",
  google_importGate: "مراجعة الأحداث الحالية",
  google_importGateHint: "يجب استيراد أحداث التقويم الحالية أو تخطيها قبل المزامنة الأولى.",
  google_lastSync: "آخر مزامنة",
  google_links: "روابط Google Cloud",
  google_neverSynced: "لم تتم المزامنة مطلقاً",
  google_openAudience: "المستخدمون التجريبيون",
  google_openAuth: "فتح صفحة التصريح",
  google_openCredentials: "بيانات الاعتماد",
  google_openDocs: "مستندات OAuth",
  google_openLibrary: "تفعيل Calendar API",
  google_saveClient: "حفظ عميل OAuth",
  google_saveToken: "حفظ الرمز",
  google_scopes: "النطاقات الممنوحة",
  google_startAuth: "التصريح عبر Google",
  google_status: "Google Calendar",
  google_statusHint: "تكامل تقويم اختياري",
  google_stepAuth: "3. التصريح: افتح رابط Google والصق الرمز إذا لزم الأمر",
  google_stepClient: "1. أنشئ عميل OAuth من نوع Desktop في Google Cloud والصق JSON",
  google_stepToken: "أو الصق ملف google_token.json موجوداً",
  google_submitCode: "إرسال الرمز",
  google_title: "Google Calendar",
  google_token: "الرمز",
  google_tokenMissing: "لا يوجد رمز بعد",
  google_tokenPlaceholder: "الصق google_token.json أو محتواه",
  google_tokenReady: "تم حفظ الرمز",
  importAction: "الإجراء",
  importAction_create: "إنشاء",
  importAction_link: "ربط",
  importAction_skip: "تخطي",
  importApply: "استيراد المحدد",
  importConfidence_high: "ثقة عالية",
  importConfidence_low: "ثقة منخفضة",
  importConfidence_medium: "ثقة متوسطة",
  importDone: "تم استيراد {count} عنصراً",
  importDuplicate: "مكرر",
  importEmpty: "لم يتم العثور على أحداث تقويم للاستيراد.",
  importHint: "اختر أحداث التقويم التي تريد تحويلها إلى اشتراكات.",
  importIncludeUnmarked: "تضمين الأحداث غير المؤشرة",
  importMatched: "يطابق الموجود",
  importOpen: "استيراد من التقويم",
  importSkip: "تخطي الاستيراد",
  importSource_managed: "Hermes",
  importSource_unmarked: "غير مؤشر",
  importTitle: "استيراد من التقويم",
  insights: "رؤى",
  insightsHint: "التكاليف السنوية ومزيج العملات",
  keepLocal: "الإبقاء على Hermes",
  keepRemote: "الإبقاء على التقويم",
  labels: {
    today: "اليوم",
    tomorrow: "غداً",
    days_overdue: {
      one: "متأخر بـ{count} يوم",
      other: "متأخر بـ{count} يوم",
      few: "متأخر بـ{count} أيام",
      many: "متأخر بـ{count} يوماً"
    },
    days_in: {
      one: "بعد {count} يوم",
      other: "بعد {count} يوم",
      few: "بعد {count} أيام",
      many: "بعد {count} يوماً"
    }
  },
  markPaid: "تعليم كمدفوع",
  markWholeMonth: "تعليم الشهر كله كمدفوع",
  markedPaid: "تم التعليم كمدفوع",
  markedWhole: "تم تعليم الشهر كله كمدفوع",
  monthCol: "الشهر",
  monthHint: "الشهر المحدد",
  monthTable: "الأشهر",
  monthTableHint: "مدفوع مقدماً مقابل مخطط",
  monthTotal: "إجمالي الشهر",
  nameHint: "Netflix",
  nextCharge: "الخصم التالي",
  noNextCharge: "لا يوجد خصم تالٍ",
  other: "أخرى",
  pageTitle: "الاشتراكات",
  paid: "مدفوع",
  paidBadge: "مدفوع",
  paidCol: "مدفوع",
  passed: "مضى",
  perDay: "يومياً",
  perMonth: "شهرياً",
  perYear: "سنوياً",
  perYearTotal: "سنوياً",
  planned: "مخطط",
  plannedCol: "مخطط",
  policy_ask: "اسألني",
  policy_autoSync: "مزامنة تلقائية",
  policy_conflict: "سياسة التعارض",
  policy_conflictHint: "ما يجب فعله عندما يغيّر الجانبان الحقل نفسه",
  policy_local: "Hermes يفوز",
  policy_remote: "التقويم يفوز",
  policy_syncDebounceMs: "تأخير المزامنة (مللي ثانية)",
  policy_syncDebounceMsHint: "التأخير قبل مزامنة تغيير محلي",
  policy_syncOnChange: "المزامنة عند التغيير",
  policy_syncOnChangeHint: "دفع التعديلات المحلية إلى التقويم تلقائياً",
  refresh: "تحديث",
  reminderOnly: "تذكير فقط",
  remove: "إزالة",
  removeTitle: "إزالة الاشتراك؟",
  removed: "تمت إزالة الاشتراك",
  retry: "إعادة المحاولة",
  save: "حفظ",
  saved: "تم الحفظ",
  saving: "جارٍ الحفظ…",
  search: "البحث في الاشتراكات",
  settings_auto: "تلقائي (من اللغة)",
  settings_baseCurrency: "العملة الأساسية",
  settings_baseCurrencyHint: "تُستخدم للمجاميع المجمعة المحوّلة",
  settings_chatButton: "إظهار زر صندوق الكتابة",
  settings_clearRates: "مسح ذاكرة أسعار الصرف المؤقتة",
  settings_convert: "تحويل المجاميع",
  settings_convertHint: "عرض إجمالي مجمّع بالعملة الأساسية",
  settings_dataPath: "مجلد بيانات الملحق",
  settings_defaultTab: "التبويب الافتراضي",
  settings_export: "تصدير البيانات",
  settings_exportHint: "تنزيل الاشتراكات بصيغة JSON أو CSV أو ICS",
  settings_horizonDays: "أفق المدفوعات القادمة",
  settings_paths: "المسارات",
  settings_rates: "أسعار الصرف",
  settings_ratesCleared: "تم مسح ذاكرة الأسعار المؤقتة",
  settings_ratesHint: "مخزنة مؤقتاً لمدة 12 ساعة من open.er-api.com",
  settings_remindDays: "أيام التذكير الافتراضية",
  settings_remindDaysHint: "تُستخدم للاشتراكات الجديدة",
  settings_saveFailed: "تعذر حفظ الإعدادات",
  settings_saved: "تم الحفظ",
  settings_saving: "جارٍ الحفظ…",
  sortBy: "الترتيب حسب",
  statFrozen: "المجمّد سنوياً",
  statMonth: "هذا الشهر",
  statOneOff: "المدفوعات لمرة واحدة",
  statPaidAhead: "مدفوع مقدماً",
  statPlanned: "مخطط",
  statRemaining: "المتبقي هذا الشهر",
  statYear: "المتكرر سنوياً",
  statYearAll: "إجمالي السنة",
  statYearRecurring: "المتكرر سنوياً",
  structure: "هيكل الإنفاق",
  structureHint: "التكلفة السنوية حسب الفئة",
  sync: "مزامنة التقويم",
  syncCancel: "إلغاء المزامنة",
  syncCreated: "تم الإنشاء",
  syncDeleted: "تم الحذف",
  syncDone: "اكتملت المزامنة",
  syncHint: "دفع التغييرات المحلية وسحب تعديلات التقويم",
  syncPhase: "المرحلة",
  syncPulled: "تم السحب",
  syncRunning: "المزامنة قيد التشغيل…",
  syncStarted: "بدأت مزامنة التقويم",
  syncTitle: "مزامنة التقويم",
  syncUpdated: "تم التحديث",
  tabAll: "جميع الاشتراكات",
  tabMonth: "الشهر",
  tabOverview: "نظرة عامة",
  tabUpcoming: "القادمة",
  tabYear: "السنة",
  thisMonthHint: "الشهر الحالي",
  timeline: "المدفوعات حسب الشهر",
  timelineHint: "الأشهر الـ12 القادمة، الأخضر يعني مدفوعاً مقدماً",
  top: "الأكثر تكلفة سنوياً",
  topHint: "أفضل 5 حسب التكلفة السنوية",
  totalCol: "الإجمالي",
  totalShort: "الإجمالي",
  unfreeze: "إلغاء التجميد",
  unfrozenDone: "الاشتراك نشط مرة أخرى",
  unmarkPaid: "مسح علامة الدفع",
  unmarkWholeMonth: "مسح الشهر كله",
  unmarkedPaid: "تم مسح علامة الدفع",
  unmarkedWhole: "تم مسح علامات الشهر",
  upcoming: "المدفوعات القادمة",
  updated: "محدّث",
  welcomeBody: "أضف اشتراكك الأول أو اربط تقويماً في الإعدادات.",
  welcomeTitle: "مرحباً بك في الاشتراكات",
  yearAllHint: "المتكرر + لمرة واحدة خلال 12 شهراً",
  nav: {
    subscriptions: "الاشتراكات"
  },
  palette: {
    open: "الاشتراكات: فتح الصفحة",
    month: "الاشتراكات: هذا الشهر",
    upcoming: "الاشتراكات: المدفوعات القادمة",
    year: "الاشتراكات: السنة والرسوم البيانية",
    sync: "الاشتراكات: مزامنة التقويم",
    settings: "الاشتراكات: الإعدادات",
    calendar: "الاشتراكات: التقويم"
  },
  composer: {
    subscriptions: "الاشتراكات"
  },
  openPage: "فتح الاشتراكات",
  openPageTip: "فتح صفحة الاشتراكات",
  filterAll: "الكل",
  filterRecurring: "المتكررة",
  filterOneOff: "لمرة واحدة",
  filterPaid: "المدفوعة",
  filterFrozen: "المجمّدة",
  sortDate: "الخصم التالي",
  sortYear: "التكلفة السنوية",
  sortAmount: "المبلغ",
  sortName: "الاسم",
  ratesIncomplete: "تعذر تحويل بعض العملات — يتم عرض الإجماليات لكل عملة بدلاً من ذلك.",
  settings_general: "عام",
  settings_calendars: "التقويمات",
  settings_data: "البيانات",
  settings_about: "حول",
  moreActions: "المزيد من الإجراءات",
  tabCalendar: "التقويم",
  notify_test_message: "إشعار تجريبي من Hermes Subscriptions.",
  settings_notifications: "الإشعارات",
  telegram_title: "إشعارات البوابة",
  telegram_statusHint: "تحقق يوميًا من الرسوم القادمة وأرسلها إلى Telegram",
  telegram_enabled: "تفعيل التذكيرات",
  telegram_enabledHint: "يشغّل فحص Hermes cron مجدولًا دون استخدام رموز LLM",
  telegram_disabled: "متوقف",
  telegram_active: "نشط",
  telegram_unavailableHint: "Hermes cron غير متاح، لذا لا يمكن جدولة تذكيرات Telegram هنا.",
  telegram_time: "وقت الإرسال",
  telegram_timeHint: "الوقت المحلي في المنطقة الزمنية لـ Hermes (HH:MM)",
  telegram_target: "محادثة التسليم",
  telegram_targetHint: "يستخدم بوابة Hermes",
  telegram_homeChannel: "القناة الرئيسية لـ Telegram",
  telegram_sendTest: "إرسال رسالة تجريبية",
  telegram_testing: "جارٍ الإرسال…",
  telegram_testSent: "تم إرسال الرسالة التجريبية",
  telegram_lastRun: "آخر تشغيل",
  telegram_nextRun: "التشغيل التالي",
  telegram_never: "أبدًا",
  telegram_todayCount: "التذكيرات اليوم: {count}",
  telegram_reminderHint: "يستخدم أيام التذكير لكل اشتراك ويوم الخصم؛ يتم تخطي الاشتراكات المدفوعة والمجمّدة.",
  historyTitle: "الأشهر الماضية",
  historyHint: "الرسوم خلال آخر 12 شهرًا",
  telegram_previewTitle: "ملخص اليوم",
  telegram_previewEmpty: "لا توجد تذكيرات مستحقة اليوم.",
  settings_import: "استيراد ملف",
  settings_importHint: "دمج أو استعادة الاشتراكات من ملف JSON أو CSV مُصدَّر",
  settings_importMerge: "دمج",
  settings_importReplace: "استبدال",
  settings_importReplaceHint: "الاستبدال يزيل جميع الاشتراكات الحالية بعد حفظ نسخة احتياطية.",
  settings_importPreview: "{count} إدخالات جاهزة: {created} جديدة، {updated} محدثة",
  settings_importErrors: "{count} إدخالات بها أخطاء",
  settings_importApply: "تطبيق الاستيراد",
  settings_importDone: "تم تطبيق الاستيراد",
  settings_importBackup: "تم حفظ النسخة الاحتياطية باسم {name}",
  settings_budgets: "الميزانيات",
  settings_monthlyBudget: "الميزانية الشهرية",
  settings_monthlyBudgetHint: "العملة الأساسية؛ 0 للتعطيل",
  settings_yearlyBudget: "الميزانية السنوية",
  settings_categoryBudgets: "ميزانيات الفئات",
  settings_categoryBudgetsHint: "سطر لكل فئة: الفئة=المبلغ (شهريًا)",
  budgetRemaining: "المتبقي: {amount}",
  budgetExceeded: "تجاوز الميزانية بمقدار {amount}",
  forecastTitle: "الأشهر الـ 12 القادمة",
  forecastAverage: "المتوسط: {amount}",
  priceChangesTitle: "تغييرات الأسعار",
  priceChangesHint: "أحدث تغييرات أسعار الاشتراكات",
  telegram_schedule: "الجدول",
  telegram_scheduleDaily: "يوميًا",
  telegram_scheduleWeekly: "أسبوعيًا",
  telegram_weekday: "يوم الأسبوع",
  telegram_remindOnDay: "التذكير في يوم الخصم",
  telegram_remindOnDayHint: "تضمين تذكير في يوم الخصم نفسه",
  settings_backups: "النسخ الاحتياطية",
  settings_backupsHint: "نسخ تلقائية تُنشأ قبل استيراد بالاستبدال",
  settings_backupsEmpty: "لا توجد نسخ احتياطية بعد.",
  settings_restoredDone: "تمت الاستعادة",
  restore: "استعادة",
  trashTitle: "المحذوفة مؤخرًا",
  trashHint: "يمكن استعادة الاشتراكات المحذوفة هنا",
  trashEmpty: "لا توجد اشتراكات محذوفة.",
  bulkSelected: "تم تحديد {count}",
  bulkCategory: "تعيين الفئة",
  bulkClear: "مسح",
  bulkDeleteTitle: "إزالة الاشتراكات المحددة؟",
  selectAll: "تحديد الكل",
  selectRow: "تحديد {name}"
};

// locales/de.json
var de_default = {
  meta: {
    name: "Abonnements"
  },
  errors: {
    bad_request: "Die Anfrage war ungültig.",
    subscription_not_found: "Kein Abonnement passt zu „{query}“.",
    not_found: "Nicht gefunden.",
    validation_error: "Prüfe das Feld „{field}“.",
    invalid_name: "Ein Abonnementname ist erforderlich.",
    invalid_amount: "Der Betrag muss eine nicht negative Zahl sein.",
    invalid_currency: "Die Währung muss ein 3-buchstabiger ISO-Code sein.",
    invalid_period: "Wähle einen unterstützten Zeitraum.",
    invalid_day: "Der Tag des Monats muss zwischen 1 und 31 liegen.",
    invalid_month: "Der Monat muss zwischen 1 und 12 liegen.",
    invalid_weekday: "Der Wochentag muss zwischen Montag und Sonntag liegen.",
    invalid_date: "Das Datum muss ein gültiges Datum im Format YYYY-MM-DD sein.",
    invalid_remind_days: "Erinnerungstage müssen ganze Zahlen zwischen 0 und 30 sein.",
    storage_corrupt: "Gespeicherte Daten konnten nicht gelesen werden.",
    fx_unavailable: "Wechselkurse sind derzeit nicht verfügbar.",
    google_not_configured: "Google Calendar ist nicht verbunden.",
    google_no_client: "Anmeldedaten für den Google-OAuth-Client fehlen.",
    google_needs_auth: "Google-Autorisierung ist erforderlich.",
    google_auth_expired: "Die Google-Autorisierung ist abgelaufen. Verbinde den Kalender erneut.",
    google_auth_failed: "Die Google-Autorisierung ist fehlgeschlagen.",
    google_bad_client: "Das ist kein gültiges JSON für einen Google-OAuth-Client.",
    google_bad_token: "Das ist kein gültiges Google-Token-JSON.",
    google_token_missing_client: "Das Token benötigt die passende OAuth-Client-ID und das Secret.",
    google_scope_missing: "Die Berechtigung für Google Calendar fehlt. Verbinde den Kalender erneut.",
    google_rate_limited: "Google hat uns gebeten, langsamer zu werden. Versuche es gleich noch einmal.",
    google_unavailable: "Google Calendar ist derzeit nicht verfügbar.",
    google_bad_response: "Google hat eine unerwartete Antwort zurückgegeben.",
    calendar_not_found: "Dieser Kalender wurde nicht gefunden.",
    calendar_no_access: "Kein Zugriff auf den ausgewählten Kalender.",
    event_not_found: "Dieser Kalendertermin wurde nicht gefunden.",
    sync_in_progress: "Eine Synchronisierung läuft bereits.",
    sync_cancelled: "Die Synchronisierung wurde abgebrochen.",
    import_review_required: "Prüfe vorhandene Kalendertermine vor der Synchronisierung.",
    conflict_not_found: "Dieser Konflikt existiert nicht mehr.",
    conflict_stale: "Der Konflikt wurde seit dem Laden geändert. Prüfe die aktualisierten Werte.",
    network_error: "Der Server konnte nicht erreicht werden. Prüfe deine Verbindung und versuche es erneut.",
    response_too_large: "Die Antwort war zu groß.",
    unknown: "Etwas ist schiefgelaufen.",
    invalid_time: "Die Uhrzeit „{value}“ ist ungültig. Verwende HH:MM zwischen 00:00 und 23:59.",
    invalid_target: "„{value}“ ist kein gültiges Zustellziel. Wähle „telegram“ oder ein Ziel wie „telegram:<chat_id>“.",
    telegram_unavailable: "Telegram-Benachrichtigungen sind in dieser Hermes-Installation nicht verfügbar.",
    telegram_failed: "Telegram-Benachrichtigungen konnten nicht gesendet oder geplant werden.",
    subscription_exists: "Das Abonnement „{name}“ existiert bereits.",
    subscription_ambiguous: "Mehrere Abonnements passen zu „{query}“: {names}. Verwende den vollständigen Namen oder die ID.",
    storage_error: "Plugin-Daten konnten nicht gelesen oder gespeichert werden. Prüfe Speicherplatz, Berechtigungen und den Datenordner.",
    import_invalid_json: "Die Importdatei ist kein gültiges JSON.",
    import_invalid_csv: "Die Importdatei ist keine gültige CSV-Datei mit einer Spalte „name“.",
    import_too_large: "Die Importdatei ist zu groß ({actual} Zeichen; Grenze {limit}).",
    import_too_many: "Der Import enthält zu viele Einträge ({count}; Grenze {limit}).",
    import_invalid_shape: "Das Import-JSON muss eine Liste von Abonnements oder ein Objekt mit einer „subscriptions“-Liste sein.",
    google_auth_cancelled: "Die Google-Autorisierung wurde abgebrochen oder ist abgelaufen."
  },
  warnings: {
    missing_amount: "„{name}“ hat keinen Betrag.",
    reminder_unsupported: "Einige Erinnerungstage können für „{name}“ nicht in Google Calendar gespeichert werden.",
    duplicate_event: "Doppeltes Kalenderereignis ignoriert ({subscriptionId})."
  },
  periods: {
    monthly: "monatlich",
    quarterly: "vierteljährlich",
    yearly: "jährlich",
    weekly: "wöchentlich",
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
    "3": "März",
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
    summary: "Abonnements · {date}\nDiesen Monat: {month_total}\nDieses Jahr (wiederkehrend): {year_total}",
    not_configured: "Noch keine Abonnements.",
    status_ok: "Abonnements: {count}\nEingefroren: {frozen}\nKalender: {calendar}\nLetzte Synchronisierung: {last_sync}",
    status_sync: "Synchronisierung: {phase}{detail}",
    upcoming_header: "Bevorstehende Zahlungen",
    month_header: "Zahlungen für {month}",
    year_line: "Dieses Jahr (wiederkehrend): {total}",
    rate_line: "Kurs: {date} · {base} ({source})",
    empty: "Keine passenden Abonnements.",
    more: "+{count} weitere",
    lang_set: "Chatsprache auf {locale} gesetzt.",
    lang_unsupported: "{locale} ist keine unterstützte Sprache.",
    search_header: "Treffer",
    sync_started: "Kalendersynchronisierung gestartet.",
    sync_none: "Kein Kalender verbunden.",
    conflicts: "Offene Konflikte: {count}",
    added: "Hinzugefügt: {name} — {amount} ({period}).",
    updated: "Aktualisiert: {name} — {amount} ({period}).",
    deleted: "Gelöscht: {name}.",
    not_found: "Kein Abonnement passt zu „{query}“.",
    ambiguous: "Mehrere Abonnements passen zu „{query}“: {names}. Bitte vollständigen Namen oder ID angeben.",
    exists: "Das Abonnement „{name}“ existiert bereits.",
    list_header: "Abonnements ({count}):",
    paid_set: "{name} ist für {month} als bezahlt markiert.",
    unpaid_set: "Die Bezahlt-Markierung für {name} in {month} wurde entfernt.",
    frozen_set: "{name} ist eingefroren.",
    unfrozen_set: "{name} ist aufgetaut.",
    edit_hint: "Nichts zu ändern. Verwende field=value, z. B. amount=20 currency=USD period=monthly day=15.",
    help: "Befehle:\n• list — alle Abonnements\n• add <Name> [Betrag] [Währung] [Zeitraum] [Tag] — Abonnement hinzufügen\n• edit <Name> field=value — Felder ändern\n• delete <Name> — Abonnement entfernen\n• paid|unpaid <Name> [JJJJ-MM] — einen Monat als bezahlt markieren\n• freeze|unfreeze <Name> [note=...] — pausieren oder fortsetzen\n• status — Anzahl, Kalender und Sync-Status\n• upcoming [Tage] — kommende Abbuchungen\n• month [JJJJ-MM] — Abbuchungen eines Monats\n• sync — Kalendersynchronisierung starten\n• lang <Code> — Sprache der Chat-Antworten\n• <Text> — Abonnements durchsuchen",
    paid_bulk_set: "{count} Abonnements für {month} als bezahlt markiert.",
    unpaid_bulk_set: "{count} Abonnements für {month} als nicht bezahlt markiert."
  },
  about_dataPath: "Datenordner",
  about_diagnosticsHint: "Diagnose (keine Geheimnisse)",
  about_license: "Lizenz",
  about_openRepository: "Repository öffnen",
  about_outbound: "Ausgehende Hosts",
  about_outboundHosts: "open.er-api.com (Wechselkurse), Google Calendar API (nur nach dem Verbinden)",
  about_repository: "Repository",
  about_version: "Version",
  add: "Abonnement hinzufügen",
  addTitle: "Neues Abonnement",
  added: "Abonnement hinzugefügt",
  allSubs: "Alle Abonnements",
  appLoading: "Wird geladen…",
  autoSync_6h: "Alle 6 Stunden",
  autoSync_daily: "Täglich",
  autoSync_off: "Aus",
  autoSync_weekly: "Wöchentlich",
  backToOverview: "Zurück zur Übersicht",
  calendar_create: "Kalender erstellen",
  calendar_createHint: "Ein eigener Kalender hält Abonnementtermine getrennt (Zeitzone {timeZone}).",
  calendar_createPlaceholder: "Abonnements",
  calendar_none: "Noch kein Kalender ausgewählt",
  calendar_select: "Diesen Kalender verwenden",
  calendar_selected: "Ausgewählt",
  calendar_switchLeave: "Alte Termine belassen",
  calendar_switchMove: "Hermes-Termine verschieben",
  calendar_switchPrompt: "Wohin sollen Hermes-Termine verschoben werden?",
  calendar_title: "Kalender",
  cancel: "Abbrechen",
  categoryHint: "optional: Software, Unterhaltung…",
  clickMonth: "Für Details auf einen Balken klicken",
  close: "Schließen",
  conflictApply: "Anwenden",
  conflictDestructiveConfirm: "Dies ändert lokale oder entfernte Daten. Fortfahren?",
  conflictDestructiveTitle: "Auflösung bestätigen",
  conflictKind_field_conflict: "Feldkonflikt",
  conflictKind_local_deleted_remote_changed: "Lokal gelöscht, im Kalender geändert",
  conflictKind_orphan_event: "Termin im Kalender ohne Abonnement",
  conflictKind_remote_deleted: "Im Kalender gelöscht",
  conflictKind_unparseable_event: "Unlesbarer Kalendertermin",
  conflictLocal: "Hermes",
  conflictRemote: "Kalender",
  conflictStaleNotice: "Der Konflikt wurde seit dem Laden geändert. Prüfe die aktualisierten Werte.",
  conflict_action_apply: "Anwenden",
  conflict_action_delete_local: "Lokales Abonnement löschen",
  conflict_action_delete_remote: "Kalendertermin löschen",
  conflict_action_ignore: "Termin ignorieren",
  conflict_action_import: "Als Abonnement importieren",
  conflict_action_recreate: "Kalendertermin neu erstellen",
  conflict_action_restore: "Abonnement wiederherstellen",
  conflict_action_rewrite: "Termin aus Hermes neu schreiben",
  conflictsEmpty: "Keine offenen Konflikte.",
  conflictsHint: "Wähle für jede Abweichung, was behalten werden soll.",
  conflictsTitle: "Konflikte",
  copied: "Kopiert",
  copyFailed: "Kopieren fehlgeschlagen",
  copySummary: "Zusammenfassung kopieren",
  copySummaryHint: "Textzusammenfassung von Summen und bevorstehenden Zahlungen kopieren",
  countCol: "Anzahl",
  create: "Erstellen",
  currencyShare: "Währungsanteile",
  daysShort: "Tage",
  edit: "Bearbeiten",
  editHint: "Betrag, Zeitplan und Erinnerungen.",
  editTitle: "Abonnement bearbeiten",
  empty: "Hier ist nichts",
  emptyHint: "Nichts passt zu diesem Filter.",
  emptyHorizonHint: "Keine Zahlungen in diesem Zeitraum – versuche einen längeren Zeitraum.",
  emptyMonthHint: "Keine Zahlungen in diesem Monat.",
  errorTitle: "Abonnements konnten nicht geladen werden",
  fieldAmount: "Betrag",
  fieldCategory: "Kategorie",
  fieldCurrency: "Währung",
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
    currency: "Währung",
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
  google_authPending: "Warten auf Google-Autorisierung…",
  google_cancelAuth: "Autorisierung abbrechen",
  google_client: "OAuth-Client",
  google_clientId: "Client-ID",
  google_clientMissing: "Erstelle einen Desktop-OAuth-Client in Google Cloud und füge hier dessen JSON ein.",
  google_clientPlaceholder: "Heruntergeladenes OAuth-Client-JSON einfügen",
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
  google_importGate: "Vorhandene Termine prüfen",
  google_importGateHint: "Vorhandene Kalendertermine müssen vor der ersten Synchronisierung importiert oder übersprungen werden.",
  google_lastSync: "Letzte Synchronisierung",
  google_links: "Google Cloud-Links",
  google_neverSynced: "Nie synchronisiert",
  google_openAudience: "Testnutzer",
  google_openAuth: "Autorisierungsseite öffnen",
  google_openCredentials: "Anmeldedaten",
  google_openDocs: "OAuth-Dokumentation",
  google_openLibrary: "Calendar API aktivieren",
  google_saveClient: "OAuth-Client speichern",
  google_saveToken: "Token speichern",
  google_scopes: "Erteilte Bereiche",
  google_startAuth: "Mit Google autorisieren",
  google_status: "Google Calendar",
  google_statusHint: "Optionale Kalenderintegration",
  google_stepAuth: "3. Autorisieren: Google-Link öffnen und bei Bedarf den Code einfügen",
  google_stepClient: "1. Desktop-OAuth-Client in Google Cloud erstellen und JSON einfügen",
  google_stepToken: "Oder vorhandene google_token.json einfügen",
  google_submitCode: "Code absenden",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Noch kein Token",
  google_tokenPlaceholder: "google_token.json oder dessen Inhalt einfügen",
  google_tokenReady: "Token gespeichert",
  importAction: "Aktion",
  importAction_create: "Erstellen",
  importAction_link: "Verknüpfen",
  importAction_skip: "Überspringen",
  importApply: "Ausgewählte importieren",
  importConfidence_high: "Hohe Sicherheit",
  importConfidence_low: "Geringe Sicherheit",
  importConfidence_medium: "Mittlere Sicherheit",
  importDone: "{count} Einträge importiert",
  importDuplicate: "Duplikat",
  importEmpty: "Keine Kalendertermine zum Importieren gefunden.",
  importHint: "Wähle aus, welche Kalendertermine in Abonnements umgewandelt werden sollen.",
  importIncludeUnmarked: "Unmarkierte Termine einschließen",
  importMatched: "Passt zu vorhandenem Eintrag",
  importOpen: "Aus Kalender importieren",
  importSkip: "Import überspringen",
  importSource_managed: "Hermes",
  importSource_unmarked: "Unmarkiert",
  importTitle: "Aus Kalender importieren",
  insights: "Einblicke",
  insightsHint: "annualisierte Kosten und Währungsmix",
  keepLocal: "Hermes behalten",
  keepRemote: "Kalender behalten",
  labels: {
    today: "heute",
    tomorrow: "morgen",
    days_overdue: {
      one: "{count} Tag überfällig",
      other: "{count} Tage überfällig",
      few: "{count} Tage überfällig",
      many: "{count} Tage überfällig"
    },
    days_in: {
      one: "in {count} Tag",
      other: "in {count} Tagen",
      few: "in {count} Tagen",
      many: "in {count} Tagen"
    }
  },
  markPaid: "Als bezahlt markieren",
  markWholeMonth: "Ganzen Monat als bezahlt markieren",
  markedPaid: "Als bezahlt markiert",
  markedWhole: "Ganzer Monat als bezahlt markiert",
  monthCol: "Monat",
  monthHint: "ausgewählter Monat",
  monthTable: "Monate",
  monthTableHint: "im Voraus bezahlt vs. geplant",
  monthTotal: "Monatssumme",
  nameHint: "Netflix",
  nextCharge: "Nächste Zahlung",
  noNextCharge: "keine nächste Zahlung",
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
  policy_conflictHint: "Was tun, wenn beide Seiten dasselbe Feld geändert haben",
  policy_local: "Hermes gewinnt",
  policy_remote: "Kalender gewinnt",
  policy_syncDebounceMs: "Synchronisierungsverzögerung (ms)",
  policy_syncDebounceMsHint: "Verzögerung vor der Synchronisierung einer lokalen Änderung",
  policy_syncOnChange: "Bei Änderung synchronisieren",
  policy_syncOnChangeHint: "Lokale Änderungen automatisch in den Kalender übertragen",
  refresh: "Aktualisieren",
  reminderOnly: "nur Erinnerung",
  remove: "Entfernen",
  removeTitle: "Abonnement entfernen?",
  removed: "Abonnement entfernt",
  retry: "Erneut versuchen",
  save: "Speichern",
  saved: "Gespeichert",
  saving: "Wird gespeichert…",
  search: "Abonnements durchsuchen",
  settings_auto: "Automatisch (aus Sprache)",
  settings_baseCurrency: "Basiswährung",
  settings_baseCurrencyHint: "Wird für kombinierte umgerechnete Summen verwendet",
  settings_chatButton: "Schaltfläche im Eingabefeld anzeigen",
  settings_clearRates: "Kurscache leeren",
  settings_convert: "Summen umrechnen",
  settings_convertHint: "Eine kombinierte Summe in der Basiswährung anzeigen",
  settings_dataPath: "Plugin-Datenordner",
  settings_defaultTab: "Standard-Tab",
  settings_export: "Daten exportieren",
  settings_exportHint: "Abonnements als JSON, CSV oder ICS herunterladen",
  settings_horizonDays: "Vorschauzeitraum",
  settings_paths: "Pfade",
  settings_rates: "Wechselkurse",
  settings_ratesCleared: "Kurscache geleert",
  settings_ratesHint: "12 Stunden lang zwischengespeichert von open.er-api.com",
  settings_remindDays: "Standard-Erinnerungstage",
  settings_remindDaysHint: "Wird für neue Abonnements verwendet",
  settings_saveFailed: "Einstellungen konnten nicht gespeichert werden",
  settings_saved: "Gespeichert",
  settings_saving: "Wird gespeichert…",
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
  syncDeleted: "Gelöscht",
  syncDone: "Synchronisierung abgeschlossen",
  syncHint: "Lokale Änderungen übertragen und Kalenderänderungen abrufen",
  syncPhase: "Phase",
  syncPulled: "Abgerufen",
  syncRunning: "Synchronisierung läuft…",
  syncStarted: "Kalendersynchronisierung gestartet",
  syncTitle: "Kalendersynchronisierung",
  syncUpdated: "Aktualisiert",
  tabAll: "Alle Abonnements",
  tabMonth: "Monat",
  tabOverview: "Übersicht",
  tabUpcoming: "Bevorstehend",
  tabYear: "Jahr",
  thisMonthHint: "aktueller Monat",
  timeline: "Zahlungen nach Monat",
  timelineHint: "nächste 12 Monate, grün = im Voraus bezahlt",
  top: "Teuerste pro Jahr",
  topHint: "Top 5 nach Jahreskosten",
  totalCol: "Gesamt",
  totalShort: "Gesamt",
  unfreeze: "Auftauen",
  unfrozenDone: "Abonnement ist wieder aktiv",
  unmarkPaid: "Bezahlt-Markierung entfernen",
  unmarkWholeMonth: "Ganzen Monat zurücksetzen",
  unmarkedPaid: "Bezahlt-Markierung entfernt",
  unmarkedWhole: "Monatsmarkierungen entfernt",
  upcoming: "Bevorstehende Zahlungen",
  updated: "aktualisiert",
  welcomeBody: "Füge dein erstes Abonnement hinzu oder verbinde einen Kalender in den Einstellungen.",
  welcomeTitle: "Willkommen bei Abonnements",
  yearAllHint: "wiederkehrend + einmalig über 12 Monate",
  nav: {
    subscriptions: "Abonnements"
  },
  palette: {
    open: "Abonnements: Seite öffnen",
    month: "Abonnements: diesen Monat",
    upcoming: "Abonnements: bevorstehende Zahlungen",
    year: "Abonnements: Jahr und Diagramme",
    sync: "Abonnements: Kalender synchronisieren",
    settings: "Abonnements: Einstellungen",
    calendar: "Abonnements: Kalender"
  },
  composer: {
    subscriptions: "Abonnements"
  },
  openPage: "Abonnements öffnen",
  openPageTip: "Die Seite „Abonnements“ öffnen",
  filterAll: "Alle",
  filterRecurring: "Wiederkehrend",
  filterOneOff: "Einmalig",
  filterPaid: "Bezahlt",
  filterFrozen: "Eingefroren",
  sortDate: "Nächste Zahlung",
  sortYear: "Jahreskosten",
  sortAmount: "Betrag",
  sortName: "Name",
  ratesIncomplete: "Einige Währungen konnten nicht umgerechnet werden — es werden Summen pro Währung angezeigt.",
  settings_general: "Allgemein",
  settings_calendars: "Kalender",
  settings_data: "Daten",
  settings_about: "Über",
  moreActions: "Weitere Aktionen",
  tabCalendar: "Kalender",
  notify_test_message: "Testbenachrichtigung von Hermes Subscriptions.",
  settings_notifications: "Benachrichtigungen",
  telegram_title: "Gateway-Benachrichtigungen",
  telegram_statusHint: "Täglich anstehende Belastungen prüfen und an Telegram senden",
  telegram_enabled: "Erinnerungen aktivieren",
  telegram_enabledHint: "Führt eine geplante Hermes-Cron-Prüfung ohne LLM-Tokens aus",
  telegram_disabled: "Aus",
  telegram_active: "Aktiv",
  telegram_unavailableHint: "Hermes cron ist nicht verfügbar, daher können hier keine Telegram-Erinnerungen geplant werden.",
  telegram_time: "Sendezeit",
  telegram_timeHint: "Ortszeit in der Hermes-Zeitzone (HH:MM)",
  telegram_target: "Ziel-Chat",
  telegram_targetHint: "Verwendet das Hermes-Gateway",
  telegram_homeChannel: "Telegram-Home-Channel",
  telegram_sendTest: "Testnachricht senden",
  telegram_testing: "Wird gesendet…",
  telegram_testSent: "Testnachricht gesendet",
  telegram_lastRun: "Letzter Lauf",
  telegram_nextRun: "Nächster Lauf",
  telegram_never: "Nie",
  telegram_todayCount: "Heute fällige Erinnerungen: {count}",
  telegram_reminderHint: "Nutzt die Erinnerungstage und den Belastungstag jeder Subscription; bezahlte und eingefrorene Abos werden übersprungen.",
  historyTitle: "Vergangene Monate",
  historyHint: "Abbuchungen der letzten 12 Monate",
  telegram_previewTitle: "Heutige Übersicht",
  telegram_previewEmpty: "Heute ist nichts fällig.",
  settings_import: "Datei importieren",
  settings_importHint: "Abonnements aus einer exportierten JSON- oder CSV-Datei zusammenführen oder wiederherstellen",
  settings_importMerge: "Zusammenführen",
  settings_importReplace: "Ersetzen",
  settings_importReplaceHint: "Ersetzen entfernt alle aktuellen Abonnements, nachdem eine Sicherung gespeichert wurde.",
  settings_importPreview: "{count} Einträge bereit: {created} neu, {updated} aktualisiert",
  settings_importErrors: "{count} Einträge mit Fehlern",
  settings_importApply: "Import anwenden",
  settings_importDone: "Import angewendet",
  settings_importBackup: "Sicherung gespeichert als {name}",
  settings_budgets: "Budgets",
  settings_monthlyBudget: "Monatsbudget",
  settings_monthlyBudgetHint: "Basiswährung; 0 deaktiviert",
  settings_yearlyBudget: "Jahresbudget",
  settings_categoryBudgets: "Kategoriebudgets",
  settings_categoryBudgetsHint: "Eine pro Zeile: Kategorie=Betrag (monatlich)",
  budgetRemaining: "Verbleibend: {amount}",
  budgetExceeded: "Überschritten um {amount}",
  forecastTitle: "Nächste 12 Monate",
  forecastAverage: "Durchschnitt: {amount}",
  priceChangesTitle: "Preisänderungen",
  priceChangesHint: "Letzte Preisaktualisierungen",
  telegram_schedule: "Zeitplan",
  telegram_scheduleDaily: "Täglich",
  telegram_scheduleWeekly: "Wöchentlich",
  telegram_weekday: "Wochentag",
  telegram_remindOnDay: "Am Abbuchungstag erinnern",
  telegram_remindOnDayHint: "Erinnerung am Abbuchungsdatum einschließen",
  settings_backups: "Sicherungen",
  settings_backupsHint: "Automatische Kopien vor einem Ersetzen-Import",
  settings_backupsEmpty: "Noch keine Sicherungen.",
  settings_restoredDone: "Wiederhergestellt",
  restore: "Wiederherstellen",
  trashTitle: "Kürzlich gelöscht",
  trashHint: "Gelöschte Abonnements können hier wiederhergestellt werden",
  trashEmpty: "Keine gelöschten Abonnements.",
  bulkSelected: "{count} ausgewählt",
  bulkCategory: "Kategorie setzen",
  bulkClear: "Leeren",
  bulkDeleteTitle: "Ausgewählte Abonnements entfernen?",
  selectAll: "Alle auswählen",
  selectRow: "{name} auswählen"
};

// locales/en.json
var en_default = {
  meta: {
    name: "Subscriptions"
  },
  errors: {
    bad_request: "The request was invalid.",
    subscription_not_found: "No subscription matches “{query}”.",
    not_found: "Not found.",
    validation_error: "Check the “{field}” field.",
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
    unknown: "Something went wrong.",
    invalid_time: "Time “{value}” is invalid. Use HH:MM between 00:00 and 23:59.",
    invalid_target: "“{value}” is not a valid delivery target. Choose “telegram” or a platform target such as “telegram:<chat_id>”.",
    telegram_unavailable: "Telegram notifications are unavailable in this Hermes install.",
    telegram_failed: "Could not send or schedule Telegram notifications.",
    subscription_exists: "Subscription “{name}” already exists.",
    subscription_ambiguous: "Several subscriptions match “{query}”: {names}. Use the full name or id.",
    storage_error: "Could not read or write plugin data. Check disk space, permissions and the data folder.",
    import_invalid_json: "The import file is not valid JSON.",
    import_invalid_csv: "The import file is not a valid CSV with a “name” column.",
    import_too_large: "The import file is too large ({actual} characters; limit {limit}).",
    import_too_many: "The import has too many entries ({count}; limit {limit}).",
    import_invalid_shape: "The import JSON must be a list of subscriptions or an object with a “subscriptions” list.",
    google_auth_cancelled: "Google authorisation was cancelled or timed out."
  },
  warnings: {
    missing_amount: "“{name}” has no amount.",
    reminder_unsupported: "Some reminder days cannot be stored in Google Calendar for “{name}”.",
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
    summary: "Subscriptions · {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
    not_configured: "No subscriptions yet.",
    status_ok: "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
    status_sync: "Sync: {phase}{detail}",
    upcoming_header: "Upcoming charges",
    month_header: "Charges for {month}",
    year_line: "This year (recurring): {total}",
    rate_line: "Rate: {date} · {base} ({source})",
    empty: "No subscriptions matched.",
    more: "+{count} more",
    lang_set: "Chat language set to {locale}.",
    lang_unsupported: "{locale} is not a supported language.",
    search_header: "Matches",
    sync_started: "Calendar sync started.",
    sync_none: "No calendar is connected.",
    conflicts: "Open conflicts: {count}",
    added: "Added {name} — {amount} ({period}).",
    updated: "Updated {name} — {amount} ({period}).",
    deleted: "Deleted {name}.",
    not_found: "No subscription matches “{query}”.",
    ambiguous: "Several subscriptions match “{query}”: {names}. Use the full name or id.",
    exists: "Subscription “{name}” already exists.",
    list_header: "Subscriptions ({count}):",
    paid_set: "{name} is marked paid for {month}.",
    unpaid_set: "{name} is marked unpaid for {month}.",
    frozen_set: "{name} is frozen.",
    unfrozen_set: "{name} is unfrozen.",
    edit_hint: "Nothing to change. Use field=value, e.g. amount=20 currency=USD period=monthly day=15.",
    help: "Commands:\n• list — all subscriptions\n• add <name> [amount] [currency] [period] [day] — add a subscription\n• edit <name> field=value — change fields\n• delete <name> — remove a subscription\n• paid|unpaid <name> [YYYY-MM] — mark a month paid\n• freeze|unfreeze <name> [note=...] — pause or resume\n• status — counts, calendar and sync state\n• upcoming [days] — upcoming charges\n• month [YYYY-MM] — charges for a month\n• sync — start calendar sync\n• lang <code> — set chat reply language\n• <text> — search subscriptions",
    paid_bulk_set: "{count} subscriptions marked paid for {month}.",
    unpaid_bulk_set: "{count} subscriptions marked unpaid for {month}."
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
  appLoading: "Loading…",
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
  categoryHint: "optional: software, entertainment…",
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
  emptyHorizonHint: "No charges in this horizon — try a longer range.",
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
  google_authPending: "Waiting for Google authorisation…",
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
  saving: "Saving…",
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
  settings_exportHint: "Download subscriptions as JSON, CSV or ICS",
  settings_horizonDays: "Upcoming horizon",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving…",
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
  syncRunning: "Sync is running…",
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
    settings: "Subscriptions: settings",
    calendar: "Subscriptions: calendar"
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
  ratesIncomplete: "Some currencies could not be converted — per-currency totals are shown instead.",
  settings_general: "General",
  settings_calendars: "Calendars",
  settings_data: "Data",
  settings_about: "About",
  moreActions: "More actions",
  tabCalendar: "Calendar",
  notify_test_message: "Test notification from Hermes Subscriptions.",
  settings_notifications: "Notifications",
  telegram_title: "Gateway notifications",
  telegram_statusHint: "Check upcoming charges every day and send them to Telegram",
  telegram_enabled: "Enable reminders",
  telegram_enabledHint: "Runs a scheduled Hermes cron check with no LLM tokens",
  telegram_disabled: "Off",
  telegram_active: "Active",
  telegram_unavailableHint: "Hermes cron is unavailable, so Telegram reminders cannot be scheduled here.",
  telegram_time: "Send time",
  telegram_timeHint: "Local time in the Hermes timezone (HH:MM)",
  telegram_target: "Delivery chat",
  telegram_targetHint: "Uses the Hermes gateway",
  telegram_homeChannel: "Telegram home channel",
  telegram_sendTest: "Send test message",
  telegram_testing: "Sending…",
  telegram_testSent: "Test message sent",
  telegram_lastRun: "Last run",
  telegram_nextRun: "Next run",
  telegram_never: "Never",
  telegram_todayCount: "Reminders due today: {count}",
  telegram_reminderHint: "Uses each subscription’s reminder days and the charge day; paid and frozen subscriptions are skipped.",
  historyTitle: "Past months",
  historyHint: "Charges from the last 12 months",
  telegram_previewTitle: "Today's digest",
  telegram_previewEmpty: "Nothing due today.",
  settings_import: "Import file",
  settings_importHint: "Merge or restore subscriptions from an exported JSON or CSV file",
  settings_importMerge: "Merge",
  settings_importReplace: "Replace",
  settings_importReplaceHint: "Replacing removes all current subscriptions after saving a backup.",
  settings_importPreview: "{count} entries ready: {created} new, {updated} updated",
  settings_importErrors: "{count} entries have errors",
  settings_importApply: "Apply import",
  settings_importDone: "Import applied",
  settings_importBackup: "Backup saved as {name}",
  settings_budgets: "Budgets",
  settings_monthlyBudget: "Monthly budget",
  settings_monthlyBudgetHint: "Base currency; 0 disables",
  settings_yearlyBudget: "Yearly budget",
  settings_categoryBudgets: "Category budgets",
  settings_categoryBudgetsHint: "One per line: Category=Amount (monthly)",
  budgetRemaining: "Remaining: {amount}",
  budgetExceeded: "Over budget by {amount}",
  forecastTitle: "Next 12 months",
  forecastAverage: "Average: {amount}",
  priceChangesTitle: "Price changes",
  priceChangesHint: "Recent subscription price updates",
  telegram_schedule: "Schedule",
  telegram_scheduleDaily: "Daily",
  telegram_scheduleWeekly: "Weekly",
  telegram_weekday: "Day of week",
  telegram_remindOnDay: "Remind on the charge day",
  telegram_remindOnDayHint: "Include a reminder on the charge date itself",
  settings_backups: "Backups",
  settings_backupsHint: "Automatic copies created before a replace import",
  settings_backupsEmpty: "No backups yet.",
  settings_restoredDone: "Restored",
  restore: "Restore",
  trashTitle: "Recently deleted",
  trashHint: "Deleted subscriptions can be restored here",
  trashEmpty: "No deleted subscriptions.",
  bulkSelected: "{count} selected",
  bulkCategory: "Set category",
  bulkClear: "Clear",
  bulkDeleteTitle: "Remove selected subscriptions?",
  selectAll: "Select all",
  selectRow: "Select {name}"
};

// locales/es.json
var es_default = {
  meta: {
    name: "Suscripciones"
  },
  errors: {
    bad_request: "La solicitud no es válida.",
    subscription_not_found: "No se encontró ninguna suscripción «{query}».",
    not_found: "No encontrado.",
    validation_error: "Revisa el campo «{field}».",
    invalid_name: "Se requiere un nombre de suscripción.",
    invalid_amount: "El importe debe ser un número no negativo.",
    invalid_currency: "La moneda debe ser un código ISO de 3 letras.",
    invalid_period: "Elige un periodo compatible.",
    invalid_day: "El día del mes debe estar entre 1 y 31.",
    invalid_month: "El mes debe estar entre 1 y 12.",
    invalid_weekday: "El día de la semana debe estar entre lunes y domingo.",
    invalid_date: "La fecha debe ser una fecha válida con formato YYYY-MM-DD.",
    invalid_remind_days: "Los días de aviso deben ser números enteros entre 0 y 30.",
    storage_corrupt: "No se pudieron leer los datos almacenados.",
    fx_unavailable: "Los tipos de cambio no están disponibles en este momento.",
    google_not_configured: "Google Calendar no está conectado.",
    google_no_client: "Faltan las credenciales del cliente OAuth de Google.",
    google_needs_auth: "Se requiere autorización de Google.",
    google_auth_expired: "La autorización de Google ha caducado. Vuelve a conectar el calendario.",
    google_auth_failed: "La autorización de Google falló.",
    google_bad_client: "Ese no es un JSON de cliente OAuth de Google válido.",
    google_bad_token: "Ese no es un JSON de token de Google válido.",
    google_token_missing_client: "El token necesita el id y el secreto del cliente OAuth correspondiente.",
    google_scope_missing: "Falta el permiso de Google Calendar. Vuelve a conectar el calendario.",
    google_rate_limited: "Google nos pidió que redujéramos la velocidad. Inténtalo de nuevo en breve.",
    google_unavailable: "Google Calendar no está disponible en este momento.",
    google_bad_response: "Google devolvió una respuesta inesperada.",
    calendar_not_found: "No se encontró ese calendario.",
    calendar_no_access: "Sin acceso al calendario seleccionado.",
    event_not_found: "No se encontró ese evento del calendario.",
    sync_in_progress: "Ya hay una sincronización en curso.",
    sync_cancelled: "Se canceló la sincronización.",
    import_review_required: "Revisa los eventos existentes del calendario antes de sincronizar.",
    conflict_not_found: "Ese conflicto ya no existe.",
    conflict_stale: "El conflicto cambió desde que se cargó. Revisa los valores actualizados.",
    network_error: "No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.",
    response_too_large: "La respuesta era demasiado grande.",
    unknown: "Algo salió mal.",
    invalid_time: "La hora «{value}» no es válida. Usa HH:MM entre 00:00 y 23:59.",
    invalid_target: "«{value}» no es un destino válido. Elige «telegram» o un destino como «telegram:<chat_id>».",
    telegram_unavailable: "Las notificaciones de Telegram no están disponibles en esta instalación de Hermes.",
    telegram_failed: "No se pudieron enviar o programar las notificaciones de Telegram.",
    subscription_exists: "La suscripción «{name}» ya existe.",
    subscription_ambiguous: "Varias suscripciones coinciden con «{query}»: {names}. Usa el nombre completo o el id.",
    storage_error: "No se pudieron leer o guardar los datos del plugin. Comprueba el espacio en disco, los permisos y la carpeta de datos.",
    import_invalid_json: "El archivo de importación no es un JSON válido.",
    import_invalid_csv: "El archivo de importación no es un CSV válido con una columna «name».",
    import_too_large: "El archivo de importación es demasiado grande ({actual} caracteres; límite {limit}).",
    import_too_many: "La importación tiene demasiadas entradas ({count}; límite {limit}).",
    import_invalid_shape: "El JSON de importación debe ser una lista de suscripciones o un objeto con una lista «subscriptions».",
    google_auth_cancelled: "La autorización de Google se canceló o agotó el tiempo de espera."
  },
  warnings: {
    missing_amount: "“{name}” no tiene importe.",
    reminder_unsupported: "Algunos días de recordatorio no se pueden guardar en Google Calendar para «{name}».",
    duplicate_event: "Evento de calendario duplicado ignorado ({subscriptionId})."
  },
  periods: {
    monthly: "mensual",
    quarterly: "trimestral",
    yearly: "anual",
    weekly: "semanal",
    once: "único"
  },
  periods_short: {
    monthly: "mes",
    quarterly: "trim",
    yearly: "año",
    weekly: "sem",
    once: "único"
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
    summary: "Suscripciones · {date}\nEste mes: {month_total}\nEste año (recurrentes): {year_total}",
    not_configured: "Aún no hay suscripciones.",
    status_ok: "Suscripciones: {count}\nCongeladas: {frozen}\nCalendario: {calendar}\nÚltima sincronización: {last_sync}",
    status_sync: "Sincronización: {phase}{detail}",
    upcoming_header: "Próximos cargos",
    month_header: "Cargos de {month}",
    year_line: "Este año (recurrentes): {total}",
    rate_line: "Tipo de cambio: {date} · {base} ({source})",
    empty: "No hay suscripciones que coincidan.",
    more: "+{count} más",
    lang_set: "Idioma del chat establecido en {locale}.",
    lang_unsupported: "{locale} no es un idioma compatible.",
    search_header: "Coincidencias",
    sync_started: "Sincronización del calendario iniciada.",
    sync_none: "No hay ningún calendario conectado.",
    conflicts: "Conflictos abiertos: {count}",
    added: "Añadida {name} — {amount} ({period}).",
    updated: "Actualizada {name} — {amount} ({period}).",
    deleted: "Eliminada {name}.",
    not_found: "Ninguna suscripción coincide con «{query}».",
    ambiguous: "Varias suscripciones coinciden con «{query}»: {names}. Usa el nombre completo o el id.",
    exists: "La suscripción «{name}» ya existe.",
    list_header: "Suscripciones ({count}):",
    paid_set: "{name} está marcada como pagada para {month}.",
    unpaid_set: "{name} ya no está marcada como pagada para {month}.",
    frozen_set: "{name} está congelada.",
    unfrozen_set: "{name} está descongelada.",
    edit_hint: "Nada que cambiar. Usa field=value, por ejemplo amount=20 currency=USD period=monthly day=15.",
    help: "Comandos:\n• list — todas las suscripciones\n• add <nombre> [importe] [moneda] [periodo] [día] — añadir una suscripción\n• edit <nombre> field=value — cambiar campos\n• delete <nombre> — eliminar una suscripción\n• paid|unpaid <nombre> [AAAA-MM] — marcar un mes como pagado\n• freeze|unfreeze <nombre> [note=...] — pausar o reanudar\n• status — recuento, calendario y estado de sincronización\n• upcoming [días] — próximos cargos\n• month [AAAA-MM] — cargos de un mes\n• sync — iniciar la sincronización del calendario\n• lang <código> — idioma de las respuestas del chat\n• <texto> — buscar suscripciones",
    paid_bulk_set: "{count} suscripciones marcadas como pagadas para {month}.",
    unpaid_bulk_set: "{count} suscripciones marcadas como no pagadas para {month}."
  },
  about_dataPath: "Carpeta de datos",
  about_diagnosticsHint: "Diagnóstico (sin secretos)",
  about_license: "Licencia",
  about_openRepository: "Abrir repositorio",
  about_outbound: "Hosts de salida",
  about_outboundHosts: "open.er-api.com (tipos de cambio), API de Google Calendar (solo después de conectarte)",
  about_repository: "Repositorio",
  about_version: "Versión",
  add: "Añadir suscripción",
  addTitle: "Nueva suscripción",
  added: "Suscripción añadida",
  allSubs: "Todas las suscripciones",
  appLoading: "Cargando…",
  autoSync_6h: "Cada 6 horas",
  autoSync_daily: "Diario",
  autoSync_off: "Desactivado",
  autoSync_weekly: "Semanal",
  backToOverview: "Volver al resumen",
  calendar_create: "Crear un calendario",
  calendar_createHint: "Un calendario dedicado mantiene los eventos de suscripciones separados (zona horaria {timeZone}).",
  calendar_createPlaceholder: "Suscripciones",
  calendar_none: "Aún no hay calendario seleccionado",
  calendar_select: "Usar este calendario",
  calendar_selected: "Seleccionado",
  calendar_switchLeave: "Dejar los eventos antiguos",
  calendar_switchMove: "Mover los eventos de Hermes",
  calendar_switchPrompt: "¿Dónde deben ir los eventos de Hermes?",
  calendar_title: "Calendario",
  cancel: "Cancelar",
  categoryHint: "opcional: software, ocio…",
  clickMonth: "haz clic en una barra para ver detalles",
  close: "Cerrar",
  conflictApply: "Aplicar",
  conflictDestructiveConfirm: "Esto cambia datos locales o remotos. ¿Continuar?",
  conflictDestructiveTitle: "Confirmar resolución",
  conflictKind_field_conflict: "Conflicto de campo",
  conflictKind_local_deleted_remote_changed: "Eliminado localmente, cambiado en el calendario",
  conflictKind_orphan_event: "Evento en el calendario sin suscripción",
  conflictKind_remote_deleted: "Eliminado en el calendario",
  conflictKind_unparseable_event: "Evento de calendario ilegible",
  conflictLocal: "Hermes",
  conflictRemote: "Calendario",
  conflictStaleNotice: "El conflicto cambió desde que se cargó. Revisa los valores actualizados.",
  conflict_action_apply: "Aplicar",
  conflict_action_delete_local: "Eliminar suscripción local",
  conflict_action_delete_remote: "Eliminar evento del calendario",
  conflict_action_ignore: "Ignorar evento",
  conflict_action_import: "Importar como suscripción",
  conflict_action_recreate: "Recrear evento del calendario",
  conflict_action_restore: "Restaurar suscripción",
  conflict_action_rewrite: "Reescribir evento desde Hermes",
  conflictsEmpty: "No hay conflictos abiertos.",
  conflictsHint: "Elige qué conservar para cada diferencia.",
  conflictsTitle: "Conflictos",
  copied: "Copiado",
  copyFailed: "No se pudo copiar",
  copySummary: "Copiar resumen",
  copySummaryHint: "Copia un resumen de texto de los totales y próximos cargos",
  countCol: "Cantidad",
  create: "Crear",
  currencyShare: "Distribución por moneda",
  daysShort: "días",
  edit: "Editar",
  editHint: "Importe, programación y recordatorios.",
  editTitle: "Editar suscripción",
  empty: "Aquí no hay nada",
  emptyHint: "Nada coincide con este filtro.",
  emptyHorizonHint: "No hay cargos en este horizonte; prueba un rango más amplio.",
  emptyMonthHint: "No hay cargos en este mes.",
  errorTitle: "No se pudieron cargar las suscripciones",
  fieldAmount: "Importe",
  fieldCategory: "Categoría",
  fieldCurrency: "Moneda",
  fieldDate: "Fecha (YYYY-MM-DD)",
  fieldDay: "Día de cargo",
  fieldFrozen: "Congelada",
  fieldFrozenHint: "permanece en la lista pero se excluye de los totales y del calendario",
  fieldMonth: "Mes",
  fieldName: "Nombre",
  fieldNote: "Nota",
  fieldPeriod: "Periodo",
  fieldRemind: "Avisarme antes (días)",
  fieldWeekday: "Día de la semana",
  fields: {
    amount: "Importe",
    currency: "Moneda",
    date: "Fecha",
    day: "Día",
    month: "Mes",
    name: "Nombre",
    note: "Nota",
    period: "Periodo",
    remind_days: "Recordatorios",
    weekday: "Día de la semana"
  },
  freeze: "Congelar",
  frozenBadge: "congelada",
  frozenDone: "Suscripción congelada",
  frozenHint: "Excluida de los totales, próximos cargos y el calendario",
  frozenPanel: "Suscripciones congeladas",
  frozenSince: "Congelada desde",
  googleState_error: "Error",
  googleState_expired: "Autorización caducada",
  googleState_needs_auth: "Autorización necesaria",
  googleState_no_client: "Se necesita cliente OAuth",
  googleState_not_configured: "No conectado",
  googleState_ready: "Conectado",
  google_authDone: "Autorización completada",
  google_authPending: "Esperando la autorización de Google…",
  google_cancelAuth: "Cancelar autorización",
  google_client: "Cliente OAuth",
  google_clientId: "ID de cliente",
  google_clientMissing: "Crea un cliente OAuth de escritorio en Google Cloud y pega su JSON aquí.",
  google_clientPlaceholder: "Pega el JSON del cliente OAuth descargado",
  google_clientReady: "Cliente OAuth guardado",
  google_codePlaceholder: "Código de autorización o URL de redirección",
  google_connected: "Conectado",
  google_disconnect: "Desconectar calendario",
  google_disconnectConfirm: "¿Desconectar Google Calendar de este plugin?",
  google_disconnectHint: "Las suscripciones locales se conservan; el calendario deja de sincronizarse.",
  google_disconnectRemoveEvents: "Eliminar eventos creados por Hermes",
  google_disconnectRevoke: "Revocar el token de Google",
  google_disconnectTitle: "Desconectar calendario",
  google_disconnected: "Calendario desconectado",
  google_disconnectedState: "No conectado",
  google_importGate: "Revisar eventos existentes",
  google_importGateHint: "Los eventos existentes del calendario deben importarse u omitirse antes de la primera sincronización.",
  google_lastSync: "Última sincronización",
  google_links: "Enlaces de Google Cloud",
  google_neverSynced: "Nunca sincronizado",
  google_openAudience: "Usuarios de prueba",
  google_openAuth: "Abrir página de autorización",
  google_openCredentials: "Credenciales",
  google_openDocs: "Documentación de OAuth",
  google_openLibrary: "Habilitar Calendar API",
  google_saveClient: "Guardar cliente OAuth",
  google_saveToken: "Guardar token",
  google_scopes: "Permisos concedidos",
  google_startAuth: "Autorizar con Google",
  google_status: "Google Calendar",
  google_statusHint: "Integración de calendario opcional",
  google_stepAuth: "3. Autoriza: abre el enlace de Google y pega el código si es necesario",
  google_stepClient: "1. Crea un cliente OAuth de escritorio en Google Cloud y pega el JSON",
  google_stepToken: "O pega un google_token.json existente",
  google_submitCode: "Enviar código",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Aún no hay token",
  google_tokenPlaceholder: "Pega google_token.json o su contenido",
  google_tokenReady: "Token guardado",
  importAction: "Acción",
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
  importHint: "Elige qué eventos del calendario convertir en suscripciones.",
  importIncludeUnmarked: "Incluir eventos sin marcar",
  importMatched: "Coincide con uno existente",
  importOpen: "Importar del calendario",
  importSkip: "Omitir importación",
  importSource_managed: "Hermes",
  importSource_unmarked: "Sin marcar",
  importTitle: "Importar del calendario",
  insights: "Análisis",
  insightsHint: "costes anualizados y mezcla de monedas",
  keepLocal: "Conservar Hermes",
  keepRemote: "Conservar calendario",
  labels: {
    today: "hoy",
    tomorrow: "mañana",
    days_overdue: {
      one: "{count} día de retraso",
      other: "{count} días de retraso",
      few: "{count} días de retraso",
      many: "{count} días de retraso"
    },
    days_in: {
      one: "dentro de {count} día",
      other: "dentro de {count} días",
      few: "dentro de {count} días",
      many: "dentro de {count} días"
    }
  },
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
  nextCharge: "Próximo cargo",
  noNextCharge: "sin próximo cargo",
  other: "Otros",
  pageTitle: "Suscripciones",
  paid: "Pagado",
  paidBadge: "pagado",
  paidCol: "Pagado",
  passed: "pasado",
  perDay: "Por día",
  perMonth: "Por mes",
  perYear: "Por año",
  perYearTotal: "al año",
  planned: "Planificado",
  plannedCol: "Planificado",
  policy_ask: "Preguntarme",
  policy_autoSync: "Sincronización automática",
  policy_conflict: "Política de conflictos",
  policy_conflictHint: "Qué hacer cuando ambos lados cambiaron el mismo campo",
  policy_local: "Gana Hermes",
  policy_remote: "Gana el calendario",
  policy_syncDebounceMs: "Retardo de sincronización (ms)",
  policy_syncDebounceMsHint: "Retraso antes de sincronizar un cambio local",
  policy_syncOnChange: "Sincronizar al cambiar",
  policy_syncOnChangeHint: "Enviar automáticamente las ediciones locales al calendario",
  refresh: "Actualizar",
  reminderOnly: "solo recordatorio",
  remove: "Eliminar",
  removeTitle: "¿Eliminar suscripción?",
  removed: "Suscripción eliminada",
  retry: "Reintentar",
  save: "Guardar",
  saved: "Guardado",
  saving: "Guardando…",
  search: "Buscar suscripciones",
  settings_auto: "Automático (según el idioma)",
  settings_baseCurrency: "Moneda base",
  settings_baseCurrencyHint: "Se usa para los totales combinados convertidos",
  settings_chatButton: "Mostrar botón del compositor",
  settings_clearRates: "Borrar caché de tipos de cambio",
  settings_convert: "Convertir totales",
  settings_convertHint: "Mostrar un total combinado en la moneda base",
  settings_dataPath: "Carpeta de datos del plugin",
  settings_defaultTab: "Pestaña predeterminada",
  settings_export: "Exportar datos",
  settings_exportHint: "Descargar suscripciones como JSON, CSV o ICS",
  settings_horizonDays: "Horizonte próximo",
  settings_paths: "Rutas",
  settings_rates: "Tipos de cambio",
  settings_ratesCleared: "Caché de tipos de cambio borrada",
  settings_ratesHint: "En caché durante 12 horas desde open.er-api.com",
  settings_remindDays: "Días de aviso predeterminados",
  settings_remindDaysHint: "Se usa para nuevas suscripciones",
  settings_saveFailed: "No se pudo guardar la configuración",
  settings_saved: "Guardado",
  settings_saving: "Guardando…",
  sortBy: "Ordenar por",
  statFrozen: "Congelado al año",
  statMonth: "Este mes",
  statOneOff: "Pagos únicos",
  statPaidAhead: "Pagado por adelantado",
  statPlanned: "Planificado",
  statRemaining: "Restante este mes",
  statYear: "Recurrente al año",
  statYearAll: "Total del año",
  statYearRecurring: "Recurrente al año",
  structure: "Estructura del gasto",
  structureHint: "coste anual por categoría",
  sync: "Sincronizar calendario",
  syncCancel: "Cancelar sincronización",
  syncCreated: "Creados",
  syncDeleted: "Eliminados",
  syncDone: "Sincronización finalizada",
  syncHint: "Enviar cambios locales y recibir ediciones del calendario",
  syncPhase: "Fase",
  syncPulled: "Recibidos",
  syncRunning: "Sincronización en curso…",
  syncStarted: "Sincronización del calendario iniciada",
  syncTitle: "Sincronización del calendario",
  syncUpdated: "Actualizados",
  tabAll: "Todas las suscripciones",
  tabMonth: "Mes",
  tabOverview: "Resumen",
  tabUpcoming: "Próximos",
  tabYear: "Año",
  thisMonthHint: "mes actual",
  timeline: "Pagos por mes",
  timelineHint: "próximos 12 meses, en verde lo pagado por adelantado",
  top: "Más caros al año",
  topHint: "5 principales por coste anual",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Descongelar",
  unfrozenDone: "La suscripción vuelve a estar activa",
  unmarkPaid: "Quitar marca de pagado",
  unmarkWholeMonth: "Quitar todo el mes",
  unmarkedPaid: "Marca de pagado eliminada",
  unmarkedWhole: "Marcas del mes eliminadas",
  upcoming: "Próximos cargos",
  updated: "actualizado",
  welcomeBody: "Añade tu primera suscripción o conecta un calendario en Configuración.",
  welcomeTitle: "Bienvenido a Suscripciones",
  yearAllHint: "recurrentes + pagos únicos en 12 meses",
  nav: {
    subscriptions: "Suscripciones"
  },
  palette: {
    open: "Suscripciones: abrir página",
    month: "Suscripciones: este mes",
    upcoming: "Suscripciones: próximos cargos",
    year: "Suscripciones: año y gráficos",
    sync: "Suscripciones: sincronizar calendario",
    settings: "Suscripciones: configuración",
    calendar: "Suscripciones: calendario"
  },
  composer: {
    subscriptions: "Suscripciones"
  },
  openPage: "Abrir suscripciones",
  openPageTip: "Abrir la página de Suscripciones",
  filterAll: "Todos",
  filterRecurring: "Recurrentes",
  filterOneOff: "Únicos",
  filterPaid: "Pagados",
  filterFrozen: "Congeladas",
  sortDate: "Próximo cargo",
  sortYear: "Coste anual",
  sortAmount: "Importe",
  sortName: "Nombre",
  ratesIncomplete: "No se pudieron convertir algunas monedas; se muestran los totales por moneda.",
  settings_general: "General",
  settings_calendars: "Calendarios",
  settings_data: "Datos",
  settings_about: "Acerca de",
  moreActions: "Más acciones",
  tabCalendar: "Calendario",
  notify_test_message: "Notificación de prueba de Hermes Subscriptions.",
  settings_notifications: "Notificaciones",
  telegram_title: "Notificaciones del gateway",
  telegram_statusHint: "Revisa cada día los próximos cargos y envíalos a Telegram",
  telegram_enabled: "Activar recordatorios",
  telegram_enabledHint: "Ejecuta una comprobación programada de Hermes cron sin tokens de LLM",
  telegram_disabled: "Desactivado",
  telegram_active: "Activo",
  telegram_unavailableHint: "Hermes cron no está disponible, así que no se pueden programar recordatorios de Telegram aquí.",
  telegram_time: "Hora de envío",
  telegram_timeHint: "Hora local en la zona horaria de Hermes (HH:MM)",
  telegram_target: "Chat de entrega",
  telegram_targetHint: "Usa el gateway de Hermes",
  telegram_homeChannel: "Canal principal de Telegram",
  telegram_sendTest: "Enviar mensaje de prueba",
  telegram_testing: "Enviando…",
  telegram_testSent: "Mensaje de prueba enviado",
  telegram_lastRun: "Última ejecución",
  telegram_nextRun: "Próxima ejecución",
  telegram_never: "Nunca",
  telegram_todayCount: "Recordatorios para hoy: {count}",
  telegram_reminderHint: "Usa los días de recordatorio de cada suscripción y el día del cargo; las suscripciones pagadas o congeladas se omiten.",
  historyTitle: "Meses pasados",
  historyHint: "Cargos de los últimos 12 meses",
  telegram_previewTitle: "Resumen de hoy",
  telegram_previewEmpty: "Nada pendiente hoy.",
  settings_import: "Importar archivo",
  settings_importHint: "Combinar o restaurar suscripciones desde un archivo JSON o CSV exportado",
  settings_importMerge: "Combinar",
  settings_importReplace: "Reemplazar",
  settings_importReplaceHint: "Reemplazar elimina todas las suscripciones actuales después de guardar una copia.",
  settings_importPreview: "{count} entradas listas: {created} nuevas, {updated} actualizadas",
  settings_importErrors: "{count} entradas con errores",
  settings_importApply: "Aplicar importación",
  settings_importDone: "Importación aplicada",
  settings_importBackup: "Copia de seguridad guardada como {name}",
  settings_budgets: "Presupuestos",
  settings_monthlyBudget: "Presupuesto mensual",
  settings_monthlyBudgetHint: "Moneda base; 0 desactiva",
  settings_yearlyBudget: "Presupuesto anual",
  settings_categoryBudgets: "Presupuestos por categoría",
  settings_categoryBudgetsHint: "Uno por línea: Categoría=Importe (mensual)",
  budgetRemaining: "Restante: {amount}",
  budgetExceeded: "Excedido por {amount}",
  forecastTitle: "Próximos 12 meses",
  forecastAverage: "Promedio: {amount}",
  priceChangesTitle: "Cambios de precio",
  priceChangesHint: "Últimas actualizaciones de precios",
  telegram_schedule: "Programación",
  telegram_scheduleDaily: "Diario",
  telegram_scheduleWeekly: "Semanal",
  telegram_weekday: "Día de la semana",
  telegram_remindOnDay: "Recordar el día del cargo",
  telegram_remindOnDayHint: "Incluir un recordatorio en la fecha del cargo",
  settings_backups: "Copias de seguridad",
  settings_backupsHint: "Copias automáticas creadas antes de una importación de reemplazo",
  settings_backupsEmpty: "Aún no hay copias de seguridad.",
  settings_restoredDone: "Restaurado",
  restore: "Restaurar",
  trashTitle: "Eliminados recientemente",
  trashHint: "Las suscripciones eliminadas se pueden restaurar aquí",
  trashEmpty: "No hay suscripciones eliminadas.",
  bulkSelected: "{count} seleccionados",
  bulkCategory: "Definir categoría",
  bulkClear: "Limpiar",
  bulkDeleteTitle: "¿Eliminar las suscripciones seleccionadas?",
  selectAll: "Seleccionar todo",
  selectRow: "Seleccionar {name}"
};

// locales/fr.json
var fr_default = {
  meta: {
    name: "Abonnements"
  },
  errors: {
    bad_request: "La requête n'est pas valide.",
    subscription_not_found: "Aucun abonnement ne correspond à « {query} ».",
    not_found: "Introuvable.",
    validation_error: "Vérifiez le champ « {field} ».",
    invalid_name: "Un nom d'abonnement est requis.",
    invalid_amount: "Le montant doit être un nombre positif ou nul.",
    invalid_currency: "La devise doit être un code ISO à 3 lettres.",
    invalid_period: "Choisissez une période prise en charge.",
    invalid_day: "Le jour du mois doit être compris entre 1 et 31.",
    invalid_month: "Le mois doit être compris entre 1 et 12.",
    invalid_weekday: "Le jour de la semaine doit être compris entre lundi et dimanche.",
    invalid_date: "La date doit être une date valide au format YYYY-MM-DD.",
    invalid_remind_days: "Les jours de rappel doivent être des nombres entiers compris entre 0 et 30.",
    storage_corrupt: "Impossible de lire les données enregistrées.",
    fx_unavailable: "Les taux de change sont indisponibles pour le moment.",
    google_not_configured: "Google Calendar n'est pas connecté.",
    google_no_client: "Les identifiants du client OAuth Google sont manquants.",
    google_needs_auth: "L'autorisation Google est requise.",
    google_auth_expired: "L'autorisation Google a expiré. Reconnectez le calendrier.",
    google_auth_failed: "L'autorisation Google a échoué.",
    google_bad_client: "Ce n'est pas un JSON de client OAuth Google valide.",
    google_bad_token: "Ce n'est pas un JSON de jeton Google valide.",
    google_token_missing_client: "Le jeton nécessite l'id et le secret du client OAuth correspondant.",
    google_scope_missing: "L'autorisation Google Calendar est manquante. Reconnectez le calendrier.",
    google_rate_limited: "Google nous a demandé de ralentir. Réessayez dans un instant.",
    google_unavailable: "Google Calendar est indisponible pour le moment.",
    google_bad_response: "Google a renvoyé une réponse inattendue.",
    calendar_not_found: "Ce calendrier est introuvable.",
    calendar_no_access: "Aucun accès au calendrier sélectionné.",
    event_not_found: "Cet événement du calendrier est introuvable.",
    sync_in_progress: "Une synchronisation est déjà en cours.",
    sync_cancelled: "La synchronisation a été annulée.",
    import_review_required: "Vérifiez les événements existants du calendrier avant de synchroniser.",
    conflict_not_found: "Ce conflit n'existe plus.",
    conflict_stale: "Le conflit a changé depuis son chargement. Vérifiez les valeurs mises à jour.",
    network_error: "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.",
    response_too_large: "La réponse était trop volumineuse.",
    unknown: "Une erreur s'est produite.",
    invalid_time: "L’heure « {value} » n’est pas valide. Utilisez HH:MM entre 00:00 et 23:59.",
    invalid_target: "« {value} » n’est pas une destination valide. Choisissez « telegram » ou une cible comme « telegram:<chat_id> ».",
    telegram_unavailable: "Les notifications Telegram ne sont pas disponibles dans cette installation de Hermes.",
    telegram_failed: "Impossible d’envoyer ou de planifier les notifications Telegram.",
    subscription_exists: "L’abonnement « {name} » existe déjà.",
    subscription_ambiguous: "Plusieurs abonnements correspondent à « {query} » : {names}. Utilisez le nom complet ou l’id.",
    storage_error: "Impossible de lire ou d’enregistrer les données du plugin. Vérifiez l’espace disque, les autorisations et le dossier de données.",
    import_invalid_json: "Le fichier d’import n’est pas un JSON valide.",
    import_invalid_csv: "Le fichier d’import n’est pas un CSV valide avec une colonne « name ».",
    import_too_large: "Le fichier d’import est trop volumineux ({actual} caractères ; limite {limit}).",
    import_too_many: "L’import contient trop d’entrées ({count} ; limite {limit}).",
    import_invalid_shape: "Le JSON d’import doit être une liste d’abonnements ou un objet contenant une liste « subscriptions ».",
    google_auth_cancelled: "L’autorisation Google a été annulée ou a expiré."
  },
  warnings: {
    missing_amount: "“{name}” n'a pas de montant.",
    reminder_unsupported: "Certains jours de rappel ne peuvent pas être enregistrés dans Google Agenda pour « {name} ».",
    duplicate_event: "Événement de calendrier en double ignoré ({subscriptionId})."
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
    "2": "Février",
    "3": "Mars",
    "4": "Avril",
    "5": "Mai",
    "6": "Juin",
    "7": "Juillet",
    "8": "Août",
    "9": "Septembre",
    "10": "Octobre",
    "11": "Novembre",
    "12": "Décembre"
  },
  chat: {
    summary: "Abonnements · {date}\nCe mois-ci : {month_total}\nCette année (récurrents) : {year_total}",
    not_configured: "Aucun abonnement pour l'instant.",
    status_ok: "Abonnements : {count}\nGelés : {frozen}\nCalendrier : {calendar}\nDernière synchronisation : {last_sync}",
    status_sync: "Synchronisation : {phase}{detail}",
    upcoming_header: "Prochains débits",
    month_header: "Débits de {month}",
    year_line: "Cette année (récurrents) : {total}",
    rate_line: "Taux : {date} · {base} ({source})",
    empty: "Aucun abonnement ne correspond.",
    more: "+{count} de plus",
    lang_set: "Langue du chat définie sur {locale}.",
    lang_unsupported: "{locale} n'est pas une langue prise en charge.",
    search_header: "Correspondances",
    sync_started: "Synchronisation du calendrier lancée.",
    sync_none: "Aucun calendrier n'est connecté.",
    conflicts: "Conflits ouverts : {count}",
    added: "Ajouté : {name} — {amount} ({period}).",
    updated: "Mis à jour : {name} — {amount} ({period}).",
    deleted: "Supprimé : {name}.",
    not_found: "Aucun abonnement ne correspond à « {query} ».",
    ambiguous: "Plusieurs abonnements correspondent à « {query} » : {names}. Utilisez le nom complet ou l'id.",
    exists: "L'abonnement « {name} » existe déjà.",
    list_header: "Abonnements ({count}) :",
    paid_set: "{name} est marqué comme payé pour {month}.",
    unpaid_set: "La marque de paiement de {name} pour {month} a été retirée.",
    frozen_set: "{name} est gelé.",
    unfrozen_set: "{name} est dégelé.",
    edit_hint: "Rien à modifier. Utilisez field=value, par exemple amount=20 currency=USD period=monthly day=15.",
    help: "Commandes :\n• list — tous les abonnements\n• add <nom> [montant] [devise] [période] [jour] — ajouter un abonnement\n• edit <nom> field=value — modifier des champs\n• delete <nom> — supprimer un abonnement\n• paid|unpaid <nom> [AAAA-MM] — marquer un mois comme payé\n• freeze|unfreeze <nom> [note=...] — suspendre ou reprendre\n• status — décompte, calendrier et état de synchronisation\n• upcoming [jours] — prochains prélèvements\n• month [AAAA-MM] — prélèvements d’un mois\n• sync — lancer la synchronisation du calendrier\n• lang <code> — langue des réponses du chat\n• <texte> — rechercher des abonnements",
    paid_bulk_set: "{count} abonnements marqués comme payés pour {month}.",
    unpaid_bulk_set: "{count} abonnements marqués comme non payés pour {month}."
  },
  about_dataPath: "Dossier des données",
  about_diagnosticsHint: "Diagnostic (sans secrets)",
  about_license: "Licence",
  about_openRepository: "Ouvrir le dépôt",
  about_outbound: "Hôtes de sortie",
  about_outboundHosts: "open.er-api.com (taux de change), API Google Calendar (uniquement après connexion)",
  about_repository: "Dépôt",
  about_version: "Version",
  add: "Ajouter un abonnement",
  addTitle: "Nouvel abonnement",
  added: "Abonnement ajouté",
  allSubs: "Tous les abonnements",
  appLoading: "Chargement…",
  autoSync_6h: "Toutes les 6 heures",
  autoSync_daily: "Quotidienne",
  autoSync_off: "Désactivée",
  autoSync_weekly: "Hebdomadaire",
  backToOverview: "Retour à la vue d'ensemble",
  calendar_create: "Créer un calendrier",
  calendar_createHint: "Un calendrier dédié sépare les événements d'abonnement (fuseau horaire {timeZone}).",
  calendar_createPlaceholder: "Abonnements",
  calendar_none: "Aucun calendrier sélectionné",
  calendar_select: "Utiliser ce calendrier",
  calendar_selected: "Sélectionné",
  calendar_switchLeave: "Laisser les anciens événements",
  calendar_switchMove: "Déplacer les événements Hermes",
  calendar_switchPrompt: "Où doivent aller les événements Hermes ?",
  calendar_title: "Calendrier",
  cancel: "Annuler",
  categoryHint: "facultatif : logiciel, divertissement…",
  clickMonth: "cliquez sur une barre pour voir les détails",
  close: "Fermer",
  conflictApply: "Appliquer",
  conflictDestructiveConfirm: "Cela modifie des données locales ou distantes. Continuer ?",
  conflictDestructiveTitle: "Confirmer la résolution",
  conflictKind_field_conflict: "Conflit de champ",
  conflictKind_local_deleted_remote_changed: "Supprimé localement, modifié dans le calendrier",
  conflictKind_orphan_event: "Événement dans le calendrier sans abonnement",
  conflictKind_remote_deleted: "Supprimé dans le calendrier",
  conflictKind_unparseable_event: "Événement de calendrier illisible",
  conflictLocal: "Hermes",
  conflictRemote: "Calendrier",
  conflictStaleNotice: "Le conflit a changé depuis son chargement. Vérifiez les valeurs actualisées.",
  conflict_action_apply: "Appliquer",
  conflict_action_delete_local: "Supprimer l'abonnement local",
  conflict_action_delete_remote: "Supprimer l'événement du calendrier",
  conflict_action_ignore: "Ignorer l'événement",
  conflict_action_import: "Importer comme abonnement",
  conflict_action_recreate: "Recréer l'événement du calendrier",
  conflict_action_restore: "Restaurer l'abonnement",
  conflict_action_rewrite: "Réécrire l'événement depuis Hermes",
  conflictsEmpty: "Aucun conflit ouvert.",
  conflictsHint: "Choisissez ce qu'il faut conserver pour chaque différence.",
  conflictsTitle: "Conflits",
  copied: "Copié",
  copyFailed: "Impossible de copier",
  copySummary: "Copier le résumé",
  copySummaryHint: "Copier un résumé texte des totaux et des prochains débits",
  countCol: "Nombre",
  create: "Créer",
  currencyShare: "Répartition par devise",
  daysShort: "jours",
  edit: "Modifier",
  editHint: "Montant, échéance et rappels.",
  editTitle: "Modifier l'abonnement",
  empty: "Rien ici",
  emptyHint: "Aucun résultat pour ce filtre.",
  emptyHorizonHint: "Aucun débit sur cet horizon — essayez une période plus longue.",
  emptyMonthHint: "Aucun débit ce mois-ci.",
  errorTitle: "Impossible de charger les abonnements",
  fieldAmount: "Montant",
  fieldCategory: "Catégorie",
  fieldCurrency: "Devise",
  fieldDate: "Date (YYYY-MM-DD)",
  fieldDay: "Jour de prélèvement",
  fieldFrozen: "Gelé",
  fieldFrozenHint: "reste dans la liste mais est exclu des totaux et du calendrier",
  fieldMonth: "Mois",
  fieldName: "Nom",
  fieldNote: "Note",
  fieldPeriod: "Période",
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
    period: "Période",
    remind_days: "Rappels",
    weekday: "Jour de la semaine"
  },
  freeze: "Geler",
  frozenBadge: "gelé",
  frozenDone: "Abonnement gelé",
  frozenHint: "Exclu des totaux, des prochains débits et du calendrier",
  frozenPanel: "Abonnements gelés",
  frozenSince: "Gelé depuis",
  googleState_error: "Erreur",
  googleState_expired: "Autorisation expirée",
  googleState_needs_auth: "Autorisation requise",
  googleState_no_client: "Client OAuth requis",
  googleState_not_configured: "Non connecté",
  googleState_ready: "Connecté",
  google_authDone: "Autorisation terminée",
  google_authPending: "En attente de l'autorisation Google…",
  google_cancelAuth: "Annuler l'autorisation",
  google_client: "Client OAuth",
  google_clientId: "ID client",
  google_clientMissing: "Créez un client OAuth Desktop dans Google Cloud et collez son JSON ici.",
  google_clientPlaceholder: "Collez le JSON du client OAuth téléchargé",
  google_clientReady: "Client OAuth enregistré",
  google_codePlaceholder: "Code d'autorisation ou URL de redirection",
  google_connected: "Connecté",
  google_disconnect: "Déconnecter le calendrier",
  google_disconnectConfirm: "Déconnecter Google Calendar de ce plugin ?",
  google_disconnectHint: "Les abonnements locaux sont conservés ; le calendrier cesse de se synchroniser.",
  google_disconnectRemoveEvents: "Supprimer les événements créés par Hermes",
  google_disconnectRevoke: "Révoquer le jeton Google",
  google_disconnectTitle: "Déconnecter le calendrier",
  google_disconnected: "Calendrier déconnecté",
  google_disconnectedState: "Non connecté",
  google_importGate: "Vérifier les événements existants",
  google_importGateHint: "Les événements existants du calendrier doivent être importés ou ignorés avant la première synchronisation.",
  google_lastSync: "Dernière synchronisation",
  google_links: "Liens Google Cloud",
  google_neverSynced: "Jamais synchronisé",
  google_openAudience: "Utilisateurs de test",
  google_openAuth: "Ouvrir la page d'autorisation",
  google_openCredentials: "Identifiants",
  google_openDocs: "Documentation OAuth",
  google_openLibrary: "Activer l'API Calendar",
  google_saveClient: "Enregistrer le client OAuth",
  google_saveToken: "Enregistrer le jeton",
  google_scopes: "Portées accordées",
  google_startAuth: "Autoriser avec Google",
  google_status: "Google Calendar",
  google_statusHint: "Intégration calendrier facultative",
  google_stepAuth: "3. Autorisez : ouvrez le lien Google et collez le code si nécessaire",
  google_stepClient: "1. Créez un client OAuth Desktop dans Google Cloud et collez le JSON",
  google_stepToken: "Ou collez un google_token.json existant",
  google_submitCode: "Envoyer le code",
  google_title: "Google Calendar",
  google_token: "Jeton",
  google_tokenMissing: "Aucun jeton pour l'instant",
  google_tokenPlaceholder: "Collez google_token.json ou son contenu",
  google_tokenReady: "Jeton enregistré",
  importAction: "Action",
  importAction_create: "Créer",
  importAction_link: "Lier",
  importAction_skip: "Ignorer",
  importApply: "Importer la sélection",
  importConfidence_high: "Confiance élevée",
  importConfidence_low: "Confiance faible",
  importConfidence_medium: "Confiance moyenne",
  importDone: "{count} éléments importés",
  importDuplicate: "Doublon",
  importEmpty: "Aucun événement de calendrier trouvé à importer.",
  importHint: "Choisissez les événements du calendrier à transformer en abonnements.",
  importIncludeUnmarked: "Inclure les événements non marqués",
  importMatched: "Correspond à un élément existant",
  importOpen: "Importer depuis le calendrier",
  importSkip: "Ignorer l'importation",
  importSource_managed: "Hermes",
  importSource_unmarked: "Non marqué",
  importTitle: "Importer depuis le calendrier",
  insights: "Analyses",
  insightsHint: "coûts annualisés et répartition des devises",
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
  markPaid: "Marquer comme payé",
  markWholeMonth: "Marquer tout le mois comme payé",
  markedPaid: "Marqué comme payé",
  markedWhole: "Mois entier marqué comme payé",
  monthCol: "Mois",
  monthHint: "mois sélectionné",
  monthTable: "Mois",
  monthTableHint: "payé d'avance vs prévu",
  monthTotal: "Total du mois",
  nameHint: "Netflix",
  nextCharge: "Prochain débit",
  noNextCharge: "aucun prochain débit",
  other: "Autre",
  pageTitle: "Abonnements",
  paid: "Payé",
  paidBadge: "payé",
  paidCol: "Payé",
  passed: "passé",
  perDay: "Par jour",
  perMonth: "Par mois",
  perYear: "Par an",
  perYearTotal: "par an",
  planned: "Prévu",
  plannedCol: "Prévu",
  policy_ask: "Me demander",
  policy_autoSync: "Synchronisation auto",
  policy_conflict: "Politique de conflit",
  policy_conflictHint: "Que faire lorsque les deux côtés ont modifié le même champ",
  policy_local: "Hermes gagne",
  policy_remote: "Le calendrier gagne",
  policy_syncDebounceMs: "Délai de synchronisation (ms)",
  policy_syncDebounceMsHint: "Délai avant de synchroniser une modification locale",
  policy_syncOnChange: "Synchroniser à la modification",
  policy_syncOnChangeHint: "Envoyer automatiquement les modifications locales au calendrier",
  refresh: "Actualiser",
  reminderOnly: "rappel uniquement",
  remove: "Supprimer",
  removeTitle: "Supprimer l'abonnement ?",
  removed: "Abonnement supprimé",
  retry: "Réessayer",
  save: "Enregistrer",
  saved: "Enregistré",
  saving: "Enregistrement…",
  search: "Rechercher des abonnements",
  settings_auto: "Automatique (selon la langue)",
  settings_baseCurrency: "Devise de base",
  settings_baseCurrencyHint: "Utilisée pour les totaux combinés convertis",
  settings_chatButton: "Afficher le bouton du compositeur",
  settings_clearRates: "Vider le cache des taux",
  settings_convert: "Convertir les totaux",
  settings_convertHint: "Afficher un total combiné dans la devise de base",
  settings_dataPath: "Dossier de données du plugin",
  settings_defaultTab: "Onglet par défaut",
  settings_export: "Exporter les données",
  settings_exportHint: "Télécharger les abonnements en JSON, CSV ou ICS",
  settings_horizonDays: "Horizon à venir",
  settings_paths: "Chemins",
  settings_rates: "Taux de change",
  settings_ratesCleared: "Cache des taux vidé",
  settings_ratesHint: "En cache pendant 12 heures depuis open.er-api.com",
  settings_remindDays: "Jours de rappel par défaut",
  settings_remindDaysHint: "Utilisés pour les nouveaux abonnements",
  settings_saveFailed: "Impossible d'enregistrer les paramètres",
  settings_saved: "Enregistré",
  settings_saving: "Enregistrement…",
  sortBy: "Trier par",
  statFrozen: "Gelé par an",
  statMonth: "Ce mois-ci",
  statOneOff: "Paiements uniques",
  statPaidAhead: "Payé d'avance",
  statPlanned: "Prévu",
  statRemaining: "Restant ce mois-ci",
  statYear: "Récurrent par an",
  statYearAll: "Total de l'année",
  statYearRecurring: "Récurrent par an",
  structure: "Structure des dépenses",
  structureHint: "coût annuel par catégorie",
  sync: "Synchroniser le calendrier",
  syncCancel: "Annuler la synchronisation",
  syncCreated: "Créés",
  syncDeleted: "Supprimés",
  syncDone: "Synchronisation terminée",
  syncHint: "Envoyer les modifications locales et récupérer les modifications du calendrier",
  syncPhase: "Phase",
  syncPulled: "Récupérés",
  syncRunning: "Synchronisation en cours…",
  syncStarted: "Synchronisation du calendrier lancée",
  syncTitle: "Synchronisation du calendrier",
  syncUpdated: "Mis à jour",
  tabAll: "Tous les abonnements",
  tabMonth: "Mois",
  tabOverview: "Vue d'ensemble",
  tabUpcoming: "À venir",
  tabYear: "Année",
  thisMonthHint: "mois en cours",
  timeline: "Paiements par mois",
  timelineHint: "12 prochains mois, en vert ce qui est payé d'avance",
  top: "Les plus coûteux par an",
  topHint: "top 5 par coût annuel",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Dégeler",
  unfrozenDone: "L'abonnement est de nouveau actif",
  unmarkPaid: "Effacer la marque payé",
  unmarkWholeMonth: "Effacer tout le mois",
  unmarkedPaid: "Marque payé effacée",
  unmarkedWhole: "Marques du mois effacées",
  upcoming: "Prochains débits",
  updated: "mis à jour",
  welcomeBody: "Ajoutez votre premier abonnement ou connectez un calendrier dans les Paramètres.",
  welcomeTitle: "Bienvenue dans Abonnements",
  yearAllHint: "récurrents + paiements uniques sur 12 mois",
  nav: {
    subscriptions: "Abonnements"
  },
  palette: {
    open: "Abonnements : ouvrir la page",
    month: "Abonnements : ce mois-ci",
    upcoming: "Abonnements : prochains débits",
    year: "Abonnements : année et graphiques",
    sync: "Abonnements : synchroniser le calendrier",
    settings: "Abonnements : paramètres",
    calendar: "Abonnements : calendrier"
  },
  composer: {
    subscriptions: "Abonnements"
  },
  openPage: "Ouvrir les abonnements",
  openPageTip: "Ouvrir la page Abonnements",
  filterAll: "Tous",
  filterRecurring: "Récurrents",
  filterOneOff: "Uniques",
  filterPaid: "Payés",
  filterFrozen: "Gelés",
  sortDate: "Prochain débit",
  sortYear: "Coût annuel",
  sortAmount: "Montant",
  sortName: "Nom",
  ratesIncomplete: "Certaines devises n’ont pas pu être converties — les totaux par devise sont affichés.",
  settings_general: "Général",
  settings_calendars: "Calendriers",
  settings_data: "Données",
  settings_about: "À propos",
  moreActions: "Plus d’actions",
  tabCalendar: "Calendrier",
  notify_test_message: "Notification de test de Hermes Subscriptions.",
  settings_notifications: "Notifications",
  telegram_title: "Notifications via la passerelle",
  telegram_statusHint: "Vérifier chaque jour les prochains débits et les envoyer sur Telegram",
  telegram_enabled: "Activer les rappels",
  telegram_enabledHint: "Exécute une vérification planifiée Hermes cron sans jetons LLM",
  telegram_disabled: "Désactivé",
  telegram_active: "Actif",
  telegram_unavailableHint: "Hermes cron est indisponible, impossible de planifier les rappels Telegram ici.",
  telegram_time: "Heure d’envoi",
  telegram_timeHint: "Heure locale dans le fuseau horaire de Hermes (HH:MM)",
  telegram_target: "Discussion de livraison",
  telegram_targetHint: "Utilise la passerelle Hermes",
  telegram_homeChannel: "Canal principal Telegram",
  telegram_sendTest: "Envoyer un message de test",
  telegram_testing: "Envoi…",
  telegram_testSent: "Message de test envoyé",
  telegram_lastRun: "Dernière exécution",
  telegram_nextRun: "Prochaine exécution",
  telegram_never: "Jamais",
  telegram_todayCount: "Rappels pour aujourd’hui : {count}",
  telegram_reminderHint: "Utilise les jours de rappel de chaque abonnement et le jour du débit ; les abonnements payés ou gelés sont ignorés.",
  historyTitle: "Mois passés",
  historyHint: "Prélèvements des 12 derniers mois",
  telegram_previewTitle: "Digest du jour",
  telegram_previewEmpty: "Rien à échéance aujourd’hui.",
  settings_import: "Importer un fichier",
  settings_importHint: "Fusionner ou restaurer des abonnements depuis un fichier JSON ou CSV exporté",
  settings_importMerge: "Fusionner",
  settings_importReplace: "Remplacer",
  settings_importReplaceHint: "Remplacer supprime tous les abonnements actuels après avoir enregistré une sauvegarde.",
  settings_importPreview: "{count} entrées prêtes : {created} nouvelles, {updated} mises à jour",
  settings_importErrors: "{count} entrées en erreur",
  settings_importApply: "Appliquer l’import",
  settings_importDone: "Import appliqué",
  settings_importBackup: "Sauvegarde enregistrée sous {name}",
  settings_budgets: "Budgets",
  settings_monthlyBudget: "Budget mensuel",
  settings_monthlyBudgetHint: "Devise de base ; 0 désactive",
  settings_yearlyBudget: "Budget annuel",
  settings_categoryBudgets: "Budgets par catégorie",
  settings_categoryBudgetsHint: "Un par ligne : Catégorie=Montant (mensuel)",
  budgetRemaining: "Restant : {amount}",
  budgetExceeded: "Dépassement de {amount}",
  forecastTitle: "12 prochains mois",
  forecastAverage: "Moyenne : {amount}",
  priceChangesTitle: "Changements de prix",
  priceChangesHint: "Dernières mises à jour de prix",
  telegram_schedule: "Planification",
  telegram_scheduleDaily: "Quotidien",
  telegram_scheduleWeekly: "Hebdomadaire",
  telegram_weekday: "Jour de la semaine",
  telegram_remindOnDay: "Rappeler le jour du prélèvement",
  telegram_remindOnDayHint: "Inclure un rappel le jour même du prélèvement",
  settings_backups: "Sauvegardes",
  settings_backupsHint: "Copies automatiques créées avant un import de remplacement",
  settings_backupsEmpty: "Aucune sauvegarde pour l’instant.",
  settings_restoredDone: "Restauré",
  restore: "Restaurer",
  trashTitle: "Supprimés récemment",
  trashHint: "Les abonnements supprimés peuvent être restaurés ici",
  trashEmpty: "Aucun abonnement supprimé.",
  bulkSelected: "{count} sélectionnés",
  bulkCategory: "Définir la catégorie",
  bulkClear: "Effacer",
  bulkDeleteTitle: "Supprimer les abonnements sélectionnés ?",
  selectAll: "Tout sélectionner",
  selectRow: "Sélectionner {name}"
};

// locales/it.json
var it_default = {
  meta: {
    name: "Abbonamenti"
  },
  errors: {
    bad_request: "La richiesta non è valida.",
    subscription_not_found: "Nessun abbonamento corrisponde a «{query}».",
    not_found: "Non trovato.",
    validation_error: "Controlla il campo «{field}».",
    invalid_name: "È richiesto un nome per l'abbonamento.",
    invalid_amount: "L'importo deve essere un numero non negativo.",
    invalid_currency: "La valuta deve essere un codice ISO di 3 lettere.",
    invalid_period: "Scegli un periodo supportato.",
    invalid_day: "Il giorno del mese deve essere compreso tra 1 e 31.",
    invalid_month: "Il mese deve essere compreso tra 1 e 12.",
    invalid_weekday: "Il giorno della settimana deve essere compreso tra lunedì e domenica.",
    invalid_date: "La data deve essere una data valida nel formato YYYY-MM-DD.",
    invalid_remind_days: "I giorni di promemoria devono essere numeri interi compresi tra 0 e 30.",
    storage_corrupt: "Impossibile leggere i dati archiviati.",
    fx_unavailable: "I tassi di cambio non sono disponibili al momento.",
    google_not_configured: "Google Calendar non è connesso.",
    google_no_client: "Mancano le credenziali del client OAuth di Google.",
    google_needs_auth: "È necessaria l'autorizzazione di Google.",
    google_auth_expired: "L'autorizzazione di Google è scaduta. Riconnetti il calendario.",
    google_auth_failed: "Autorizzazione di Google non riuscita.",
    google_bad_client: "Questo non è un JSON valido per un client OAuth di Google.",
    google_bad_token: "Questo non è un JSON valido per un token di Google.",
    google_token_missing_client: "Il token richiede l'id e il segreto del client OAuth corrispondente.",
    google_scope_missing: "Manca l'autorizzazione di Google Calendar. Riconnetti il calendario.",
    google_rate_limited: "Google ci ha chiesto di rallentare. Riprova tra poco.",
    google_unavailable: "Google Calendar non è disponibile al momento.",
    google_bad_response: "Google ha restituito una risposta inattesa.",
    calendar_not_found: "Quel calendario non è stato trovato.",
    calendar_no_access: "Nessun accesso al calendario selezionato.",
    event_not_found: "Quell'evento del calendario non è stato trovato.",
    sync_in_progress: "Una sincronizzazione è già in corso.",
    sync_cancelled: "La sincronizzazione è stata annullata.",
    import_review_required: "Controlla gli eventi esistenti del calendario prima di sincronizzare.",
    conflict_not_found: "Quel conflitto non esiste più.",
    conflict_stale: "Il conflitto è cambiato da quando è stato caricato. Controlla i valori aggiornati.",
    network_error: "Impossibile raggiungere il server. Controlla la connessione e riprova.",
    response_too_large: "La risposta era troppo grande.",
    unknown: "Qualcosa è andato storto.",
    invalid_time: "L’orario «{value}» non è valido. Usa HH:MM tra 00:00 e 23:59.",
    invalid_target: "«{value}» non è una destinazione valida. Scegli «telegram» o una destinazione come «telegram:<chat_id>».",
    telegram_unavailable: "Le notifiche Telegram non sono disponibili in questa installazione di Hermes.",
    telegram_failed: "Impossibile inviare o pianificare le notifiche Telegram.",
    subscription_exists: "L’abbonamento «{name}» esiste già.",
    subscription_ambiguous: "Diversi abbonamenti corrispondono a «{query}»: {names}. Usa il nome completo o l’id.",
    storage_error: "Impossibile leggere o salvare i dati del plugin. Controlla spazio su disco, autorizzazioni e cartella dati.",
    import_invalid_json: "Il file di importazione non è un JSON valido.",
    import_invalid_csv: "Il file di importazione non è un CSV valido con una colonna «name».",
    import_too_large: "Il file di importazione è troppo grande ({actual} caratteri; limite {limit}).",
    import_too_many: "L’importazione contiene troppe voci ({count}; limite {limit}).",
    import_invalid_shape: "Il JSON di importazione deve essere un elenco di abbonamenti o un oggetto con un elenco «subscriptions».",
    google_auth_cancelled: "L’autorizzazione Google è stata annullata o è scaduta."
  },
  warnings: {
    missing_amount: "“{name}” non ha un importo.",
    reminder_unsupported: "Alcuni giorni di promemoria non possono essere salvati in Google Calendar per «{name}».",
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
    summary: "Abbonamenti · {date}\nQuesto mese: {month_total}\nQuest'anno (ricorrenti): {year_total}",
    not_configured: "Ancora nessun abbonamento.",
    status_ok: "Abbonamenti: {count}\nCongelati: {frozen}\nCalendario: {calendar}\nUltima sincronizzazione: {last_sync}",
    status_sync: "Sincronizzazione: {phase}{detail}",
    upcoming_header: "Prossimi addebiti",
    month_header: "Addebiti di {month}",
    year_line: "Quest'anno (ricorrenti): {total}",
    rate_line: "Tasso: {date} · {base} ({source})",
    empty: "Nessun abbonamento corrispondente.",
    more: "+{count} altri",
    lang_set: "Lingua della chat impostata su {locale}.",
    lang_unsupported: "{locale} non è una lingua supportata.",
    search_header: "Corrispondenze",
    sync_started: "Sincronizzazione del calendario avviata.",
    sync_none: "Nessun calendario è connesso.",
    conflicts: "Conflitti aperti: {count}",
    added: "Aggiunto {name} — {amount} ({period}).",
    updated: "Aggiornato {name} — {amount} ({period}).",
    deleted: "Eliminato {name}.",
    not_found: "Nessun abbonamento corrisponde a «{query}».",
    ambiguous: "Più abbonamenti corrispondono a «{query}»: {names}. Usa il nome completo o l'id.",
    exists: "L'abbonamento «{name}» esiste già.",
    list_header: "Abbonamenti ({count}):",
    paid_set: "{name} è segnato come pagato per {month}.",
    unpaid_set: "{name} non è più segnato come pagato per {month}.",
    frozen_set: "{name} è congelato.",
    unfrozen_set: "{name} è scongelato.",
    edit_hint: "Nulla da modificare. Usa field=value, ad esempio amount=20 currency=USD period=monthly day=15.",
    help: "Comandi:\n• list — tutte le sottoscrizioni\n• add <nome> [importo] [valuta] [periodo] [giorno] — aggiungi una sottoscrizione\n• edit <nome> field=value — modifica i campi\n• delete <nome> — elimina una sottoscrizione\n• paid|unpaid <nome> [AAAA-MM] — segna un mese come pagato\n• freeze|unfreeze <nome> [note=...] — sospendi o riprendi\n• status — conteggio, calendario e stato della sincronizzazione\n• upcoming [giorni] — prossimi addebiti\n• month [AAAA-MM] — addebiti di un mese\n• sync — avvia la sincronizzazione del calendario\n• lang <codice> — lingua delle risposte della chat\n• <testo> — cerca sottoscrizioni",
    paid_bulk_set: "{count} abbonamenti segnati come pagati per {month}.",
    unpaid_bulk_set: "{count} abbonamenti segnati come non pagati per {month}."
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
  appLoading: "Caricamento…",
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
  categoryHint: "facoltativo: software, intrattenimento…",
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
  conflictStaleNotice: "Il conflitto è cambiato da quando è stato caricato. Controlla i valori aggiornati.",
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
  countCol: "Quantità",
  create: "Crea",
  currencyShare: "Quote per valuta",
  daysShort: "giorni",
  edit: "Modifica",
  editHint: "Importo, pianificazione e promemoria.",
  editTitle: "Modifica abbonamento",
  empty: "Niente qui",
  emptyHint: "Nessun risultato per questo filtro.",
  emptyHorizonHint: "Nessun addebito in questo orizzonte: prova un intervallo più ampio.",
  emptyMonthHint: "Nessun addebito in questo mese.",
  errorTitle: "Impossibile caricare gli abbonamenti",
  fieldAmount: "Importo",
  fieldCategory: "Categoria",
  fieldCurrency: "Valuta",
  fieldDate: "Data (YYYY-MM-DD)",
  fieldDay: "Giorno di addebito",
  fieldFrozen: "Congelato",
  fieldFrozenHint: "rimane nell'elenco ma è escluso dai totali e dal calendario",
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
  google_authPending: "In attesa dell'autorizzazione di Google…",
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
  saving: "Salvataggio…",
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
  settings_exportHint: "Scarica gli abbonamenti in JSON, CSV o ICS",
  settings_horizonDays: "Orizzonte prossimo",
  settings_paths: "Percorsi",
  settings_rates: "Tassi di cambio",
  settings_ratesCleared: "Cache dei tassi svuotata",
  settings_ratesHint: "In cache per 12 ore da open.er-api.com",
  settings_remindDays: "Giorni di promemoria predefiniti",
  settings_remindDaysHint: "Usato per i nuovi abbonamenti",
  settings_saveFailed: "Impossibile salvare le impostazioni",
  settings_saved: "Salvato",
  settings_saving: "Salvataggio…",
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
  syncRunning: "Sincronizzazione in corso…",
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
  top: "Più costosi all'anno",
  topHint: "primi 5 per costo annuale",
  totalCol: "Totale",
  totalShort: "Totale",
  unfreeze: "Scongela",
  unfrozenDone: "L'abbonamento è di nuovo attivo",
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
    settings: "Abbonamenti: impostazioni",
    calendar: "Abbonamenti: calendario"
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
  ratesIncomplete: "Alcune valute non possono essere convertite: vengono mostrati i totali per valuta.",
  settings_general: "Generale",
  settings_calendars: "Calendari",
  settings_data: "Dati",
  settings_about: "Informazioni",
  moreActions: "Altre azioni",
  tabCalendar: "Calendario",
  notify_test_message: "Notifica di prova da Hermes Subscriptions.",
  settings_notifications: "Notifiche",
  telegram_title: "Notifiche gateway",
  telegram_statusHint: "Controlla ogni giorno gli addebiti imminenti e inviali su Telegram",
  telegram_enabled: "Abilita promemoria",
  telegram_enabledHint: "Esegue un controllo pianificato di Hermes cron senza token LLM",
  telegram_disabled: "Spento",
  telegram_active: "Attivo",
  telegram_unavailableHint: "Hermes cron non è disponibile, quindi qui non puoi pianificare promemoria Telegram.",
  telegram_time: "Orario di invio",
  telegram_timeHint: "Ora locale nel fuso orario di Hermes (HH:MM)",
  telegram_target: "Chat di consegna",
  telegram_targetHint: "Usa il gateway Hermes",
  telegram_homeChannel: "Canale principale di Telegram",
  telegram_sendTest: "Invia messaggio di prova",
  telegram_testing: "Invio…",
  telegram_testSent: "Messaggio di prova inviato",
  telegram_lastRun: "Ultima esecuzione",
  telegram_nextRun: "Prossima esecuzione",
  telegram_never: "Mai",
  telegram_todayCount: "Promemoria per oggi: {count}",
  telegram_reminderHint: "Usa i giorni di promemoria di ogni abbonamento e il giorno dell’addebito; abbonamenti pagati o congelati vengono saltati.",
  historyTitle: "Mesi passati",
  historyHint: "Addebiti degli ultimi 12 mesi",
  telegram_previewTitle: "Riepilogo di oggi",
  telegram_previewEmpty: "Niente in scadenza oggi.",
  settings_import: "Importa file",
  settings_importHint: "Unisci o ripristina abbonamenti da un file JSON o CSV esportato",
  settings_importMerge: "Unisci",
  settings_importReplace: "Sostituisci",
  settings_importReplaceHint: "Sostituisci rimuove tutti gli abbonamenti attuali dopo aver salvato un backup.",
  settings_importPreview: "{count} voci pronte: {created} nuove, {updated} aggiornate",
  settings_importErrors: "{count} voci con errori",
  settings_importApply: "Applica importazione",
  settings_importDone: "Importazione applicata",
  settings_importBackup: "Backup salvato come {name}",
  settings_budgets: "Budget",
  settings_monthlyBudget: "Budget mensile",
  settings_monthlyBudgetHint: "Valuta base; 0 disattiva",
  settings_yearlyBudget: "Budget annuale",
  settings_categoryBudgets: "Budget per categoria",
  settings_categoryBudgetsHint: "Uno per riga: Categoria=Importo (mensile)",
  budgetRemaining: "Rimanente: {amount}",
  budgetExceeded: "Superato di {amount}",
  forecastTitle: "Prossimi 12 mesi",
  forecastAverage: "Media: {amount}",
  priceChangesTitle: "Variazioni di prezzo",
  priceChangesHint: "Ultimi aggiornamenti di prezzo",
  telegram_schedule: "Pianificazione",
  telegram_scheduleDaily: "Giornaliero",
  telegram_scheduleWeekly: "Settimanale",
  telegram_weekday: "Giorno della settimana",
  telegram_remindOnDay: "Ricorda il giorno dell'addebito",
  telegram_remindOnDayHint: "Includi un promemoria il giorno stesso dell'addebito",
  settings_backups: "Backup",
  settings_backupsHint: "Copie automatiche create prima di un'importazione sostitutiva",
  settings_backupsEmpty: "Ancora nessun backup.",
  settings_restoredDone: "Ripristinato",
  restore: "Ripristina",
  trashTitle: "Eliminati di recente",
  trashHint: "Gli abbonamenti eliminati possono essere ripristinati qui",
  trashEmpty: "Nessun abbonamento eliminato.",
  bulkSelected: "{count} selezionati",
  bulkCategory: "Imposta categoria",
  bulkClear: "Cancella",
  bulkDeleteTitle: "Rimuovere gli abbonamenti selezionati?",
  selectAll: "Seleziona tutto",
  selectRow: "Seleziona {name}"
};

// locales/ja.json
var ja_default = {
  meta: {
    name: "サブスクリプション"
  },
  errors: {
    bad_request: "リクエストが無効です。",
    subscription_not_found: "「{query}」に一致するサブスクリプションが見つかりません。",
    not_found: "見つかりません。",
    validation_error: "「{field}」フィールドを確認してください。",
    invalid_name: "サブスクリプション名は必須です。",
    invalid_amount: "金額は 0 以上の数値で入力してください。",
    invalid_currency: "通貨は 3 文字の ISO コードで指定してください。",
    invalid_period: "対応している期間を選択してください。",
    invalid_day: "日は 1 から 31 の間で指定してください。",
    invalid_month: "月は 1 から 12 の間で指定してください。",
    invalid_weekday: "曜日は月曜日から日曜日の間で指定してください。",
    invalid_date: "日付は有効な YYYY-MM-DD 形式で指定してください。",
    invalid_remind_days: "リマインダー日数は 0 から 30 の整数で指定してください。",
    storage_corrupt: "保存されたデータを読み込めませんでした。",
    fx_unavailable: "現在、為替レートを取得できません。",
    google_not_configured: "Google Calendar は接続されていません。",
    google_no_client: "Google OAuth クライアント認証情報がありません。",
    google_needs_auth: "Google の認証が必要です。",
    google_auth_expired: "Google の認証が期限切れです。カレンダーを再接続してください。",
    google_auth_failed: "Google の認証に失敗しました。",
    google_bad_client: "有効な Google OAuth クライアント JSON ではありません。",
    google_bad_token: "有効な Google トークン JSON ではありません。",
    google_token_missing_client: "トークンには一致する OAuth クライアント ID とシークレットが必要です。",
    google_scope_missing: "Google Calendar の権限がありません。カレンダーを再接続してください。",
    google_rate_limited: "Google からリクエスト間隔を空けるよう求められました。しばらくしてから再試行してください。",
    google_unavailable: "現在、Google Calendar を利用できません。",
    google_bad_response: "Google から予期しない応答が返されました。",
    calendar_not_found: "そのカレンダーは見つかりませんでした。",
    calendar_no_access: "選択したカレンダーにアクセスできません。",
    event_not_found: "そのカレンダーイベントは見つかりませんでした。",
    sync_in_progress: "同期はすでに実行中です。",
    sync_cancelled: "同期はキャンセルされました。",
    import_review_required: "同期する前に既存のカレンダーイベントを確認してください。",
    conflict_not_found: "その競合はすでに存在しません。",
    conflict_stale: "読み込み後に競合が変更されました。更新された値を確認してください。",
    network_error: "サーバーに接続できませんでした。接続を確認して再試行してください。",
    response_too_large: "応答が大きすぎます。",
    unknown: "問題が発生しました。",
    invalid_time: "時刻「{value}」が無効です。HH:MM 形式（00:00〜23:59）で入力してください。",
    invalid_target: "「{value}」は有効な通知先ではありません。「telegram」または「telegram:<chat_id>」のような宛先を選んでください。",
    telegram_unavailable: "この Hermes 環境では Telegram 通知を利用できません。",
    telegram_failed: "Telegram 通知を送信または予約できませんでした。",
    subscription_exists: "サブスクリプション「{name}」はすでに存在します。",
    subscription_ambiguous: "「{query}」に複数のサブスクリプションが一致します: {names}。完全な名前または id を指定してください。",
    storage_error: "プラグインデータを読み書きできませんでした。ディスク容量、権限、データフォルダーを確認してください。",
    import_invalid_json: "インポートファイルが有効な JSON ではありません。",
    import_invalid_csv: "インポートファイルが「name」列を含む有効な CSV ではありません。",
    import_too_large: "インポートファイルが大きすぎます（{actual} 文字、上限 {limit}）。",
    import_too_many: "インポートの件数が多すぎます（{count} 件、上限 {limit} 件）。",
    import_invalid_shape: "インポート JSON はサブスクリプションのリスト、または「subscriptions」リストを持つオブジェクトである必要があります。",
    google_auth_cancelled: "Google の認証がキャンセルされたか、タイムアウトしました。"
  },
  warnings: {
    missing_amount: "「{name}」に金額がありません。",
    reminder_unsupported: "「{name}」の一部のリマインダー日は Google カレンダーに保存できません。",
    duplicate_event: "重複したカレンダーイベントを無視しました（{subscriptionId}）。"
  },
  periods: {
    monthly: "毎月",
    quarterly: "四半期ごと",
    yearly: "毎年",
    weekly: "毎週",
    once: "一回払い"
  },
  periods_short: {
    monthly: "月",
    quarterly: "四半期",
    yearly: "年",
    weekly: "週",
    once: "1回"
  },
  months: {
    "1": "1月",
    "2": "2月",
    "3": "3月",
    "4": "4月",
    "5": "5月",
    "6": "6月",
    "7": "7月",
    "8": "8月",
    "9": "9月",
    "10": "10月",
    "11": "11月",
    "12": "12月"
  },
  chat: {
    summary: "サブスクリプション · {date}\n今月：{month_total}\n今年（定期）：{year_total}",
    not_configured: "サブスクリプションはまだありません。",
    status_ok: "サブスクリプション：{count}\n凍結：{frozen}\nカレンダー：{calendar}\n最終同期：{last_sync}",
    status_sync: "同期：{phase}{detail}",
    upcoming_header: "今後の請求",
    month_header: "{month}の請求",
    year_line: "今年（定期）：{total}",
    rate_line: "レート：{date} · {base}（{source}）",
    empty: "一致するサブスクリプションはありません。",
    more: "他 {count} 件",
    lang_set: "チャット言語を {locale} に設定しました。",
    lang_unsupported: "{locale} はサポートされていない言語です。",
    search_header: "検索結果",
    sync_started: "カレンダーの同期を開始しました。",
    sync_none: "カレンダーが接続されていません。",
    conflicts: "未解決の競合：{count}",
    added: "{name} を追加しました — {amount}（{period}）。",
    updated: "{name} を更新しました — {amount}（{period}）。",
    deleted: "{name} を削除しました。",
    not_found: "「{query}」に一致するサブスクリプションはありません。",
    ambiguous: "「{query}」に複数のサブスクリプションが一致します: {names}。完全な名前か ID を指定してください。",
    exists: "サブスクリプション「{name}」はすでに存在します。",
    list_header: "サブスクリプション（{count}）:",
    paid_set: "{name} を {month} の支払い済みにしました。",
    unpaid_set: "{name} の {month} の支払い済みマークを外しました。",
    frozen_set: "{name} を凍結しました。",
    unfrozen_set: "{name} を解除しました。",
    edit_hint: "変更する項目がありません。field=value の形式で指定してください（例: amount=20 currency=USD period=monthly day=15）。",
    help: "コマンド:\n• list — すべてのサブスクリプション\n• add <名前> [金額] [通貨] [期間] [日] — サブスクリプションを追加\n• edit <名前> field=value — 項目を変更\n• delete <名前> — サブスクリプションを削除\n• paid|unpaid <名前> [YYYY-MM] — 月を支払済みにする\n• freeze|unfreeze <名前> [note=...] — 一時停止または再開\n• status — 件数、カレンダー、同期状態\n• upcoming [日数] — 今後の請求\n• month [YYYY-MM] — 月ごとの請求\n• sync — カレンダー同期を開始\n• lang <コード> — チャット応答の言語\n• <テキスト> — サブスクリプションを検索",
    paid_bulk_set: "{month} の {count} 件のサブスクリプションを支払済みにしました。",
    unpaid_bulk_set: "{month} の {count} 件の支払済みマークを解除しました。"
  },
  about_dataPath: "データフォルダー",
  about_diagnosticsHint: "診断情報（機密情報なし）",
  about_license: "ライセンス",
  about_openRepository: "リポジトリを開く",
  about_outbound: "外部ホスト",
  about_outboundHosts: "open.er-api.com（為替レート）、Google Calendar API（接続後のみ）",
  about_repository: "リポジトリ",
  about_version: "バージョン",
  add: "サブスクリプションを追加",
  addTitle: "新しいサブスクリプション",
  added: "サブスクリプションを追加しました",
  allSubs: "すべてのサブスクリプション",
  appLoading: "読み込み中…",
  autoSync_6h: "6 時間ごと",
  autoSync_daily: "毎日",
  autoSync_off: "オフ",
  autoSync_weekly: "毎週",
  backToOverview: "概要に戻る",
  calendar_create: "カレンダーを作成",
  calendar_createHint: "専用カレンダーを使うとサブスクリプションのイベントを分けて管理できます（タイムゾーン {timeZone}）。",
  calendar_createPlaceholder: "サブスクリプション",
  calendar_none: "カレンダーがまだ選択されていません",
  calendar_select: "このカレンダーを使う",
  calendar_selected: "選択済み",
  calendar_switchLeave: "古いイベントを残す",
  calendar_switchMove: "Hermes のイベントを移動",
  calendar_switchPrompt: "Hermes のイベントはどこへ移動しますか？",
  calendar_title: "カレンダー",
  cancel: "キャンセル",
  categoryHint: "任意：ソフトウェア、エンターテインメント…",
  clickMonth: "棒グラフをクリックして詳細を表示",
  close: "閉じる",
  conflictApply: "適用",
  conflictDestructiveConfirm: "ローカルまたはリモートのデータが変更されます。続行しますか？",
  conflictDestructiveTitle: "解決の確認",
  conflictKind_field_conflict: "項目の競合",
  conflictKind_local_deleted_remote_changed: "ローカルで削除、カレンダーで変更",
  conflictKind_orphan_event: "サブスクリプションのないカレンダーイベント",
  conflictKind_remote_deleted: "カレンダーで削除",
  conflictKind_unparseable_event: "読み取れないカレンダーイベント",
  conflictLocal: "Hermes",
  conflictRemote: "カレンダー",
  conflictStaleNotice: "読み込み後に競合が変更されました。更新された値を確認してください。",
  conflict_action_apply: "適用",
  conflict_action_delete_local: "ローカルのサブスクリプションを削除",
  conflict_action_delete_remote: "カレンダーイベントを削除",
  conflict_action_ignore: "イベントを無視",
  conflict_action_import: "サブスクリプションとしてインポート",
  conflict_action_recreate: "カレンダーイベントを再作成",
  conflict_action_restore: "サブスクリプションを復元",
  conflict_action_rewrite: "Hermes からイベントを書き直す",
  conflictsEmpty: "未解決の競合はありません。",
  conflictsHint: "各差分について残す内容を選択してください。",
  conflictsTitle: "競合",
  copied: "コピーしました",
  copyFailed: "コピーできませんでした",
  copySummary: "概要をコピー",
  copySummaryHint: "合計と今後の請求のテキスト概要をコピー",
  countCol: "件数",
  create: "作成",
  currencyShare: "通貨の割合",
  daysShort: "日",
  edit: "編集",
  editHint: "金額、スケジュール、リマインダー。",
  editTitle: "サブスクリプションを編集",
  empty: "何もありません",
  emptyHint: "このフィルターに一致するものはありません。",
  emptyHorizonHint: "この期間に請求はありません — より長い期間を試してください。",
  emptyMonthHint: "今月の請求はありません。",
  errorTitle: "サブスクリプションを読み込めませんでした",
  fieldAmount: "金額",
  fieldCategory: "カテゴリ",
  fieldCurrency: "通貨",
  fieldDate: "日付（YYYY-MM-DD）",
  fieldDay: "請求日",
  fieldFrozen: "凍結",
  fieldFrozenHint: "一覧には残りますが、合計とカレンダーからは除外されます",
  fieldMonth: "月",
  fieldName: "名前",
  fieldNote: "メモ",
  fieldPeriod: "期間",
  fieldRemind: "事前リマインダー（日）",
  fieldWeekday: "曜日",
  fields: {
    amount: "金額",
    currency: "通貨",
    date: "日付",
    day: "日",
    month: "月",
    name: "名前",
    note: "メモ",
    period: "期間",
    remind_days: "リマインダー",
    weekday: "曜日"
  },
  freeze: "凍結",
  frozenBadge: "凍結中",
  frozenDone: "サブスクリプションを凍結しました",
  frozenHint: "合計、今後の請求、カレンダーから除外されます",
  frozenPanel: "凍結したサブスクリプション",
  frozenSince: "凍結日",
  googleState_error: "エラー",
  googleState_expired: "認証期限切れ",
  googleState_needs_auth: "認証が必要",
  googleState_no_client: "OAuth クライアントが必要",
  googleState_not_configured: "未接続",
  googleState_ready: "接続済み",
  google_authDone: "認証完了",
  google_authPending: "Google の認証を待機中…",
  google_cancelAuth: "認証をキャンセル",
  google_client: "OAuth クライアント",
  google_clientId: "クライアント ID",
  google_clientMissing: "Google Cloud でデスクトップアプリの OAuth クライアントを作成し、その JSON をここに貼り付けてください。",
  google_clientPlaceholder: "ダウンロードした OAuth クライアント JSON を貼り付け",
  google_clientReady: "OAuth クライアントを保存しました",
  google_codePlaceholder: "認証コードまたはリダイレクト URL",
  google_connected: "接続済み",
  google_disconnect: "カレンダーを切断",
  google_disconnectConfirm: "このプラグインから Google Calendar を切断しますか？",
  google_disconnectHint: "ローカルのサブスクリプションは残りますが、カレンダーの同期は停止します。",
  google_disconnectRemoveEvents: "Hermes が作成したイベントを削除",
  google_disconnectRevoke: "Google トークンを取り消す",
  google_disconnectTitle: "カレンダーを切断",
  google_disconnected: "カレンダーを切断しました",
  google_disconnectedState: "未接続",
  google_importGate: "既存のイベントを確認",
  google_importGateHint: "初回同期の前に、既存のカレンダーイベントをインポートまたはスキップする必要があります。",
  google_lastSync: "最終同期",
  google_links: "Google Cloud リンク",
  google_neverSynced: "未同期",
  google_openAudience: "テストユーザー",
  google_openAuth: "認証ページを開く",
  google_openCredentials: "認証情報",
  google_openDocs: "OAuth ドキュメント",
  google_openLibrary: "Calendar API を有効にする",
  google_saveClient: "OAuth クライアントを保存",
  google_saveToken: "トークンを保存",
  google_scopes: "許可されたスコープ",
  google_startAuth: "Google で認証",
  google_status: "Google Calendar",
  google_statusHint: "オプションのカレンダー連携",
  google_stepAuth: "3. 認証：Google のリンクを開き、必要に応じてコードを貼り付け",
  google_stepClient: "1. Google Cloud でデスクトップアプリの OAuth クライアントを作成し、JSON を貼り付け",
  google_stepToken: "または既存の google_token.json を貼り付け",
  google_submitCode: "コードを送信",
  google_title: "Google Calendar",
  google_token: "トークン",
  google_tokenMissing: "トークンがありません",
  google_tokenPlaceholder: "google_token.json またはその内容を貼り付け",
  google_tokenReady: "トークンを保存しました",
  importAction: "操作",
  importAction_create: "作成",
  importAction_link: "関連付け",
  importAction_skip: "スキップ",
  importApply: "選択項目をインポート",
  importConfidence_high: "信頼度：高",
  importConfidence_low: "信頼度：低",
  importConfidence_medium: "信頼度：中",
  importDone: "{count} 件をインポートしました",
  importDuplicate: "重複",
  importEmpty: "インポートできるカレンダーイベントが見つかりません。",
  importHint: "サブスクリプションに変換するカレンダーイベントを選択してください。",
  importIncludeUnmarked: "未マークのイベントを含める",
  importMatched: "既存と一致",
  importOpen: "カレンダーからインポート",
  importSkip: "インポートをスキップ",
  importSource_managed: "Hermes",
  importSource_unmarked: "未マーク",
  importTitle: "カレンダーからインポート",
  insights: "分析",
  insightsHint: "年間換算コストと通貨の構成",
  keepLocal: "Hermes を残す",
  keepRemote: "カレンダーを残す",
  labels: {
    today: "今日",
    tomorrow: "明日",
    days_overdue: {
      one: "{count} 日超過",
      other: "{count} 日超過",
      few: "{count} 日超過",
      many: "{count} 日超過"
    },
    days_in: {
      one: "{count} 日後",
      other: "{count} 日後",
      few: "{count} 日後",
      many: "{count} 日後"
    }
  },
  markPaid: "支払い済みにする",
  markWholeMonth: "月全体を支払い済みにする",
  markedPaid: "支払い済みにしました",
  markedWhole: "月全体を支払い済みにしました",
  monthCol: "月",
  monthHint: "選択した月",
  monthTable: "月",
  monthTableHint: "前払いと予定の比較",
  monthTotal: "月合計",
  nameHint: "Netflix",
  nextCharge: "次回請求",
  noNextCharge: "次回請求なし",
  other: "その他",
  pageTitle: "サブスクリプション",
  paid: "支払い済み",
  paidBadge: "支払い済み",
  paidCol: "支払い済み",
  passed: "経過",
  perDay: "1 日あたり",
  perMonth: "1 か月あたり",
  perYear: "1 年あたり",
  perYearTotal: "年間",
  planned: "予定",
  plannedCol: "予定",
  policy_ask: "確認する",
  policy_autoSync: "自動同期",
  policy_conflict: "競合ポリシー",
  policy_conflictHint: "両方で同じ項目が変更されたときの動作",
  policy_local: "Hermes を優先",
  policy_remote: "カレンダーを優先",
  policy_syncDebounceMs: "同期のデバウンス（ミリ秒）",
  policy_syncDebounceMsHint: "ローカル変更を同期する前の待機時間",
  policy_syncOnChange: "変更時に同期",
  policy_syncOnChangeHint: "ローカルの編集をカレンダーに自動で反映",
  refresh: "更新",
  reminderOnly: "リマインダーのみ",
  remove: "削除",
  removeTitle: "サブスクリプションを削除しますか？",
  removed: "サブスクリプションを削除しました",
  retry: "再試行",
  save: "保存",
  saved: "保存しました",
  saving: "保存中…",
  search: "サブスクリプションを検索",
  settings_auto: "自動（言語に合わせる）",
  settings_baseCurrency: "基準通貨",
  settings_baseCurrencyHint: "換算後の合計に使用",
  settings_chatButton: "入力欄のボタンを表示",
  settings_clearRates: "レートキャッシュをクリア",
  settings_convert: "合計を換算",
  settings_convertHint: "合計を基準通貨で表示",
  settings_dataPath: "プラグインのデータフォルダー",
  settings_defaultTab: "デフォルトタブ",
  settings_export: "データをエクスポート",
  settings_exportHint: "サブスクリプションを JSON、CSV、ICS でダウンロード",
  settings_horizonDays: "今後の表示期間",
  settings_paths: "パス",
  settings_rates: "為替レート",
  settings_ratesCleared: "レートキャッシュをクリアしました",
  settings_ratesHint: "open.er-api.com から 12 時間キャッシュ",
  settings_remindDays: "デフォルトのリマインダー日数",
  settings_remindDaysHint: "新しいサブスクリプションに使用",
  settings_saveFailed: "設定を保存できませんでした",
  settings_saved: "保存しました",
  settings_saving: "保存中…",
  sortBy: "並び替え",
  statFrozen: "年間の凍結額",
  statMonth: "今月",
  statOneOff: "単発の支払い",
  statPaidAhead: "前払い済み",
  statPlanned: "予定",
  statRemaining: "今月の残り",
  statYear: "年間の定期支出",
  statYearAll: "年間合計",
  statYearRecurring: "年間の定期支出",
  structure: "支出の構成",
  structureHint: "カテゴリ別の年間コスト",
  sync: "カレンダーを同期",
  syncCancel: "同期をキャンセル",
  syncCreated: "作成",
  syncDeleted: "削除",
  syncDone: "同期完了",
  syncHint: "ローカルの変更を反映し、カレンダーの編集を取り込む",
  syncPhase: "フェーズ",
  syncPulled: "取得",
  syncRunning: "同期中…",
  syncStarted: "カレンダーの同期を開始しました",
  syncTitle: "カレンダー同期",
  syncUpdated: "更新",
  tabAll: "すべてのサブスクリプション",
  tabMonth: "月",
  tabOverview: "概要",
  tabUpcoming: "今後",
  tabYear: "年",
  thisMonthHint: "現在の月",
  timeline: "月別の支払い",
  timelineHint: "今後 12 か月、緑は前払い済み",
  top: "年間で最も高額",
  topHint: "年間コスト上位 5 件",
  totalCol: "合計",
  totalShort: "合計",
  unfreeze: "凍結解除",
  unfrozenDone: "サブスクリプションを再開しました",
  unmarkPaid: "支払い済みマークを消す",
  unmarkWholeMonth: "月全体のマークを消す",
  unmarkedPaid: "支払い済みマークを消しました",
  unmarkedWhole: "月のマークを消しました",
  upcoming: "今後の請求",
  updated: "更新済み",
  welcomeBody: "最初のサブスクリプションを追加するか、設定でカレンダーを接続してください。",
  welcomeTitle: "サブスクリプションへようこそ",
  yearAllHint: "12 か月間の定期 + 単発",
  nav: {
    subscriptions: "サブスクリプション"
  },
  palette: {
    open: "サブスクリプション：ページを開く",
    month: "サブスクリプション：今月",
    upcoming: "サブスクリプション：今後の請求",
    year: "サブスクリプション：年とグラフ",
    sync: "サブスクリプション：カレンダーを同期",
    settings: "サブスクリプション：設定",
    calendar: "サブスクリプション: カレンダー"
  },
  composer: {
    subscriptions: "サブスクリプション"
  },
  openPage: "サブスクリプションを開く",
  openPageTip: "サブスクリプションページを開く",
  filterAll: "すべて",
  filterRecurring: "定期",
  filterOneOff: "単発",
  filterPaid: "支払い済み",
  filterFrozen: "凍結",
  sortDate: "次回請求",
  sortYear: "年間コスト",
  sortAmount: "金額",
  sortName: "名前",
  ratesIncomplete: "一部の通貨を換算できませんでした。通貨ごとの合計を表示しています。",
  settings_general: "一般",
  settings_calendars: "カレンダー",
  settings_data: "データ",
  settings_about: "概要",
  moreActions: "その他の操作",
  tabCalendar: "カレンダー",
  notify_test_message: "Hermes Subscriptions からのテスト通知です。",
  settings_notifications: "通知",
  telegram_title: "ゲートウェイ通知",
  telegram_statusHint: "毎日まもなくの請求を確認して Telegram に送信します",
  telegram_enabled: "リマインダーを有効にする",
  telegram_enabledHint: "LLM トークンを使わずに Hermes cron の定期チェックを実行",
  telegram_disabled: "オフ",
  telegram_active: "有効",
  telegram_unavailableHint: "Hermes cron を利用できないため、ここでは Telegram リマインダーを予約できません。",
  telegram_time: "送信時刻",
  telegram_timeHint: "Hermes のタイムゾーンでの現地時刻（HH:MM）",
  telegram_target: "配信チャット",
  telegram_targetHint: "Hermes ゲートウェイを使用",
  telegram_homeChannel: "Telegram ホームチャンネル",
  telegram_sendTest: "テストメッセージを送信",
  telegram_testing: "送信中…",
  telegram_testSent: "テストメッセージを送信しました",
  telegram_lastRun: "前回の実行",
  telegram_nextRun: "次回の実行",
  telegram_never: "なし",
  telegram_todayCount: "今日のリマインダー：{count}",
  telegram_reminderHint: "各サブスクリプションのリマインダー日と請求日を使用します。支払い済みおよび凍結中のサブスクリプションはスキップされます。",
  historyTitle: "過去の月",
  historyHint: "直近 12 か月の請求",
  telegram_previewTitle: "今日のダイジェスト",
  telegram_previewEmpty: "今日の通知はありません。",
  settings_import: "ファイルをインポート",
  settings_importHint: "エクスポートした JSON または CSV ファイルから統合または復元",
  settings_importMerge: "統合",
  settings_importReplace: "置換",
  settings_importReplaceHint: "置換すると、バックアップを保存したうえで現在のすべてのサブスクリプションを削除します。",
  settings_importPreview: "{count} 件の準備完了: 新規 {created}、更新 {updated}",
  settings_importErrors: "{count} 件にエラーがあります",
  settings_importApply: "インポートを適用",
  settings_importDone: "インポートを適用しました",
  settings_importBackup: "バックアップを {name} として保存しました",
  settings_budgets: "予算",
  settings_monthlyBudget: "月次予算",
  settings_monthlyBudgetHint: "基準通貨。0 で無効",
  settings_yearlyBudget: "年次予算",
  settings_categoryBudgets: "カテゴリ別予算",
  settings_categoryBudgetsHint: "1 行に 1 件: カテゴリ=金額（月次）",
  budgetRemaining: "残り: {amount}",
  budgetExceeded: "予算超過: {amount}",
  forecastTitle: "今後 12 か月",
  forecastAverage: "平均: {amount}",
  priceChangesTitle: "価格変更",
  priceChangesHint: "最近のサブスクリプション価格変更",
  telegram_schedule: "スケジュール",
  telegram_scheduleDaily: "毎日",
  telegram_scheduleWeekly: "毎週",
  telegram_weekday: "曜日",
  telegram_remindOnDay: "請求日にリマインド",
  telegram_remindOnDayHint: "請求日当日のリマインダーを含める",
  settings_backups: "バックアップ",
  settings_backupsHint: "置換インポートの前に自動作成されたコピー",
  settings_backupsEmpty: "バックアップはまだありません。",
  settings_restoredDone: "復元しました",
  restore: "復元",
  trashTitle: "最近削除した項目",
  trashHint: "削除したサブスクリプションはここから復元できます",
  trashEmpty: "削除されたサブスクリプションはありません。",
  bulkSelected: "{count} 件選択中",
  bulkCategory: "カテゴリを設定",
  bulkClear: "クリア",
  bulkDeleteTitle: "選択したサブスクリプションを削除しますか？",
  selectAll: "すべて選択",
  selectRow: "{name} を選択"
};

// locales/ko.json
var ko_default = {
  meta: {
    name: "구독"
  },
  errors: {
    bad_request: "요청이 올바르지 않습니다.",
    subscription_not_found: "‘{query}’와 일치하는 구독이 없습니다.",
    not_found: "찾을 수 없습니다.",
    validation_error: "‘{field}’ 필드를 확인하세요.",
    invalid_name: "구독 이름은 필수입니다.",
    invalid_amount: "금액은 0 이상의 숫자여야 합니다.",
    invalid_currency: "통화는 3자리 ISO 코드여야 합니다.",
    invalid_period: "지원되는 주기를 선택하세요.",
    invalid_day: "일은 1에서 31 사이여야 합니다.",
    invalid_month: "월은 1에서 12 사이여야 합니다.",
    invalid_weekday: "요일은 월요일에서 일요일 사이여야 합니다.",
    invalid_date: "날짜는 올바른 YYYY-MM-DD 형식이어야 합니다.",
    invalid_remind_days: "알림 일수는 0에서 30 사이의 정수여야 합니다.",
    storage_corrupt: "저장된 데이터를 읽을 수 없습니다.",
    fx_unavailable: "지금은 환율을 사용할 수 없습니다.",
    google_not_configured: "Google Calendar가 연결되지 않았습니다.",
    google_no_client: "Google OAuth 클라이언트 자격 증명이 없습니다.",
    google_needs_auth: "Google 인증이 필요합니다.",
    google_auth_expired: "Google 인증이 만료되었습니다. 캘린더를 다시 연결하세요.",
    google_auth_failed: "Google 인증에 실패했습니다.",
    google_bad_client: "올바른 Google OAuth 클라이언트 JSON이 아닙니다.",
    google_bad_token: "올바른 Google 토큰 JSON이 아닙니다.",
    google_token_missing_client: "토큰에 일치하는 OAuth 클라이언트 ID와 시크릿이 필요합니다.",
    google_scope_missing: "Google Calendar 권한이 없습니다. 캘린더를 다시 연결하세요.",
    google_rate_limited: "Google에서 요청 속도를 늦추라고 요청했습니다. 잠시 후 다시 시도하세요.",
    google_unavailable: "지금은 Google Calendar를 사용할 수 없습니다.",
    google_bad_response: "Google에서 예상치 못한 응답을 반환했습니다.",
    calendar_not_found: "해당 캘린더를 찾을 수 없습니다.",
    calendar_no_access: "선택한 캘린더에 액세스할 수 없습니다.",
    event_not_found: "해당 캘린더 이벤트를 찾을 수 없습니다.",
    sync_in_progress: "동기화가 이미 실행 중입니다.",
    sync_cancelled: "동기화가 취소되었습니다.",
    import_review_required: "동기화하기 전에 기존 캘린더 이벤트를 검토하세요.",
    conflict_not_found: "해당 충돌이 더 이상 존재하지 않습니다.",
    conflict_stale: "불러온 후 충돌이 변경되었습니다. 업데이트된 값을 검토하세요.",
    network_error: "서버에 연결할 수 없습니다. 연결을 확인하고 다시 시도하세요.",
    response_too_large: "응답이 너무 큽니다.",
    unknown: "문제가 발생했습니다.",
    invalid_time: "시간 ‘{value}’이(가) 올바르지 않습니다. HH:MM 형식(00:00~23:59)을 사용하세요.",
    invalid_target: "‘{value}’은(는) 올바른 수신 대상이 아닙니다. ‘telegram’ 또는 ‘telegram:<chat_id>’ 형식의 대상을 선택하세요.",
    telegram_unavailable: "이 Hermes 설치에서는 Telegram 알림을 사용할 수 없습니다.",
    telegram_failed: "Telegram 알림을 보내거나 예약하지 못했습니다.",
    subscription_exists: "구독 ‘{name}’이(가) 이미 존재합니다.",
    subscription_ambiguous: "‘{query}’와 일치하는 구독이 여러 개입니다: {names}. 전체 이름이나 id를 사용하세요.",
    storage_error: "플러그인 데이터를 읽거나 저장할 수 없습니다. 디스크 공간, 권한 및 데이터 폴더를 확인하세요.",
    import_invalid_json: "가져오기 파일이 올바른 JSON이 아닙니다.",
    import_invalid_csv: "가져오기 파일이 ‘name’ 열이 있는 올바른 CSV가 아닙니다.",
    import_too_large: "가져오기 파일이 너무 큽니다({actual}자, 제한 {limit}).",
    import_too_many: "가져오기 항목이 너무 많습니다({count}개, 제한 {limit}개).",
    import_invalid_shape: "가져오기 JSON은 구독 목록이거나 ‘subscriptions’ 목록이 있는 객체여야 합니다.",
    google_auth_cancelled: "Google 인증이 취소되었거나 시간이 초과되었습니다."
  },
  warnings: {
    missing_amount: "“{name}”에 금액이 없습니다.",
    reminder_unsupported: "“{name}”의 일부 알림 일수는 Google 캘린더에 저장할 수 없습니다.",
    duplicate_event: "중복된 캘린더 이벤트를 무시했습니다({subscriptionId})."
  },
  periods: {
    monthly: "매월",
    quarterly: "분기별",
    yearly: "매년",
    weekly: "매주",
    once: "일회성"
  },
  periods_short: {
    monthly: "월",
    quarterly: "분기",
    yearly: "년",
    weekly: "주",
    once: "1회"
  },
  months: {
    "1": "1월",
    "2": "2월",
    "3": "3월",
    "4": "4월",
    "5": "5월",
    "6": "6월",
    "7": "7월",
    "8": "8월",
    "9": "9월",
    "10": "10월",
    "11": "11월",
    "12": "12월"
  },
  chat: {
    summary: "구독 · {date}\n이번 달: {month_total}\n올해(정기): {year_total}",
    not_configured: "아직 구독이 없습니다.",
    status_ok: "구독: {count}\n동결됨: {frozen}\n캘린더: {calendar}\n마지막 동기화: {last_sync}",
    status_sync: "동기화: {phase}{detail}",
    upcoming_header: "예정 결제",
    month_header: "{month} 결제",
    year_line: "올해(정기): {total}",
    rate_line: "환율: {date} · {base} ({source})",
    empty: "일치하는 구독이 없습니다.",
    more: "+{count}개 더",
    lang_set: "채팅 언어가 {locale}(으)로 설정되었습니다.",
    lang_unsupported: "{locale}은(는) 지원되지 않는 언어입니다.",
    search_header: "검색 결과",
    sync_started: "캘린더 동기화가 시작되었습니다.",
    sync_none: "연결된 캘린더가 없습니다.",
    conflicts: "미해결 충돌: {count}",
    added: "{name} 추가됨 — {amount} ({period}).",
    updated: "{name} 업데이트됨 — {amount} ({period}).",
    deleted: "{name} 삭제됨.",
    not_found: "“{query}”와 일치하는 구독이 없습니다.",
    ambiguous: "“{query}”와 일치하는 구독이 여러 개 있습니다: {names}. 전체 이름이나 ID를 사용하세요.",
    exists: "구독 “{name}”이 이미 있습니다.",
    list_header: "구독 ({count}):",
    paid_set: "{name}이(가) {month}에 결제됨으로 표시되었습니다.",
    unpaid_set: "{name}의 {month} 결제 표시가 해제되었습니다.",
    frozen_set: "{name}이(가) 동결되었습니다.",
    unfrozen_set: "{name}의 동결이 해제되었습니다.",
    edit_hint: "변경할 항목이 없습니다. field=value 형식으로 입력하세요. 예: amount=20 currency=USD period=monthly day=15.",
    help: "명령:\n• list — 모든 구독\n• add <이름> [금액] [통화] [주기] [일] — 구독 추가\n• edit <이름> field=value — 필드 변경\n• delete <이름> — 구독 삭제\n• paid|unpaid <이름> [YYYY-MM] — 월을 결제 완료로 표시\n• freeze|unfreeze <이름> [note=...] — 일시중지 또는 재개\n• status — 개수, 캘린더, 동기화 상태\n• upcoming [일] — 예정된 결제\n• month [YYYY-MM] — 월별 결제\n• sync — 캘린더 동기화 시작\n• lang <코드> — 채팅 응답 언어\n• <텍스트> — 구독 검색",
    paid_bulk_set: "{month}에 대해 {count}개 구독을 결제 완료로 표시했습니다.",
    unpaid_bulk_set: "{month}에 대해 {count}개 구독의 결제 완료 표시를 해제했습니다."
  },
  about_dataPath: "데이터 폴더",
  about_diagnosticsHint: "진단 정보(비밀 없음)",
  about_license: "라이선스",
  about_openRepository: "저장소 열기",
  about_outbound: "외부 호스트",
  about_outboundHosts: "open.er-api.com(환율), Google Calendar API(연결 후에만)",
  about_repository: "저장소",
  about_version: "버전",
  add: "구독 추가",
  addTitle: "새 구독",
  added: "구독을 추가했습니다",
  allSubs: "모든 구독",
  appLoading: "불러오는 중…",
  autoSync_6h: "6시간마다",
  autoSync_daily: "매일",
  autoSync_off: "끔",
  autoSync_weekly: "매주",
  backToOverview: "개요로 돌아가기",
  calendar_create: "캘린더 만들기",
  calendar_createHint: "전용 캘린더를 사용하면 구독 이벤트를 분리할 수 있습니다(시간대 {timeZone}).",
  calendar_createPlaceholder: "구독",
  calendar_none: "아직 선택한 캘린더가 없습니다",
  calendar_select: "이 캘린더 사용",
  calendar_selected: "선택됨",
  calendar_switchLeave: "이전 이벤트 유지",
  calendar_switchMove: "Hermes 이벤트 이동",
  calendar_switchPrompt: "Hermes 이벤트를 어디로 이동할까요?",
  calendar_title: "캘린더",
  cancel: "취소",
  categoryHint: "선택 사항: 소프트웨어, 엔터테인먼트…",
  clickMonth: "막대를 클릭하면 세부정보를 볼 수 있습니다",
  close: "닫기",
  conflictApply: "적용",
  conflictDestructiveConfirm: "로컬 또는 원격 데이터가 변경됩니다. 계속할까요?",
  conflictDestructiveTitle: "해결 확인",
  conflictKind_field_conflict: "필드 충돌",
  conflictKind_local_deleted_remote_changed: "로컬에서 삭제됨, 캘린더에서 변경됨",
  conflictKind_orphan_event: "구독이 없는 캘린더 이벤트",
  conflictKind_remote_deleted: "캘린더에서 삭제됨",
  conflictKind_unparseable_event: "읽을 수 없는 캘린더 이벤트",
  conflictLocal: "Hermes",
  conflictRemote: "캘린더",
  conflictStaleNotice: "불러온 후 충돌이 변경되었습니다. 새로 고침된 값을 검토하세요.",
  conflict_action_apply: "적용",
  conflict_action_delete_local: "로컬 구독 삭제",
  conflict_action_delete_remote: "캘린더 이벤트 삭제",
  conflict_action_ignore: "이벤트 무시",
  conflict_action_import: "구독으로 가져오기",
  conflict_action_recreate: "캘린더 이벤트 다시 만들기",
  conflict_action_restore: "구독 복원",
  conflict_action_rewrite: "Hermes에서 이벤트 다시 작성",
  conflictsEmpty: "미해결 충돌이 없습니다.",
  conflictsHint: "각 차이점에서 유지할 항목을 선택하세요.",
  conflictsTitle: "충돌",
  copied: "복사됨",
  copyFailed: "복사할 수 없습니다",
  copySummary: "요약 복사",
  copySummaryHint: "합계와 예정 결제의 텍스트 요약 복사",
  countCol: "개수",
  create: "만들기",
  currencyShare: "통화 비중",
  daysShort: "일",
  edit: "편집",
  editHint: "금액, 일정 및 알림.",
  editTitle: "구독 편집",
  empty: "여기에 아무것도 없습니다",
  emptyHint: "이 필터와 일치하는 항목이 없습니다.",
  emptyHorizonHint: "이 기간에는 결제가 없습니다 — 더 긴 범위를 시도하세요.",
  emptyMonthHint: "이번 달에는 결제가 없습니다.",
  errorTitle: "구독을 불러올 수 없습니다",
  fieldAmount: "금액",
  fieldCategory: "카테고리",
  fieldCurrency: "통화",
  fieldDate: "날짜(YYYY-MM-DD)",
  fieldDay: "결제일",
  fieldFrozen: "동결",
  fieldFrozenHint: "목록에는 남지만 합계와 캘린더에서는 제외됩니다",
  fieldMonth: "월",
  fieldName: "이름",
  fieldNote: "메모",
  fieldPeriod: "주기",
  fieldRemind: "사전 알림(일)",
  fieldWeekday: "요일",
  fields: {
    amount: "금액",
    currency: "통화",
    date: "날짜",
    day: "일",
    month: "월",
    name: "이름",
    note: "메모",
    period: "주기",
    remind_days: "알림",
    weekday: "요일"
  },
  freeze: "동결",
  frozenBadge: "동결됨",
  frozenDone: "구독을 동결했습니다",
  frozenHint: "합계, 예정 결제 및 캘린더에서 제외됩니다",
  frozenPanel: "동결된 구독",
  frozenSince: "동결일",
  googleState_error: "오류",
  googleState_expired: "인증 만료됨",
  googleState_needs_auth: "인증 필요",
  googleState_no_client: "OAuth 클라이언트 필요",
  googleState_not_configured: "연결되지 않음",
  googleState_ready: "연결됨",
  google_authDone: "인증 완료",
  google_authPending: "Google 인증을 기다리는 중…",
  google_cancelAuth: "인증 취소",
  google_client: "OAuth 클라이언트",
  google_clientId: "클라이언트 ID",
  google_clientMissing: "Google Cloud에서 데스크톱 OAuth 클라이언트를 만들고 해당 JSON을 여기에 붙여넣으세요.",
  google_clientPlaceholder: "다운로드한 OAuth 클라이언트 JSON 붙여넣기",
  google_clientReady: "OAuth 클라이언트를 저장했습니다",
  google_codePlaceholder: "인증 코드 또는 리디렉션 URL",
  google_connected: "연결됨",
  google_disconnect: "캘린더 연결 해제",
  google_disconnectConfirm: "이 플러그인에서 Google Calendar 연결을 해제할까요?",
  google_disconnectHint: "로컬 구독은 유지되며 캘린더 동기화가 중지됩니다.",
  google_disconnectRemoveEvents: "Hermes에서 만든 이벤트 삭제",
  google_disconnectRevoke: "Google 토큰 취소",
  google_disconnectTitle: "캘린더 연결 해제",
  google_disconnected: "캘린더 연결을 해제했습니다",
  google_disconnectedState: "연결되지 않음",
  google_importGate: "기존 이벤트 검토",
  google_importGateHint: "첫 동기화 전에 기존 캘린더 이벤트를 가져오거나 건너뛰어야 합니다.",
  google_lastSync: "마지막 동기화",
  google_links: "Google Cloud 링크",
  google_neverSynced: "동기화한 적 없음",
  google_openAudience: "테스트 사용자",
  google_openAuth: "인증 페이지 열기",
  google_openCredentials: "자격 증명",
  google_openDocs: "OAuth 문서",
  google_openLibrary: "Calendar API 사용 설정",
  google_saveClient: "OAuth 클라이언트 저장",
  google_saveToken: "토큰 저장",
  google_scopes: "부여된 범위",
  google_startAuth: "Google로 인증",
  google_status: "Google Calendar",
  google_statusHint: "선택적 캘린더 연동",
  google_stepAuth: "3. 인증: Google 링크를 열고 필요하면 코드를 붙여넣으세요",
  google_stepClient: "1. Google Cloud에서 데스크톱 OAuth 클라이언트를 만들고 JSON을 붙여넣으세요",
  google_stepToken: "또는 기존 google_token.json 붙여넣기",
  google_submitCode: "코드 제출",
  google_title: "Google Calendar",
  google_token: "토큰",
  google_tokenMissing: "아직 토큰이 없습니다",
  google_tokenPlaceholder: "google_token.json 또는 해당 내용 붙여넣기",
  google_tokenReady: "토큰을 저장했습니다",
  importAction: "작업",
  importAction_create: "만들기",
  importAction_link: "연결",
  importAction_skip: "건너뛰기",
  importApply: "선택 항목 가져오기",
  importConfidence_high: "신뢰도 높음",
  importConfidence_low: "신뢰도 낮음",
  importConfidence_medium: "신뢰도 중간",
  importDone: "{count}개 항목을 가져왔습니다",
  importDuplicate: "중복",
  importEmpty: "가져올 캘린더 이벤트를 찾을 수 없습니다.",
  importHint: "구독으로 변환할 캘린더 이벤트를 선택하세요.",
  importIncludeUnmarked: "표시되지 않은 이벤트 포함",
  importMatched: "기존 항목과 일치",
  importOpen: "캘린더에서 가져오기",
  importSkip: "가져오기 건너뛰기",
  importSource_managed: "Hermes",
  importSource_unmarked: "표시 안 됨",
  importTitle: "캘린더에서 가져오기",
  insights: "인사이트",
  insightsHint: "연간 환산 비용 및 통화 구성",
  keepLocal: "Hermes 유지",
  keepRemote: "캘린더 유지",
  labels: {
    today: "오늘",
    tomorrow: "내일",
    days_overdue: {
      one: "{count}일 연체",
      other: "{count}일 연체",
      few: "{count}일 연체",
      many: "{count}일 연체"
    },
    days_in: {
      one: "{count}일 후",
      other: "{count}일 후",
      few: "{count}일 후",
      many: "{count}일 후"
    }
  },
  markPaid: "결제 완료로 표시",
  markWholeMonth: "전체 월 결제 완료로 표시",
  markedPaid: "결제 완료로 표시했습니다",
  markedWhole: "전체 월을 결제 완료로 표시했습니다",
  monthCol: "월",
  monthHint: "선택한 월",
  monthTable: "월",
  monthTableHint: "선결제 vs 예정",
  monthTotal: "월 합계",
  nameHint: "Netflix",
  nextCharge: "다음 결제",
  noNextCharge: "다음 결제 없음",
  other: "기타",
  pageTitle: "구독",
  paid: "결제 완료",
  paidBadge: "결제 완료",
  paidCol: "결제 완료",
  passed: "지남",
  perDay: "일당",
  perMonth: "월당",
  perYear: "연당",
  perYearTotal: "연간",
  planned: "예정",
  plannedCol: "예정",
  policy_ask: "물어보기",
  policy_autoSync: "자동 동기화",
  policy_conflict: "충돌 정책",
  policy_conflictHint: "양쪽에서 같은 필드를 변경했을 때의 처리 방법",
  policy_local: "Hermes 우선",
  policy_remote: "캘린더 우선",
  policy_syncDebounceMs: "동기화 디바운스(ms)",
  policy_syncDebounceMsHint: "로컬 변경을 동기화하기 전 지연 시간",
  policy_syncOnChange: "변경 시 동기화",
  policy_syncOnChangeHint: "로컬 편집을 캘린더에 자동으로 푸시",
  refresh: "새로 고침",
  reminderOnly: "알림만",
  remove: "삭제",
  removeTitle: "구독을 삭제할까요?",
  removed: "구독을 삭제했습니다",
  retry: "다시 시도",
  save: "저장",
  saved: "저장됨",
  saving: "저장 중…",
  search: "구독 검색",
  settings_auto: "자동(언어 기준)",
  settings_baseCurrency: "기본 통화",
  settings_baseCurrencyHint: "환산된 합계에 사용",
  settings_chatButton: "입력창 버튼 표시",
  settings_clearRates: "환율 캐시 지우기",
  settings_convert: "합계 환산",
  settings_convertHint: "기본 통화로 합계 표시",
  settings_dataPath: "플러그인 데이터 폴더",
  settings_defaultTab: "기본 탭",
  settings_export: "데이터 내보내기",
  settings_exportHint: "구독을 JSON, CSV 또는 ICS로 다운로드",
  settings_horizonDays: "예정 기간",
  settings_paths: "경로",
  settings_rates: "환율",
  settings_ratesCleared: "환율 캐시를 지웠습니다",
  settings_ratesHint: "open.er-api.com에서 12시간 캐시",
  settings_remindDays: "기본 알림 일수",
  settings_remindDaysHint: "새 구독에 사용",
  settings_saveFailed: "설정을 저장할 수 없습니다",
  settings_saved: "저장됨",
  settings_saving: "저장 중…",
  sortBy: "정렬 기준",
  statFrozen: "연간 동결 금액",
  statMonth: "이번 달",
  statOneOff: "일회성 결제",
  statPaidAhead: "선결제",
  statPlanned: "예정",
  statRemaining: "이번 달 남은 금액",
  statYear: "연간 정기 지출",
  statYearAll: "연간 합계",
  statYearRecurring: "연간 정기 지출",
  structure: "지출 구조",
  structureHint: "카테고리별 연간 비용",
  sync: "캘린더 동기화",
  syncCancel: "동기화 취소",
  syncCreated: "생성됨",
  syncDeleted: "삭제됨",
  syncDone: "동기화 완료",
  syncHint: "로컬 변경을 푸시하고 캘린더 편집을 가져옴",
  syncPhase: "단계",
  syncPulled: "가져옴",
  syncRunning: "동기화 중…",
  syncStarted: "캘린더 동기화가 시작되었습니다",
  syncTitle: "캘린더 동기화",
  syncUpdated: "업데이트됨",
  tabAll: "모든 구독",
  tabMonth: "월",
  tabOverview: "개요",
  tabUpcoming: "예정",
  tabYear: "연간",
  thisMonthHint: "현재 월",
  timeline: "월별 결제",
  timelineHint: "다음 12개월, 녹색은 선결제",
  top: "연간 최고 비용",
  topHint: "연간 비용 상위 5개",
  totalCol: "합계",
  totalShort: "합계",
  unfreeze: "동결 해제",
  unfrozenDone: "구독이 다시 활성화되었습니다",
  unmarkPaid: "결제 완료 표시 해제",
  unmarkWholeMonth: "전체 월 표시 해제",
  unmarkedPaid: "결제 완료 표시를 해제했습니다",
  unmarkedWhole: "월 표시를 해제했습니다",
  upcoming: "예정 결제",
  updated: "업데이트됨",
  welcomeBody: "첫 구독을 추가하거나 설정에서 캘린더를 연결하세요.",
  welcomeTitle: "구독에 오신 것을 환영합니다",
  yearAllHint: "12개월간 정기 + 일회성",
  nav: {
    subscriptions: "구독"
  },
  palette: {
    open: "구독: 페이지 열기",
    month: "구독: 이번 달",
    upcoming: "구독: 예정 결제",
    year: "구독: 연간 및 차트",
    sync: "구독: 캘린더 동기화",
    settings: "구독: 설정",
    calendar: "구독: 캘린더"
  },
  composer: {
    subscriptions: "구독"
  },
  openPage: "구독 열기",
  openPageTip: "구독 페이지 열기",
  filterAll: "전체",
  filterRecurring: "정기",
  filterOneOff: "일회성",
  filterPaid: "결제 완료",
  filterFrozen: "동결됨",
  sortDate: "다음 결제",
  sortYear: "연간 비용",
  sortAmount: "금액",
  sortName: "이름",
  ratesIncomplete: "일부 통화를 변환할 수 없어 통화별 합계를 표시합니다.",
  settings_general: "일반",
  settings_calendars: "캘린더",
  settings_data: "데이터",
  settings_about: "정보",
  moreActions: "추가 작업",
  tabCalendar: "캘린더",
  notify_test_message: "Hermes Subscriptions의 테스트 알림입니다.",
  settings_notifications: "알림",
  telegram_title: "게이트웨이 알림",
  telegram_statusHint: "매일 다가오는 결제를 확인해 Telegram으로 보냅니다",
  telegram_enabled: "알림 켜기",
  telegram_enabledHint: "LLM 토큰 없이 예약된 Hermes cron 검사 실행",
  telegram_disabled: "꺼짐",
  telegram_active: "활성",
  telegram_unavailableHint: "Hermes cron을 사용할 수 없어 여기서 Telegram 알림을 예약할 수 없습니다.",
  telegram_time: "전송 시간",
  telegram_timeHint: "Hermes 시간대의 현지 시간(HH:MM)",
  telegram_target: "수신 채팅",
  telegram_targetHint: "Hermes 게이트웨이 사용",
  telegram_homeChannel: "Telegram 홈 채널",
  telegram_sendTest: "테스트 메시지 보내기",
  telegram_testing: "보내는 중…",
  telegram_testSent: "테스트 메시지를 보냈습니다",
  telegram_lastRun: "마지막 실행",
  telegram_nextRun: "다음 실행",
  telegram_never: "없음",
  telegram_todayCount: "오늘의 알림: {count}",
  telegram_reminderHint: "각 구독의 알림 일수와 결제일을 사용하며, 결제 완료 및 동결된 구독은 건너뜁니다.",
  historyTitle: "지난 달",
  historyHint: "지난 12개월 결제",
  telegram_previewTitle: "오늘의 요약",
  telegram_previewEmpty: "오늘 예정된 알림이 없습니다.",
  settings_import: "파일 가져오기",
  settings_importHint: "내보낸 JSON 또는 CSV 파일에서 병합 또는 복원",
  settings_importMerge: "병합",
  settings_importReplace: "교체",
  settings_importReplaceHint: "교체하면 백업을 저장한 후 현재 모든 구독이 제거됩니다.",
  settings_importPreview: "{count}개 항목 준비됨: 신규 {created}, 업데이트 {updated}",
  settings_importErrors: "{count}개 항목에 오류가 있습니다",
  settings_importApply: "가져오기 적용",
  settings_importDone: "가져오기가 적용되었습니다",
  settings_importBackup: "백업이 {name}(으)로 저장되었습니다",
  settings_budgets: "예산",
  settings_monthlyBudget: "월간 예산",
  settings_monthlyBudgetHint: "기본 통화, 0은 비활성화",
  settings_yearlyBudget: "연간 예산",
  settings_categoryBudgets: "카테고리 예산",
  settings_categoryBudgetsHint: "한 줄에 하나: 카테고리=금액(월간)",
  budgetRemaining: "남음: {amount}",
  budgetExceeded: "초과 금액: {amount}",
  forecastTitle: "다음 12개월",
  forecastAverage: "평균: {amount}",
  priceChangesTitle: "가격 변경",
  priceChangesHint: "최근 구독 가격 변경",
  telegram_schedule: "일정",
  telegram_scheduleDaily: "매일",
  telegram_scheduleWeekly: "매주",
  telegram_weekday: "요일",
  telegram_remindOnDay: "결제일에 알림",
  telegram_remindOnDayHint: "결제일 당일에 알림 포함",
  settings_backups: "백업",
  settings_backupsHint: "교체 가져오기 전에 자동 생성된 사본",
  settings_backupsEmpty: "아직 백업이 없습니다.",
  settings_restoredDone: "복원됨",
  restore: "복원",
  trashTitle: "최근 삭제됨",
  trashHint: "삭제된 구독을 여기서 복원할 수 있습니다",
  trashEmpty: "삭제된 구독이 없습니다.",
  bulkSelected: "{count}개 선택됨",
  bulkCategory: "카테고리 설정",
  bulkClear: "지우기",
  bulkDeleteTitle: "선택한 구독을 삭제할까요?",
  selectAll: "모두 선택",
  selectRow: "{name} 선택"
};

// locales/pt.json
var pt_default = {
  meta: {
    name: "Assinaturas"
  },
  errors: {
    bad_request: "A solicitação é inválida.",
    subscription_not_found: "Nenhuma assinatura corresponde a «{query}».",
    not_found: "Não encontrado.",
    validation_error: "Verifique o campo «{field}».",
    invalid_name: "É obrigatório informar um nome para a assinatura.",
    invalid_amount: "O valor deve ser um número não negativo.",
    invalid_currency: "A moeda deve ser um código ISO de 3 letras.",
    invalid_period: "Escolha um período compatível.",
    invalid_day: "O dia do mês deve estar entre 1 e 31.",
    invalid_month: "O mês deve estar entre 1 e 12.",
    invalid_weekday: "O dia da semana deve estar entre segunda-feira e domingo.",
    invalid_date: "A data deve ser uma data válida no formato YYYY-MM-DD.",
    invalid_remind_days: "Os dias de lembrete devem ser números inteiros entre 0 e 30.",
    storage_corrupt: "Não foi possível ler os dados armazenados.",
    fx_unavailable: "As taxas de câmbio estão indisponíveis no momento.",
    google_not_configured: "O Google Calendar não está conectado.",
    google_no_client: "As credenciais do cliente OAuth do Google estão ausentes.",
    google_needs_auth: "É necessária autorização do Google.",
    google_auth_expired: "A autorização do Google expirou. Reconecte o calendário.",
    google_auth_failed: "Falha na autorização do Google.",
    google_bad_client: "Este não é um JSON de cliente OAuth do Google válido.",
    google_bad_token: "Este não é um JSON de token do Google válido.",
    google_token_missing_client: "O token precisa do id e do segredo do cliente OAuth correspondente.",
    google_scope_missing: "A permissão do Google Calendar está ausente. Reconecte o calendário.",
    google_rate_limited: "O Google pediu para diminuirmos o ritmo. Tente novamente em breve.",
    google_unavailable: "O Google Calendar está indisponível no momento.",
    google_bad_response: "O Google retornou uma resposta inesperada.",
    calendar_not_found: "Esse calendário não foi encontrado.",
    calendar_no_access: "Sem acesso ao calendário selecionado.",
    event_not_found: "Esse evento do calendário não foi encontrado.",
    sync_in_progress: "Uma sincronização já está em andamento.",
    sync_cancelled: "A sincronização foi cancelada.",
    import_review_required: "Revise os eventos existentes do calendário antes de sincronizar.",
    conflict_not_found: "Esse conflito não existe mais.",
    conflict_stale: "O conflito mudou desde que foi carregado. Revise os valores atualizados.",
    network_error: "Não foi possível acessar o servidor. Verifique sua conexão e tente novamente.",
    response_too_large: "A resposta era muito grande.",
    unknown: "Algo deu errado.",
    invalid_time: "O horário «{value}» é inválido. Use HH:MM entre 00:00 e 23:59.",
    invalid_target: "«{value}» não é um destino válido. Escolha «telegram» ou um destino como «telegram:<chat_id>».",
    telegram_unavailable: "As notificações do Telegram não estão disponíveis nesta instalação do Hermes.",
    telegram_failed: "Não foi possível enviar ou agendar as notificações do Telegram.",
    subscription_exists: "A assinatura «{name}» já existe.",
    subscription_ambiguous: "Várias assinaturas correspondem a «{query}»: {names}. Use o nome completo ou o id.",
    storage_error: "Não foi possível ler ou gravar os dados do plugin. Verifique o espaço em disco, as permissões e a pasta de dados.",
    import_invalid_json: "O arquivo de importação não é um JSON válido.",
    import_invalid_csv: "O arquivo de importação não é um CSV válido com uma coluna «name».",
    import_too_large: "O arquivo de importação é muito grande ({actual} caracteres; limite {limit}).",
    import_too_many: "A importação tem demasiadas entradas ({count}; limite {limit}).",
    import_invalid_shape: "O JSON de importação deve ser uma lista de assinaturas ou um objeto com uma lista «subscriptions».",
    google_auth_cancelled: "A autorização do Google foi cancelada ou expirou."
  },
  warnings: {
    missing_amount: "“{name}” não tem valor.",
    reminder_unsupported: "Alguns dias de lembrete não podem ser salvos no Google Agenda para “{name}”.",
    duplicate_event: "Evento de calendário duplicado ignorado ({subscriptionId})."
  },
  periods: {
    monthly: "mensal",
    quarterly: "trimestral",
    yearly: "anual",
    weekly: "semanal",
    once: "único"
  },
  periods_short: {
    monthly: "mês",
    quarterly: "trim",
    yearly: "ano",
    weekly: "sem",
    once: "único"
  },
  months: {
    "1": "Janeiro",
    "2": "Fevereiro",
    "3": "Março",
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
    summary: "Assinaturas · {date}\nEste mês: {month_total}\nEste ano (recorrentes): {year_total}",
    not_configured: "Ainda não há assinaturas.",
    status_ok: "Assinaturas: {count}\nCongeladas: {frozen}\nCalendário: {calendar}\nÚltima sincronização: {last_sync}",
    status_sync: "Sincronização: {phase}{detail}",
    upcoming_header: "Próximas cobranças",
    month_header: "Cobranças de {month}",
    year_line: "Este ano (recorrentes): {total}",
    rate_line: "Taxa: {date} · {base} ({source})",
    empty: "Nenhuma assinatura correspondeu.",
    more: "+{count} a mais",
    lang_set: "Idioma do chat definido como {locale}.",
    lang_unsupported: "{locale} não é um idioma compatível.",
    search_header: "Correspondências",
    sync_started: "Sincronização do calendário iniciada.",
    sync_none: "Nenhum calendário está conectado.",
    conflicts: "Conflitos abertos: {count}",
    added: "Adicionada {name} — {amount} ({period}).",
    updated: "Atualizada {name} — {amount} ({period}).",
    deleted: "Removida {name}.",
    not_found: "Nenhuma assinatura corresponde a «{query}».",
    ambiguous: "Várias assinaturas correspondem a «{query}»: {names}. Use o nome completo ou o id.",
    exists: "A assinatura «{name}» já existe.",
    list_header: "Assinaturas ({count}):",
    paid_set: "{name} marcada como paga em {month}.",
    unpaid_set: "Marcação de paga de {name} em {month} removida.",
    frozen_set: "{name} está congelada.",
    unfrozen_set: "{name} está descongelada.",
    edit_hint: "Nada para alterar. Use field=value, por exemplo amount=20 currency=USD period=monthly day=15.",
    help: "Comandos:\n• list — todas as assinaturas\n• add <nome> [valor] [moeda] [período] [dia] — adicionar uma assinatura\n• edit <nome> field=value — alterar campos\n• delete <nome> — remover uma assinatura\n• paid|unpaid <nome> [AAAA-MM] — marcar um mês como pago\n• freeze|unfreeze <nome> [note=...] — pausar ou retomar\n• status — contagem, calendário e estado da sincronização\n• upcoming [dias] — próximas cobranças\n• month [AAAA-MM] — cobranças de um mês\n• sync — iniciar a sincronização do calendário\n• lang <código> — idioma das respostas do chat\n• <texto> — pesquisar assinaturas",
    paid_bulk_set: "{count} assinaturas marcadas como pagas para {month}.",
    unpaid_bulk_set: "{count} assinaturas marcadas como não pagas para {month}."
  },
  about_dataPath: "Pasta de dados",
  about_diagnosticsHint: "Diagnóstico (sem segredos)",
  about_license: "Licença",
  about_openRepository: "Abrir repositório",
  about_outbound: "Hosts de saída",
  about_outboundHosts: "open.er-api.com (taxas de câmbio), API do Google Calendar (apenas depois de conectar)",
  about_repository: "Repositório",
  about_version: "Versão",
  add: "Adicionar assinatura",
  addTitle: "Nova assinatura",
  added: "Assinatura adicionada",
  allSubs: "Todas as assinaturas",
  appLoading: "Carregando…",
  autoSync_6h: "A cada 6 horas",
  autoSync_daily: "Diariamente",
  autoSync_off: "Desativado",
  autoSync_weekly: "Semanalmente",
  backToOverview: "Voltar à visão geral",
  calendar_create: "Criar um calendário",
  calendar_createHint: "Um calendário dedicado mantém os eventos de assinaturas separados (fuso horário {timeZone}).",
  calendar_createPlaceholder: "Assinaturas",
  calendar_none: "Nenhum calendário selecionado ainda",
  calendar_select: "Usar este calendário",
  calendar_selected: "Selecionado",
  calendar_switchLeave: "Deixar eventos antigos",
  calendar_switchMove: "Mover eventos do Hermes",
  calendar_switchPrompt: "Para onde devem ir os eventos do Hermes?",
  calendar_title: "Calendário",
  cancel: "Cancelar",
  categoryHint: "opcional: software, entretenimento…",
  clickMonth: "clique em uma barra para ver detalhes",
  close: "Fechar",
  conflictApply: "Aplicar",
  conflictDestructiveConfirm: "Isso altera dados locais ou remotos. Continuar?",
  conflictDestructiveTitle: "Confirmar resolução",
  conflictKind_field_conflict: "Conflito de campo",
  conflictKind_local_deleted_remote_changed: "Excluído localmente, alterado no calendário",
  conflictKind_orphan_event: "Evento no calendário sem assinatura",
  conflictKind_remote_deleted: "Excluído no calendário",
  conflictKind_unparseable_event: "Evento de calendário ilegível",
  conflictLocal: "Hermes",
  conflictRemote: "Calendário",
  conflictStaleNotice: "O conflito mudou desde que foi carregado. Revise os valores atualizados.",
  conflict_action_apply: "Aplicar",
  conflict_action_delete_local: "Excluir assinatura local",
  conflict_action_delete_remote: "Excluir evento do calendário",
  conflict_action_ignore: "Ignorar evento",
  conflict_action_import: "Importar como assinatura",
  conflict_action_recreate: "Recriar evento do calendário",
  conflict_action_restore: "Restaurar assinatura",
  conflict_action_rewrite: "Reescrever evento a partir do Hermes",
  conflictsEmpty: "Nenhum conflito aberto.",
  conflictsHint: "Escolha o que manter para cada diferença.",
  conflictsTitle: "Conflitos",
  copied: "Copiado",
  copyFailed: "Não foi possível copiar",
  copySummary: "Copiar resumo",
  copySummaryHint: "Copie um resumo em texto dos totais e próximas cobranças",
  countCol: "Quantidade",
  create: "Criar",
  currencyShare: "Distribuição por moeda",
  daysShort: "dias",
  edit: "Editar",
  editHint: "Valor, agenda e lembretes.",
  editTitle: "Editar assinatura",
  empty: "Nada por aqui",
  emptyHint: "Nada correspondeu a este filtro.",
  emptyHorizonHint: "Nenhuma cobrança neste horizonte — tente um intervalo maior.",
  emptyMonthHint: "Nenhuma cobrança neste mês.",
  errorTitle: "Não foi possível carregar as assinaturas",
  fieldAmount: "Valor",
  fieldCategory: "Categoria",
  fieldCurrency: "Moeda",
  fieldDate: "Data (YYYY-MM-DD)",
  fieldDay: "Dia da cobrança",
  fieldFrozen: "Congelada",
  fieldFrozenHint: "continua na lista, mas fica fora dos totais e do calendário",
  fieldMonth: "Mês",
  fieldName: "Nome",
  fieldNote: "Observação",
  fieldPeriod: "Período",
  fieldRemind: "Lembrar-me antes (dias)",
  fieldWeekday: "Dia da semana",
  fields: {
    amount: "Valor",
    currency: "Moeda",
    date: "Data",
    day: "Dia",
    month: "Mês",
    name: "Nome",
    note: "Observação",
    period: "Período",
    remind_days: "Lembretes",
    weekday: "Dia da semana"
  },
  freeze: "Congelar",
  frozenBadge: "congelada",
  frozenDone: "Assinatura congelada",
  frozenHint: "Fora dos totais, das próximas cobranças e do calendário",
  frozenPanel: "Assinaturas congeladas",
  frozenSince: "Congelada desde",
  googleState_error: "Erro",
  googleState_expired: "Autorização expirada",
  googleState_needs_auth: "Autorização necessária",
  googleState_no_client: "Cliente OAuth necessário",
  googleState_not_configured: "Não conectado",
  googleState_ready: "Conectado",
  google_authDone: "Autorização concluída",
  google_authPending: "Aguardando autorização do Google…",
  google_cancelAuth: "Cancelar autorização",
  google_client: "Cliente OAuth",
  google_clientId: "ID do cliente",
  google_clientMissing: "Crie um cliente OAuth de Desktop no Google Cloud e cole o JSON aqui.",
  google_clientPlaceholder: "Cole o JSON do cliente OAuth baixado",
  google_clientReady: "Cliente OAuth salvo",
  google_codePlaceholder: "Código de autorização ou URL de redirecionamento",
  google_connected: "Conectado",
  google_disconnect: "Desconectar calendário",
  google_disconnectConfirm: "Desconectar o Google Calendar deste plugin?",
  google_disconnectHint: "As assinaturas locais são mantidas; o calendário para de sincronizar.",
  google_disconnectRemoveEvents: "Remover eventos criados pelo Hermes",
  google_disconnectRevoke: "Revogar o token do Google",
  google_disconnectTitle: "Desconectar calendário",
  google_disconnected: "Calendário desconectado",
  google_disconnectedState: "Não conectado",
  google_importGate: "Revisar eventos existentes",
  google_importGateHint: "Os eventos existentes do calendário devem ser importados ou ignorados antes da primeira sincronização.",
  google_lastSync: "Última sincronização",
  google_links: "Links do Google Cloud",
  google_neverSynced: "Nunca sincronizado",
  google_openAudience: "Usuários de teste",
  google_openAuth: "Abrir página de autorização",
  google_openCredentials: "Credenciais",
  google_openDocs: "Documentação do OAuth",
  google_openLibrary: "Ativar Calendar API",
  google_saveClient: "Salvar cliente OAuth",
  google_saveToken: "Salvar token",
  google_scopes: "Escopos concedidos",
  google_startAuth: "Autorizar com o Google",
  google_status: "Google Calendar",
  google_statusHint: "Integração de calendário opcional",
  google_stepAuth: "3. Autorize: abra o link do Google e cole o código se necessário",
  google_stepClient: "1. Crie um cliente OAuth de Desktop no Google Cloud e cole o JSON",
  google_stepToken: "Ou cole um google_token.json existente",
  google_submitCode: "Enviar código",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Ainda não há token",
  google_tokenPlaceholder: "Cole google_token.json ou seu conteúdo",
  google_tokenReady: "Token salvo",
  importAction: "Ação",
  importAction_create: "Criar",
  importAction_link: "Vincular",
  importAction_skip: "Ignorar",
  importApply: "Importar selecionados",
  importConfidence_high: "Confiança alta",
  importConfidence_low: "Confiança baixa",
  importConfidence_medium: "Confiança média",
  importDone: "{count} itens importados",
  importDuplicate: "Duplicado",
  importEmpty: "Nenhum evento de calendário encontrado para importar.",
  importHint: "Escolha quais eventos do calendário transformar em assinaturas.",
  importIncludeUnmarked: "Incluir eventos não marcados",
  importMatched: "Corresponde a um existente",
  importOpen: "Importar do calendário",
  importSkip: "Pular importação",
  importSource_managed: "Hermes",
  importSource_unmarked: "Não marcado",
  importTitle: "Importar do calendário",
  insights: "Análises",
  insightsHint: "custos anualizados e mix de moedas",
  keepLocal: "Manter Hermes",
  keepRemote: "Manter calendário",
  labels: {
    today: "hoje",
    tomorrow: "amanhã",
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
  markPaid: "Marcar como pago",
  markWholeMonth: "Marcar o mês inteiro como pago",
  markedPaid: "Marcado como pago",
  markedWhole: "Mês inteiro marcado como pago",
  monthCol: "Mês",
  monthHint: "mês selecionado",
  monthTable: "Meses",
  monthTableHint: "pago antecipadamente vs. planejado",
  monthTotal: "Total do mês",
  nameHint: "Netflix",
  nextCharge: "Próxima cobrança",
  noNextCharge: "sem próxima cobrança",
  other: "Outros",
  pageTitle: "Assinaturas",
  paid: "Pago",
  paidBadge: "pago",
  paidCol: "Pago",
  passed: "passado",
  perDay: "Por dia",
  perMonth: "Por mês",
  perYear: "Por ano",
  perYearTotal: "por ano",
  planned: "Planejado",
  plannedCol: "Planejado",
  policy_ask: "Perguntar-me",
  policy_autoSync: "Sincronização automática",
  policy_conflict: "Política de conflitos",
  policy_conflictHint: "O que fazer quando ambos os lados alteraram o mesmo campo",
  policy_local: "Hermes vence",
  policy_remote: "Calendário vence",
  policy_syncDebounceMs: "Atraso de sincronização (ms)",
  policy_syncDebounceMsHint: "Atraso antes de sincronizar uma alteração local",
  policy_syncOnChange: "Sincronizar ao alterar",
  policy_syncOnChangeHint: "Enviar edições locais ao calendário automaticamente",
  refresh: "Atualizar",
  reminderOnly: "somente lembrete",
  remove: "Remover",
  removeTitle: "Remover assinatura?",
  removed: "Assinatura removida",
  retry: "Tentar novamente",
  save: "Salvar",
  saved: "Salvo",
  saving: "Salvando…",
  search: "Pesquisar assinaturas",
  settings_auto: "Automático (pelo idioma)",
  settings_baseCurrency: "Moeda base",
  settings_baseCurrencyHint: "Usada para totais combinados convertidos",
  settings_chatButton: "Mostrar botão do compositor",
  settings_clearRates: "Limpar cache de taxas",
  settings_convert: "Converter totais",
  settings_convertHint: "Mostrar um total combinado na moeda base",
  settings_dataPath: "Pasta de dados do plugin",
  settings_defaultTab: "Aba padrão",
  settings_export: "Exportar dados",
  settings_exportHint: "Baixar assinaturas como JSON, CSV ou ICS",
  settings_horizonDays: "Horizonte futuro",
  settings_paths: "Caminhos",
  settings_rates: "Taxas de câmbio",
  settings_ratesCleared: "Cache de taxas limpo",
  settings_ratesHint: "Em cache por 12 horas de open.er-api.com",
  settings_remindDays: "Dias de lembrete padrão",
  settings_remindDaysHint: "Usado para novas assinaturas",
  settings_saveFailed: "Não foi possível salvar as configurações",
  settings_saved: "Salvo",
  settings_saving: "Salvando…",
  sortBy: "Ordenar por",
  statFrozen: "Congelado por ano",
  statMonth: "Este mês",
  statOneOff: "Pagamentos únicos",
  statPaidAhead: "Pago antecipadamente",
  statPlanned: "Planejado",
  statRemaining: "Restante neste mês",
  statYear: "Recorrente por ano",
  statYearAll: "Total do ano",
  statYearRecurring: "Recorrente por ano",
  structure: "Estrutura de gastos",
  structureHint: "custo anual por categoria",
  sync: "Sincronizar calendário",
  syncCancel: "Cancelar sincronização",
  syncCreated: "Criados",
  syncDeleted: "Excluídos",
  syncDone: "Sincronização concluída",
  syncHint: "Enviar alterações locais e receber edições do calendário",
  syncPhase: "Fase",
  syncPulled: "Recebidos",
  syncRunning: "Sincronização em andamento…",
  syncStarted: "Sincronização do calendário iniciada",
  syncTitle: "Sincronização do calendário",
  syncUpdated: "Atualizados",
  tabAll: "Todas as assinaturas",
  tabMonth: "Mês",
  tabOverview: "Visão geral",
  tabUpcoming: "Próximas",
  tabYear: "Ano",
  thisMonthHint: "mês atual",
  timeline: "Pagamentos por mês",
  timelineHint: "próximos 12 meses, verde é pago antecipadamente",
  top: "Mais caros por ano",
  topHint: "5 principais por custo anual",
  totalCol: "Total",
  totalShort: "Total",
  unfreeze: "Descongelar",
  unfrozenDone: "A assinatura está ativa novamente",
  unmarkPaid: "Limpar marca de pago",
  unmarkWholeMonth: "Limpar mês inteiro",
  unmarkedPaid: "Marca de pago removida",
  unmarkedWhole: "Marcas do mês removidas",
  upcoming: "Próximas cobranças",
  updated: "atualizado",
  welcomeBody: "Adicione sua primeira assinatura ou conecte um calendário nas Configurações.",
  welcomeTitle: "Bem-vindo às Assinaturas",
  yearAllHint: "recorrentes + únicos em 12 meses",
  nav: {
    subscriptions: "Assinaturas"
  },
  palette: {
    open: "Assinaturas: abrir página",
    month: "Assinaturas: este mês",
    upcoming: "Assinaturas: próximas cobranças",
    year: "Assinaturas: ano e gráficos",
    sync: "Assinaturas: sincronizar calendário",
    settings: "Assinaturas: configurações",
    calendar: "Assinaturas: calendário"
  },
  composer: {
    subscriptions: "Assinaturas"
  },
  openPage: "Abrir assinaturas",
  openPageTip: "Abrir a página de Assinaturas",
  filterAll: "Todas",
  filterRecurring: "Recorrentes",
  filterOneOff: "Únicas",
  filterPaid: "Pagas",
  filterFrozen: "Congeladas",
  sortDate: "Próxima cobrança",
  sortYear: "Custo anual",
  sortAmount: "Valor",
  sortName: "Nome",
  ratesIncomplete: "Algumas moedas não puderam ser convertidas — os totais por moeda são exibidos.",
  settings_general: "Geral",
  settings_calendars: "Calendários",
  settings_data: "Dados",
  settings_about: "Sobre",
  moreActions: "Mais ações",
  tabCalendar: "Calendário",
  notify_test_message: "Notificação de teste do Hermes Subscriptions.",
  settings_notifications: "Notificações",
  telegram_title: "Notificações do gateway",
  telegram_statusHint: "Verifica diariamente as próximas cobranças e envia para o Telegram",
  telegram_enabled: "Ativar lembretes",
  telegram_enabledHint: "Executa uma verificação agendada do Hermes cron sem tokens de LLM",
  telegram_disabled: "Desativado",
  telegram_active: "Ativo",
  telegram_unavailableHint: "O Hermes cron não está disponível, então não é possível agendar lembretes do Telegram aqui.",
  telegram_time: "Hora de envio",
  telegram_timeHint: "Hora local no fuso horário do Hermes (HH:MM)",
  telegram_target: "Chat de entrega",
  telegram_targetHint: "Usa o gateway do Hermes",
  telegram_homeChannel: "Canal principal do Telegram",
  telegram_sendTest: "Enviar mensagem de teste",
  telegram_testing: "Enviando…",
  telegram_testSent: "Mensagem de teste enviada",
  telegram_lastRun: "Última execução",
  telegram_nextRun: "Próxima execução",
  telegram_never: "Nunca",
  telegram_todayCount: "Lembretes para hoje: {count}",
  telegram_reminderHint: "Usa os dias de lembrete de cada assinatura e o dia da cobrança; assinaturas pagas ou congeladas são ignoradas.",
  historyTitle: "Meses anteriores",
  historyHint: "Cobranças dos últimos 12 meses",
  telegram_previewTitle: "Resumo de hoje",
  telegram_previewEmpty: "Nada pendente hoje.",
  settings_import: "Importar arquivo",
  settings_importHint: "Mesclar ou restaurar assinaturas de um arquivo JSON ou CSV exportado",
  settings_importMerge: "Mesclar",
  settings_importReplace: "Substituir",
  settings_importReplaceHint: "Substituir remove todas as assinaturas atuais após salvar um backup.",
  settings_importPreview: "{count} entradas prontas: {created} novas, {updated} atualizadas",
  settings_importErrors: "{count} entradas com erros",
  settings_importApply: "Aplicar importação",
  settings_importDone: "Importação aplicada",
  settings_importBackup: "Backup salvo como {name}",
  settings_budgets: "Orçamentos",
  settings_monthlyBudget: "Orçamento mensal",
  settings_monthlyBudgetHint: "Moeda base; 0 desativa",
  settings_yearlyBudget: "Orçamento anual",
  settings_categoryBudgets: "Orçamentos por categoria",
  settings_categoryBudgetsHint: "Um por linha: Categoria=Valor (mensal)",
  budgetRemaining: "Restante: {amount}",
  budgetExceeded: "Excedido em {amount}",
  forecastTitle: "Próximos 12 meses",
  forecastAverage: "Média: {amount}",
  priceChangesTitle: "Mudanças de preço",
  priceChangesHint: "Atualizações recentes de preços",
  telegram_schedule: "Agendamento",
  telegram_scheduleDaily: "Diário",
  telegram_scheduleWeekly: "Semanal",
  telegram_weekday: "Dia da semana",
  telegram_remindOnDay: "Lembrar no dia da cobrança",
  telegram_remindOnDayHint: "Incluir um lembrete na própria data da cobrança",
  settings_backups: "Backups",
  settings_backupsHint: "Cópias automáticas criadas antes de uma importação de substituição",
  settings_backupsEmpty: "Ainda não há backups.",
  settings_restoredDone: "Restaurado",
  restore: "Restaurar",
  trashTitle: "Excluídos recentemente",
  trashHint: "Assinaturas excluídas podem ser restauradas aqui",
  trashEmpty: "Não há assinaturas excluídas.",
  bulkSelected: "{count} selecionados",
  bulkCategory: "Definir categoria",
  bulkClear: "Limpar",
  bulkDeleteTitle: "Remover as assinaturas selecionadas?",
  selectAll: "Selecionar tudo",
  selectRow: "Selecionar {name}"
};

// locales/ru.json
var ru_default = {
  meta: {
    name: "Подписки"
  },
  errors: {
    bad_request: "Некорректный запрос.",
    subscription_not_found: "Подписка «{query}» не найдена.",
    not_found: "Не найдено.",
    validation_error: "Проверьте поле «{field}».",
    invalid_name: "Нужно указать название подписки.",
    invalid_amount: "Сумма должна быть неотрицательным числом.",
    invalid_currency: "Валюта должна быть трёхбуквенным кодом ISO.",
    invalid_period: "Выберите поддерживаемый период.",
    invalid_day: "День месяца должен быть от 1 до 31.",
    invalid_month: "Месяц должен быть от 1 до 12.",
    invalid_weekday: "День недели должен быть от понедельника до воскресенья.",
    invalid_date: "Дата должна быть в формате ГГГГ-ММ-ДД.",
    invalid_remind_days: "Дни напоминаний должны быть целыми числами от 0 до 30.",
    storage_corrupt: "Не удалось прочитать сохранённые данные.",
    fx_unavailable: "Курсы валют сейчас недоступны.",
    google_not_configured: "Google Calendar не подключён.",
    google_no_client: "Отсутствуют учётные данные OAuth-клиента Google.",
    google_needs_auth: "Требуется авторизация Google.",
    google_auth_expired: "Срок авторизации Google истёк. Подключите календарь заново.",
    google_auth_failed: "Не удалось выполнить авторизацию Google.",
    google_bad_client: "Это некорректный JSON OAuth-клиента Google.",
    google_bad_token: "Это некорректный JSON токена Google.",
    google_token_missing_client: "Токену нужны соответствующие client id и secret OAuth-клиента.",
    google_scope_missing: "Нет разрешения на Google Calendar. Подключите календарь заново.",
    google_rate_limited: "Google попросил снизить частоту запросов. Повторите попытку чуть позже.",
    google_unavailable: "Google Calendar сейчас недоступен.",
    google_bad_response: "Google вернул неожиданный ответ.",
    calendar_not_found: "Календарь не найден.",
    calendar_no_access: "Нет доступа к выбранному календарю.",
    event_not_found: "Событие календаря не найдено.",
    sync_in_progress: "Синхронизация уже выполняется.",
    sync_cancelled: "Синхронизация отменена.",
    import_review_required: "Просмотрите существующие события календаря перед синхронизацией.",
    conflict_not_found: "Этого конфликта больше нет.",
    conflict_stale: "Конфликт изменился после загрузки. Проверьте обновлённые значения.",
    network_error: "Не удалось связаться с сервером. Проверьте подключение и повторите попытку.",
    response_too_large: "Ответ слишком большой.",
    unknown: "Что-то пошло не так.",
    invalid_time: "Время «{value}» указано неверно. Используйте формат ЧЧ:ММ от 00:00 до 23:59.",
    invalid_target: "«{value}» — недопустимый получатель уведомлений. Выберите «telegram» или цель вида «telegram:<chat_id>».",
    telegram_unavailable: "Уведомления Telegram недоступны в этой установке Hermes.",
    telegram_failed: "Не удалось отправить или запланировать уведомления Telegram.",
    subscription_exists: "Подписка «{name}» уже существует.",
    subscription_ambiguous: "По запросу «{query}» найдено несколько подписок: {names}. Уточните полное название или id.",
    storage_error: "Не удалось прочитать или сохранить данные плагина. Проверьте место на диске, права доступа и папку данных.",
    import_invalid_json: "Файл импорта не является корректным JSON.",
    import_invalid_csv: "Файл импорта не является корректным CSV с колонкой «name».",
    import_too_large: "Файл импорта слишком большой ({actual} символов; предел {limit}).",
    import_too_many: "В импорте слишком много записей ({count}; предел {limit}).",
    import_invalid_shape: "JSON импорта должен быть списком подписок или объектом со списком «subscriptions».",
    google_auth_cancelled: "Авторизация Google отменена или истекла по таймауту."
  },
  warnings: {
    missing_amount: "«{name}»: сумма не указана.",
    reminder_unsupported: "Некоторые дни напоминаний нельзя сохранить в Google Календаре для «{name}».",
    duplicate_event: "Повторное событие календаря пропущено ({subscriptionId})."
  },
  periods: {
    monthly: "ежемесячно",
    quarterly: "раз в квартал",
    yearly: "раз в год",
    weekly: "еженедельно",
    once: "разово"
  },
  periods_short: {
    monthly: "мес",
    quarterly: "кв",
    yearly: "год",
    weekly: "нед",
    once: "раз"
  },
  months: {
    "1": "январь",
    "2": "февраль",
    "3": "март",
    "4": "апрель",
    "5": "май",
    "6": "июнь",
    "7": "июль",
    "8": "август",
    "9": "сентябрь",
    "10": "октябрь",
    "11": "ноябрь",
    "12": "декабрь"
  },
  chat: {
    summary: "Подписки · {date}\nВ этом месяце: {month_total}\nЗа год (регулярные): {year_total}",
    not_configured: "Подписок пока нет.",
    status_ok: "Подписки: {count}\nЗаморожено: {frozen}\nКалендарь: {calendar}\nПоследняя синхронизация: {last_sync}",
    status_sync: "Синхронизация: {phase}{detail}",
    upcoming_header: "Ближайшие списания",
    month_header: "Списания за {month}",
    year_line: "За год (регулярные): {total}",
    rate_line: "Курс: {date} · {base} ({source})",
    empty: "Подходящих подписок нет.",
    more: "ещё +{count}",
    lang_set: "Язык чата: {locale}.",
    lang_unsupported: "{locale} не поддерживается.",
    search_header: "Совпадения",
    sync_started: "Синхронизация календаря запущена.",
    sync_none: "Календарь не подключён.",
    conflicts: "Открытых конфликтов: {count}",
    added: "Добавлено: {name} — {amount} ({period}).",
    updated: "Обновлено: {name} — {amount} ({period}).",
    deleted: "Удалено: {name}.",
    not_found: "Подписка по запросу «{query}» не найдена.",
    ambiguous: "Запросу «{query}» соответствует несколько подписок: {names}. Укажите полное название или id.",
    exists: "Подписка «{name}» уже существует.",
    list_header: "Подписки ({count}):",
    paid_set: "«{name}» отмечена оплаченной за {month}.",
    unpaid_set: "Отметка об оплате «{name}» за {month} снята.",
    frozen_set: "«{name}» заморожена.",
    unfrozen_set: "«{name}» разморожена.",
    edit_hint: "Нечего менять. Используйте field=value, например amount=20 currency=USD period=monthly day=15.",
    help: "Команды:\n• list — все подписки\n• add <название> [сумма] [валюта] [период] [день] — добавить подписку\n• edit <название> field=value — изменить поля\n• delete <название> — удалить подписку\n• paid|unpaid <название> [ГГГГ-ММ] — отметить месяц оплаченным\n• freeze|unfreeze <название> [note=...] — заморозить или разморозить\n• status — количество, календарь и синхронизация\n• upcoming [дней] — ближайшие списания\n• month [ГГГГ-ММ] — списания за месяц\n• sync — запустить синхронизацию календаря\n• lang <код> — язык ответов чата\n• <текст> — поиск по подпискам",
    paid_bulk_set: "Оплаченными за {month} отмечено подписок: {count}.",
    unpaid_bulk_set: "Отметка об оплате за {month} снята с подписок: {count}."
  },
  about_dataPath: "Папка данных",
  about_diagnosticsHint: "Диагностика (без секретов)",
  about_license: "Лицензия",
  about_openRepository: "Открыть репозиторий",
  about_outbound: "Внешние хосты",
  about_outboundHosts: "open.er-api.com (курсы валют), Google Calendar API (только после подключения)",
  about_repository: "Репозиторий",
  about_version: "Версия",
  add: "Добавить подписку",
  addTitle: "Новая подписка",
  added: "Подписка добавлена",
  allSubs: "Все подписки",
  appLoading: "Загрузка…",
  autoSync_6h: "Каждые 6 часов",
  autoSync_daily: "Ежедневно",
  autoSync_off: "Выключено",
  autoSync_weekly: "Еженедельно",
  backToOverview: "Назад к обзору",
  calendar_create: "Создать календарь",
  calendar_createHint: "Отдельный календарь отделяет события подписок от остальных (часовой пояс {timeZone}).",
  calendar_createPlaceholder: "Подписки",
  calendar_none: "Календарь ещё не выбран",
  calendar_select: "Использовать этот календарь",
  calendar_selected: "Выбран",
  calendar_switchLeave: "Оставить старые события",
  calendar_switchMove: "Перенести события Hermes",
  calendar_switchPrompt: "Куда перенести события Hermes?",
  calendar_title: "Календарь",
  cancel: "Отмена",
  categoryHint: "необязательно: софт, развлечения…",
  clickMonth: "нажмите на столбец, чтобы увидеть подробности",
  close: "Закрыть",
  conflictApply: "Применить",
  conflictDestructiveConfirm: "Это изменит локальные или удалённые данные. Продолжить?",
  conflictDestructiveTitle: "Подтвердите решение",
  conflictKind_field_conflict: "Конфликт полей",
  conflictKind_local_deleted_remote_changed: "Удалено локально, изменено в календаре",
  conflictKind_orphan_event: "Событие в календаре без подписки",
  conflictKind_remote_deleted: "Удалено в календаре",
  conflictKind_unparseable_event: "Нечитаемое событие календаря",
  conflictLocal: "Hermes",
  conflictRemote: "Календарь",
  conflictStaleNotice: "Конфликт изменился после загрузки. Проверьте обновлённые значения.",
  conflict_action_apply: "Применить",
  conflict_action_delete_local: "Удалить локальную подписку",
  conflict_action_delete_remote: "Удалить событие календаря",
  conflict_action_ignore: "Игнорировать событие",
  conflict_action_import: "Импортировать как подписку",
  conflict_action_recreate: "Создать событие календаря заново",
  conflict_action_restore: "Восстановить подписку",
  conflict_action_rewrite: "Перезаписать событие из Hermes",
  conflictsEmpty: "Открытых конфликтов нет.",
  conflictsHint: "Выберите, что сохранить для каждого расхождения.",
  conflictsTitle: "Конфликты",
  copied: "Скопировано",
  copyFailed: "Не удалось скопировать",
  copySummary: "Скопировать сводку",
  copySummaryHint: "Скопировать текстовую сводку итогов и ближайших списаний",
  countCol: "Количество",
  create: "Создать",
  currencyShare: "Доли валют",
  daysShort: "дн.",
  edit: "Изменить",
  editHint: "Сумма, расписание и напоминания.",
  editTitle: "Изменить подписку",
  empty: "Здесь пусто",
  emptyHint: "По этому фильтру ничего не найдено.",
  emptyHorizonHint: "В этом периоде списаний нет — попробуйте увеличить диапазон.",
  emptyMonthHint: "В этом месяце списаний нет.",
  errorTitle: "Не удалось загрузить подписки",
  fieldAmount: "Сумма",
  fieldCategory: "Категория",
  fieldCurrency: "Валюта",
  fieldDate: "Дата (ГГГГ-ММ-ДД)",
  fieldDay: "День списания",
  fieldFrozen: "Заморожена",
  fieldFrozenHint: "остаётся в списке, но исключается из итогов и календаря",
  fieldMonth: "Месяц",
  fieldName: "Название",
  fieldNote: "Заметка",
  fieldPeriod: "Период",
  fieldRemind: "Напомнить заранее (дней)",
  fieldWeekday: "День недели",
  fields: {
    amount: "Сумма",
    currency: "Валюта",
    date: "Дата",
    day: "День",
    month: "Месяц",
    name: "Название",
    note: "Заметка",
    period: "Период",
    remind_days: "Напоминания",
    weekday: "День недели"
  },
  freeze: "Заморозить",
  frozenBadge: "заморожена",
  frozenDone: "Подписка заморожена",
  frozenHint: "Исключена из итогов, ближайших списаний и календаря",
  frozenPanel: "Замороженные подписки",
  frozenSince: "Заморожена с",
  googleState_error: "Ошибка",
  googleState_expired: "Авторизация истекла",
  googleState_needs_auth: "Требуется авторизация",
  googleState_no_client: "Нужен OAuth-клиент",
  googleState_not_configured: "Не подключено",
  googleState_ready: "Подключено",
  google_authDone: "Авторизация завершена",
  google_authPending: "Ожидание авторизации Google…",
  google_cancelAuth: "Отменить авторизацию",
  google_client: "OAuth-клиент",
  google_clientId: "Идентификатор клиента",
  google_clientMissing: "Создайте настольный OAuth-клиент в Google Cloud и вставьте сюда его JSON.",
  google_clientPlaceholder: "Вставьте скачанный JSON OAuth-клиента",
  google_clientReady: "OAuth-клиент сохранён",
  google_codePlaceholder: "Код авторизации или URL перенаправления",
  google_connected: "Подключено",
  google_disconnect: "Отключить календарь",
  google_disconnectConfirm: "Отключить Google Calendar от этого плагина?",
  google_disconnectHint: "Локальные подписки останутся; синхронизация календаря остановится.",
  google_disconnectRemoveEvents: "Удалить события, созданные Hermes",
  google_disconnectRevoke: "Отозвать токен Google",
  google_disconnectTitle: "Отключение календаря",
  google_disconnected: "Календарь отключён",
  google_disconnectedState: "Не подключено",
  google_importGate: "Просмотреть существующие события",
  google_importGateHint: "Перед первой синхронизацией существующие события календаря нужно импортировать или пропустить.",
  google_lastSync: "Последняя синхронизация",
  google_links: "Ссылки Google Cloud",
  google_neverSynced: "Никогда не синхронизировалось",
  google_openAudience: "Тестовые пользователи",
  google_openAuth: "Открыть страницу авторизации",
  google_openCredentials: "Учётные данные",
  google_openDocs: "Документация OAuth",
  google_openLibrary: "Включить Calendar API",
  google_saveClient: "Сохранить OAuth-клиент",
  google_saveToken: "Сохранить токен",
  google_scopes: "Предоставленные права",
  google_startAuth: "Авторизоваться через Google",
  google_status: "Google Calendar",
  google_statusHint: "Необязательная интеграция с календарём",
  google_stepAuth: "3. Авторизуйтесь: откройте ссылку Google и при необходимости вставьте код",
  google_stepClient: "1. Создайте настольный OAuth-клиент в Google Cloud и вставьте JSON",
  google_stepToken: "Или вставьте существующий google_token.json",
  google_submitCode: "Отправить код",
  google_title: "Google Calendar",
  google_token: "Токен",
  google_tokenMissing: "Токена пока нет",
  google_tokenPlaceholder: "Вставьте google_token.json или его содержимое",
  google_tokenReady: "Токен сохранён",
  importAction: "Действие",
  importAction_create: "Создать",
  importAction_link: "Связать",
  importAction_skip: "Пропустить",
  importApply: "Импортировать выбранные",
  importConfidence_high: "Высокая уверенность",
  importConfidence_low: "Низкая уверенность",
  importConfidence_medium: "Средняя уверенность",
  importDone: "Импортировано элементов: {count}",
  importDuplicate: "Дубликат",
  importEmpty: "Событий календаря для импорта не найдено.",
  importHint: "Выберите события календаря, которые нужно превратить в подписки.",
  importIncludeUnmarked: "Включить немаркированные события",
  importMatched: "Совпадает с существующей",
  importOpen: "Импорт из календаря",
  importSkip: "Пропустить импорт",
  importSource_managed: "Hermes",
  importSource_unmarked: "Без метки",
  importTitle: "Импорт из календаря",
  insights: "Аналитика",
  insightsHint: "годовые затраты и структура валют",
  keepLocal: "Оставить Hermes",
  keepRemote: "Оставить календарь",
  labels: {
    today: "сегодня",
    tomorrow: "завтра",
    days_overdue: {
      one: "просрочено на {count} день",
      other: "просрочено на {count} дня",
      few: "просрочено на {count} дня",
      many: "просрочено на {count} дней"
    },
    days_in: {
      one: "через {count} день",
      other: "через {count} дня",
      few: "через {count} дня",
      many: "через {count} дней"
    }
  },
  markPaid: "Отметить оплату",
  markWholeMonth: "Отметить оплату за весь месяц",
  markedPaid: "Оплата отмечена",
  markedWhole: "Оплата за месяц отмечена",
  monthCol: "Месяц",
  monthHint: "выбранный месяц",
  monthTable: "Месяцы",
  monthTableHint: "оплачено вперёд и запланировано",
  monthTotal: "Итого за месяц",
  nameHint: "Netflix",
  nextCharge: "Следующее списание",
  noNextCharge: "нет следующего списания",
  other: "Другое",
  pageTitle: "Подписки",
  paid: "Оплачено",
  paidBadge: "оплачено",
  paidCol: "Оплачено",
  passed: "прошло",
  perDay: "В день",
  perMonth: "В месяц",
  perYear: "В год",
  perYearTotal: "в год",
  planned: "Запланировано",
  plannedCol: "Запланировано",
  policy_ask: "Спрашивать меня",
  policy_autoSync: "Автосинхронизация",
  policy_conflict: "Политика конфликтов",
  policy_conflictHint: "Что делать, если обе стороны изменили одно и то же поле",
  policy_local: "Побеждает Hermes",
  policy_remote: "Побеждает календарь",
  policy_syncDebounceMs: "Задержка синхронизации (мс)",
  policy_syncDebounceMsHint: "Задержка перед синхронизацией локального изменения",
  policy_syncOnChange: "Синхронизировать при изменении",
  policy_syncOnChangeHint: "Автоматически отправлять локальные правки в календарь",
  refresh: "Обновить",
  reminderOnly: "только напоминание",
  remove: "Удалить",
  removeTitle: "Удалить подписку?",
  removed: "Подписка удалена",
  retry: "Повторить",
  save: "Сохранить",
  saved: "Сохранено",
  saving: "Сохранение…",
  search: "Поиск подписок",
  settings_auto: "Авто (по языку)",
  settings_baseCurrency: "Базовая валюта",
  settings_baseCurrencyHint: "Используется для пересчитанных общих итогов",
  settings_chatButton: "Показать кнопку в поле ввода",
  settings_clearRates: "Очистить кэш курсов",
  settings_convert: "Пересчитывать итоги",
  settings_convertHint: "Показывать общий итог в базовой валюте",
  settings_dataPath: "Папка данных плагина",
  settings_defaultTab: "Вкладка по умолчанию",
  settings_export: "Экспорт данных",
  settings_exportHint: "Скачать подписки в JSON, CSV или ICS",
  settings_horizonDays: "Горизонт ближайших списаний",
  settings_paths: "Пути",
  settings_rates: "Курсы валют",
  settings_ratesCleared: "Кэш курсов очищен",
  settings_ratesHint: "Кэшируются на 12 часов из open.er-api.com",
  settings_remindDays: "Дни напоминаний по умолчанию",
  settings_remindDaysHint: "Используются для новых подписок",
  settings_saveFailed: "Не удалось сохранить настройки",
  settings_saved: "Сохранено",
  settings_saving: "Сохранение…",
  sortBy: "Сортировать по",
  statFrozen: "Заморожено за год",
  statMonth: "В этом месяце",
  statOneOff: "Разовые платежи",
  statPaidAhead: "Оплачено вперёд",
  statPlanned: "Запланировано",
  statRemaining: "Остаток за месяц",
  statYear: "Регулярные за год",
  statYearAll: "Итого за год",
  statYearRecurring: "Регулярные за год",
  structure: "Структура расходов",
  structureHint: "годовые затраты по категориям",
  sync: "Синхронизировать календарь",
  syncCancel: "Отменить синхронизацию",
  syncCreated: "Создано",
  syncDeleted: "Удалено",
  syncDone: "Синхронизация завершена",
  syncHint: "Отправить локальные изменения и получить правки из календаря",
  syncPhase: "Фаза",
  syncPulled: "Получено",
  syncRunning: "Синхронизация…",
  syncStarted: "Синхронизация календаря запущена",
  syncTitle: "Синхронизация календаря",
  syncUpdated: "Обновлено",
  tabAll: "Все подписки",
  tabMonth: "Месяц",
  tabOverview: "Обзор",
  tabUpcoming: "Ближайшие",
  tabYear: "Год",
  thisMonthHint: "текущий месяц",
  timeline: "Платежи по месяцам",
  timelineHint: "следующие 12 месяцев, зелёным — оплачено вперёд",
  top: "Самые дорогие за год",
  topHint: "топ-5 по годовой стоимости",
  totalCol: "Итого",
  totalShort: "Итого",
  unfreeze: "Разморозить",
  unfrozenDone: "Подписка снова активна",
  unmarkPaid: "Снять отметку оплаты",
  unmarkWholeMonth: "Снять отметку за месяц",
  unmarkedPaid: "Отметка оплаты снята",
  unmarkedWhole: "Отметки за месяц сняты",
  upcoming: "Ближайшие списания",
  updated: "обновлено",
  welcomeBody: "Добавьте первую подписку или подключите календарь в настройках.",
  welcomeTitle: "Добро пожаловать в «Подписки»",
  yearAllHint: "регулярные + разовые за 12 месяцев",
  nav: {
    subscriptions: "Подписки"
  },
  palette: {
    open: "Подписки: открыть страницу",
    month: "Подписки: этот месяц",
    upcoming: "Подписки: ближайшие списания",
    year: "Подписки: год и графики",
    sync: "Подписки: синхронизировать календарь",
    settings: "Подписки: настройки",
    calendar: "Подписки: календарь"
  },
  composer: {
    subscriptions: "Подписки"
  },
  openPage: "Открыть подписки",
  openPageTip: "Открыть страницу «Подписки»",
  filterAll: "Все",
  filterRecurring: "Регулярные",
  filterOneOff: "Разовые",
  filterPaid: "Оплаченные",
  filterFrozen: "Замороженные",
  sortDate: "Следующее списание",
  sortYear: "Годовая стоимость",
  sortAmount: "Сумма",
  sortName: "Название",
  ratesIncomplete: "Не все валюты удалось пересчитать — показаны итоги по валютам.",
  settings_general: "Общие",
  settings_calendars: "Календари",
  settings_data: "Данные",
  settings_about: "О программе",
  moreActions: "Ещё действия",
  tabCalendar: "Календарь",
  notify_test_message: "Тестовое уведомление от Hermes Subscriptions.",
  settings_notifications: "Уведомления",
  telegram_title: "Уведомления через шлюз",
  telegram_statusHint: "Ежедневно проверять ближайшие списания и отправлять их в Telegram",
  telegram_enabled: "Включить напоминания",
  telegram_enabledHint: "Запускает проверку по расписанию Hermes cron без токенов LLM",
  telegram_disabled: "Выкл.",
  telegram_active: "Активно",
  telegram_unavailableHint: "Hermes cron недоступен, поэтому здесь нельзя запланировать напоминания Telegram.",
  telegram_time: "Время отправки",
  telegram_timeHint: "Местное время в часовом поясе Hermes (ЧЧ:ММ)",
  telegram_target: "Чат доставки",
  telegram_targetHint: "Использует шлюз Hermes",
  telegram_homeChannel: "Домашний канал Telegram",
  telegram_sendTest: "Отправить тестовое сообщение",
  telegram_testing: "Отправка…",
  telegram_testSent: "Тестовое сообщение отправлено",
  telegram_lastRun: "Последний запуск",
  telegram_nextRun: "Следующий запуск",
  telegram_never: "Никогда",
  telegram_todayCount: "Напоминаний на сегодня: {count}",
  telegram_reminderHint: "Использует дни напоминаний каждой подписки и день списания; оплаченные и замороженные подписки пропускаются.",
  historyTitle: "Прошлые месяцы",
  historyHint: "Списания за последние 12 месяцев",
  telegram_previewTitle: "Дайджест на сегодня",
  telegram_previewEmpty: "Сегодня напоминаний нет.",
  settings_import: "Импорт файла",
  settings_importHint: "Объединить или восстановить подписки из экспортированного JSON- или CSV-файла",
  settings_importMerge: "Объединить",
  settings_importReplace: "Заменить",
  settings_importReplaceHint: "Замена удалит все текущие подписки после создания резервной копии.",
  settings_importPreview: "Записей к импорту: {count} — новых: {created}, обновлённых: {updated}",
  settings_importErrors: "Ошибок в записях: {count}",
  settings_importApply: "Применить импорт",
  settings_importDone: "Импорт применён",
  settings_importBackup: "Резервная копия сохранена как {name}",
  settings_budgets: "Бюджеты",
  settings_monthlyBudget: "Бюджет на месяц",
  settings_monthlyBudgetHint: "В базовой валюте; 0 отключает",
  settings_yearlyBudget: "Бюджет на год",
  settings_categoryBudgets: "Бюджеты по категориям",
  settings_categoryBudgetsHint: "По одному в строке: Категория=Сумма (в месяц)",
  budgetRemaining: "Осталось: {amount}",
  budgetExceeded: "Превышение на {amount}",
  forecastTitle: "Следующие 12 месяцев",
  forecastAverage: "В среднем: {amount}",
  priceChangesTitle: "Изменения цен",
  priceChangesHint: "Последние изменения цен подписок",
  telegram_schedule: "Расписание",
  telegram_scheduleDaily: "Ежедневно",
  telegram_scheduleWeekly: "Еженедельно",
  telegram_weekday: "День недели",
  telegram_remindOnDay: "Напоминать в день списания",
  telegram_remindOnDayHint: "Добавлять напоминание в сам день списания",
  settings_backups: "Резервные копии",
  settings_backupsHint: "Автоматические копии перед импортом с заменой",
  settings_backupsEmpty: "Резервных копий пока нет.",
  settings_restoredDone: "Восстановлено",
  restore: "Восстановить",
  trashTitle: "Недавно удалённые",
  trashHint: "Удалённые подписки можно восстановить здесь",
  trashEmpty: "Удалённых подписок нет.",
  bulkSelected: "Выбрано: {count}",
  bulkCategory: "Задать категорию",
  bulkClear: "Сбросить",
  bulkDeleteTitle: "Удалить выбранные подписки?",
  selectAll: "Выбрать все",
  selectRow: "Выбрать {name}"
};

// locales/tr.json
var tr_default = {
  meta: {
    name: "Abonelikler"
  },
  errors: {
    bad_request: "İstek geçersizdi.",
    subscription_not_found: "“{query}” ile eşleşen abonelik bulunamadı.",
    not_found: "Bulunamadı.",
    validation_error: "{field} alanını kontrol edin.",
    invalid_name: "Bir abonelik adı gerekli.",
    invalid_amount: "Tutar negatif olmayan bir sayı olmalıdır.",
    invalid_currency: "Para birimi 3 harfli bir ISO kodu olmalıdır.",
    invalid_period: "Desteklenen bir dönem seçin.",
    invalid_day: "Ayın günü 1 ile 31 arasında olmalıdır.",
    invalid_month: "Ay 1 ile 12 arasında olmalıdır.",
    invalid_weekday: "Haftanın günü Pazartesi ile Pazar arasında olmalıdır.",
    invalid_date: "Tarih geçerli bir YYYY-MM-DD tarihi olmalıdır.",
    invalid_remind_days: "Hatırlatma günleri 0 ile 30 arasında tam sayılar olmalıdır.",
    storage_corrupt: "Kayıtlı veriler okunamadı.",
    fx_unavailable: "Döviz kurları şu anda kullanılamıyor.",
    google_not_configured: "Google Calendar bağlı değil.",
    google_no_client: "Google OAuth istemci kimlik bilgileri eksik.",
    google_needs_auth: "Google yetkilendirmesi gerekli.",
    google_auth_expired: "Google yetkilendirmesinin süresi doldu. Takvimi yeniden bağlayın.",
    google_auth_failed: "Google yetkilendirmesi başarısız oldu.",
    google_bad_client: "Bu geçerli bir Google OAuth istemci JSON'u değil.",
    google_bad_token: "Bu geçerli bir Google token JSON'u değil.",
    google_token_missing_client: "Token, eşleşen OAuth istemci kimliği ve gizli anahtarını gerektirir.",
    google_scope_missing: "Google Calendar izni eksik. Takvimi yeniden bağlayın.",
    google_rate_limited: "Google bizden yavaşlamamızı istedi. Birazdan tekrar deneyin.",
    google_unavailable: "Google Calendar şu anda kullanılamıyor.",
    google_bad_response: "Google beklenmeyen bir yanıt döndürdü.",
    calendar_not_found: "Bu takvim bulunamadı.",
    calendar_no_access: "Seçilen takvime erişim yok.",
    event_not_found: "Bu takvim etkinliği bulunamadı.",
    sync_in_progress: "Zaten çalışan bir senkronizasyon var.",
    sync_cancelled: "Senkronizasyon iptal edildi.",
    import_review_required: "Senkronizasyon öncesinde mevcut takvim etkinliklerini inceleyin.",
    conflict_not_found: "Bu çakışma artık mevcut değil.",
    conflict_stale: "Çakışma yüklendiğinden beri değişti. Güncellenen değerleri inceleyin.",
    network_error: "Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.",
    response_too_large: "Yanıt çok büyüktü.",
    unknown: "Bir şeyler ters gitti.",
    invalid_time: "“{value}” geçersiz bir saat. 00:00–23:59 arasında SS:DD biçimini kullanın.",
    invalid_target: "“{value}” geçerli bir teslimat hedefi değil. “telegram” veya “telegram:<chat_id>” gibi bir hedef seçin.",
    telegram_unavailable: "Telegram bildirimleri bu Hermes kurulumunda kullanılamıyor.",
    telegram_failed: "Telegram bildirimleri gönderilemedi veya planlanamadı.",
    subscription_exists: "“{name}” aboneliği zaten var.",
    subscription_ambiguous: "“{query}” ile birkaç abonelik eşleşiyor: {names}. Tam adı veya kimliği kullanın.",
    storage_error: "Eklenti verileri okunamadı veya kaydedilemedi. Disk alanını, izinleri ve veri klasörünü kontrol edin.",
    import_invalid_json: "İçe aktarma dosyası geçerli bir JSON değil.",
    import_invalid_csv: "İçe aktarma dosyası “name” sütunu olan geçerli bir CSV değil.",
    import_too_large: "İçe aktarma dosyası çok büyük ({actual} karakter; sınır {limit}).",
    import_too_many: "İçe aktarmada çok fazla kayıt var ({count}; sınır {limit}).",
    import_invalid_shape: "İçe aktarma JSON'u abonelik listesi veya “subscriptions” listesi içeren bir nesne olmalıdır.",
    google_auth_cancelled: "Google yetkilendirmesi iptal edildi veya zaman aşımına uğradı."
  },
  warnings: {
    missing_amount: "“{name}” için tutar yok.",
    reminder_unsupported: "Bazı hatırlatma günleri “{name}” için Google Takvim’de saklanamaz.",
    duplicate_event: "Yinelenen takvim etkinliği yok sayıldı ({subscriptionId})."
  },
  periods: {
    monthly: "aylık",
    quarterly: "üç aylık",
    yearly: "yıllık",
    weekly: "haftalık",
    once: "tek seferlik"
  },
  periods_short: {
    monthly: "ay",
    quarterly: "çyr.",
    yearly: "yıl",
    weekly: "hf.",
    once: "tek"
  },
  months: {
    "1": "Ocak",
    "2": "Şubat",
    "3": "Mart",
    "4": "Nisan",
    "5": "Mayıs",
    "6": "Haziran",
    "7": "Temmuz",
    "8": "Ağustos",
    "9": "Eylül",
    "10": "Ekim",
    "11": "Kasım",
    "12": "Aralık"
  },
  chat: {
    summary: "Abonelikler · {date}\nBu ay: {month_total}\nBu yıl (yinelenen): {year_total}",
    not_configured: "Henüz abonelik yok.",
    status_ok: "Abonelikler: {count}\nDondurulmuş: {frozen}\nTakvim: {calendar}\nSon senkronizasyon: {last_sync}",
    status_sync: "Senkronizasyon: {phase}{detail}",
    upcoming_header: "Yaklaşan ödemeler",
    month_header: "{month} ödemeleri",
    year_line: "Bu yıl (yinelenen): {total}",
    rate_line: "Kur: {date} · {base} ({source})",
    empty: "Eşleşen abonelik yok.",
    more: "+{count} daha",
    lang_set: "Sohbet dili {locale} olarak ayarlandı.",
    lang_unsupported: "{locale} desteklenen bir dil değil.",
    search_header: "Eşleşmeler",
    sync_started: "Takvim senkronizasyonu başladı.",
    sync_none: "Bağlı takvim yok.",
    conflicts: "Açık çakışmalar: {count}",
    added: "Eklendi: {name} — {amount} ({period}).",
    updated: "Güncellendi: {name} — {amount} ({period}).",
    deleted: "Silindi: {name}.",
    not_found: "«{query}» ile eşleşen abonelik yok.",
    ambiguous: "«{query}» ile birden fazla abonelik eşleşiyor: {names}. Tam adı veya kimliği kullanın.",
    exists: "«{name}» aboneliği zaten var.",
    list_header: "Abonelikler ({count}):",
    paid_set: "{name} {month} için ödendi olarak işaretlendi.",
    unpaid_set: "{name} için {month} ödeme işareti kaldırıldı.",
    frozen_set: "{name} donduruldu.",
    unfrozen_set: "{name} çözüldü.",
    edit_hint: "Değiştirilecek bir şey yok. field=value kullanın, ör. amount=20 currency=USD period=monthly day=15.",
    help: "Komutlar:\n• list — tüm abonelikler\n• add <ad> [tutar] [para birimi] [dönem] [gün] — abonelik ekle\n• edit <ad> field=value — alanları değiştir\n• delete <ad> — aboneliği sil\n• paid|unpaid <ad> [YYYY-AA] — bir ayı ödenmiş olarak işaretle\n• freeze|unfreeze <ad> [note=...] — duraklat veya devam et\n• status — sayılar, takvim ve senkronizasyon durumu\n• upcoming [gün] — yaklaşan ödemeler\n• month [YYYY-AA] — bir ayın ödemeleri\n• sync — takvim senkronizasyonunu başlat\n• lang <kod> — sohbet yanıt dili\n• <metin> — aboneliklerde ara",
    paid_bulk_set: "{month} için {count} abonelik ödenmiş olarak işaretlendi.",
    unpaid_bulk_set: "{month} için {count} aboneliğin ödenmiş işareti kaldırıldı."
  },
  about_dataPath: "Veri klasörü",
  about_diagnosticsHint: "Tanılama (gizli bilgi yok)",
  about_license: "Lisans",
  about_openRepository: "Depoyu aç",
  about_outbound: "Giden ana bilgisayarlar",
  about_outboundHosts: "open.er-api.com (döviz kurları), Google Calendar API (yalnızca bağladıktan sonra)",
  about_repository: "Depo",
  about_version: "Sürüm",
  add: "Abonelik ekle",
  addTitle: "Yeni abonelik",
  added: "Abonelik eklendi",
  allSubs: "Tüm abonelikler",
  appLoading: "Yükleniyor…",
  autoSync_6h: "Her 6 saatte",
  autoSync_daily: "Günlük",
  autoSync_off: "Kapalı",
  autoSync_weekly: "Haftalık",
  backToOverview: "Genel bakışa dön",
  calendar_create: "Takvim oluştur",
  calendar_createHint: "Ayrı bir takvim abonelik etkinliklerini ayrı tutar (saat dilimi {timeZone}).",
  calendar_createPlaceholder: "Abonelikler",
  calendar_none: "Henüz takvim seçilmedi",
  calendar_select: "Bu takvimi kullan",
  calendar_selected: "Seçildi",
  calendar_switchLeave: "Eski etkinlikleri bırak",
  calendar_switchMove: "Hermes etkinliklerini taşı",
  calendar_switchPrompt: "Hermes etkinlikleri nereye taşınmalı?",
  calendar_title: "Takvim",
  cancel: "İptal",
  categoryHint: "isteğe bağlı: yazılım, eğlence…",
  clickMonth: "ayrıntılar için bir çubuğa tıklayın",
  close: "Kapat",
  conflictApply: "Uygula",
  conflictDestructiveConfirm: "Bu, yerel veya uzak verileri değiştirir. Devam edilsin mi?",
  conflictDestructiveTitle: "Çözümü onayla",
  conflictKind_field_conflict: "Alan çakışması",
  conflictKind_local_deleted_remote_changed: "Yerelde silindi, takvimde değiştirildi",
  conflictKind_orphan_event: "Abonelik olmadan takvimdeki etkinlik",
  conflictKind_remote_deleted: "Takvimde silindi",
  conflictKind_unparseable_event: "Okunamayan takvim etkinliği",
  conflictLocal: "Hermes",
  conflictRemote: "Takvim",
  conflictStaleNotice: "Çakışma yüklendiğinden beri değişti. Yenilenen değerleri inceleyin.",
  conflict_action_apply: "Uygula",
  conflict_action_delete_local: "Yerel aboneliği sil",
  conflict_action_delete_remote: "Takvim etkinliğini sil",
  conflict_action_ignore: "Etkinliği yoksay",
  conflict_action_import: "Abonelik olarak içe aktar",
  conflict_action_recreate: "Takvim etkinliğini yeniden oluştur",
  conflict_action_restore: "Aboneliği geri yükle",
  conflict_action_rewrite: "Etkinliği Hermes'ten yeniden yaz",
  conflictsEmpty: "Açık çakışma yok.",
  conflictsHint: "Her farklılık için neyin korunacağını seçin.",
  conflictsTitle: "Çakışmalar",
  copied: "Kopyalandı",
  copyFailed: "Kopyalanamadı",
  copySummary: "Özeti kopyala",
  copySummaryHint: "Toplamların ve yaklaşan ödemelerin metin özetini kopyala",
  countCol: "Adet",
  create: "Oluştur",
  currencyShare: "Para birimi payları",
  daysShort: "gün",
  edit: "Düzenle",
  editHint: "Tutar, zamanlama ve hatırlatıcılar.",
  editTitle: "Aboneliği düzenle",
  empty: "Burada bir şey yok",
  emptyHint: "Bu filtreyle eşleşen bir şey yok.",
  emptyHorizonHint: "Bu aralıkta ödeme yok — daha uzun bir aralık deneyin.",
  emptyMonthHint: "Bu ayda ödeme yok.",
  errorTitle: "Abonelikler yüklenemedi",
  fieldAmount: "Tutar",
  fieldCategory: "Kategori",
  fieldCurrency: "Para birimi",
  fieldDate: "Tarih (YYYY-MM-DD)",
  fieldDay: "Ödeme günü",
  fieldFrozen: "Dondurulmuş",
  fieldFrozenHint: "listede kalır ancak toplamlardan ve takvimden hariç tutulur",
  fieldMonth: "Ay",
  fieldName: "Ad",
  fieldNote: "Not",
  fieldPeriod: "Dönem",
  fieldRemind: "Öncesinde hatırlat (gün)",
  fieldWeekday: "Haftanın günü",
  fields: {
    amount: "Tutar",
    currency: "Para birimi",
    date: "Tarih",
    day: "Gün",
    month: "Ay",
    name: "Ad",
    note: "Not",
    period: "Dönem",
    remind_days: "Hatırlatıcılar",
    weekday: "Haftanın günü"
  },
  freeze: "Dondur",
  frozenBadge: "donduruldu",
  frozenDone: "Abonelik donduruldu",
  frozenHint: "Toplamlardan, yaklaşan ödemelerden ve takvimden hariç tutulur",
  frozenPanel: "Dondurulmuş abonelikler",
  frozenSince: "Dondurulma tarihi",
  googleState_error: "Hata",
  googleState_expired: "Yetkilendirme süresi doldu",
  googleState_needs_auth: "Yetkilendirme gerekli",
  googleState_no_client: "OAuth istemcisi gerekli",
  googleState_not_configured: "Bağlı değil",
  googleState_ready: "Bağlı",
  google_authDone: "Yetkilendirme tamamlandı",
  google_authPending: "Google yetkilendirmesi bekleniyor…",
  google_cancelAuth: "Yetkilendirmeyi iptal et",
  google_client: "OAuth istemcisi",
  google_clientId: "İstemci kimliği",
  google_clientMissing: "Google Cloud'da bir Masaüstü OAuth istemcisi oluşturun ve JSON'unu buraya yapıştırın.",
  google_clientPlaceholder: "İndirilen OAuth istemci JSON'unu yapıştırın",
  google_clientReady: "OAuth istemcisi kaydedildi",
  google_codePlaceholder: "Yetkilendirme kodu veya yönlendirme URL'si",
  google_connected: "Bağlı",
  google_disconnect: "Takvimin bağlantısını kes",
  google_disconnectConfirm: "Google Calendar bu eklentiden ayrılsın mı?",
  google_disconnectHint: "Yerel abonelikler kalır; takvim senkronizasyonu durur.",
  google_disconnectRemoveEvents: "Hermes tarafından oluşturulan etkinlikleri kaldır",
  google_disconnectRevoke: "Google token'ını iptal et",
  google_disconnectTitle: "Takvimin bağlantısını kes",
  google_disconnected: "Takvim bağlantısı kesildi",
  google_disconnectedState: "Bağlı değil",
  google_importGate: "Mevcut etkinlikleri incele",
  google_importGateHint: "Mevcut takvim etkinlikleri ilk senkronizasyondan önce içe aktarılmalı veya atlanmalıdır.",
  google_lastSync: "Son senkronizasyon",
  google_links: "Google Cloud bağlantıları",
  google_neverSynced: "Hiç senkronize edilmedi",
  google_openAudience: "Test kullanıcıları",
  google_openAuth: "Yetkilendirme sayfasını aç",
  google_openCredentials: "Kimlik bilgileri",
  google_openDocs: "OAuth belgeleri",
  google_openLibrary: "Calendar API'yi etkinleştir",
  google_saveClient: "OAuth istemcisini kaydet",
  google_saveToken: "Token'ı kaydet",
  google_scopes: "Verilen kapsamlar",
  google_startAuth: "Google ile yetkilendir",
  google_status: "Google Calendar",
  google_statusHint: "İsteğe bağlı takvim entegrasyonu",
  google_stepAuth: "3. Yetkilendirin: Google bağlantısını açın ve gerekirse kodu yapıştırın",
  google_stepClient: "1. Google Cloud'da bir Masaüstü OAuth istemcisi oluşturun ve JSON'u yapıştırın",
  google_stepToken: "Veya mevcut bir google_token.json dosyasını yapıştırın",
  google_submitCode: "Kodu gönder",
  google_title: "Google Calendar",
  google_token: "Token",
  google_tokenMissing: "Henüz token yok",
  google_tokenPlaceholder: "google_token.json veya içeriğini yapıştırın",
  google_tokenReady: "Token kaydedildi",
  importAction: "Eylem",
  importAction_create: "Oluştur",
  importAction_link: "Bağla",
  importAction_skip: "Atla",
  importApply: "Seçilenleri içe aktar",
  importConfidence_high: "Yüksek güven",
  importConfidence_low: "Düşük güven",
  importConfidence_medium: "Orta güven",
  importDone: "{count} öğe içe aktarıldı",
  importDuplicate: "Yinelenen",
  importEmpty: "İçe aktarılacak takvim etkinliği bulunamadı.",
  importHint: "Hangi takvim etkinliklerinin aboneliğe dönüştürüleceğini seçin.",
  importIncludeUnmarked: "İşaretlenmemiş etkinlikleri dahil et",
  importMatched: "Mevcutla eşleşiyor",
  importOpen: "Takvimden içe aktar",
  importSkip: "İçe aktarmayı atla",
  importSource_managed: "Hermes",
  importSource_unmarked: "İşaretlenmemiş",
  importTitle: "Takvimden içe aktar",
  insights: "İçgörüler",
  insightsHint: "yıllıklandırılmış maliyetler ve para birimi karışımı",
  keepLocal: "Hermes'i koru",
  keepRemote: "Takvimi koru",
  labels: {
    today: "bugün",
    tomorrow: "yarın",
    days_overdue: {
      one: "{count} gün gecikmiş",
      other: "{count} gün gecikmiş",
      few: "{count} gün gecikmiş",
      many: "{count} gün gecikmiş"
    },
    days_in: {
      one: "{count} gün sonra",
      other: "{count} gün sonra",
      few: "{count} gün sonra",
      many: "{count} gün sonra"
    }
  },
  markPaid: "Ödendi olarak işaretle",
  markWholeMonth: "Tüm ayı ödendi olarak işaretle",
  markedPaid: "Ödendi olarak işaretlendi",
  markedWhole: "Tüm ay ödendi olarak işaretlendi",
  monthCol: "Ay",
  monthHint: "seçili ay",
  monthTable: "Aylar",
  monthTableHint: "peşin ödenen vs planlanan",
  monthTotal: "Ay toplamı",
  nameHint: "Netflix",
  nextCharge: "Sonraki ödeme",
  noNextCharge: "sonraki ödeme yok",
  other: "Diğer",
  pageTitle: "Abonelikler",
  paid: "Ödendi",
  paidBadge: "ödendi",
  paidCol: "Ödendi",
  passed: "geçti",
  perDay: "Günlük",
  perMonth: "Aylık",
  perYear: "Yıllık",
  perYearTotal: "yıllık",
  planned: "Planlanan",
  plannedCol: "Planlanan",
  policy_ask: "Bana sor",
  policy_autoSync: "Otomatik senkronizasyon",
  policy_conflict: "Çakışma politikası",
  policy_conflictHint: "İki taraf da aynı alanı değiştirdiğinde ne yapılacağı",
  policy_local: "Hermes kazanır",
  policy_remote: "Takvim kazanır",
  policy_syncDebounceMs: "Senkronizasyon gecikmesi (ms)",
  policy_syncDebounceMsHint: "Yerel bir değişikliği senkronize etmeden önceki gecikme",
  policy_syncOnChange: "Değişiklikte senkronize et",
  policy_syncOnChangeHint: "Yerel düzenlemeleri takvime otomatik olarak gönder",
  refresh: "Yenile",
  reminderOnly: "yalnızca hatırlatıcı",
  remove: "Kaldır",
  removeTitle: "Abonelik kaldırılsın mı?",
  removed: "Abonelik kaldırıldı",
  retry: "Tekrar dene",
  save: "Kaydet",
  saved: "Kaydedildi",
  saving: "Kaydediliyor…",
  search: "Aboneliklerde ara",
  settings_auto: "Otomatik (dilden)",
  settings_baseCurrency: "Temel para birimi",
  settings_baseCurrencyHint: "Dönüştürülmüş birleşik toplamlar için kullanılır",
  settings_chatButton: "Yazma alanı düğmesini göster",
  settings_clearRates: "Kur önbelleğini temizle",
  settings_convert: "Toplamları dönüştür",
  settings_convertHint: "Temel para biriminde birleşik toplam göster",
  settings_dataPath: "Eklenti veri klasörü",
  settings_defaultTab: "Varsayılan sekme",
  settings_export: "Verileri dışa aktar",
  settings_exportHint: "Abonelikleri JSON, CSV veya ICS olarak indir",
  settings_horizonDays: "Yaklaşan dönem",
  settings_paths: "Yollar",
  settings_rates: "Döviz kurları",
  settings_ratesCleared: "Kur önbelleği temizlendi",
  settings_ratesHint: "open.er-api.com'dan 12 saat boyunca önbelleğe alınır",
  settings_remindDays: "Varsayılan hatırlatma günleri",
  settings_remindDaysHint: "Yeni abonelikler için kullanılır",
  settings_saveFailed: "Ayarlar kaydedilemedi",
  settings_saved: "Kaydedildi",
  settings_saving: "Kaydediliyor…",
  sortBy: "Sıralama ölçütü",
  statFrozen: "Yıllık dondurulmuş",
  statMonth: "Bu ay",
  statOneOff: "Tek seferlik ödemeler",
  statPaidAhead: "Peşin ödenen",
  statPlanned: "Planlanan",
  statRemaining: "Bu ay kalan",
  statYear: "Yıllık yinelenen",
  statYearAll: "Yıl toplamı",
  statYearRecurring: "Yıllık yinelenen",
  structure: "Harcama yapısı",
  structureHint: "kategoriye göre yıllık maliyet",
  sync: "Takvimi senkronize et",
  syncCancel: "Senkronizasyonu iptal et",
  syncCreated: "Oluşturulan",
  syncDeleted: "Silinen",
  syncDone: "Senkronizasyon tamamlandı",
  syncHint: "Yerel değişiklikleri gönder ve takvim düzenlemelerini çek",
  syncPhase: "Aşama",
  syncPulled: "Çekilen",
  syncRunning: "Senkronizasyon çalışıyor…",
  syncStarted: "Takvim senkronizasyonu başladı",
  syncTitle: "Takvim senkronizasyonu",
  syncUpdated: "Güncellenen",
  tabAll: "Tüm abonelikler",
  tabMonth: "Ay",
  tabOverview: "Genel bakış",
  tabUpcoming: "Yaklaşan",
  tabYear: "Yıl",
  thisMonthHint: "mevcut ay",
  timeline: "Aylara göre ödemeler",
  timelineHint: "sonraki 12 ay, yeşil peşin ödenen demektir",
  top: "Yıllık en pahalılar",
  topHint: "yıllık maliyete göre ilk 5",
  totalCol: "Toplam",
  totalShort: "Toplam",
  unfreeze: "Çöz",
  unfrozenDone: "Abonelik yeniden etkin",
  unmarkPaid: "Ödendi işaretini kaldır",
  unmarkWholeMonth: "Tüm ayı temizle",
  unmarkedPaid: "Ödendi işareti kaldırıldı",
  unmarkedWhole: "Ay işaretleri temizlendi",
  upcoming: "Yaklaşan ödemeler",
  updated: "güncellendi",
  welcomeBody: "İlk aboneliğinizi ekleyin veya Ayarlar'da bir takvim bağlayın.",
  welcomeTitle: "Aboneliklere Hoş Geldiniz",
  yearAllHint: "12 ay boyunca yinelenen + tek seferlik",
  nav: {
    subscriptions: "Abonelikler"
  },
  palette: {
    open: "Abonelikler: sayfayı aç",
    month: "Abonelikler: bu ay",
    upcoming: "Abonelikler: yaklaşan ödemeler",
    year: "Abonelikler: yıl ve grafikler",
    sync: "Abonelikler: takvimi senkronize et",
    settings: "Abonelikler: ayarlar",
    calendar: "Abonelikler: takvim"
  },
  composer: {
    subscriptions: "Abonelikler"
  },
  openPage: "Abonelikleri aç",
  openPageTip: "Abonelikler sayfasını aç",
  filterAll: "Tümü",
  filterRecurring: "Yinelenen",
  filterOneOff: "Tek seferlik",
  filterPaid: "Ödendi",
  filterFrozen: "Dondurulmuş",
  sortDate: "Sonraki ödeme",
  sortYear: "Yıllık maliyet",
  sortAmount: "Tutar",
  sortName: "Ad",
  ratesIncomplete: "Bazı para birimleri dönüştürülemedi — para birimi bazında toplamlar gösteriliyor.",
  settings_general: "Genel",
  settings_calendars: "Takvimler",
  settings_data: "Veriler",
  settings_about: "Hakkında",
  moreActions: "Daha fazla işlem",
  tabCalendar: "Takvim",
  notify_test_message: "Hermes Subscriptions test bildirimi.",
  settings_notifications: "Bildirimler",
  telegram_title: "Ağ geçidi bildirimleri",
  telegram_statusHint: "Yaklaşan ücretleri her gün kontrol et ve Telegram’a gönder",
  telegram_enabled: "Hatırlatıcıları aç",
  telegram_enabledHint: "LLM tokenı harcamadan zamanlanmış Hermes cron kontrolü çalıştırır",
  telegram_disabled: "Kapalı",
  telegram_active: "Etkin",
  telegram_unavailableHint: "Hermes cron kullanılamıyor, bu yüzden burada Telegram hatırlatıcıları planlanamaz.",
  telegram_time: "Gönderim saati",
  telegram_timeHint: "Hermes saat diliminde yerel saat (SS:DD)",
  telegram_target: "Teslim sohbeti",
  telegram_targetHint: "Hermes ağ geçidini kullanır",
  telegram_homeChannel: "Telegram ana kanalı",
  telegram_sendTest: "Test mesajı gönder",
  telegram_testing: "Gönderiliyor…",
  telegram_testSent: "Test mesajı gönderildi",
  telegram_lastRun: "Son çalışma",
  telegram_nextRun: "Sonraki çalışma",
  telegram_never: "Asla",
  telegram_todayCount: "Bugünkü hatırlatıcılar: {count}",
  telegram_reminderHint: "Her aboneliğin hatırlatma günlerini ve ücret gününü kullanır; ödenmiş ve dondurulmuş abonelikler atlanır.",
  historyTitle: "Geçmiş aylar",
  historyHint: "Son 12 ayın ödemeleri",
  telegram_previewTitle: "Bugünün özeti",
  telegram_previewEmpty: "Bugün vadesi gelen ödeme yok.",
  settings_import: "Dosya içe aktar",
  settings_importHint: "Dışa aktarılan JSON veya CSV dosyasından abonelikleri birleştir veya geri yükle",
  settings_importMerge: "Birleştir",
  settings_importReplace: "Değiştir",
  settings_importReplaceHint: "Değiştirmek, yedek kaydıktan sonra tüm mevcut abonelikleri siler.",
  settings_importPreview: "{count} kayıt hazır: {created} yeni, {updated} güncellendi",
  settings_importErrors: "{count} kayıtta hata var",
  settings_importApply: "İçe aktarmayı uygula",
  settings_importDone: "İçe aktarma uygulandı",
  settings_importBackup: "Yedek {name} olarak kaydedildi",
  settings_budgets: "Bütçeler",
  settings_monthlyBudget: "Aylık bütçe",
  settings_monthlyBudgetHint: "Temel para birimi; 0 devre dışı bırakır",
  settings_yearlyBudget: "Yıllık bütçe",
  settings_categoryBudgets: "Kategori bütçeleri",
  settings_categoryBudgetsHint: "Her satıra bir tane: Kategori=Tutar (aylık)",
  budgetRemaining: "Kalan: {amount}",
  budgetExceeded: "Aşıldı: {amount}",
  forecastTitle: "Sonraki 12 ay",
  forecastAverage: "Ortalama: {amount}",
  priceChangesTitle: "Fiyat değişiklikleri",
  priceChangesHint: "Son abonelik fiyat güncellemeleri",
  telegram_schedule: "Zamanlama",
  telegram_scheduleDaily: "Günlük",
  telegram_scheduleWeekly: "Haftalık",
  telegram_weekday: "Hafta günü",
  telegram_remindOnDay: "Ödeme günü hatırlat",
  telegram_remindOnDayHint: "Ödeme gününün kendisinde hatırlatma ekle",
  settings_backups: "Yedekler",
  settings_backupsHint: "Değiştirme içe aktarmasından önce oluşturulan otomatik kopyalar",
  settings_backupsEmpty: "Henüz yedek yok.",
  settings_restoredDone: "Geri yüklendi",
  restore: "Geri yükle",
  trashTitle: "Son silinenler",
  trashHint: "Silinen abonelikler burada geri yüklenebilir",
  trashEmpty: "Silinmiş abonelik yok.",
  bulkSelected: "{count} seçildi",
  bulkCategory: "Kategori belirle",
  bulkClear: "Temizle",
  bulkDeleteTitle: "Seçilen abonelikler kaldırılsın mı?",
  selectAll: "Tümünü seç",
  selectRow: "{name} seç"
};

// locales/uk.json
var uk_default = {
  meta: {
    name: "Підписки"
  },
  errors: {
    bad_request: "Некоректний запит.",
    subscription_not_found: "Підписку «{query}» не знайдено.",
    not_found: "Не знайдено.",
    validation_error: "Перевірте поле «{field}».",
    invalid_name: "Потрібно вказати назву підписки.",
    invalid_amount: "Сума має бути невід’ємним числом.",
    invalid_currency: "Валюта має бути трилітерним кодом ISO.",
    invalid_period: "Виберіть підтримуваний період.",
    invalid_day: "День місяця має бути від 1 до 31.",
    invalid_month: "Місяць має бути від 1 до 12.",
    invalid_weekday: "День тижня має бути від понеділка до неділі.",
    invalid_date: "Дата має бути у форматі РРРР-ММ-ДД.",
    invalid_remind_days: "Дні нагадувань мають бути цілими числами від 0 до 30.",
    storage_corrupt: "Не вдалося прочитати збережені дані.",
    fx_unavailable: "Курси валют зараз недоступні.",
    google_not_configured: "Google Calendar не підключено.",
    google_no_client: "Відсутні облікові дані OAuth-клієнта Google.",
    google_needs_auth: "Потрібна авторизація Google.",
    google_auth_expired: "Термін авторизації Google минув. Підключіть календар знову.",
    google_auth_failed: "Не вдалося виконати авторизацію Google.",
    google_bad_client: "Це некоректний JSON OAuth-клієнта Google.",
    google_bad_token: "Це некоректний JSON токена Google.",
    google_token_missing_client: "Токену потрібні відповідні client id і secret OAuth-клієнта.",
    google_scope_missing: "Немає дозволу на Google Calendar. Підключіть календар знову.",
    google_rate_limited: "Google попросив сповільнитися. Спробуйте ще раз трохи згодом.",
    google_unavailable: "Google Calendar зараз недоступний.",
    google_bad_response: "Google повернув неочікувану відповідь.",
    calendar_not_found: "Календар не знайдено.",
    calendar_no_access: "Немає доступу до вибраного календаря.",
    event_not_found: "Подію календаря не знайдено.",
    sync_in_progress: "Синхронізація вже виконується.",
    sync_cancelled: "Синхронізацію скасовано.",
    import_review_required: "Перегляньте наявні події календаря перед синхронізацією.",
    conflict_not_found: "Цього конфлікту більше немає.",
    conflict_stale: "Конфлікт змінився після завантаження. Перевірте оновлені значення.",
    network_error: "Не вдалося зв’язатися із сервером. Перевірте з’єднання та спробуйте ще раз.",
    response_too_large: "Відповідь завелика.",
    unknown: "Щось пішло не так.",
    invalid_time: "Час «{value}» недійсний. Використовуйте формат ГГ:ХХ від 00:00 до 23:59.",
    invalid_target: "«{value}» — недійсна ціль доставки. Виберіть «telegram» або ціль виду «telegram:<chat_id>».",
    telegram_unavailable: "Сповіщення Telegram недоступні в цій установці Hermes.",
    telegram_failed: "Не вдалося надіслати або запланувати сповіщення Telegram.",
    subscription_exists: "Підписка «{name}» вже існує.",
    subscription_ambiguous: "За запитом «{query}» знайдено кілька підписок: {names}. Уточніть повну назву або id.",
    storage_error: "Не вдалося прочитати або зберегти дані плагіна. Перевірте місце на диску, дозволи та теку даних.",
    import_invalid_json: "Файл імпорту не є коректним JSON.",
    import_invalid_csv: "Файл імпорту не є коректним CSV з колонкою «name».",
    import_too_large: "Файл імпорту занадто великий ({actual} символів; ліміт {limit}).",
    import_too_many: "Імпорт містить занадто багато записів ({count}; ліміт {limit}).",
    import_invalid_shape: "JSON імпорту має бути списком підписок або об’єктом зі списком «subscriptions».",
    google_auth_cancelled: "Авторизацію Google скасовано або час очікування минув."
  },
  warnings: {
    missing_amount: "«{name}»: суму не вказано.",
    reminder_unsupported: "Деякі дні нагадувань не можна зберегти в Google Календарі для «{name}».",
    duplicate_event: "Повторну подію календаря пропущено ({subscriptionId})."
  },
  periods: {
    monthly: "щомісяця",
    quarterly: "щоквартально",
    yearly: "щорічно",
    weekly: "щотижня",
    once: "одноразово"
  },
  periods_short: {
    monthly: "міс",
    quarterly: "кв",
    yearly: "рік",
    weekly: "тиж",
    once: "раз"
  },
  months: {
    "1": "січень",
    "2": "лютий",
    "3": "березень",
    "4": "квітень",
    "5": "травень",
    "6": "червень",
    "7": "липень",
    "8": "серпень",
    "9": "вересень",
    "10": "жовтень",
    "11": "листопад",
    "12": "грудень"
  },
  chat: {
    summary: "Підписки · {date}\nЦього місяця: {month_total}\nЗа рік (регулярні): {year_total}",
    not_configured: "Підписок ще немає.",
    status_ok: "Підписки: {count}\nЗаморожено: {frozen}\nКалендар: {calendar}\nОстання синхронізація: {last_sync}",
    status_sync: "Синхронізація: {phase}{detail}",
    upcoming_header: "Найближчі списання",
    month_header: "Списання за {month}",
    year_line: "За рік (регулярні): {total}",
    rate_line: "Курс: {date} · {base} ({source})",
    empty: "Відповідних підписок немає.",
    more: "ще +{count}",
    lang_set: "Мову чату встановлено: {locale}.",
    lang_unsupported: "{locale} не підтримується.",
    search_header: "Збіги",
    sync_started: "Синхронізацію календаря запущено.",
    sync_none: "Календар не підключено.",
    conflicts: "Відкритих конфліктів: {count}",
    added: "Додано: {name} — {amount} ({period}).",
    updated: "Оновлено: {name} — {amount} ({period}).",
    deleted: "Видалено: {name}.",
    not_found: "Підписку за запитом «{query}» не знайдено.",
    ambiguous: "Запиту «{query}» відповідає кілька підписок: {names}. Вкажіть повну назву або id.",
    exists: "Підписка «{name}» вже існує.",
    list_header: "Підписки ({count}):",
    paid_set: "«{name}» позначено оплаченою за {month}.",
    unpaid_set: "Позначку про оплату «{name}» за {month} знято.",
    frozen_set: "«{name}» заморожено.",
    unfrozen_set: "«{name}» розморожено.",
    edit_hint: "Нічого змінювати. Використовуйте field=value, наприклад amount=20 currency=USD period=monthly day=15.",
    help: "Команди:\n• list — усі підписки\n• add <назва> [сума] [валюта] [період] [день] — додати підписку\n• edit <назва> field=value — змінити поля\n• delete <назва> — видалити підписку\n• paid|unpaid <назва> [РРРР-ММ] — позначити місяць сплаченим\n• freeze|unfreeze <назва> [note=...] — заморозити або розморозити\n• status — кількість, календар і синхронізація\n• upcoming [днів] — найближчі списання\n• month [РРРР-ММ] — списання за місяць\n• sync — запустити синхронізацію календаря\n• lang <код> — мова відповідей чату\n• <текст> — пошук підписок",
    paid_bulk_set: "Оплаченими за {month} позначено підписок: {count}.",
    unpaid_bulk_set: "Позначку про оплату за {month} знято з підписок: {count}."
  },
  about_dataPath: "Папка даних",
  about_diagnosticsHint: "Діагностика (без секретів)",
  about_license: "Ліцензія",
  about_openRepository: "Відкрити репозиторій",
  about_outbound: "Зовнішні хости",
  about_outboundHosts: "open.er-api.com (курси валют), Google Calendar API (лише після підключення)",
  about_repository: "Репозиторій",
  about_version: "Версія",
  add: "Додати підписку",
  addTitle: "Нова підписка",
  added: "Підписку додано",
  allSubs: "Усі підписки",
  appLoading: "Завантаження…",
  autoSync_6h: "Кожні 6 годин",
  autoSync_daily: "Щодня",
  autoSync_off: "Вимкнено",
  autoSync_weekly: "Щотижня",
  backToOverview: "Назад до огляду",
  calendar_create: "Створити календар",
  calendar_createHint: "Окремий календар відокремлює події підписок від інших (часовий пояс {timeZone}).",
  calendar_createPlaceholder: "Підписки",
  calendar_none: "Календар ще не вибрано",
  calendar_select: "Використати цей календар",
  calendar_selected: "Вибрано",
  calendar_switchLeave: "Залишити старі події",
  calendar_switchMove: "Перенести події Hermes",
  calendar_switchPrompt: "Куди перенести події Hermes?",
  calendar_title: "Календар",
  cancel: "Скасувати",
  categoryHint: "необов’язково: софт, розваги…",
  clickMonth: "натисніть на стовпець, щоб побачити подробиці",
  close: "Закрити",
  conflictApply: "Застосувати",
  conflictDestructiveConfirm: "Це змінить локальні або віддалені дані. Продовжити?",
  conflictDestructiveTitle: "Підтвердіть рішення",
  conflictKind_field_conflict: "Конфлікт полів",
  conflictKind_local_deleted_remote_changed: "Видалено локально, змінено в календарі",
  conflictKind_orphan_event: "Подія в календарі без підписки",
  conflictKind_remote_deleted: "Видалено в календарі",
  conflictKind_unparseable_event: "Нечитабельна подія календаря",
  conflictLocal: "Hermes",
  conflictRemote: "Календар",
  conflictStaleNotice: "Конфлікт змінився після завантаження. Перевірте оновлені значення.",
  conflict_action_apply: "Застосувати",
  conflict_action_delete_local: "Видалити локальну підписку",
  conflict_action_delete_remote: "Видалити подію календаря",
  conflict_action_ignore: "Ігнорувати подію",
  conflict_action_import: "Імпортувати як підписку",
  conflict_action_recreate: "Створити подію календаря заново",
  conflict_action_restore: "Відновити підписку",
  conflict_action_rewrite: "Перезаписати подію з Hermes",
  conflictsEmpty: "Відкритих конфліктів немає.",
  conflictsHint: "Виберіть, що залишити для кожної розбіжності.",
  conflictsTitle: "Конфлікти",
  copied: "Скопійовано",
  copyFailed: "Не вдалося скопіювати",
  copySummary: "Скопіювати зведення",
  copySummaryHint: "Скопіювати текстове зведення підсумків і найближчих списань",
  countCol: "Кількість",
  create: "Створити",
  currencyShare: "Частки валют",
  daysShort: "дн.",
  edit: "Редагувати",
  editHint: "Сума, розклад і нагадування.",
  editTitle: "Редагувати підписку",
  empty: "Тут порожньо",
  emptyHint: "За цим фільтром нічого не знайдено.",
  emptyHorizonHint: "У цьому періоді списань немає — спробуйте більший діапазон.",
  emptyMonthHint: "Цього місяця списань немає.",
  errorTitle: "Не вдалося завантажити підписки",
  fieldAmount: "Сума",
  fieldCategory: "Категорія",
  fieldCurrency: "Валюта",
  fieldDate: "Дата (РРРР-ММ-ДД)",
  fieldDay: "День списання",
  fieldFrozen: "Заморожена",
  fieldFrozenHint: "залишається в списку, але не враховується в підсумках і календарі",
  fieldMonth: "Місяць",
  fieldName: "Назва",
  fieldNote: "Нотатка",
  fieldPeriod: "Період",
  fieldRemind: "Нагадати заздалегідь (днів)",
  fieldWeekday: "День тижня",
  fields: {
    amount: "Сума",
    currency: "Валюта",
    date: "Дата",
    day: "День",
    month: "Місяць",
    name: "Назва",
    note: "Нотатка",
    period: "Період",
    remind_days: "Нагадування",
    weekday: "День тижня"
  },
  freeze: "Заморозити",
  frozenBadge: "заморожена",
  frozenDone: "Підписку заморожено",
  frozenHint: "Виключена з підсумків, найближчих списань і календаря",
  frozenPanel: "Заморожені підписки",
  frozenSince: "Заморожена з",
  googleState_error: "Помилка",
  googleState_expired: "Авторизація минула",
  googleState_needs_auth: "Потрібна авторизація",
  googleState_no_client: "Потрібен OAuth-клієнт",
  googleState_not_configured: "Не підключено",
  googleState_ready: "Підключено",
  google_authDone: "Авторизацію завершено",
  google_authPending: "Очікування авторизації Google…",
  google_cancelAuth: "Скасувати авторизацію",
  google_client: "OAuth-клієнт",
  google_clientId: "Ідентифікатор клієнта",
  google_clientMissing: "Створіть настільний OAuth-клієнт у Google Cloud і вставте сюди його JSON.",
  google_clientPlaceholder: "Вставте завантажений JSON OAuth-клієнта",
  google_clientReady: "OAuth-клієнт збережено",
  google_codePlaceholder: "Код авторизації або URL перенаправлення",
  google_connected: "Підключено",
  google_disconnect: "Відключити календар",
  google_disconnectConfirm: "Відключити Google Calendar від цього плагіна?",
  google_disconnectHint: "Локальні підписки залишаться; синхронізація календаря зупиниться.",
  google_disconnectRemoveEvents: "Видалити події, створені Hermes",
  google_disconnectRevoke: "Відкликати токен Google",
  google_disconnectTitle: "Відключення календаря",
  google_disconnected: "Календар відключено",
  google_disconnectedState: "Не підключено",
  google_importGate: "Переглянути наявні події",
  google_importGateHint: "Перед першою синхронізацією наявні події календаря потрібно імпортувати або пропустити.",
  google_lastSync: "Остання синхронізація",
  google_links: "Посилання Google Cloud",
  google_neverSynced: "Ще не синхронізовано",
  google_openAudience: "Тестові користувачі",
  google_openAuth: "Відкрити сторінку авторизації",
  google_openCredentials: "Облікові дані",
  google_openDocs: "Документація OAuth",
  google_openLibrary: "Увімкнути Calendar API",
  google_saveClient: "Зберегти OAuth-клієнт",
  google_saveToken: "Зберегти токен",
  google_scopes: "Надані дозволи",
  google_startAuth: "Авторизуватися через Google",
  google_status: "Google Calendar",
  google_statusHint: "Необов’язкова інтеграція з календарем",
  google_stepAuth: "3. Авторизуйтеся: відкрийте посилання Google і за потреби вставте код",
  google_stepClient: "1. Створіть настільний OAuth-клієнт у Google Cloud і вставте JSON",
  google_stepToken: "Або вставте наявний google_token.json",
  google_submitCode: "Надіслати код",
  google_title: "Google Calendar",
  google_token: "Токен",
  google_tokenMissing: "Токена ще немає",
  google_tokenPlaceholder: "Вставте google_token.json або його вміст",
  google_tokenReady: "Токен збережено",
  importAction: "Дія",
  importAction_create: "Створити",
  importAction_link: "Зв’язати",
  importAction_skip: "Пропустити",
  importApply: "Імпортувати вибрані",
  importConfidence_high: "Висока впевненість",
  importConfidence_low: "Низька впевненість",
  importConfidence_medium: "Середня впевненість",
  importDone: "Імпортовано елементів: {count}",
  importDuplicate: "Дублікат",
  importEmpty: "Подій календаря для імпорту не знайдено.",
  importHint: "Виберіть події календаря, які потрібно перетворити на підписки.",
  importIncludeUnmarked: "Включити немарковані події",
  importMatched: "Збігається з наявною",
  importOpen: "Імпорт із календаря",
  importSkip: "Пропустити імпорт",
  importSource_managed: "Hermes",
  importSource_unmarked: "Без мітки",
  importTitle: "Імпорт із календаря",
  insights: "Аналітика",
  insightsHint: "річні витрати та структура валют",
  keepLocal: "Залишити Hermes",
  keepRemote: "Залишити календар",
  labels: {
    today: "сьогодні",
    tomorrow: "завтра",
    days_overdue: {
      one: "прострочено на {count} день",
      other: "прострочено на {count} дня",
      few: "прострочено на {count} дні",
      many: "прострочено на {count} днів"
    },
    days_in: {
      one: "через {count} день",
      other: "через {count} дня",
      few: "через {count} дні",
      many: "через {count} днів"
    }
  },
  markPaid: "Позначити оплату",
  markWholeMonth: "Позначити оплату за весь місяць",
  markedPaid: "Оплату позначено",
  markedWhole: "Оплату за місяць позначено",
  monthCol: "Місяць",
  monthHint: "вибраний місяць",
  monthTable: "Місяці",
  monthTableHint: "сплачено наперед і заплановано",
  monthTotal: "Підсумок за місяць",
  nameHint: "Netflix",
  nextCharge: "Наступне списання",
  noNextCharge: "немає наступного списання",
  other: "Інше",
  pageTitle: "Підписки",
  paid: "Сплачено",
  paidBadge: "сплачено",
  paidCol: "Сплачено",
  passed: "минуло",
  perDay: "За день",
  perMonth: "За місяць",
  perYear: "За рік",
  perYearTotal: "на рік",
  planned: "Заплановано",
  plannedCol: "Заплановано",
  policy_ask: "Питати мене",
  policy_autoSync: "Автосинхронізація",
  policy_conflict: "Політика конфліктів",
  policy_conflictHint: "Що робити, якщо обидві сторони змінили те саме поле",
  policy_local: "Перемагає Hermes",
  policy_remote: "Перемагає календар",
  policy_syncDebounceMs: "Затримка синхронізації (мс)",
  policy_syncDebounceMsHint: "Затримка перед синхронізацією локальної зміни",
  policy_syncOnChange: "Синхронізувати під час зміни",
  policy_syncOnChangeHint: "Автоматично надсилати локальні правки до календаря",
  refresh: "Оновити",
  reminderOnly: "лише нагадування",
  remove: "Видалити",
  removeTitle: "Видалити підписку?",
  removed: "Підписку видалено",
  retry: "Повторити",
  save: "Зберегти",
  saved: "Збережено",
  saving: "Збереження…",
  search: "Пошук підписок",
  settings_auto: "Авто (за мовою)",
  settings_baseCurrency: "Базова валюта",
  settings_baseCurrencyHint: "Використовується для перерахованих загальних підсумків",
  settings_chatButton: "Показати кнопку в полі введення",
  settings_clearRates: "Очистити кеш курсів",
  settings_convert: "Перераховувати підсумки",
  settings_convertHint: "Показувати загальний підсумок у базовій валюті",
  settings_dataPath: "Папка даних плагіна",
  settings_defaultTab: "Вкладка за замовчуванням",
  settings_export: "Експорт даних",
  settings_exportHint: "Завантажити підписки в JSON, CSV або ICS",
  settings_horizonDays: "Горизонт найближчих списань",
  settings_paths: "Шляхи",
  settings_rates: "Курси валют",
  settings_ratesCleared: "Кеш курсів очищено",
  settings_ratesHint: "Кешуються на 12 годин із open.er-api.com",
  settings_remindDays: "Дні нагадувань за замовчуванням",
  settings_remindDaysHint: "Використовуються для нових підписок",
  settings_saveFailed: "Не вдалося зберегти налаштування",
  settings_saved: "Збережено",
  settings_saving: "Збереження…",
  sortBy: "Сортувати за",
  statFrozen: "Заморожено за рік",
  statMonth: "Цього місяця",
  statOneOff: "Одноразові платежі",
  statPaidAhead: "Сплачено наперед",
  statPlanned: "Заплановано",
  statRemaining: "Залишок за місяць",
  statYear: "Регулярні за рік",
  statYearAll: "Підсумок за рік",
  statYearRecurring: "Регулярні за рік",
  structure: "Структура витрат",
  structureHint: "річні витрати за категоріями",
  sync: "Синхронізувати календар",
  syncCancel: "Скасувати синхронізацію",
  syncCreated: "Створено",
  syncDeleted: "Видалено",
  syncDone: "Синхронізацію завершено",
  syncHint: "Надіслати локальні зміни й отримати правки з календаря",
  syncPhase: "Фаза",
  syncPulled: "Отримано",
  syncRunning: "Синхронізація…",
  syncStarted: "Синхронізацію календаря запущено",
  syncTitle: "Синхронізація календаря",
  syncUpdated: "Оновлено",
  tabAll: "Усі підписки",
  tabMonth: "Місяць",
  tabOverview: "Огляд",
  tabUpcoming: "Найближчі",
  tabYear: "Рік",
  thisMonthHint: "поточний місяць",
  timeline: "Платежі за місяцями",
  timelineHint: "наступні 12 місяців, зеленим — сплачено наперед",
  top: "Найдорожчі за рік",
  topHint: "топ-5 за річною вартістю",
  totalCol: "Разом",
  totalShort: "Разом",
  unfreeze: "Розморозити",
  unfrozenDone: "Підписка знову активна",
  unmarkPaid: "Зняти позначку оплати",
  unmarkWholeMonth: "Зняти позначку за місяць",
  unmarkedPaid: "Позначку оплати знято",
  unmarkedWhole: "Позначки за місяць знято",
  upcoming: "Найближчі списання",
  updated: "оновлено",
  welcomeBody: "Додайте першу підписку або підключіть календар у налаштуваннях.",
  welcomeTitle: "Вітаємо в «Підписках»",
  yearAllHint: "регулярні + одноразові за 12 місяців",
  nav: {
    subscriptions: "Підписки"
  },
  palette: {
    open: "Підписки: відкрити сторінку",
    month: "Підписки: цей місяць",
    upcoming: "Підписки: найближчі списання",
    year: "Підписки: рік і графіки",
    sync: "Підписки: синхронізувати календар",
    settings: "Підписки: налаштування",
    calendar: "Підписки: календар"
  },
  composer: {
    subscriptions: "Підписки"
  },
  openPage: "Відкрити підписки",
  openPageTip: "Відкрити сторінку «Підписки»",
  filterAll: "Усі",
  filterRecurring: "Регулярні",
  filterOneOff: "Одноразові",
  filterPaid: "Сплачені",
  filterFrozen: "Заморожені",
  sortDate: "Наступне списання",
  sortYear: "Річна вартість",
  sortAmount: "Сума",
  sortName: "Назва",
  ratesIncomplete: "Не всі валюти вдалося перерахувати — показано підсумки за валютами.",
  settings_general: "Загальні",
  settings_calendars: "Календарі",
  settings_data: "Дані",
  settings_about: "Про програму",
  moreActions: "Більше дій",
  tabCalendar: "Календар",
  notify_test_message: "Тестове сповіщення від Hermes Subscriptions.",
  settings_notifications: "Сповіщення",
  telegram_title: "Сповіщення через шлюз",
  telegram_statusHint: "Щодня перевіряти найближчі списання та надсилати їх у Telegram",
  telegram_enabled: "Увімкнути нагадування",
  telegram_enabledHint: "Запускає перевірку за розкладом Hermes cron без токенів LLM",
  telegram_disabled: "Вимк.",
  telegram_active: "Активно",
  telegram_unavailableHint: "Hermes cron недоступний, тому тут не можна запланувати нагадування Telegram.",
  telegram_time: "Час надсилання",
  telegram_timeHint: "Місцевий час у часовому поясі Hermes (ГГ:ХХ)",
  telegram_target: "Чат доставки",
  telegram_targetHint: "Використовує шлюз Hermes",
  telegram_homeChannel: "Домашній канал Telegram",
  telegram_sendTest: "Надіслати тестове повідомлення",
  telegram_testing: "Надсилання…",
  telegram_testSent: "Тестове повідомлення надіслано",
  telegram_lastRun: "Останній запуск",
  telegram_nextRun: "Наступний запуск",
  telegram_never: "Ніколи",
  telegram_todayCount: "Нагадувань на сьогодні: {count}",
  telegram_reminderHint: "Використовує дні нагадувань кожної підписки й день списання; оплачені та заморожені підписки пропускаються.",
  historyTitle: "Минулі місяці",
  historyHint: "Списання за останні 12 місяців",
  telegram_previewTitle: "Дайджест на сьогодні",
  telegram_previewEmpty: "Сьогодні нагадувань немає.",
  settings_import: "Імпорт файлу",
  settings_importHint: "Об’єднати або відновити підписки з експортованого JSON- або CSV-файлу",
  settings_importMerge: "Об’єднати",
  settings_importReplace: "Замінити",
  settings_importReplaceHint: "Заміна видалить усі поточні підписки після створення резервної копії.",
  settings_importPreview: "Записів до імпорту: {count} — нових: {created}, оновлених: {updated}",
  settings_importErrors: "Помилок у записах: {count}",
  settings_importApply: "Застосувати імпорт",
  settings_importDone: "Імпорт застосовано",
  settings_importBackup: "Резервну копію збережено як {name}",
  settings_budgets: "Бюджети",
  settings_monthlyBudget: "Бюджет на місяць",
  settings_monthlyBudgetHint: "У базовій валюті; 0 вимикає",
  settings_yearlyBudget: "Бюджет на рік",
  settings_categoryBudgets: "Бюджети за категоріями",
  settings_categoryBudgetsHint: "По одному в рядку: Категорія=Сума (на місяць)",
  budgetRemaining: "Залишилось: {amount}",
  budgetExceeded: "Перевищення на {amount}",
  forecastTitle: "Наступні 12 місяців",
  forecastAverage: "У середньому: {amount}",
  priceChangesTitle: "Зміни цін",
  priceChangesHint: "Останні зміни цін підписок",
  telegram_schedule: "Розклад",
  telegram_scheduleDaily: "Щодня",
  telegram_scheduleWeekly: "Щотижня",
  telegram_weekday: "День тижня",
  telegram_remindOnDay: "Нагадувати в день списання",
  telegram_remindOnDayHint: "Додавати нагадування в сам день списання",
  settings_backups: "Резервні копії",
  settings_backupsHint: "Автоматичні копії перед імпортом із заміною",
  settings_backupsEmpty: "Резервних копій ще немає.",
  settings_restoredDone: "Відновлено",
  restore: "Відновити",
  trashTitle: "Нещодавно видалені",
  trashHint: "Видалені підписки можна відновити тут",
  trashEmpty: "Видалених підписок немає.",
  bulkSelected: "Вибрано: {count}",
  bulkCategory: "Задати категорію",
  bulkClear: "Скинути",
  bulkDeleteTitle: "Видалити вибрані підписки?",
  selectAll: "Вибрати всі",
  selectRow: "Вибрати {name}"
};

// locales/zh.json
var zh_default = {
  meta: {
    name: "订阅"
  },
  errors: {
    bad_request: "请求无效。",
    subscription_not_found: "未找到匹配“{query}”的订阅。",
    not_found: "未找到。",
    validation_error: "请检查“{field}”字段。",
    invalid_name: "必须填写订阅名称。",
    invalid_amount: "金额必须为非负数。",
    invalid_currency: "货币必须为 3 位 ISO 代码。",
    invalid_period: "请选择支持的周期。",
    invalid_day: "每月日期必须在 1 到 31 之间。",
    invalid_month: "月份必须在 1 到 12 之间。",
    invalid_weekday: "星期必须在周一到周日之间。",
    invalid_date: "日期必须为有效的 YYYY-MM-DD 格式。",
    invalid_remind_days: "提醒天数必须为 0 到 30 之间的整数。",
    storage_corrupt: "无法读取已存储的数据。",
    fx_unavailable: "暂时无法获取汇率。",
    google_not_configured: "Google Calendar 尚未连接。",
    google_no_client: "缺少 Google OAuth 客户端凭据。",
    google_needs_auth: "需要 Google 授权。",
    google_auth_expired: "Google 授权已过期。请重新连接日历。",
    google_auth_failed: "Google 授权失败。",
    google_bad_client: "这不是有效的 Google OAuth 客户端 JSON。",
    google_bad_token: "这不是有效的 Google 令牌 JSON。",
    google_token_missing_client: "令牌需要匹配的 OAuth 客户端 ID 和密钥。",
    google_scope_missing: "缺少 Google Calendar 权限。请重新连接日历。",
    google_rate_limited: "Google 要求我们放慢请求速度。请稍后重试。",
    google_unavailable: "暂时无法使用 Google Calendar。",
    google_bad_response: "Google 返回了意外的响应。",
    calendar_not_found: "未找到该日历。",
    calendar_no_access: "无法访问所选日历。",
    event_not_found: "未找到该日历事件。",
    sync_in_progress: "同步已在运行中。",
    sync_cancelled: "同步已取消。",
    import_review_required: "同步前请先查看现有日历事件。",
    conflict_not_found: "该冲突已不存在。",
    conflict_stale: "加载后冲突已更改。请查看更新后的值。",
    network_error: "无法连接到服务器。请检查网络连接并重试。",
    response_too_large: "响应内容过大。",
    unknown: "出现了一些问题。",
    invalid_time: "时间“{value}”无效，请使用 HH:MM 格式（00:00–23:59）。",
    invalid_target: "“{value}”不是有效的通知目标。请选择“telegram”或类似“telegram:<chat_id>”的目标。",
    telegram_unavailable: "此 Hermes 安装中无法使用 Telegram 通知。",
    telegram_failed: "无法发送或安排 Telegram 通知。",
    subscription_exists: "订阅“{name}”已存在。",
    subscription_ambiguous: "有多个订阅匹配“{query}”：{names}。请使用完整名称或 id。",
    storage_error: "无法读写插件数据。请检查磁盘空间、权限和数据目录。",
    import_invalid_json: "导入文件不是有效的 JSON。",
    import_invalid_csv: "导入文件不是包含“name”列的有效 CSV。",
    import_too_large: "导入文件过大（{actual} 个字符；上限 {limit}）。",
    import_too_many: "导入条目过多（{count} 条；上限 {limit} 条）。",
    import_invalid_shape: "导入的 JSON 必须是订阅列表，或包含“subscriptions”列表的对象。",
    google_auth_cancelled: "Google 授权已取消或超时。"
  },
  warnings: {
    missing_amount: "“{name}”没有金额。",
    reminder_unsupported: "“{name}” 的部分提醒天数无法保存到 Google 日历。",
    duplicate_event: "已忽略重复的日历事件（{subscriptionId}）。"
  },
  periods: {
    monthly: "每月",
    quarterly: "每季度",
    yearly: "每年",
    weekly: "每周",
    once: "一次性"
  },
  periods_short: {
    monthly: "月",
    quarterly: "季",
    yearly: "年",
    weekly: "周",
    once: "单次"
  },
  months: {
    "1": "一月",
    "2": "二月",
    "3": "三月",
    "4": "四月",
    "5": "五月",
    "6": "六月",
    "7": "七月",
    "8": "八月",
    "9": "九月",
    "10": "十月",
    "11": "十一月",
    "12": "十二月"
  },
  chat: {
    summary: "订阅 · {date}\n本月：{month_total}\n今年（周期订阅）：{year_total}",
    not_configured: "暂无订阅。",
    status_ok: "订阅：{count}\n已冻结：{frozen}\n日历：{calendar}\n上次同步：{last_sync}",
    status_sync: "同步：{phase}{detail}",
    upcoming_header: "即将扣费",
    month_header: "{month}的扣费",
    year_line: "今年（周期订阅）：{total}",
    rate_line: "汇率：{date} · {base}（{source}）",
    empty: "没有匹配的订阅。",
    more: "+{count} 更多",
    lang_set: "聊天语言已设置为 {locale}。",
    lang_unsupported: "{locale} 不是受支持的语言。",
    search_header: "匹配结果",
    sync_started: "日历同步已开始。",
    sync_none: "未连接日历。",
    conflicts: "未解决的冲突：{count}",
    added: "已添加 {name} — {amount}（{period}）。",
    updated: "已更新 {name} — {amount}（{period}）。",
    deleted: "已删除 {name}。",
    not_found: "没有与“{query}”匹配的订阅。",
    ambiguous: "有多个订阅与“{query}”匹配：{names}。请使用完整名称或 ID。",
    exists: "订阅“{name}”已存在。",
    list_header: "订阅（{count}）：",
    paid_set: "已将 {name} 标记为 {month} 已付款。",
    unpaid_set: "已取消 {name} 在 {month} 的已付款标记。",
    frozen_set: "{name} 已冻结。",
    unfrozen_set: "{name} 已解冻。",
    edit_hint: "没有要更改的内容。请使用 field=value，例如 amount=20 currency=USD period=monthly day=15。",
    help: "命令：\n• list — 所有订阅\n• add <名称> [金额] [货币] [周期] [日期] — 添加订阅\n• edit <名称> field=value — 修改字段\n• delete <名称> — 删除订阅\n• paid|unpaid <名称> [YYYY-MM] — 标记某月已付款\n• freeze|unfreeze <名称> [note=...] — 冻结或恢复\n• status — 数量、日历和同步状态\n• upcoming [天数] — 近期扣费\n• month [YYYY-MM] — 某月扣费\n• sync — 开始日历同步\n• lang <代码> — 设置聊天回复语言\n• <文本> — 搜索订阅",
    paid_bulk_set: "已将 {count} 个订阅标记为 {month} 已付款。",
    unpaid_bulk_set: "已清除 {count} 个订阅在 {month} 的已付款标记。"
  },
  about_dataPath: "数据文件夹",
  about_diagnosticsHint: "诊断信息（不含机密）",
  about_license: "许可证",
  about_openRepository: "打开仓库",
  about_outbound: "外部主机",
  about_outboundHosts: "open.er-api.com（汇率）、Google Calendar API（仅在连接后）",
  about_repository: "仓库",
  about_version: "版本",
  add: "添加订阅",
  addTitle: "新建订阅",
  added: "订阅已添加",
  allSubs: "全部订阅",
  appLoading: "加载中…",
  autoSync_6h: "每 6 小时",
  autoSync_daily: "每天",
  autoSync_off: "关闭",
  autoSync_weekly: "每周",
  backToOverview: "返回概览",
  calendar_create: "创建日历",
  calendar_createHint: "专用日历可让订阅事件保持独立（时区 {timeZone}）。",
  calendar_createPlaceholder: "订阅",
  calendar_none: "尚未选择日历",
  calendar_select: "使用此日历",
  calendar_selected: "已选择",
  calendar_switchLeave: "保留旧事件",
  calendar_switchMove: "移动 Hermes 事件",
  calendar_switchPrompt: "Hermes 事件应移到何处？",
  calendar_title: "日历",
  cancel: "取消",
  categoryHint: "可选：软件、娱乐…",
  clickMonth: "点击柱状图查看详情",
  close: "关闭",
  conflictApply: "应用",
  conflictDestructiveConfirm: "这会更改本地或远程数据。是否继续？",
  conflictDestructiveTitle: "确认解决",
  conflictKind_field_conflict: "字段冲突",
  conflictKind_local_deleted_remote_changed: "本地已删除，日历中已更改",
  conflictKind_orphan_event: "日历中有无订阅对应的事件",
  conflictKind_remote_deleted: "日历中已删除",
  conflictKind_unparseable_event: "无法读取的日历事件",
  conflictLocal: "Hermes",
  conflictRemote: "日历",
  conflictStaleNotice: "加载后冲突已更改。请查看刷新后的值。",
  conflict_action_apply: "应用",
  conflict_action_delete_local: "删除本地订阅",
  conflict_action_delete_remote: "删除日历事件",
  conflict_action_ignore: "忽略事件",
  conflict_action_import: "导入为订阅",
  conflict_action_recreate: "重新创建日历事件",
  conflict_action_restore: "恢复订阅",
  conflict_action_rewrite: "从 Hermes 重写事件",
  conflictsEmpty: "没有未解决的冲突。",
  conflictsHint: "为每处差异选择要保留的内容。",
  conflictsTitle: "冲突",
  copied: "已复制",
  copyFailed: "无法复制",
  copySummary: "复制摘要",
  copySummaryHint: "复制总计和即将扣费的文本摘要",
  countCol: "数量",
  create: "创建",
  currencyShare: "货币占比",
  daysShort: "天",
  edit: "编辑",
  editHint: "金额、计划和提醒。",
  editTitle: "编辑订阅",
  empty: "这里没有内容",
  emptyHint: "没有符合此筛选条件的内容。",
  emptyHorizonHint: "此时间范围内没有扣费 — 请尝试更长的时间范围。",
  emptyMonthHint: "本月没有扣费。",
  errorTitle: "无法加载订阅",
  fieldAmount: "金额",
  fieldCategory: "分类",
  fieldCurrency: "货币",
  fieldDate: "日期（YYYY-MM-DD）",
  fieldDay: "扣费日",
  fieldFrozen: "冻结",
  fieldFrozenHint: "保留在列表中，但不计入总计和日历",
  fieldMonth: "月份",
  fieldName: "名称",
  fieldNote: "备注",
  fieldPeriod: "周期",
  fieldRemind: "提前提醒（天）",
  fieldWeekday: "星期",
  fields: {
    amount: "金额",
    currency: "货币",
    date: "日期",
    day: "日",
    month: "月份",
    name: "名称",
    note: "备注",
    period: "周期",
    remind_days: "提醒",
    weekday: "星期"
  },
  freeze: "冻结",
  frozenBadge: "已冻结",
  frozenDone: "订阅已冻结",
  frozenHint: "不计入总计、即将扣费和日历",
  frozenPanel: "已冻结的订阅",
  frozenSince: "冻结自",
  googleState_error: "错误",
  googleState_expired: "授权已过期",
  googleState_needs_auth: "需要授权",
  googleState_no_client: "需要 OAuth 客户端",
  googleState_not_configured: "未连接",
  googleState_ready: "已连接",
  google_authDone: "授权完成",
  google_authPending: "正在等待 Google 授权…",
  google_cancelAuth: "取消授权",
  google_client: "OAuth 客户端",
  google_clientId: "客户端 ID",
  google_clientMissing: "在 Google Cloud 中创建桌面应用 OAuth 客户端，并将其 JSON 粘贴到此处。",
  google_clientPlaceholder: "粘贴下载的 OAuth 客户端 JSON",
  google_clientReady: "OAuth 客户端已保存",
  google_codePlaceholder: "授权码或重定向 URL",
  google_connected: "已连接",
  google_disconnect: "断开日历连接",
  google_disconnectConfirm: "要从此插件断开 Google Calendar 吗？",
  google_disconnectHint: "本地订阅会保留；日历将停止同步。",
  google_disconnectRemoveEvents: "删除由 Hermes 创建的事件",
  google_disconnectRevoke: "撤销 Google 令牌",
  google_disconnectTitle: "断开日历连接",
  google_disconnected: "日历已断开连接",
  google_disconnectedState: "未连接",
  google_importGate: "查看现有事件",
  google_importGateHint: "首次同步前必须先导入或跳过现有日历事件。",
  google_lastSync: "上次同步",
  google_links: "Google Cloud 链接",
  google_neverSynced: "从未同步",
  google_openAudience: "测试用户",
  google_openAuth: "打开授权页面",
  google_openCredentials: "凭据",
  google_openDocs: "OAuth 文档",
  google_openLibrary: "启用 Calendar API",
  google_saveClient: "保存 OAuth 客户端",
  google_saveToken: "保存令牌",
  google_scopes: "已授予的范围",
  google_startAuth: "使用 Google 授权",
  google_status: "Google Calendar",
  google_statusHint: "可选日历集成",
  google_stepAuth: "3. 授权：打开 Google 链接，如有需要请粘贴代码",
  google_stepClient: "1. 在 Google Cloud 中创建桌面应用 OAuth 客户端并粘贴 JSON",
  google_stepToken: "或粘贴现有的 google_token.json",
  google_submitCode: "提交代码",
  google_title: "Google Calendar",
  google_token: "令牌",
  google_tokenMissing: "尚无令牌",
  google_tokenPlaceholder: "粘贴 google_token.json 或其内容",
  google_tokenReady: "令牌已保存",
  importAction: "操作",
  importAction_create: "创建",
  importAction_link: "关联",
  importAction_skip: "跳过",
  importApply: "导入所选",
  importConfidence_high: "高置信度",
  importConfidence_low: "低置信度",
  importConfidence_medium: "中置信度",
  importDone: "已导入 {count} 项",
  importDuplicate: "重复",
  importEmpty: "未找到可导入的日历事件。",
  importHint: "选择要转换为订阅的日历事件。",
  importIncludeUnmarked: "包含未标记的事件",
  importMatched: "与现有匹配",
  importOpen: "从日历导入",
  importSkip: "跳过导入",
  importSource_managed: "Hermes",
  importSource_unmarked: "未标记",
  importTitle: "从日历导入",
  insights: "洞察",
  insightsHint: "年化成本和货币组合",
  keepLocal: "保留 Hermes",
  keepRemote: "保留日历",
  labels: {
    today: "今天",
    tomorrow: "明天",
    days_overdue: {
      one: "{count} 天逾期",
      other: "{count} 天逾期",
      few: "{count} 天逾期",
      many: "{count} 天逾期"
    },
    days_in: {
      one: "{count} 天后",
      other: "{count} 天后",
      few: "{count} 天后",
      many: "{count} 天后"
    }
  },
  markPaid: "标记为已付",
  markWholeMonth: "标记整月已付",
  markedPaid: "已标记为已付",
  markedWhole: "整月已标记为已付",
  monthCol: "月份",
  monthHint: "所选月份",
  monthTable: "月份",
  monthTableHint: "预付与计划对比",
  monthTotal: "本月合计",
  nameHint: "Netflix",
  nextCharge: "下次扣费",
  noNextCharge: "无下次扣费",
  other: "其他",
  pageTitle: "订阅",
  paid: "已付",
  paidBadge: "已付",
  paidCol: "已付",
  passed: "已过",
  perDay: "每天",
  perMonth: "每月",
  perYear: "每年",
  perYearTotal: "每年",
  planned: "计划",
  plannedCol: "计划",
  policy_ask: "询问我",
  policy_autoSync: "自动同步",
  policy_conflict: "冲突策略",
  policy_conflictHint: "双方修改同一字段时的处理方式",
  policy_local: "Hermes 优先",
  policy_remote: "日历优先",
  policy_syncDebounceMs: "同步防抖（毫秒）",
  policy_syncDebounceMsHint: "同步本地更改前的延迟",
  policy_syncOnChange: "更改时同步",
  policy_syncOnChangeHint: "自动将本地编辑推送到日历",
  refresh: "刷新",
  reminderOnly: "仅提醒",
  remove: "删除",
  removeTitle: "删除订阅？",
  removed: "订阅已删除",
  retry: "重试",
  save: "保存",
  saved: "已保存",
  saving: "保存中…",
  search: "搜索订阅",
  settings_auto: "自动（根据语言）",
  settings_baseCurrency: "基础货币",
  settings_baseCurrencyHint: "用于换算后的合计总额",
  settings_chatButton: "显示输入框按钮",
  settings_clearRates: "清除汇率缓存",
  settings_convert: "换算总计",
  settings_convertHint: "以基础货币显示合计总额",
  settings_dataPath: "插件数据文件夹",
  settings_defaultTab: "默认标签页",
  settings_export: "导出数据",
  settings_exportHint: "将订阅下载为 JSON、CSV 或 ICS",
  settings_horizonDays: "即将到期范围",
  settings_paths: "路径",
  settings_rates: "汇率",
  settings_ratesCleared: "汇率缓存已清除",
  settings_ratesHint: "从 open.er-api.com 缓存 12 小时",
  settings_remindDays: "默认提醒天数",
  settings_remindDaysHint: "用于新订阅",
  settings_saveFailed: "无法保存设置",
  settings_saved: "已保存",
  settings_saving: "保存中…",
  sortBy: "排序方式",
  statFrozen: "每年已冻结",
  statMonth: "本月",
  statOneOff: "一次性付款",
  statPaidAhead: "预付",
  statPlanned: "计划",
  statRemaining: "本月剩余",
  statYear: "每年周期支出",
  statYearAll: "年总计",
  statYearRecurring: "每年周期支出",
  structure: "支出结构",
  structureHint: "按分类的年度成本",
  sync: "同步日历",
  syncCancel: "取消同步",
  syncCreated: "已创建",
  syncDeleted: "已删除",
  syncDone: "同步完成",
  syncHint: "推送本地更改并拉取日历编辑",
  syncPhase: "阶段",
  syncPulled: "已拉取",
  syncRunning: "正在同步…",
  syncStarted: "日历同步已开始",
  syncTitle: "日历同步",
  syncUpdated: "已更新",
  tabAll: "全部订阅",
  tabMonth: "月份",
  tabOverview: "概览",
  tabUpcoming: "即将到来",
  tabYear: "年份",
  thisMonthHint: "当前月份",
  timeline: "按月付款",
  timelineHint: "未来 12 个月，绿色表示预付",
  top: "每年最昂贵",
  topHint: "按年度成本前 5 名",
  totalCol: "总计",
  totalShort: "总计",
  unfreeze: "取消冻结",
  unfrozenDone: "订阅已恢复活动",
  unmarkPaid: "清除已付标记",
  unmarkWholeMonth: "清除整月标记",
  unmarkedPaid: "已付标记已清除",
  unmarkedWhole: "月份标记已清除",
  upcoming: "即将扣费",
  updated: "已更新",
  welcomeBody: "添加第一个订阅，或在设置中连接日历。",
  welcomeTitle: "欢迎使用订阅",
  yearAllHint: "12 个月内周期 + 一次性",
  nav: {
    subscriptions: "订阅"
  },
  palette: {
    open: "订阅：打开页面",
    month: "订阅：本月",
    upcoming: "订阅：即将扣费",
    year: "订阅：年份和图表",
    sync: "订阅：同步日历",
    settings: "订阅：设置",
    calendar: "订阅：日历"
  },
  composer: {
    subscriptions: "订阅"
  },
  openPage: "打开订阅",
  openPageTip: "打开订阅页面",
  filterAll: "全部",
  filterRecurring: "周期",
  filterOneOff: "一次性",
  filterPaid: "已付",
  filterFrozen: "已冻结",
  sortDate: "下次扣费",
  sortYear: "年度成本",
  sortAmount: "金额",
  sortName: "名称",
  ratesIncomplete: "部分货币无法换算——已改为显示各币种汇总。",
  settings_general: "通用",
  settings_calendars: "日历",
  settings_data: "数据",
  settings_about: "关于",
  moreActions: "更多操作",
  tabCalendar: "日历",
  notify_test_message: "来自 Hermes Subscriptions 的测试通知。",
  settings_notifications: "通知",
  telegram_title: "网关通知",
  telegram_statusHint: "每天检查即将扣款的订阅并发送到 Telegram",
  telegram_enabled: "启用提醒",
  telegram_enabledHint: "按计划运行 Hermes cron 检查，不消耗 LLM token",
  telegram_disabled: "关闭",
  telegram_active: "已启用",
  telegram_unavailableHint: "Hermes cron 不可用，因此无法在此安排 Telegram 提醒。",
  telegram_time: "发送时间",
  telegram_timeHint: "Hermes 时区的本地时间（HH:MM）",
  telegram_target: "接收聊天",
  telegram_targetHint: "使用 Hermes 网关",
  telegram_homeChannel: "Telegram 主频道",
  telegram_sendTest: "发送测试消息",
  telegram_testing: "发送中…",
  telegram_testSent: "测试消息已发送",
  telegram_lastRun: "上次运行",
  telegram_nextRun: "下次运行",
  telegram_never: "从未",
  telegram_todayCount: "今日提醒：{count}",
  telegram_reminderHint: "使用每个订阅的提醒天数和扣款日；已支付和已冻结的订阅会被跳过。",
  historyTitle: "过去的月份",
  historyHint: "最近 12 个月的扣费",
  telegram_previewTitle: "今日摘要",
  telegram_previewEmpty: "今天没有到期提醒。",
  settings_import: "导入文件",
  settings_importHint: "从导出的 JSON 或 CSV 文件合并或恢复订阅",
  settings_importMerge: "合并",
  settings_importReplace: "替换",
  settings_importReplaceHint: "替换会在保存备份后移除所有当前订阅。",
  settings_importPreview: "已就绪 {count} 条：新增 {created}，更新 {updated}",
  settings_importErrors: "{count} 条记录有错误",
  settings_importApply: "应用导入",
  settings_importDone: "导入已应用",
  settings_importBackup: "备份已保存为 {name}",
  settings_budgets: "预算",
  settings_monthlyBudget: "月度预算",
  settings_monthlyBudgetHint: "基础货币；0 表示禁用",
  settings_yearlyBudget: "年度预算",
  settings_categoryBudgets: "分类预算",
  settings_categoryBudgetsHint: "每行一项：分类=金额（每月）",
  budgetRemaining: "剩余：{amount}",
  budgetExceeded: "超出 {amount}",
  forecastTitle: "未来 12 个月",
  forecastAverage: "平均：{amount}",
  priceChangesTitle: "价格变动",
  priceChangesHint: "最近的订阅价格更新",
  telegram_schedule: "计划",
  telegram_scheduleDaily: "每天",
  telegram_scheduleWeekly: "每周",
  telegram_weekday: "星期",
  telegram_remindOnDay: "在扣费当天提醒",
  telegram_remindOnDayHint: "在扣费日期当天包含一条提醒",
  settings_backups: "备份",
  settings_backupsHint: "替换导入前自动创建的副本",
  settings_backupsEmpty: "还没有备份。",
  settings_restoredDone: "已恢复",
  restore: "恢复",
  trashTitle: "最近删除",
  trashHint: "已删除的订阅可在此恢复",
  trashEmpty: "没有已删除的订阅。",
  bulkSelected: "已选择 {count} 项",
  bulkCategory: "设置分类",
  bulkClear: "清除",
  bulkDeleteTitle: "移除所选订阅？",
  selectAll: "全选",
  selectRow: "选择 {name}"
};

// locales/zh-hant.json
var zh_hant_default = {
  meta: {
    name: "訂閱"
  },
  errors: {
    bad_request: "要求無效。",
    subscription_not_found: "找不到符合「{query}」的訂閱。",
    not_found: "找不到。",
    validation_error: "請檢查「{field}」欄位。",
    invalid_name: "必須填寫訂閱名稱。",
    invalid_amount: "金額必須為非負數。",
    invalid_currency: "貨幣必須為 3 碼 ISO 代碼。",
    invalid_period: "請選擇支援的週期。",
    invalid_day: "每月日期必須介於 1 到 31 之間。",
    invalid_month: "月份必須介於 1 到 12 之間。",
    invalid_weekday: "星期必須介於週一到週日之間。",
    invalid_date: "日期必須為有效的 YYYY-MM-DD 格式。",
    invalid_remind_days: "提醒天數必須為 0 到 30 之間的整數。",
    storage_corrupt: "無法讀取已儲存的資料。",
    fx_unavailable: "目前無法取得匯率。",
    google_not_configured: "Google Calendar 尚未連線。",
    google_no_client: "缺少 Google OAuth 用戶端憑證。",
    google_needs_auth: "需要 Google 授權。",
    google_auth_expired: "Google 授權已過期。請重新連線行事曆。",
    google_auth_failed: "Google 授權失敗。",
    google_bad_client: "這不是有效的 Google OAuth 用戶端 JSON。",
    google_bad_token: "這不是有效的 Google 權杖 JSON。",
    google_token_missing_client: "權杖需要相符的 OAuth 用戶端 ID 與密鑰。",
    google_scope_missing: "缺少 Google Calendar 權限。請重新連線行事曆。",
    google_rate_limited: "Google 要求我們放慢請求速度。請稍後再試。",
    google_unavailable: "目前無法使用 Google Calendar。",
    google_bad_response: "Google 傳回了未預期的回應。",
    calendar_not_found: "找不到該行事曆。",
    calendar_no_access: "無法存取所選行事曆。",
    event_not_found: "找不到該行事曆事件。",
    sync_in_progress: "同步已在執行中。",
    sync_cancelled: "同步已取消。",
    import_review_required: "同步前請先檢視現有的行事曆事件。",
    conflict_not_found: "該衝突已不存在。",
    conflict_stale: "載入後衝突已變更。請檢視更新後的值。",
    network_error: "無法連線至伺服器。請檢查網路連線並重試。",
    response_too_large: "回應內容過大。",
    unknown: "發生了一些問題。",
    invalid_time: "時間「{value}」無效，請使用 HH:MM 格式（00:00–23:59）。",
    invalid_target: "「{value}」不是有效的通知目標。請選擇「telegram」或類似「telegram:<chat_id>」的目標。",
    telegram_unavailable: "此 Hermes 安裝中無法使用 Telegram 通知。",
    telegram_failed: "無法傳送或排程 Telegram 通知。",
    subscription_exists: "訂閱「{name}」已存在。",
    subscription_ambiguous: "有多個訂閱符合「{query}」：{names}。請使用完整名稱或 id。",
    storage_error: "無法讀取或寫入外掛資料。請檢查磁碟空間、權限與資料夾。",
    import_invalid_json: "匯入檔案不是有效的 JSON。",
    import_invalid_csv: "匯入檔案不是包含「name」欄位的有效 CSV。",
    import_too_large: "匯入檔案過大（{actual} 個字元；上限 {limit}）。",
    import_too_many: "匯入項目過多（{count} 筆；上限 {limit} 筆）。",
    import_invalid_shape: "匯入的 JSON 必須是訂閱清單，或包含「subscriptions」清單的物件。",
    google_auth_cancelled: "Google 授權已取消或逾時。"
  },
  warnings: {
    missing_amount: "“{name}”沒有金額。",
    reminder_unsupported: "「{name}」的部分提醒天數無法儲存到 Google 日曆。",
    duplicate_event: "已忽略重複的日曆事件（{subscriptionId}）。"
  },
  periods: {
    monthly: "每月",
    quarterly: "每季",
    yearly: "每年",
    weekly: "每週",
    once: "一次性"
  },
  periods_short: {
    monthly: "月",
    quarterly: "季",
    yearly: "年",
    weekly: "週",
    once: "單次"
  },
  months: {
    "1": "一月",
    "2": "二月",
    "3": "三月",
    "4": "四月",
    "5": "五月",
    "6": "六月",
    "7": "七月",
    "8": "八月",
    "9": "九月",
    "10": "十月",
    "11": "十一月",
    "12": "十二月"
  },
  chat: {
    summary: "訂閱 · {date}\n本月：{month_total}\n今年（週期訂閱）：{year_total}",
    not_configured: "尚無訂閱。",
    status_ok: "訂閱：{count}\n已凍結：{frozen}\n行事曆：{calendar}\n上次同步：{last_sync}",
    status_sync: "同步：{phase}{detail}",
    upcoming_header: "即將扣款",
    month_header: "{month}的扣款",
    year_line: "今年（週期訂閱）：{total}",
    rate_line: "匯率：{date} · {base}（{source}）",
    empty: "沒有符合的訂閱。",
    more: "+{count} 更多",
    lang_set: "聊天語言已設為 {locale}。",
    lang_unsupported: "{locale} 不是支援的語言。",
    search_header: "符合項目",
    sync_started: "行事曆同步已開始。",
    sync_none: "尚未連線行事曆。",
    conflicts: "未解決的衝突：{count}",
    added: "已新增 {name} — {amount}（{period}）。",
    updated: "已更新 {name} — {amount}（{period}）。",
    deleted: "已刪除 {name}。",
    not_found: "沒有與「{query}」相符的訂閱。",
    ambiguous: "有多個訂閱符合「{query}」：{names}。請使用完整名稱或 ID。",
    exists: "訂閱「{name}」已存在。",
    list_header: "訂閱（{count}）：",
    paid_set: "已將 {name} 標記為 {month} 已付款。",
    unpaid_set: "已取消 {name} 在 {month} 的已付款標記。",
    frozen_set: "{name} 已凍結。",
    unfrozen_set: "{name} 已解凍。",
    edit_hint: "沒有要變更的內容。請使用 field=value，例如 amount=20 currency=USD period=monthly day=15。",
    help: "指令：\n• list — 所有訂閱\n• add <名稱> [金額] [貨幣] [週期] [日期] — 新增訂閱\n• edit <名稱> field=value — 修改欄位\n• delete <名稱> — 刪除訂閱\n• paid|unpaid <名稱> [YYYY-MM] — 標記某月已付款\n• freeze|unfreeze <名稱> [note=...] — 凍結或恢復\n• status — 數量、行事曆與同步狀態\n• upcoming [天數] — 近期扣款\n• month [YYYY-MM] — 某月扣款\n• sync — 開始行事曆同步\n• lang <代碼> — 設定聊天回覆語言\n• <文字> — 搜尋訂閱",
    paid_bulk_set: "已將 {count} 個訂閱標記為 {month} 已付款。",
    unpaid_bulk_set: "已清除 {count} 個訂閱在 {month} 的已付款標記。"
  },
  about_dataPath: "資料資料夾",
  about_diagnosticsHint: "診斷資訊（不含機密）",
  about_license: "授權條款",
  about_openRepository: "開啟儲存庫",
  about_outbound: "外部主機",
  about_outboundHosts: "open.er-api.com（匯率）、Google Calendar API（僅在連線後）",
  about_repository: "儲存庫",
  about_version: "版本",
  add: "新增訂閱",
  addTitle: "新增訂閱",
  added: "已新增訂閱",
  allSubs: "所有訂閱",
  appLoading: "載入中…",
  autoSync_6h: "每 6 小時",
  autoSync_daily: "每天",
  autoSync_off: "關閉",
  autoSync_weekly: "每週",
  backToOverview: "返回總覽",
  calendar_create: "建立行事曆",
  calendar_createHint: "專用行事曆可讓訂閱事件彼此獨立（時區 {timeZone}）。",
  calendar_createPlaceholder: "訂閱",
  calendar_none: "尚未選擇行事曆",
  calendar_select: "使用此行事曆",
  calendar_selected: "已選擇",
  calendar_switchLeave: "保留舊事件",
  calendar_switchMove: "移動 Hermes 事件",
  calendar_switchPrompt: "Hermes 事件應移至何處？",
  calendar_title: "行事曆",
  cancel: "取消",
  categoryHint: "選填：軟體、娛樂…",
  clickMonth: "點按長條圖查看詳細資訊",
  close: "關閉",
  conflictApply: "套用",
  conflictDestructiveConfirm: "這會變更本機或遠端資料。是否繼續？",
  conflictDestructiveTitle: "確認解決方式",
  conflictKind_field_conflict: "欄位衝突",
  conflictKind_local_deleted_remote_changed: "本機已刪除，行事曆中已變更",
  conflictKind_orphan_event: "行事曆中有無訂閱對應的事件",
  conflictKind_remote_deleted: "行事曆中已刪除",
  conflictKind_unparseable_event: "無法讀取的行事曆事件",
  conflictLocal: "Hermes",
  conflictRemote: "行事曆",
  conflictStaleNotice: "載入後衝突已變更。請檢視重新整理後的值。",
  conflict_action_apply: "套用",
  conflict_action_delete_local: "刪除本機訂閱",
  conflict_action_delete_remote: "刪除行事曆事件",
  conflict_action_ignore: "略過事件",
  conflict_action_import: "匯入為訂閱",
  conflict_action_recreate: "重新建立行事曆事件",
  conflict_action_restore: "還原訂閱",
  conflict_action_rewrite: "從 Hermes 重寫事件",
  conflictsEmpty: "沒有未解決的衝突。",
  conflictsHint: "為每項差異選擇要保留的內容。",
  conflictsTitle: "衝突",
  copied: "已複製",
  copyFailed: "無法複製",
  copySummary: "複製摘要",
  copySummaryHint: "複製總計與即將扣款的文字摘要",
  countCol: "數量",
  create: "建立",
  currencyShare: "貨幣佔比",
  daysShort: "天",
  edit: "編輯",
  editHint: "金額、排程與提醒。",
  editTitle: "編輯訂閱",
  empty: "這裡沒有內容",
  emptyHint: "沒有符合此篩選條件的內容。",
  emptyHorizonHint: "此期間內沒有扣款 — 請嘗試更長的範圍。",
  emptyMonthHint: "本月沒有扣款。",
  errorTitle: "無法載入訂閱",
  fieldAmount: "金額",
  fieldCategory: "分類",
  fieldCurrency: "貨幣",
  fieldDate: "日期（YYYY-MM-DD）",
  fieldDay: "扣款日",
  fieldFrozen: "凍結",
  fieldFrozenHint: "保留在清單中，但不計入總計與行事曆",
  fieldMonth: "月份",
  fieldName: "名稱",
  fieldNote: "備註",
  fieldPeriod: "週期",
  fieldRemind: "提前提醒（天）",
  fieldWeekday: "星期",
  fields: {
    amount: "金額",
    currency: "貨幣",
    date: "日期",
    day: "日",
    month: "月份",
    name: "名稱",
    note: "備註",
    period: "週期",
    remind_days: "提醒",
    weekday: "星期"
  },
  freeze: "凍結",
  frozenBadge: "已凍結",
  frozenDone: "訂閱已凍結",
  frozenHint: "不計入總計、即將扣款與行事曆",
  frozenPanel: "已凍結的訂閱",
  frozenSince: "凍結自",
  googleState_error: "錯誤",
  googleState_expired: "授權已過期",
  googleState_needs_auth: "需要授權",
  googleState_no_client: "需要 OAuth 用戶端",
  googleState_not_configured: "未連線",
  googleState_ready: "已連線",
  google_authDone: "授權完成",
  google_authPending: "正在等待 Google 授權…",
  google_cancelAuth: "取消授權",
  google_client: "OAuth 用戶端",
  google_clientId: "用戶端 ID",
  google_clientMissing: "在 Google Cloud 中建立桌面應用程式 OAuth 用戶端，並將其 JSON 貼在此處。",
  google_clientPlaceholder: "貼上下載的 OAuth 用戶端 JSON",
  google_clientReady: "OAuth 用戶端已儲存",
  google_codePlaceholder: "授權碼或重新導向 URL",
  google_connected: "已連線",
  google_disconnect: "中斷行事曆連線",
  google_disconnectConfirm: "要從此外掛程式中斷 Google Calendar 連線嗎？",
  google_disconnectHint: "本機訂閱會保留；行事曆將停止同步。",
  google_disconnectRemoveEvents: "移除由 Hermes 建立的事件",
  google_disconnectRevoke: "撤銷 Google 權杖",
  google_disconnectTitle: "中斷行事曆連線",
  google_disconnected: "行事曆已中斷連線",
  google_disconnectedState: "未連線",
  google_importGate: "檢視現有事件",
  google_importGateHint: "首次同步前必須先匯入或略過現有的行事曆事件。",
  google_lastSync: "上次同步",
  google_links: "Google Cloud 連結",
  google_neverSynced: "從未同步",
  google_openAudience: "測試使用者",
  google_openAuth: "開啟授權頁面",
  google_openCredentials: "憑證",
  google_openDocs: "OAuth 文件",
  google_openLibrary: "啟用 Calendar API",
  google_saveClient: "儲存 OAuth 用戶端",
  google_saveToken: "儲存權杖",
  google_scopes: "已授予的範圍",
  google_startAuth: "使用 Google 授權",
  google_status: "Google Calendar",
  google_statusHint: "選用的行事曆整合",
  google_stepAuth: "3. 授權：開啟 Google 連結，如有需要請貼上授權碼",
  google_stepClient: "1. 在 Google Cloud 中建立桌面應用程式 OAuth 用戶端並貼上 JSON",
  google_stepToken: "或貼上現有的 google_token.json",
  google_submitCode: "提交授權碼",
  google_title: "Google Calendar",
  google_token: "權杖",
  google_tokenMissing: "尚無權杖",
  google_tokenPlaceholder: "貼上 google_token.json 或其內容",
  google_tokenReady: "權杖已儲存",
  importAction: "動作",
  importAction_create: "建立",
  importAction_link: "連結",
  importAction_skip: "略過",
  importApply: "匯入所選項目",
  importConfidence_high: "高信心度",
  importConfidence_low: "低信心度",
  importConfidence_medium: "中信心度",
  importDone: "已匯入 {count} 個項目",
  importDuplicate: "重複",
  importEmpty: "找不到可匯入的行事曆事件。",
  importHint: "選擇要轉換為訂閱的行事曆事件。",
  importIncludeUnmarked: "包含未標記的事件",
  importMatched: "與現有項目相符",
  importOpen: "從行事曆匯入",
  importSkip: "略過匯入",
  importSource_managed: "Hermes",
  importSource_unmarked: "未標記",
  importTitle: "從行事曆匯入",
  insights: "洞察",
  insightsHint: "年化成本與貨幣組合",
  keepLocal: "保留 Hermes",
  keepRemote: "保留行事曆",
  labels: {
    today: "今天",
    tomorrow: "明天",
    days_overdue: {
      one: "逾期 {count} 天",
      other: "逾期 {count} 天",
      few: "逾期 {count} 天",
      many: "逾期 {count} 天"
    },
    days_in: {
      one: "{count} 天後",
      other: "{count} 天後",
      few: "{count} 天後",
      many: "{count} 天後"
    }
  },
  markPaid: "標記為已付款",
  markWholeMonth: "標記整月已付款",
  markedPaid: "已標記為已付款",
  markedWhole: "整月已標記為已付款",
  monthCol: "月份",
  monthHint: "所選月份",
  monthTable: "月份",
  monthTableHint: "預付款項與規劃對比",
  monthTotal: "本月合計",
  nameHint: "Netflix",
  nextCharge: "下次扣款",
  noNextCharge: "無下次扣款",
  other: "其他",
  pageTitle: "訂閱",
  paid: "已付款",
  paidBadge: "已付款",
  paidCol: "已付款",
  passed: "已過",
  perDay: "每天",
  perMonth: "每月",
  perYear: "每年",
  perYearTotal: "每年",
  planned: "規劃",
  plannedCol: "規劃",
  policy_ask: "詢問我",
  policy_autoSync: "自動同步",
  policy_conflict: "衝突策略",
  policy_conflictHint: "雙方修改同一欄位時的處理方式",
  policy_local: "Hermes 優先",
  policy_remote: "行事曆優先",
  policy_syncDebounceMs: "同步防抖（毫秒）",
  policy_syncDebounceMsHint: "同步本機變更前的延遲",
  policy_syncOnChange: "變更時同步",
  policy_syncOnChangeHint: "自動將本機編輯推送至行事曆",
  refresh: "重新整理",
  reminderOnly: "僅提醒",
  remove: "移除",
  removeTitle: "移除訂閱？",
  removed: "已移除訂閱",
  retry: "重試",
  save: "儲存",
  saved: "已儲存",
  saving: "儲存中…",
  search: "搜尋訂閱",
  settings_auto: "自動（依語言）",
  settings_baseCurrency: "基礎貨幣",
  settings_baseCurrencyHint: "用於換算後的合計總額",
  settings_chatButton: "顯示輸入框按鈕",
  settings_clearRates: "清除匯率快取",
  settings_convert: "換算總計",
  settings_convertHint: "以基礎貨幣顯示合計總額",
  settings_dataPath: "外掛程式資料資料夾",
  settings_defaultTab: "預設分頁",
  settings_export: "匯出資料",
  settings_exportHint: "將訂閱下載為 JSON、CSV 或 ICS",
  settings_horizonDays: "即將到期範圍",
  settings_paths: "路徑",
  settings_rates: "匯率",
  settings_ratesCleared: "匯率快取已清除",
  settings_ratesHint: "從 open.er-api.com 快取 12 小時",
  settings_remindDays: "預設提醒天數",
  settings_remindDaysHint: "用於新訂閱",
  settings_saveFailed: "無法儲存設定",
  settings_saved: "已儲存",
  settings_saving: "儲存中…",
  sortBy: "排序方式",
  statFrozen: "每年已凍結",
  statMonth: "本月",
  statOneOff: "一次性付款",
  statPaidAhead: "預付款項",
  statPlanned: "規劃",
  statRemaining: "本月剩餘",
  statYear: "每年週期支出",
  statYearAll: "年度總計",
  statYearRecurring: "每年週期支出",
  structure: "支出結構",
  structureHint: "依分類的年度成本",
  sync: "同步行事曆",
  syncCancel: "取消同步",
  syncCreated: "已建立",
  syncDeleted: "已刪除",
  syncDone: "同步完成",
  syncHint: "推送本機變更並拉取行事曆編輯",
  syncPhase: "階段",
  syncPulled: "已拉取",
  syncRunning: "正在同步…",
  syncStarted: "行事曆同步已開始",
  syncTitle: "行事曆同步",
  syncUpdated: "已更新",
  tabAll: "所有訂閱",
  tabMonth: "月份",
  tabOverview: "總覽",
  tabUpcoming: "即將到來",
  tabYear: "年度",
  thisMonthHint: "目前月份",
  timeline: "按月付款",
  timelineHint: "未來 12 個月，綠色表示預付款項",
  top: "每年最昂貴",
  topHint: "依年度成本前 5 名",
  totalCol: "總計",
  totalShort: "總計",
  unfreeze: "解除凍結",
  unfrozenDone: "訂閱已恢復啟用",
  unmarkPaid: "清除已付款標記",
  unmarkWholeMonth: "清除整月標記",
  unmarkedPaid: "已清除已付款標記",
  unmarkedWhole: "已清除月份標記",
  upcoming: "即將扣款",
  updated: "已更新",
  welcomeBody: "新增第一個訂閱，或在設定中連線行事曆。",
  welcomeTitle: "歡迎使用訂閱",
  yearAllHint: "12 個月內週期 + 一次性",
  nav: {
    subscriptions: "訂閱"
  },
  palette: {
    open: "訂閱：開啟頁面",
    month: "訂閱：本月",
    upcoming: "訂閱：即將扣款",
    year: "訂閱：年度與圖表",
    sync: "訂閱：同步行事曆",
    settings: "訂閱：設定",
    calendar: "訂閱：日曆"
  },
  composer: {
    subscriptions: "訂閱"
  },
  openPage: "開啟訂閱",
  openPageTip: "開啟訂閱頁面",
  filterAll: "全部",
  filterRecurring: "週期",
  filterOneOff: "一次性",
  filterPaid: "已付款",
  filterFrozen: "已凍結",
  sortDate: "下次扣款",
  sortYear: "年度成本",
  sortAmount: "金額",
  sortName: "名稱",
  ratesIncomplete: "部分貨幣無法換算——已改為顯示各幣種彙總。",
  settings_general: "一般",
  settings_calendars: "日曆",
  settings_data: "資料",
  settings_about: "關於",
  moreActions: "更多操作",
  tabCalendar: "日曆",
  notify_test_message: "來自 Hermes Subscriptions 的測試通知。",
  settings_notifications: "通知",
  telegram_title: "閘道通知",
  telegram_statusHint: "每天檢查即將扣款的訂閱並傳送到 Telegram",
  telegram_enabled: "啟用提醒",
  telegram_enabledHint: "依排程執行 Hermes cron 檢查，不消耗 LLM token",
  telegram_disabled: "關閉",
  telegram_active: "已啟用",
  telegram_unavailableHint: "Hermes cron 無法使用，因此無法在此排程 Telegram 提醒。",
  telegram_time: "傳送時間",
  telegram_timeHint: "Hermes 時區的本地時間（HH:MM）",
  telegram_target: "接收聊天",
  telegram_targetHint: "使用 Hermes 閘道",
  telegram_homeChannel: "Telegram 主要頻道",
  telegram_sendTest: "傳送測試訊息",
  telegram_testing: "傳送中…",
  telegram_testSent: "測試訊息已傳送",
  telegram_lastRun: "上次執行",
  telegram_nextRun: "下次執行",
  telegram_never: "從未",
  telegram_todayCount: "今日提醒：{count}",
  telegram_reminderHint: "使用每個訂閱的提醒天數和扣款日；已付款和已凍結的訂閱會被略過。",
  historyTitle: "過去的月份",
  historyHint: "最近 12 個月的扣款",
  telegram_previewTitle: "今日摘要",
  telegram_previewEmpty: "今天沒有到期提醒。",
  settings_import: "匯入檔案",
  settings_importHint: "從匯出的 JSON 或 CSV 檔案合併或還原訂閱",
  settings_importMerge: "合併",
  settings_importReplace: "取代",
  settings_importReplaceHint: "取代會在儲存備份後移除所有目前訂閱。",
  settings_importPreview: "已就緒 {count} 筆：新增 {created}，更新 {updated}",
  settings_importErrors: "{count} 筆記錄有錯誤",
  settings_importApply: "套用匯入",
  settings_importDone: "匯入已套用",
  settings_importBackup: "備份已儲存為 {name}",
  settings_budgets: "預算",
  settings_monthlyBudget: "每月預算",
  settings_monthlyBudgetHint: "基礎貨幣；0 表示停用",
  settings_yearlyBudget: "年度預算",
  settings_categoryBudgets: "分類預算",
  settings_categoryBudgetsHint: "每行一項：分類=金額（每月）",
  budgetRemaining: "剩餘：{amount}",
  budgetExceeded: "超出 {amount}",
  forecastTitle: "未來 12 個月",
  forecastAverage: "平均：{amount}",
  priceChangesTitle: "價格變動",
  priceChangesHint: "最近的訂閱價格更新",
  telegram_schedule: "排程",
  telegram_scheduleDaily: "每日",
  telegram_scheduleWeekly: "每週",
  telegram_weekday: "星期",
  telegram_remindOnDay: "在扣款當天提醒",
  telegram_remindOnDayHint: "在扣款日期當天包含一則提醒",
  settings_backups: "備份",
  settings_backupsHint: "取代匯入前自動建立的副本",
  settings_backupsEmpty: "還沒有備份。",
  settings_restoredDone: "已還原",
  restore: "還原",
  trashTitle: "最近刪除",
  trashHint: "已刪除的訂閱可在此還原",
  trashEmpty: "沒有已刪除的訂閱。",
  bulkSelected: "已選取 {count} 項",
  bulkCategory: "設定分類",
  bulkClear: "清除",
  bulkDeleteTitle: "移除所選訂閱？",
  selectAll: "全選",
  selectRow: "選取 {name}"
};

// desktop/src/i18n.js
var BUNDLES = { ar: ar_default, de: de_default, en: en_default, es: es_default, fr: fr_default, it: it_default, ja: ja_default, ko: ko_default, pt: pt_default, ru: ru_default, tr: tr_default, uk: uk_default, zh: zh_default, "zh-hant": zh_hant_default };
function isRtlLocale(locale) {
  const code = String(locale || "").trim().toLowerCase().replace("_", "-").split("-")[0];
  return ["ar", "he", "fa", "ur"].includes(code);
}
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
  calendar: "tabCalendar",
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
  Badge as Badge6,
  Button as Button14,
  Codicon,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ScrollArea,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  Tip as Tip5,
  host as host5,
  icons as icons7,
  queryClient as queryClient7,
  useI18n,
  usePluginI18n,
  useQuery as useQuery5,
  useValue as useValue8
} from "@hermes/plugin-sdk";
import { useCallback, useEffect as useEffect6, useRef, useState as useState6 } from "react";
import { jsx as jsx23, jsxs as jsxs19 } from "react/jsx-runtime";

// desktop/assets/plugin-icon.png
var plugin_icon_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAV/ElEQVR42uWbebRV1X3HP7+9z53f4/FAJkEEhYiKRhxAAcUxsdomkfRZM8fVRNO5yWq7mtU01HRYq63JSpM0JmnaNEOTVJoaHGkSE55CVBCHgAYVZVDExwMeb7jzOfvXP84dzr333AfatCtr9bLe4px799ln/377N35/vw3/zz/yRp4ZYMD8MhKznvUO0P8VRq1hjfcGGfZ//TEDDNgTXetxBw0wYNezPqjfX83Kk8ueXYDSLzgTTiIKoKhE7wEIQK2KQ9RG5q3fKyoBYFBpea720fr3AWA7vw8CMDhnMEcSBHt+yCOHuq39dTOgPsG1LEoVzez3o7wXYZlgek3Lo9KyZGncS7hUtDFGGqM6F1IfFx0jk46NMtShqiMgTyB864A7+J3d7C4fjwlyPOLX2NVXG7WfMcg5iuLCVzlQBwKqGBFcg/7wPu5TH2Pa7jtkuMv4jrkUjNSv1YiIsVgEIdBgh6p+bJDNP5qMCbErXcMab5BBf7VZ+dEE3mcEISCoKoiE65EIvYiE+6ax9kfa5IPudkrbVxSRhcZvNUnSiBRIbUZVRXAgajGJcN3+Rwfdls/WaWp/pY3b+fu5P7jUXPJHKVKfDggCh3OCeCHxbdsrcVyUlv+lG1vaCZZJ9kY6VQ1pf15EEINiVFygqCZI/MpcmTv6kD780wEG7LM8q13fUheVy1j1a57x7g5wVVAbt+PHt67SstcS0WaN02ON41T7Uy0TTi484ZMqiDMYLxD/isFgy6Z2dejg/2pWT7VGnzHY2QGBE8ScCNGNBWhdKqRD2EUEEWlTiwgbFBTXkPi6QZ1UbY6jRgKBwXq+Bs+J2vMGGSxHtdFE9N4Cagy/nyA5x+F8QUI3F8Pt9mtp2aAm8UYMxoSaVg3KFP1x8v4IE7W/vD9KwR8l7x+jGIxTDSrhc8YiYk7IYalG3ivNddT+bEBQTYh3hqN6E6A1WjuUVS/m4kzKeLsM5hSHc00GSWQ3FK2JhNTsDkiNSU2dFzEoUAmK+JRJSZbp0+Yyc9ZCpvXPo6d3OslkFlAqlQLj44c5evQAw8N7OXrkVUqaxyNJ0mZr73GRzW06TG0xkJ3Gs7YvgYe1vgZbHtLNl9bocgBeTffNetYHScyFBjM/wDlp8T7hGzROEEXa7RAglIIJBMO8k89k6dLLWbRoBTNmLCCdzmKkuXNRCXMK5VKR4cP7ePGlbezc+RP2vbwDgLTtQUJf3yJhgtTCrzgj0lAg43ACnH8pl855mIcP1pngARziUPikkfMNBocGIXM6hV0AlXY7H15ZYyn5eRQ484zVrLzkRk477SLSqQS+D5VKhUI+31xcjXLVmlQB1nqcPGcJp85fwuqV7+KF3Y+x6aFv8MKeraQlizVJVIOGcdRYhey0yYoGVkw2UH8JcHCAAVnP+lACIqPmi0hs9BXv2aV5LzDhjzBv9tn8ylt/myVnrEKAYqnMWDmP5yVJpZJYk8Qp+D4EgQ8SEu3ZUBJCRpUpFqtYm+DMM1bxpsWXsG37Bh7Y+AWKxTEyXi+B89tij26rbvgbNRgCIzNwzU332gan4h7uHkQqIhbVgHJQ4IpVH+At13yEVCpDoVBE1ZFK58h6KcbHx9m3/0n279/BoeE9jI0OUy0XQSCV7qGvbyZz5ixm/vxzOXnOGWSzPZTKARP5PNZ6rLz4BhYuWMZ371zH/gM7yHlTcc5HMER9Rqc0aHs02UKz12bdtRuhcdbYiCVwPmqUm975KVYsv55CscrERJ5UKkMyZXjllRd4fPvd7Pr5Zo6OvIpPBRAMtrH4MMAO0KeUJGlmzzmdc899Cxec/zam9vVTKJQZGytw0vQF3PLhO/jOdz7Bzud+Qo/XH0qCCEYszgVtEkFUVTQu8mtjgJruDq9N48XguyrGs7zv3X/L0rMvYWysgIjQOyXH0SNDPHjPV3nyyY2U/AkSpEnaDCnJAYrTdocZ2gTnAl49uJt9B3fyyKPrueLym1lx0TtxzlEs5kkm07zvvX/HN//tT3lm14P0JKZTqk5QpUSaHoyxHSG5RP4LuuQddV12GmPc4hObACcB77npbzj7rJB4Yyy5XIYnn/oBn7/jg/x023pwQs7rJ2GTqDqcC8KdUhfea2jZnYbfAyRthh5vGuOjR1i/4Ta+/s2PUigeI5PJUamUUQfvvukvWXjKBRypvsK8OUu49opbyeb6cBrahoYj1Gg22kmLFxfWtzoUbc/PMWIpBqMMvO2TnHvuakZHC1hrSadT3L/xS/xo01dIkCbn9dcI9uPivo5vmhGhQxU8kyRpMux87icc/eoBPvC+zzBjxjwm8gWymSxr136Cbdv/k6vWfJhZs3s5NnaUx7b/B1nbh3NtPraLLTPd0hjtkutbsRSDMVYsW8uqVTcwNlbEGEsqneKu7/89P9h0Bznbh2cTDcJV41nZzbZEWRM4n15vOq8OP8/nv/A+Dhx4nnQqRalU4qRp83n79R/D89KMjASMjryGwUbsn7al4jq5BHTXf2kEOVVX5qS+eVx33e9RKvmoKrlcigce+AqDj32TKd5JEWMknUpYI6w1V9C20EVbVLDsF5gzbRGnnHomE/ljzKytJQiqFAoOaxOUynmGD+/DkqhlxTQDpBpuEKfM7Sqg2pGJRfM5Q0VLXHnlh5kyZSpjYxNM6enhqad/wg8Hv0yvNw2MYsTEMjQuVouXgWZ8EahPb880fut3vkZ/Xy+FAvjVCiJSm8/geR5DwweZmBjBk0SEgdJMmxENRxuZzA2KdEsuxVAO8syfvZRl572VQr5MKplmZPQI99x7O0mTAoWxymjt1aYte9U2tdKOBK49sKlvwNjYBFu33sOaS2/CGoOvLpQhMTgN8Dw4dGgvZZcn601BXdDhB+pRY9DmB7y43ZCOuD90UT4VVqxYSyqVZGx8gmw2xQMbv8HR8QNkvT6qQZW1H3wH5195HomkrWEHkYSlfVNOIMkVDPue3893P/9lntp5P++4/mOcftr5VCqOarXcmHLotd04XMTaa0fcqu2AbYwN0JhYDwF8v0x/dg5nLllDqeSTTmUYOvQq27ffS8b0Ug7KfPKf/4Rrb14LlH+BKLcCaa57/7V86NJb+PxXfpPVFw1w1ZUfor9/Jvl8kWoAr722G4sFbYp/qy1ROa4NMFEuaN2IhOJfochZC9fQ3z+NifE8vVNyPL1jI4XKCEqClVcv59qbr6Mw8lozVW53K1LHaeLDC4ka7ojh9KtHmbVgLh/55C188pa/4tFt3+PZXQ9zzdW3cPHyGyiWygwNvYRHspFUtTvZbuBchw1oJjfatNASTrRwwbJwGmMolavsevZhEpJiQsucvWIJkCbbP7UWcOoJlCT0dUiBx5LlizVFSrKJLIXxUdbf9Sl2PP0gYBgbH8YzyQjJekIIsHciLlBr9rN/2lxUIZFIcWx0iKGhPXg2hfUrFPMVHrzzB4wfGcHzvIYrivf/3fKLMC0WkVbTqSAJQyJlSSVTVKthppglyfMvPYYASZOJiHxchig1CGxyL6DxCw4Z8MQT97F40YUkEikeefROSv442WQfBsvI4aPcfsvtvDY6RIJkYzFNTC++qCGtSEMMmFqLBShz42+ulVQmSb5SQDRkTtrmaot2nUhR5PqEvEAE2muTAEfKZNnxzI8Y/sIevESSA6/uImWyqHMRxKhboCstY6AV1WlPX5VOLEpqkFE9zq9vo1PXkfu1Btf1J1TCK08nCYS0DeBqJSVpMwwN70FxJE06fJGEL0xnU7zl/dcwMnSEhJdogfHrUhA1w1ExF+lWB2gS5QQWnr2AB787GHk2MpdqRJakwxJIrZRiGqY9VgXCQd3Mk6ojYVON6/rLfQKmntTHh//6d4FiXL3lf1indUCK57c/yeeKBVIm1dxfMQRBBamhz865SBGlKW0OFQ1riJPHAZ1i3GpQoiLX8otTgqBMeXwMm/Aa/kx+AQV75xzJbJZKqdISYQpCOcgztWcmlWqZQnk0VMv26olqV/56ndsgXaoz3dG3ul5ba7CewVohDjZ9Q0FQLT63NdBQGqoUhuYrL76Rt15zK4XiGHeu/xR79z8VegTVNuceX5E1JyKEHSCJGKyxmBr2f2KE6huThah90KZRdc6nJzONq668hWRyCrNnzeOSS34DX6sRG6HHXZc5viZqCwsMhmpQYsI/RjUoY8Q2kJd4VFFjakn6+u2C04ZaGTFUtcTJJ59BLttLqZTH9x3j44e71qUFUY2huE0FVLSLv1YFYwwVV+D0hRdywQXXsGnTv3Pw8HN4kuCFJ19qzB74Lr6WqDGoi7SWwLXTAeD7PsncdF782V7KlMnZHIHvc845V+F5BhFwanhx97bQA2hbKV5B5QRyAUVU4qushJ4mLFxeffWtnLP0zSxZcgX33PdZHn/ybjb/8Kc8+O3/4qp3Xw+UOpOAbmXdE7ADSdK8+uJLfP1vv03GZChXi8zsW8jSpVdSKlVJJNIcOTrEvr1Pk5QMqkFrHCGC6SJ17aiwaFwBtJbW+q7MSf3zmTN7MYcPl0l4Pbzrxr9g4YJlbLjvdj7+nk9w0+ZnuOCq8/ASJmKIpEM9WpOW+u8R9KB2rQp7d73MXV/cwNDBQ+QSPYxVD3P9pe+hp6eXifEJent72LV1E6PlYXq8qaErbIkvQ1m2x0eERKOi0yiLSyj+VVdhwcJl5HJZ8vkizkGh4HPxirdzyryzufN7t/HVO77Cd+/o79L7IC0dQxqTvRMTKgcEZMiQTeSYqI6waN5yli9/O8VCGc9LUiyV2Lb1+yRJxWSDbVduckislR1St5RS8ybCokXLaQKuIVCSzxeZNWsRv/vb/8Ld9/49W7dtCP2xakwu3NZM1VIorXFcW/EpEUEdVIIy2dQUbrjh4xhjqQQVpvTm2PLoBl4Z/jk5218Tf+1QPo02BLhJMEHp0m3guyq96ZM49dQ3U62Epeq6hBjjUSrmyfWkmTPrTfhBlSQh1t8NZ9YWmExbxklLztAMmwNX5qYb/pKTTz6NiXyBZDLF6PgxfvzjrzZ0X2MccxPrPw4q7FqGaGNrxFiqLs/p8y6kb8p0qpUKPdkMpXJA4HysMVS0whe/9Ie8tG87GW9KWORo0QPt0jc0OVRqxODUUXZ53vlrf8ay865kIl/EiJBKeWzY8EWOjL1Mzk6tMTwK6jRTa+1igE3bjUpcQUmEAJ/TT7+Qvj6L9Twe2XoXE/kjJDwPP6iSy/RxzdW30pOdRtnPY02iKcJdIgONiQ2i31vjUQ3K+FrmxnesY+WqteTzJVAll8uw7fH/4tEnvhcWQjRAOyx3q7eVSDNnLANcy8ZoSzrskWDPS0/w1M+28M1v/THfuOtPuO/+z2A9i4hQrpR50+ILufVDX2bWzIVM+EfDBKURLUpH2isdTXS1RRkT2hZ/hN6+6dz8gX9g+cVvI58v1eoQWfbue5bv3/03pEymgb01zEdr8DjpxwIsYIHZxz53qsy/zohd7nAubNCRSEUoyaEje9n6xH0cObqfKd4M9g/9jGqpwjnnrKZaDaiUK0ydOovz3vxWivkxXj6wk6qW8STV6BMSiekyEFPL5gzqHCU3AapcsOxXeddv/DVz555RK7cruWyW4eH9fO3rf0ixME7CJFvtRd3FSl0IpN605QzGBgT/uV9f3lGn2ZscDms1TgmbIkkaBQLnk7P9DG75V7xEiuuv/QjFYoVSsUAykePGX/9z3nzuW3ho87d48cXHKfgFLAk8ErXwuQa9q+Lw8amgOLKJKZy7+EpWrXwXp592AVXfUSwWAejtyXLgwIt87RsfZXTsEGmb7dT7Dq9Wyx1UJexsmRwWbwQhIjG9nW3JsqojY6fwo01folgc5e2/+kd4XpJyuYDvC4sXrWDRohW8/MpOdj23hX37nubI4VcoFSfwgyqCkEik6emZyowZC1iw8DzetOhi5sw+HadQLIYibz2PbCbBzme2cOd//AWFwihpmyVwQSfS3KXB2EgY5epkgEgDyRZp64rUDt8cMiP8LmunsvmxbzN8aC9rb/g4s2fNp1CsUijkMcYyf+5STluwlEoVCsVRCoUxqtUyIoZUKkMuO5V0OoMxUK1CoRh2l3g2QSaTpFgqcu/9/8Smwa9jsKRsFueCznyjYV6koxQXQbx1MlA0H1coq+uuqsQ4MkU1IGf72b1nK/94x81ccfkHWX7RWnp7c1QqUCwVcMXQrCS9LOn+vmZnmAtwQUChkEdVMcaSTGRIJqFa9Xny6R/y4I//hQNDPydrpoBICMrUNqa1jhCtQDXyv0g4rKjTPMBMZmpnYUR4kfYwuKN2X+vUl1agxTmftO2lUiyy4YHb2bptAysuegdnnXUF06fNxVoIHAQBqAsa9XsRQyKZJGOTYZNUACMjB3n+hZ/y+PZ72ffK01i8Wq+B31pVqQeO3RKYGiNq6JENNFDF7AE4i7OadZt1rDO3cZu7jMvOEaNPRfqv25qHtBU0atG3ZtRmxFIJilQo0ZeewamnnsuCU89j9pzF9PXNJpPuwVgPdUqlWqJQOMbY6BCvDe1m//4dHHjl54yWhrEkSNlsBIOU2IaN9vi1MabZzOmsWBtosC+rvWdsZGM50vHXYjRljazeZsUu8wkCwEbpa3K7XTy0rX+o5toQ/KBKhRJKgEeCpM2STKaxNmxDrFTLVCoFqpRxBBgsSTLYWnGlDr7G4nttLfNxul9r3PQTeImqVj43qFv+INo6394r7BA+W2th1GgsLRLpOJEYMyvNP63tmNMAYywZ20PO6ydlczgXUCiOMz5xlPH8CJVKEWM8MraXnNdPxvZijGn0EbWeROloYujceekgXgUxvvpVVfsFgMsZdB2RYI0jZqab8+2qVrdavISCPylcpZEKaBsGqS1ptcM5H6cBIgZrPDyTwDNeI0BSdaFtqPUExzc11QojEpftdA39/ASedQSffoiHXhhgwN4WyQdbQuF1rGM96wNR9wGHGzeYhEIQ1zIlDVGPXHet+Utrytu0yY3t1NgqUTd0UaI+uxFVSuRfLdesethkWatbDuuxdbWzAm5SDLR+oGCVXXVNQu09BkkFuApo49hc1ENot3qvaqORuaN/syWcaM3Y5HVUkNt7TCItbg4lSEgiWcX/WcX51zwSniYz7ZBIB0r0LM/qAAN2o27cfYqd/5BRrvbwpoXd1uJrFKzvqBREcvqISEisnkqb+GrMCaPj166bJU1VQQIVVYv1PPFsoMF9qoW1m9k6HEf8CZ0au4iLZuck8ymE93rYTL2xVSdtoj2OdEwStcqkB0G6l9WlBtkrSqDBSyp6+6DbfEdE1d0bPjcIcBmXLTaGG1C9XEVPU6W3ZScbqReR/pJ6tGS0AbtHWjYUNaaevDV8rGhnm6pG7Yi2NrQLgG9gGJUdCA84d/j+QZ6d4ARakeREzwpHDxoNMGCPcSwNQ8CsxsAKFQFIktTodX1chYokGdHwmSEq9LeMj/4WnTdu7nBs/bf+YJDB0mQnXn8RH7OGNd461v1SHpyuE/16zg3/TyqXv4yHqN9QEfq/AQ014WiycAGZAAAAAElFTkSuQmCC";

// desktop/src/components/dialogs/ConfirmDelete.js
import { ConfirmDialog, host, queryClient } from "@hermes/plugin-sdk";
import { jsx } from "react/jsx-runtime";

// desktop/src/lib/ui.js
var FALLBACK = {
  "meta.name": "Subscriptions",
  "errors.bad_request": "The request was invalid.",
  "errors.subscription_not_found": "No subscription matches “{query}”.",
  "errors.not_found": "Not found.",
  "errors.validation_error": "Check the “{field}” field.",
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
  "errors.invalid_time": "Time “{value}” is invalid. Use HH:MM between 00:00 and 23:59.",
  "errors.invalid_target": "“{value}” is not a valid delivery target. Choose “telegram” or a platform target such as “telegram:<chat_id>”.",
  "errors.telegram_unavailable": "Telegram notifications are unavailable in this Hermes install.",
  "errors.telegram_failed": "Could not send or schedule Telegram notifications.",
  "errors.subscription_exists": "Subscription “{name}” already exists.",
  "errors.subscription_ambiguous": "Several subscriptions match “{query}”: {names}. Use the full name or id.",
  "errors.storage_error": "Could not read or write plugin data. Check disk space, permissions and the data folder.",
  "errors.import_invalid_json": "The import file is not valid JSON.",
  "errors.import_invalid_csv": "The import file is not a valid CSV with a “name” column.",
  "errors.import_too_large": "The import file is too large ({actual} characters; limit {limit}).",
  "errors.import_too_many": "The import has too many entries ({count}; limit {limit}).",
  "errors.import_invalid_shape": "The import JSON must be a list of subscriptions or an object with a “subscriptions” list.",
  "errors.google_auth_cancelled": "Google authorisation was cancelled or timed out.",
  "warnings.missing_amount": "“{name}” has no amount.",
  "warnings.reminder_unsupported": "Some reminder days cannot be stored in Google Calendar for “{name}”.",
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
  "chat.summary": "Subscriptions · {date}\nThis month: {month_total}\nThis year (recurring): {year_total}",
  "chat.not_configured": "No subscriptions yet.",
  "chat.status_ok": "Subscriptions: {count}\nFrozen: {frozen}\nCalendar: {calendar}\nLast sync: {last_sync}",
  "chat.status_sync": "Sync: {phase}{detail}",
  "chat.upcoming_header": "Upcoming charges",
  "chat.month_header": "Charges for {month}",
  "chat.year_line": "This year (recurring): {total}",
  "chat.rate_line": "Rate: {date} · {base} ({source})",
  "chat.empty": "No subscriptions matched.",
  "chat.more": "+{count} more",
  "chat.lang_set": "Chat language set to {locale}.",
  "chat.lang_unsupported": "{locale} is not a supported language.",
  "chat.search_header": "Matches",
  "chat.sync_started": "Calendar sync started.",
  "chat.sync_none": "No calendar is connected.",
  "chat.conflicts": "Open conflicts: {count}",
  "chat.added": "Added {name} — {amount} ({period}).",
  "chat.updated": "Updated {name} — {amount} ({period}).",
  "chat.deleted": "Deleted {name}.",
  "chat.not_found": "No subscription matches “{query}”.",
  "chat.ambiguous": "Several subscriptions match “{query}”: {names}. Use the full name or id.",
  "chat.exists": "Subscription “{name}” already exists.",
  "chat.list_header": "Subscriptions ({count}):",
  "chat.paid_set": "{name} is marked paid for {month}.",
  "chat.unpaid_set": "{name} is marked unpaid for {month}.",
  "chat.frozen_set": "{name} is frozen.",
  "chat.unfrozen_set": "{name} is unfrozen.",
  "chat.edit_hint": "Nothing to change. Use field=value, e.g. amount=20 currency=USD period=monthly day=15.",
  "chat.help": "Commands:\n• list — all subscriptions\n• add <name> [amount] [currency] [period] [day] — add a subscription\n• edit <name> field=value — change fields\n• delete <name> — remove a subscription\n• paid|unpaid <name> [YYYY-MM] — mark a month paid\n• freeze|unfreeze <name> [note=...] — pause or resume\n• status — counts, calendar and sync state\n• upcoming [days] — upcoming charges\n• month [YYYY-MM] — charges for a month\n• sync — start calendar sync\n• lang <code> — set chat reply language\n• <text> — search subscriptions",
  "chat.paid_bulk_set": "{count} subscriptions marked paid for {month}.",
  "chat.unpaid_bulk_set": "{count} subscriptions marked unpaid for {month}.",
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
  appLoading: "Loading…",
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
  categoryHint: "optional: software, entertainment…",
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
  emptyHorizonHint: "No charges in this horizon — try a longer range.",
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
  google_authPending: "Waiting for Google authorisation…",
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
  saving: "Saving…",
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
  settings_exportHint: "Download subscriptions as JSON, CSV or ICS",
  settings_horizonDays: "Upcoming horizon",
  settings_paths: "Paths",
  settings_rates: "Exchange rates",
  settings_ratesCleared: "Rates cache cleared",
  settings_ratesHint: "Cached for 12 hours from open.er-api.com",
  settings_remindDays: "Default reminder days",
  settings_remindDaysHint: "Used for new subscriptions",
  settings_saveFailed: "Could not save settings",
  settings_saved: "Saved",
  settings_saving: "Saving…",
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
  syncRunning: "Sync is running…",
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
  "palette.calendar": "Subscriptions: calendar",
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
  ratesIncomplete: "Some currencies could not be converted — per-currency totals are shown instead.",
  settings_general: "General",
  settings_calendars: "Calendars",
  settings_data: "Data",
  settings_about: "About",
  moreActions: "More actions",
  tabCalendar: "Calendar",
  notify_test_message: "Test notification from Hermes Subscriptions.",
  settings_notifications: "Notifications",
  telegram_title: "Gateway notifications",
  telegram_statusHint: "Check upcoming charges every day and send them to Telegram",
  telegram_enabled: "Enable reminders",
  telegram_enabledHint: "Runs a scheduled Hermes cron check with no LLM tokens",
  telegram_disabled: "Off",
  telegram_active: "Active",
  telegram_unavailableHint: "Hermes cron is unavailable, so Telegram reminders cannot be scheduled here.",
  telegram_time: "Send time",
  telegram_timeHint: "Local time in the Hermes timezone (HH:MM)",
  telegram_target: "Delivery chat",
  telegram_targetHint: "Uses the Hermes gateway",
  telegram_homeChannel: "Telegram home channel",
  telegram_sendTest: "Send test message",
  telegram_testing: "Sending…",
  telegram_testSent: "Test message sent",
  telegram_lastRun: "Last run",
  telegram_nextRun: "Next run",
  telegram_never: "Never",
  telegram_todayCount: "Reminders due today: {count}",
  telegram_reminderHint: "Uses each subscription’s reminder days and the charge day; paid and frozen subscriptions are skipped.",
  historyTitle: "Past months",
  historyHint: "Charges from the last 12 months",
  telegram_previewTitle: "Today's digest",
  telegram_previewEmpty: "Nothing due today.",
  settings_import: "Import file",
  settings_importHint: "Merge or restore subscriptions from an exported JSON or CSV file",
  settings_importMerge: "Merge",
  settings_importReplace: "Replace",
  settings_importReplaceHint: "Replacing removes all current subscriptions after saving a backup.",
  settings_importPreview: "{count} entries ready: {created} new, {updated} updated",
  settings_importErrors: "{count} entries have errors",
  settings_importApply: "Apply import",
  settings_importDone: "Import applied",
  settings_importBackup: "Backup saved as {name}",
  settings_budgets: "Budgets",
  settings_monthlyBudget: "Monthly budget",
  settings_monthlyBudgetHint: "Base currency; 0 disables",
  settings_yearlyBudget: "Yearly budget",
  settings_categoryBudgets: "Category budgets",
  settings_categoryBudgetsHint: "One per line: Category=Amount (monthly)",
  budgetRemaining: "Remaining: {amount}",
  budgetExceeded: "Over budget by {amount}",
  forecastTitle: "Next 12 months",
  forecastAverage: "Average: {amount}",
  priceChangesTitle: "Price changes",
  priceChangesHint: "Recent subscription price updates",
  telegram_schedule: "Schedule",
  telegram_scheduleDaily: "Daily",
  telegram_scheduleWeekly: "Weekly",
  telegram_weekday: "Day of week",
  telegram_remindOnDay: "Remind on the charge day",
  telegram_remindOnDayHint: "Include a reminder on the charge date itself",
  settings_backups: "Backups",
  settings_backupsHint: "Automatic copies created before a replace import",
  settings_backupsEmpty: "No backups yet.",
  settings_restoredDone: "Restored",
  restore: "Restore",
  trashTitle: "Recently deleted",
  trashHint: "Deleted subscriptions can be restored here",
  trashEmpty: "No deleted subscriptions.",
  bulkSelected: "{count} selected",
  bulkCategory: "Set category",
  bulkClear: "Clear",
  bulkDeleteTitle: "Remove selected subscriptions?",
  selectAll: "Select all",
  selectRow: "Select {name}"
};
function makeT(t) {
  const translate2 = typeof t === "function" ? t : () => "";
  return (key, params = {}) => {
    const value = translate2(key);
    const text = value && value !== key ? value : FALLBACK[key] || key;
    return format(text, params);
  };
}
function fieldLabel(t, field) {
  if (typeof field !== "string" || !field) return "";
  const key = `fields.${field}`;
  const label = t(key);
  return label && label !== key ? label : field;
}
function withReason(text, params) {
  const reason = typeof params?.reason === "string" ? params.reason.trim() : "";
  if (!reason || text.includes(reason)) return text;
  return `${text} (${reason})`;
}
function errorText(t, error) {
  let code = null;
  let params = {};
  let detail = "";
  let text = "";
  if (error && typeof error === "object") {
    if (typeof error.code === "string") {
      code = error.code;
      params = error.params && typeof error.params === "object" ? { ...error.params } : {};
    }
    if (typeof error.detail === "string") detail = error.detail;
    if (typeof error.message === "string") text = error.message;
    else if (!code && !detail) text = String(error);
  } else if (typeof error === "string") {
    text = error;
  }
  if (!code && text) {
    const candidates = [];
    if (text.trim().startsWith("{")) candidates.push(text.trim());
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) candidates.push(text.slice(start, end + 1));
    for (const candidate of candidates) {
      try {
        const parsed = JSON.parse(candidate);
        if (parsed && typeof parsed === "object") {
          if (typeof parsed.code === "string") {
            code = parsed.code;
            params = parsed.params && typeof parsed.params === "object" ? { ...parsed.params } : {};
          }
          if (!detail && typeof parsed.detail === "string") detail = parsed.detail;
          if (code || detail) break;
        }
      } catch {
      }
    }
  }
  if (code) {
    const values = { ...params };
    if (values.field) values.field = fieldLabel(t, values.field);
    const hasField = typeof values.field === "string" && values.field.length > 0;
    const templateKey = hasField && (code === "validation_error" || code === "bad_request") ? "errors.validation_error" : `errors.${code}`;
    const translated = t(templateKey, values);
    if (translated && translated !== templateKey) return withReason(translated, params);
    const fallbackKey = `errors.${code}`;
    const fallback = t(fallbackKey, values);
    if (fallback && fallback !== fallbackKey) return withReason(fallback, params);
    if (detail) return withReason(detail, params);
    if (text) return withReason(text, params);
    return withReason(t("errors.unknown"), params);
  }
  if (detail) return detail;
  return text || t("errors.unknown");
}
function toastError(host13, t, err) {
  if (host13 && typeof host13.notify === "function") {
    host13.notify({ kind: "error", message: errorText(t, err) });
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
    description: entry ? `${entry.name}${entry.amount != null ? ` — ${entry.amount} ${entry.currency || ""}` : ""}` : "",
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
  if (value === null || value === void 0 || value === "") return "—";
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
function fieldConflictDraft(conflict, draft) {
  const choices = {};
  for (const item of conflict.fields || []) {
    const value = draft ? draft[item.field] : void 0;
    choices[item.field] = value === "remote" ? "remote" : "local";
  }
  return choices;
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

// desktop/src/components/skeletons.js
import { Skeleton } from "@hermes/plugin-sdk";
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
var TAB_WIDTHS = [78, 66, 84, 70, 60, 92];
var CHART_BARS = [42, 58, 36, 72, 54, 88, 46, 64, 50, 78, 40, 60];
function loadingLabel(t) {
  return t ? t("appLoading") : "Loading…";
}
function statusProps(t, className) {
  return {
    "aria-busy": true,
    "aria-label": loadingLabel(t),
    className,
    role: "status"
  };
}
function PageSkeleton({ t }) {
  return jsxs("div", {
    ...statusProps(t, "hs-page hs-skeleton-page"),
    children: [
      jsxs("header", {
        className: "hs-header hs-skeleton-header",
        children: [
          jsx2(Skeleton, { className: "hs-skel hs-skel-icon" }),
          jsx2(Skeleton, { className: "hs-skel hs-skel-title" }),
          jsx2(Skeleton, { className: "hs-skel hs-skel-count" }),
          jsx2(Skeleton, { className: "hs-skel hs-skel-meta" }),
          jsxs("div", {
            className: "hs-header__actions hs-skel-actions",
            children: [
              jsx2(Skeleton, { className: "hs-skel hs-skel-action" }, "action-1"),
              jsx2(Skeleton, { className: "hs-skel hs-skel-action hs-skel-action--icon" }, "action-2"),
              jsx2(Skeleton, { className: "hs-skel hs-skel-action hs-skel-action--wide" }, "action-3")
            ]
          })
        ]
      }),
      jsx2("div", {
        className: "hs-tabs-bar hs-skel-tabs",
        children: TAB_WIDTHS.map(
          (width, index) => jsx2(Skeleton, { className: "hs-skel hs-skel-tab", style: { width } }, `tab-${index}`)
        )
      }),
      jsx2("div", {
        className: "hs-scroll hs-skel-scroll",
        children: jsxs("div", {
          className: "hs-body hs-skeleton-body",
          children: [
            jsxs("div", {
              className: "hs-summary hs-skel-metrics",
              children: [
                jsxs(
                  "div",
                  {
                    className: "hs-metric hs-skel-metric hs-skel-primary",
                    children: [
                      jsx2(Skeleton, { className: "hs-skel hs-skel-metric-label" }),
                      jsx2(Skeleton, {
                        className: "hs-skel hs-skel-metric-value hs-skel-metric-value--lg"
                      }),
                      jsx2(Skeleton, { className: "hs-skel hs-skel-progress" }),
                      jsx2(Skeleton, { className: "hs-skel hs-skel-metric-sub" })
                    ]
                  },
                  "metric-primary"
                ),
                ...[0, 1, 2, 3].map(
                  (index) => jsxs(
                    "div",
                    {
                      className: "hs-metric hs-skel-metric",
                      children: [
                        jsx2(Skeleton, { className: "hs-skel hs-skel-metric-label" }),
                        jsx2(Skeleton, { className: "hs-skel hs-skel-metric-value" }),
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-metric-sub",
                          style: { width: 80 + index * 12 }
                        })
                      ]
                    },
                    `metric-${index}`
                  )
                )
              ]
            }),
            jsxs("div", {
              className: "hs-columns hs-columns--wide hs-skel-columns",
              children: [
                jsxs("section", {
                  className: "hs-section hs-skel-card hs-skel-chart",
                  children: [
                    jsxs("div", {
                      className: "hs-section__head",
                      children: [
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-heading",
                          style: { width: 128 }
                        }),
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-note",
                          style: { width: 70 }
                        })
                      ]
                    }),
                    jsx2("div", {
                      className: "hs-skel-chart-bars",
                      children: CHART_BARS.map(
                        (height, index) => jsx2(
                          Skeleton,
                          {
                            className: "hs-skel hs-skel-chart-bar",
                            style: { height: `${height}%` }
                          },
                          `bar-${index}`
                        )
                      )
                    }),
                    jsxs("div", {
                      className: "hs-skel-legend",
                      children: [
                        jsx2(Skeleton, { className: "hs-skel hs-skel-legend-dot" }, "dot-1"),
                        jsx2(
                          Skeleton,
                          {
                            className: "hs-skel hs-skel-legend-label",
                            style: { width: 64 }
                          },
                          "legend-1"
                        ),
                        jsx2(Skeleton, { className: "hs-skel hs-skel-legend-dot" }, "dot-2"),
                        jsx2(
                          Skeleton,
                          {
                            className: "hs-skel hs-skel-legend-label",
                            style: { width: 52 }
                          },
                          "legend-2"
                        )
                      ]
                    })
                  ]
                }),
                jsxs("section", {
                  className: "hs-section hs-skel-card hs-skel-list",
                  children: [
                    jsxs("div", {
                      className: "hs-section__head",
                      children: [
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-heading",
                          style: { width: 140 }
                        }),
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-note",
                          style: { width: 54 }
                        })
                      ]
                    }),
                    jsx2("div", {
                      className: "hs-skel-list-rows",
                      children: [0, 1, 2, 3].map(
                        (index) => jsxs(
                          "div",
                          {
                            className: "hs-skel-list-row",
                            children: [
                              jsxs("div", {
                                className: "hs-skel-list-main",
                                children: [
                                  jsx2(Skeleton, {
                                    className: "hs-skel hs-skel-list-name",
                                    style: { width: `${58 + index * 7}%` }
                                  }),
                                  jsx2(Skeleton, {
                                    className: "hs-skel hs-skel-list-sub",
                                    style: { width: `${34 + index * 6}%` }
                                  })
                                ]
                              }),
                              jsx2(Skeleton, { className: "hs-skel hs-skel-list-amount" })
                            ]
                          },
                          `list-row-${index}`
                        )
                      )
                    })
                  ]
                })
              ]
            }),
            jsxs("section", {
              className: "hs-section hs-skel-card hs-skel-table",
              children: [
                jsxs("div", {
                  className: "hs-section__head",
                  children: [
                    jsx2(Skeleton, {
                      className: "hs-skel hs-skel-heading",
                      style: { width: 150 }
                    }),
                    jsx2(Skeleton, { className: "hs-skel hs-skel-note", style: { width: 60 } })
                  ]
                }),
                jsxs("div", {
                  className: "hs-skel-table-head",
                  children: [
                    jsx2(Skeleton, {
                      className: "hs-skel hs-skel-table-cell hs-skel-grow"
                    }),
                    jsx2(Skeleton, {
                      className: "hs-skel hs-skel-table-cell hs-skel-col"
                    }),
                    jsx2(Skeleton, {
                      className: "hs-skel hs-skel-table-cell hs-skel-col"
                    })
                  ]
                }),
                ...[0, 1, 2, 3, 4].map(
                  (index) => jsxs(
                    "div",
                    {
                      className: "hs-skel-table-row",
                      children: [
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-table-cell hs-skel-grow",
                          style: { width: `${50 + index * 17 % 35}%` }
                        }),
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-table-cell hs-skel-col"
                        }),
                        jsx2(Skeleton, {
                          className: "hs-skel hs-skel-table-cell hs-skel-col"
                        })
                      ]
                    },
                    `table-row-${index}`
                  )
                )
              ]
            })
          ]
        })
      })
    ]
  });
}
function SettingsSkeleton({ t }) {
  return jsxs("div", {
    ...statusProps(t, "hs-stack hs-skel-settings"),
    children: [
      jsxs("div", {
        className: "hs-skel-section-head",
        children: [
          jsx2(Skeleton, { className: "hs-skel hs-skel-heading", style: { width: 160 } }),
          jsx2(Skeleton, { className: "hs-skel hs-skel-note", style: { width: 280 } })
        ]
      }),
      ...[0, 1, 2].map(
        (index) => jsxs(
          "div",
          {
            className: "hs-skel-setting-row",
            children: [
              jsxs("div", {
                className: "hs-skel-setting-text",
                children: [
                  jsx2(Skeleton, {
                    className: "hs-skel hs-skel-setting-label",
                    style: { width: 120 + index * 24 }
                  }),
                  jsx2(Skeleton, {
                    className: "hs-skel hs-skel-setting-hint",
                    style: { width: 210 + index * 30 }
                  })
                ]
              }),
              jsx2(Skeleton, {
                className: `hs-skel hs-skel-setting-control${index === 1 ? " hs-skel-setting-control--toggle" : ""}`
              })
            ]
          },
          `setting-${index}`
        )
      ),
      jsxs("div", {
        className: "hs-skel-setting-note",
        children: [
          jsx2(Skeleton, { className: "hs-skel hs-skel-note", style: { width: "42%" } }),
          jsx2(Skeleton, { className: "hs-skel hs-skel-note", style: { width: "68%" } })
        ]
      })
    ]
  });
}
function ConflictDialogSkeleton({ t }) {
  return jsxs("div", {
    ...statusProps(t, "hs-stack hs-skel-conflicts"),
    children: [0, 1].map(
      (index) => jsxs(
        "div",
        {
          className: "hs-skel-conflict-card",
          children: [
            jsxs("div", {
              className: "hs-skel-conflict-head",
              children: [
                jsx2(Skeleton, {
                  className: "hs-skel hs-skel-conflict-title",
                  style: { width: index === 0 ? 150 : 120 }
                }),
                jsx2(Skeleton, { className: "hs-skel hs-skel-badge" })
              ]
            }),
            jsx2("div", {
              className: "hs-skel-conflict-diff",
              children: [0, 1, 2].map(
                (column) => jsxs(
                  "div",
                  {
                    className: "hs-skel-diff-col",
                    children: [
                      jsx2(Skeleton, { className: "hs-skel hs-skel-diff-label" }),
                      jsx2(Skeleton, { className: "hs-skel hs-skel-diff-value" }),
                      jsx2(Skeleton, {
                        className: "hs-skel hs-skel-diff-value hs-skel-diff-value--short"
                      })
                    ]
                  },
                  `diff-${index}-${column}`
                )
              )
            }),
            jsxs("div", {
              className: "hs-skel-conflict-actions",
              children: [
                jsx2(Skeleton, { className: "hs-skel hs-skel-button" }, `action-${index}-a`),
                jsx2(Skeleton, { className: "hs-skel hs-skel-button" }, `action-${index}-b`)
              ]
            })
          ]
        },
        `conflict-${index}`
      )
    )
  });
}
function ImportDialogSkeleton({ t }) {
  return jsx2("div", {
    ...statusProps(t, "hs-import-list hs-skel-imports"),
    children: [0, 1, 2].map(
      (index) => jsxs(
        "div",
        {
          className: "hs-skel-import-row",
          children: [
            jsx2(Skeleton, { className: "hs-skel hs-skel-import-check" }),
            jsxs("div", {
              className: "hs-skel-import-body",
              children: [
                jsx2(Skeleton, {
                  className: "hs-skel hs-skel-import-name",
                  style: { width: `${52 + index * 10}%` }
                }),
                jsx2(Skeleton, {
                  className: "hs-skel hs-skel-import-meta",
                  style: { width: `${72 - index * 6}%` }
                })
              ]
            }),
            jsx2(Skeleton, { className: "hs-skel hs-skel-badge" }),
            jsx2(Skeleton, { className: "hs-skel hs-skel-import-action" })
          ]
        },
        `import-${index}`
      )
    )
  });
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
var $syncOpen = atom(false);
var $importIncludeUnmarked = atom(false);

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
      if (err?.code === "conflict_stale" || raw.includes("conflict_stale") || text.includes("conflict_stale")) {
        setNotice(t("conflictStaleNotice"));
        await conflicts.refetch?.();
        await queryClient2.invalidateQueries?.({ queryKey: [ID, "overview"] });
        return;
      }
      setNotice(text);
    }
  };
  const submit = (conflict) => {
    if (conflict.kind === "field_conflict") {
      const draft2 = fieldConflictDraft(conflict, drafts[conflict.id]);
      void apply(conflict, draft2);
      return;
    }
    const draft = drafts[conflict.id];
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
          conflicts.error ? jsx3("p", {
            className: "hs-error",
            role: "alert",
            children: errorText(t, conflicts.error)
          }) : null,
          conflicts.isPending ? jsx3(ConflictDialogSkeleton, { t }) : conflicts.error ? null : items.length === 0 ? jsx3("p", { className: "hs-note", children: t("conflictsEmpty") }) : jsxs2("div", {
            role: "region",
            "aria-label": t("conflictsTitle"),
            children: items.map((conflict) => {
              const rows = conflictFieldRows(conflict, t);
              const actions = conflictActions(conflict.kind);
              const draft = drafts[conflict.id];
              return jsxs2(
                "div",
                {
                  className: "hs-conflict",
                  children: [
                    jsxs2("div", {
                      className: "hs-conflict__head",
                      children: [
                        jsx3("h3", {
                          className: "hs-conflict__title",
                          children: t(`conflictKind_${conflict.kind}`)
                        }),
                        conflict.eventId ? jsx3("span", { className: "hs-note hs-code", children: conflict.eventId }) : null
                      ].filter(Boolean)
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
                      className: "hs-conflict__actions",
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
                      className: "hs-note hs-code",
                      children: `${t("conflictLocal")}: ${JSON.stringify(conflict.local)} · ${t("conflictRemote")}: ${JSON.stringify(conflict.remote)}`
                    }) : null,
                    jsx3("div", {
                      style: { display: "flex", justifyContent: "flex-end", gap: 8 },
                      children: jsx3(Button, {
                        onClick: () => submit(conflict),
                        size: "xs",
                        children: t("conflictApply")
                      })
                    })
                  ].filter(Boolean)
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
  Badge,
  Button as Button2,
  Dialog as Dialog2,
  DialogContent as DialogContent2,
  DialogDescription as DialogDescription2,
  DialogFooter as DialogFooter2,
  DialogHeader as DialogHeader2,
  DialogTitle as DialogTitle2,
  SegmentedControl as SegmentedControl2,
  Switch,
  host as host2,
  queryClient as queryClient3,
  useQuery as useQuery2,
  useValue as useValue2
} from "@hermes/plugin-sdk";
import { useEffect as useEffect2, useState as useState2 } from "react";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
var IMPORT_ACTIONS = ["create", "link", "skip"];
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
      if (item.matchedSubscriptionId) next[item.remoteId] = "link";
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
          className: "hs-row",
          children: [
            jsx4(Switch, {
              "aria-label": t("importIncludeUnmarked"),
              checked: includeUnmarked,
              onCheckedChange: (value) => $importIncludeUnmarked.set(!!value),
              size: "xs"
            }),
            jsx4("span", { className: "hs-note", children: t("importIncludeUnmarked") })
          ]
        }),
        error ? jsx4("p", { className: "hs-error", role: "alert", children: error }) : null,
        preview.error ? jsx4("p", {
          className: "hs-error",
          role: "alert",
          children: errorText(t, preview.error)
        }) : null,
        preview.isPending ? jsx4(ImportDialogSkeleton, { t }) : preview.error ? null : items.length === 0 ? jsx4("p", { className: "hs-note", children: t("importEmpty") }) : jsx4("div", {
          className: "hs-import-list",
          children: items.map(
            (item) => jsxs3(
              "div",
              {
                className: "hs-import-row",
                children: [
                  jsxs3("div", {
                    className: "hs-import-row__head",
                    children: [
                      jsx4("span", {
                        className: "hs-import-row__name",
                        children: item.fields?.name || item.rawSummary || item.remoteId
                      }),
                      jsx4(Badge, {
                        variant: "muted",
                        size: "xs",
                        children: t(`importSource_${item.source}`)
                      }),
                      jsx4(Badge, {
                        variant: "outline",
                        size: "xs",
                        children: t(`importConfidence_${item.confidence}`)
                      }),
                      item.matchedSubscriptionId ? jsx4(Badge, {
                        variant: "success",
                        size: "xs",
                        children: t("importMatched")
                      }) : null,
                      item.duplicateOf ? jsx4(Badge, {
                        variant: "warn",
                        size: "xs",
                        children: t("importDuplicate")
                      }) : null
                    ].filter(Boolean)
                  }),
                  jsx4("div", {
                    className: "hs-note hs-code",
                    children: item.rawSummary || item.remoteId
                  }),
                  jsxs3("div", {
                    className: "hs-import-row__actions",
                    children: [
                      jsx4(SegmentedControl2, {
                        onChange: (action) => setActions((current) => ({ ...current, [item.remoteId]: action })),
                        options: IMPORT_ACTIONS.map((action) => ({
                          id: action,
                          label: t(`importAction_${action}`)
                        })),
                        value: actions[item.remoteId] || "create"
                      })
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

// desktop/src/components/dialogs/SyncDialog.js
import {
  Button as Button3,
  Dialog as Dialog3,
  DialogContent as DialogContent3,
  DialogDescription as DialogDescription3,
  DialogFooter as DialogFooter3,
  DialogHeader as DialogHeader3,
  DialogTitle as DialogTitle3,
  queryClient as queryClient4,
  useQuery as useQuery3,
  useValue as useValue3
} from "@hermes/plugin-sdk";
import { jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";

// desktop/src/components/ui.js
import { jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";

// desktop/src/format.js
var SYMBOLS = {
  "₽": "RUB",
  руб: "RUB",
  "руб.": "RUB",
  $: "USD",
  "€": "EUR",
  "£": "GBP",
  "¥": "JPY",
  "₴": "UAH",
  "₺": "TRY"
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
  if (!Number.isFinite(number)) return "—";
  try {
    return new Intl.NumberFormat(locale, options).format(number);
  } catch {
    return String(number);
  }
}
function formatMoney(amount, currency, locale = "en") {
  if (amount === null || amount === void 0 || amount === "") return "—";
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
function formatCompactMoney(amount, currency, locale = "en") {
  if (amount === null || amount === void 0 || amount === "") return "—";
  const number = Number(amount);
  if (!Number.isFinite(number)) return `${amount} ${currency || ""}`.trim();
  const code = currencyCode(currency);
  if (code) {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        notation: "compact",
        currencyDisplay: "narrowSymbol",
        maximumFractionDigits: 1
      }).format(number);
    } catch {
    }
  }
  return formatMoney(amount, currency, locale);
}
function formatDate(iso, locale = "en", options = {}) {
  if (!iso || typeof iso !== "string") return iso ? String(iso) : "—";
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
  return parts.length ? parts.join(" + ") : "—";
}

// desktop/src/components/ui.js
function Section({ icon: Icon, title, hint, meta, aside, className, children }) {
  const hasHead = Icon || title || hint || meta || aside;
  return jsxs4("section", {
    className: `hs-section${className ? ` ${className}` : ""}`,
    children: [
      hasHead ? jsxs4("div", {
        className: "hs-section__head",
        children: [
          Icon ? jsx5(Icon, { className: "hs-section__icon", size: 13 }) : null,
          title ? jsx5("h2", { className: "hs-section__title", children: title }) : null,
          hint ? jsx5("span", { className: "hs-section__hint", children: hint }) : null,
          meta ? jsx5("span", { className: "hs-section__meta", children: meta }) : null,
          aside ? jsx5("div", { className: "hs-section__aside", children: aside }) : null
        ].filter(Boolean)
      }) : null,
      children
    ].filter(Boolean)
  });
}
function Metric({ label, value, sub, extra, icon: Icon, tone, emphasis }) {
  return jsxs4("div", {
    className: `hs-metric${emphasis ? " hs-metric--primary" : ""}`,
    children: [
      jsxs4("div", {
        className: "hs-metric__label",
        children: [Icon ? jsx5(Icon, { size: 12 }) : null, jsx5("span", { children: label })].filter(Boolean)
      }),
      jsx5("div", {
        className: "hs-metric__value hs-num",
        style: tone ? { color: tone } : void 0,
        children: value
      }),
      extra || null,
      sub ? jsx5("div", { className: "hs-metric__sub hs-note", children: sub }) : null
    ].filter(Boolean)
  });
}
function Notice({ tone = "info", icon: Icon, role, children }) {
  return jsxs4("div", {
    className: `hs-notice hs-notice--${tone}`,
    role,
    children: [
      Icon ? jsx5(Icon, { size: 12, className: "hs-notice__icon" }) : null,
      jsx5("span", { className: "hs-notice__body", children })
    ].filter(Boolean)
  });
}
function Progress({ paid, total, labels, locale }) {
  const share = total ? Math.max(0, Math.min(100, Math.round(paid / total * 100))) : 0;
  return jsxs4("div", {
    style: { display: "flex", flexDirection: "column", gap: 4 },
    children: [
      jsx5("div", {
        className: "hs-progress",
        children: jsx5("div", {
          className: "hs-progress__bar",
          style: { width: `${share}%` }
        })
      }),
      labels ? jsxs4("div", {
        className: "hs-note hs-progress__labels",
        children: [
          jsx5("span", {
            children: `${labels.paid || "Paid"}: ${formatNumber(paid, locale)} · ${share}%`
          }),
          jsx5("span", { children: " · " }),
          jsx5("span", {
            children: `${labels.planned || "Planned"}: ${formatNumber(Math.max(0, total - paid), locale)}`
          })
        ]
      }) : null
    ].filter(Boolean)
  });
}
function Line({ label, value }) {
  return jsxs4("div", {
    className: "hs-note",
    style: { alignItems: "baseline", display: "flex", gap: 8 },
    children: [
      jsx5("span", { style: { flex: 1, minWidth: 0 }, children: label }),
      jsx5("span", { className: "hs-num", children: value })
    ]
  });
}

// desktop/src/components/dialogs/SyncDialog.js
function SyncDialog({ t }) {
  const api = getApi();
  const open = useValue3($syncOpen);
  const status = useQuery3({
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
    await queryClient4.invalidateQueries?.({ queryKey: [ID] });
  };
  const total = Number(data.total) || 0;
  const processed = Number(data.processed) || 0;
  return jsx6(Dialog3, {
    onOpenChange: (value) => !value && void close(),
    open,
    children: jsxs5(DialogContent3, {
      children: [
        jsxs5(DialogHeader3, {
          children: [
            jsx6(DialogTitle3, { children: t("syncTitle") }),
            jsx6(DialogDescription3, { children: t("syncHint") })
          ]
        }),
        jsxs5("div", {
          className: "hs-stack hs-stack--sm",
          role: "status",
          "aria-live": "polite",
          children: [
            status.error ? jsx6("p", {
              className: "hs-error",
              role: "alert",
              children: errorText(t, status.error)
            }) : null,
            jsx6("div", {
              className: "hs-note",
              children: data.running ? t("syncRunning") : data.error ? "" : t("syncDone")
            }),
            jsx6("div", {
              className: "hs-note",
              children: `${t("syncPhase")}: ${data.phase || "idle"} · ${processed}/${total}`
            }),
            total ? jsx6(Progress, { paid: processed, total }) : null,
            jsx6("div", {
              className: "hs-note hs-num",
              children: [
                `${t("syncCreated")}: ${data.created || 0}`,
                ` · ${t("syncUpdated")}: ${data.updated || 0}`,
                ` · ${t("syncDeleted")}: ${data.deleted || 0}`,
                ` · ${t("syncPulled")}: ${data.pulled || 0}`,
                ` · ${t("conflictsTitle")}: ${data.conflicts || 0}`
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
          ].filter(Boolean)
        }),
        jsxs5(DialogFooter3, {
          children: [
            data.running ? jsx6(Button3, {
              onClick: () => void cancel(),
              variant: "secondary",
              children: t("syncCancel")
            }) : null,
            jsx6(Button3, { onClick: () => void close(), children: t("close") })
          ].filter(Boolean)
        })
      ]
    })
  });
}

// desktop/src/components/dialogs/SubscriptionEditor.js
import {
  Button as Button4,
  Dialog as Dialog4,
  DialogContent as DialogContent4,
  DialogDescription as DialogDescription4,
  DialogFooter as DialogFooter4,
  DialogHeader as DialogHeader4,
  DialogTitle as DialogTitle4,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch as Switch2,
  Textarea,
  host as host3,
  queryClient as queryClient5,
  useQuery as useQuery4
} from "@hermes/plugin-sdk";
import { useEffect as useEffect3, useState as useState3 } from "react";
import { jsx as jsx7, jsxs as jsxs6 } from "react/jsx-runtime";

// desktop/src/lib/validation.js
var SYMBOLS2 = {
  "₽": "RUB",
  руб: "RUB",
  "руб.": "RUB",
  $: "USD",
  "€": "EUR",
  "£": "GBP",
  "¥": "JPY",
  "₴": "UAH",
  "₺": "TRY"
};
function normalizeCurrencyInput(value) {
  if (typeof value !== "string") return "";
  const raw = value.trim();
  if (!raw) return "";
  const mapped = SYMBOLS2[raw] || SYMBOLS2[raw.toLowerCase()];
  if (mapped) return mapped;
  return /^[A-Za-z]{3}$/.test(raw) ? raw.toUpperCase() : "";
}
var DEFAULT_REMIND_DAYS = [3, 1];
function pickDefaultRemindDays(configured) {
  return Array.isArray(configured) ? configured : DEFAULT_REMIND_DAYS;
}
function draftFromEntry(entry = {}, options = {}) {
  const defaultRemind = pickDefaultRemindDays(options.defaultRemindDays);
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
    className: "hs-field",
    children: [
      jsx7("span", {
        className: "hs-field__label",
        children: [
          jsx7("span", { children: label }),
          hint ? jsx7("span", { className: "hs-field__hint", children: ` · ${hint}` }) : null
        ].filter(Boolean)
      }),
      children
    ]
  });
}
function SubscriptionEditor({ open, entry, onClose, t, locale = "en" }) {
  const api = getApi();
  const configQuery = useQuery4({
    queryKey: [ID, "config"],
    queryFn: () => api.config(),
    staleTime: 6e4
  });
  const defaultRemindDays = pickDefaultRemindDays(configQuery.data?.general?.defaultRemindDays);
  const isNew = !entry || !entry.id;
  const [draft, setDraft] = useState3(draftFromEntry({}, { defaultRemindDays }));
  const [error, setError] = useState3("");
  const [saving, setSaving] = useState3(false);
  useEffect3(() => {
    if (!open) return;
    setDraft(draftFromEntry(entry || {}, { defaultRemindDays }));
    setError("");
  }, [entry, open, defaultRemindDays]);
  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }));
  const submit = async () => {
    setError("");
    const result = validateDraft(draft);
    if (!result.ok) {
      const [field, code] = Object.entries(result.errors)[0];
      const fieldKey = field === "remindDays" ? "remind_days" : field;
      const label = t(`fields.${fieldKey}`);
      setError(
        errorText(t, {
          code,
          params: { field: label !== `fields.${fieldKey}` ? label : fieldKey }
        })
      );
      return;
    }
    setSaving(true);
    try {
      await api.saveSubscription(payloadFromDraft(draft));
      host3.notify({ kind: "info", message: isNew ? t("added") : t("saved") });
      queryClient5.invalidateQueries?.({ queryKey: [ID] });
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
  return jsx7(Dialog4, {
    onOpenChange: (value) => !value && onClose(),
    open,
    children: jsxs6(DialogContent4, {
      children: [
        jsxs6(DialogHeader4, {
          children: [
            jsx7(DialogTitle4, { children: isNew ? t("addTitle") : t("editTitle") }),
            jsx7(DialogDescription4, { children: t("editHint") })
          ]
        }),
        jsxs6("div", {
          className: "hs-form",
          children: [
            jsxs6("div", {
              className: "hs-form__group",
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
                  className: "hs-form__row",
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
                })
              ]
            }),
            jsxs6("div", {
              className: "hs-form__group",
              children: [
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
                  className: "hs-form__row",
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
                  ].filter(Boolean)
                }) : null
              ]
            }),
            jsxs6("div", {
              className: "hs-form__group",
              children: [
                jsxs6("div", {
                  className: "hs-form__row",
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
                })
              ]
            }),
            jsxs6("div", {
              className: "hs-form__switch",
              children: [
                jsx7(Switch2, {
                  "aria-label": t("fieldFrozen"),
                  checked: !!draft.frozen,
                  onCheckedChange: (value) => set("frozen")(!!value),
                  size: "xs"
                }),
                jsxs6("div", {
                  style: { display: "flex", flexDirection: "column", gap: 2 },
                  children: [
                    jsx7("span", { className: "hs-field__label", children: t("fieldFrozen") }),
                    jsx7("span", { className: "hs-field__hint", children: t("fieldFrozenHint") })
                  ]
                })
              ]
            }),
            error ? jsx7("p", { className: "hs-error", role: "alert", children: error }) : null
          ].filter(Boolean)
        }),
        jsxs6(DialogFooter4, {
          children: [
            jsx7(Button4, { onClick: onClose, variant: "ghost", children: t("cancel") }),
            jsx7(Button4, {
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
import { Button as Button5, ErrorState } from "@hermes/plugin-sdk";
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
      description: errorText(t, this.state.error),
      children: jsxs7("div", {
        className: "hs-header__actions",
        children: [
          jsx8(Button5, {
            onClick: this.reset,
            size: "sm",
            variant: "secondary",
            children: t("retry")
          }),
          onBack ? jsx8(Button5, {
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
import { Button as Button6, ErrorState as ErrorState2 } from "@hermes/plugin-sdk";
import { jsx as jsx9, jsxs as jsxs8 } from "react/jsx-runtime";
function ErrorView({ error, t, onRetry }) {
  return jsx9(ErrorState2, {
    title: t("errorTitle", { defaultValue: "Could not load subscriptions" }),
    description: errorText(t, error),
    children: onRetry ? jsxs8(Button6, {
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
  Button as Button10,
  ConfirmDialog as ConfirmDialog3,
  EmptyState,
  Input as Input2,
  SearchField,
  SegmentedControl as SegmentedControl3,
  Select as Select2,
  SelectContent as SelectContent2,
  SelectItem as SelectItem2,
  SelectTrigger as SelectTrigger2,
  SelectValue as SelectValue2,
  host as host4,
  queryClient as queryClient6,
  useValue as useValue4
} from "@hermes/plugin-sdk";
import { useEffect as useEffect4, useMemo, useState as useState4 } from "react";
import { jsx as jsx14, jsxs as jsxs10 } from "react/jsx-runtime";

// desktop/src/components/rows/SubRow.js
import { Badge as Badge2, Button as Button9, Tip as Tip3, icons as icons3 } from "@hermes/plugin-sdk";
import { jsx as jsx13, jsxs as jsxs9 } from "react/jsx-runtime";

// desktop/src/components/rows/FreezeButton.js
import { Button as Button7, Tip, icons } from "@hermes/plugin-sdk";
import { jsx as jsx11 } from "react/jsx-runtime";
function FreezeButton({ frozen, onToggle, disabled, t }) {
  const label = frozen ? t("unfreeze") : t("freeze");
  return jsx11(Tip, {
    label,
    children: jsx11(Button7, {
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
import { Button as Button8, Tip as Tip2, icons as icons2 } from "@hermes/plugin-sdk";
import { jsx as jsx12 } from "react/jsx-runtime";
function PaidButton({ paid, onToggle, disabled, t }) {
  const label = paid ? t("unmarkPaid") : t("markPaid");
  return jsx12(Tip2, {
    label,
    children: jsx12(Button8, {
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
function SubRow({
  entry,
  busy,
  t,
  locale,
  onTogglePaid,
  onToggleFrozen,
  onEdit,
  onRemove,
  selected,
  onSelect
}) {
  const schedule = scheduleKey(entry);
  const next = entry.next_charge ? formatDate(entry.next_charge, locale) : t("noNextCharge");
  return jsxs9("div", {
    className: `hs-row hs-row--top${entry.frozen ? " hs-row--muted" : ""}`,
    children: [
      onSelect ? jsx13("input", {
        "aria-label": t("selectRow", { name: entry.name }),
        checked: !!selected,
        className: "hs-check",
        onChange: () => onSelect(entry.id, !selected),
        type: "checkbox"
      }) : null,
      jsxs9("div", {
        className: "hs-subrow__main",
        children: [
          jsxs9("div", {
            className: "hs-subrow__title",
            children: [
              jsx13("span", { className: "hs-subrow__name", children: entry.name }),
              entry.category ? jsx13(Badge2, { variant: "muted", size: "xs", children: entry.category }) : null,
              entry.reminder_only ? jsx13(Badge2, { variant: "muted", size: "xs", children: t("reminderOnly") }) : null,
              entry.paid_this_month ? jsx13(Badge2, { variant: "success", size: "xs", children: t("paidBadge") }) : null,
              entry.frozen ? jsx13(Badge2, { variant: "warn", size: "xs", children: t("frozenBadge") }) : null
            ].filter(Boolean)
          }),
          jsxs9("div", {
            className: "hs-subrow__meta",
            children: [
              jsx13("span", { children: t(schedule.key, schedule.params) }),
              jsx13("span", { children: `· ${t("nextCharge")}: ${next}` }),
              entry.per_year ? jsx13("span", {
                children: `· ${t("perYear")}: ${formatMoney(entry.per_year, entry.currency, locale)}`
              }) : null
            ].filter(Boolean)
          }),
          entry.frozen && entry.frozen_since ? jsx13("div", {
            className: "hs-subrow__meta hs-tone-warn",
            children: `${t("frozenSince")} ${formatDate(entry.frozen_since, locale)}${entry.frozen_note ? ` · ${entry.frozen_note}` : ""}`
          }) : null,
          entry.note && !entry.frozen ? jsx13("div", { className: "hs-subrow__meta", children: entry.note }) : null
        ].filter(Boolean)
      }),
      jsx13("span", {
        className: "hs-row__amount",
        children: formatMoney(entry.amount, entry.currency, locale)
      }),
      jsxs9("div", {
        className: "hs-row__actions",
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
          jsx13(Tip3, {
            label: t("edit"),
            children: jsx13(Button9, {
              "aria-label": t("edit"),
              onClick: () => onEdit(entry),
              size: "icon-xs",
              variant: "ghost",
              children: jsx13(icons3.Pencil, { size: 12 })
            })
          }),
          jsx13(Tip3, {
            label: t("remove"),
            children: jsx13(Button9, {
              "aria-label": t("remove"),
              onClick: () => onRemove(entry),
              size: "icon-xs",
              variant: "ghost",
              children: jsx13(icons3.Trash2, { size: 12 })
            })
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
function AllView({ data, t, locale, busy, onTogglePaid, onToggleFrozen, onEdit, onRemove }) {
  const filter = useValue4($filter);
  const sort = useValue4($sort);
  const [draft, setDraft] = useState4("");
  const [query, setQuery] = useState4("");
  const [selected, setSelected] = useState4(() => /* @__PURE__ */ new Set());
  const [categoryDraft, setCategoryDraft] = useState4("");
  const [working, setWorking] = useState4(false);
  const [confirmDelete, setConfirmDelete] = useState4(false);
  useEffect4(() => {
    const timer = setTimeout(() => setQuery(draft.trim().toLowerCase()), 200);
    return () => clearTimeout(timer);
  }, [draft]);
  const visible = useMemo(() => {
    const filtered = (data.entries || []).filter((entry) => {
      if (!filterMatch(entry, filter, !!entry.paid_this_month)) return false;
      const haystack = `${entry.name} ${entry.category} ${entry.note || ""}`.toLowerCase();
      if (query && !haystack.includes(query)) return false;
      return true;
    });
    return sortEntries(filtered, sort);
  }, [data.entries, filter, query, sort]);
  const allSelected = visible.length > 0 && visible.every((entry) => selected.has(entry.id));
  const toggleRow = (id, next) => {
    setSelected((current) => {
      const updated = new Set(current);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  };
  const toggleAll = () => {
    setSelected(allSelected ? /* @__PURE__ */ new Set() : new Set(visible.map((entry) => entry.id)));
  };
  const runBulk = async (action) => {
    const ids = [...selected];
    if (!ids.length) return;
    setWorking(true);
    try {
      const api = getApi();
      if (action === "delete") {
        for (const id of ids) await api.deleteSubscription(id);
      } else if (action === "paid" || action === "unpaid") {
        const month = monthKeyFromLabel(data.month?.label || "");
        await Promise.all(ids.map((id) => api.setPaid(id, month, action === "paid")));
      } else if (action === "freeze" || action === "unfreeze") {
        await Promise.all(ids.map((id) => api.freeze(id, action === "freeze", "")));
      } else if (action === "category") {
        const category = categoryDraft.trim();
        await Promise.all(ids.map((id) => api.saveSubscription({ id, category })));
      }
      setSelected(/* @__PURE__ */ new Set());
      setCategoryDraft("");
      setConfirmDelete(false);
      await queryClient6.invalidateQueries?.({ queryKey: [ID] });
    } catch (err) {
      host4.notify({ kind: "error", message: errorText(t, err) });
    } finally {
      setWorking(false);
    }
  };
  const disabled = !!busy || working;
  return jsxs10("div", {
    style: { display: "flex", flexDirection: "column", gap: 24 },
    children: [
      jsxs10("div", {
        className: "hs-toolbar",
        children: [
          jsx14(SegmentedControl3, {
            onChange: (value) => $filter.set(value),
            options: FILTERS.map((id) => ({ id, label: t(FILTER_KEYS2[id]) })),
            value: filter
          }),
          jsxs10("div", {
            className: "hs-toolbar__right",
            children: [
              jsx14("span", { className: "hs-toolbar__label", children: t("sortBy") }),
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
                containerClassName: "hs-search",
                onChange: setDraft,
                onClear: () => setDraft(""),
                placeholder: t("search"),
                value: draft
              })
            ]
          })
        ]
      }),
      selected.size ? jsxs10("div", {
        className: "hs-toolbar",
        children: [
          jsx14("span", {
            className: "hs-toolbar__label",
            children: t("bulkSelected", { count: selected.size })
          }),
          jsx14(Button10, {
            disabled,
            onClick: () => void runBulk("paid"),
            size: "xs",
            variant: "secondary",
            children: t("markPaid")
          }),
          jsx14(Button10, {
            disabled,
            onClick: () => void runBulk("unpaid"),
            size: "xs",
            variant: "ghost",
            children: t("unmarkPaid")
          }),
          jsx14(Button10, {
            disabled,
            onClick: () => void runBulk("freeze"),
            size: "xs",
            variant: "secondary",
            children: t("freeze")
          }),
          jsx14(Button10, {
            disabled,
            onClick: () => void runBulk("unfreeze"),
            size: "xs",
            variant: "ghost",
            children: t("unfreeze")
          }),
          jsx14(Input2, {
            "aria-label": t("bulkCategory"),
            className: "hs-input--num",
            onChange: (event) => setCategoryDraft(String(event.target.value || "")),
            placeholder: t("bulkCategory"),
            value: categoryDraft
          }),
          jsx14(Button10, {
            disabled: disabled || !categoryDraft.trim(),
            onClick: () => void runBulk("category"),
            size: "xs",
            variant: "secondary",
            children: t("conflictApply")
          }),
          jsx14(Button10, {
            disabled,
            onClick: () => setConfirmDelete(true),
            size: "xs",
            variant: "secondary",
            children: t("remove")
          }),
          jsx14(Button10, {
            onClick: () => setSelected(/* @__PURE__ */ new Set()),
            size: "xs",
            variant: "ghost",
            children: t("bulkClear")
          })
        ]
      }) : null,
      jsx14(Section, {
        meta: `${visible.length}`,
        title: t("allSubs"),
        children: visible.length ? jsxs10("div", {
          className: "hs-list",
          children: [
            jsxs10("div", {
              className: "hs-toolbar",
              children: [
                jsx14("input", {
                  "aria-label": t("selectAll"),
                  checked: allSelected,
                  className: "hs-check",
                  onChange: toggleAll,
                  type: "checkbox"
                }),
                jsx14("span", { className: "hs-toolbar__label", children: t("selectAll") })
              ]
            }),
            ...visible.map(
              (entry) => jsx14(
                SubRow,
                {
                  busy: disabled,
                  entry,
                  locale,
                  onEdit,
                  onRemove,
                  onSelect: toggleRow,
                  onToggleFrozen,
                  onTogglePaid,
                  selected: selected.has(entry.id),
                  t
                },
                entry.id
              )
            )
          ]
        }) : jsx14(EmptyState, { description: t("emptyHint"), title: t("empty") })
      }),
      jsx14(ConfirmDialog3, {
        busyLabel: t("saving"),
        confirmLabel: t("remove"),
        description: t("bulkSelected", { count: selected.size }),
        destructive: true,
        onClose: () => setConfirmDelete(false),
        onConfirm: () => runBulk("delete"),
        open: confirmDelete,
        title: t("bulkDeleteTitle")
      })
    ]
  });
}

// desktop/src/pages/CalendarView.js
import {
  Button as Button12,
  Select as Select3,
  SelectContent as SelectContent3,
  SelectItem as SelectItem3,
  SelectTrigger as SelectTrigger3,
  SelectValue as SelectValue3,
  useValue as useValue5
} from "@hermes/plugin-sdk";
import { useEffect as useEffect5, useMemo as useMemo2, useState as useState5 } from "react";
import { jsx as jsx16, jsxs as jsxs12 } from "react/jsx-runtime";

// desktop/src/components/rows/ChargeRow.js
import { Badge as Badge3, Button as Button11, Tip as Tip4, icons as icons4 } from "@hermes/plugin-sdk";
import { jsx as jsx15, jsxs as jsxs11 } from "react/jsx-runtime";
function ChargeRow({ charge, busy, t, locale, onTogglePaid, onEdit }) {
  const month = (charge.date || "").slice(0, 7);
  return jsxs11("div", {
    className: "hs-row",
    children: [
      jsx15("span", { className: "hs-row__date", children: charge.date }),
      jsx15("span", { className: "hs-row__name", children: charge.name }),
      charge.category ? jsx15(Badge3, { variant: "muted", size: "xs", children: charge.category }) : null,
      charge.paid ? jsx15(Badge3, { variant: "success", size: "xs", children: t("paidBadge") }) : null,
      charge.passed && !charge.paid ? jsx15(Badge3, { variant: "muted", size: "xs", children: t("passed") }) : null,
      jsx15("span", {
        className: "hs-row__amount",
        children: formatMoney(charge.amount, charge.currency, locale)
      }),
      onTogglePaid ? jsx15(PaidButton, {
        disabled: busy,
        onToggle: (next) => onTogglePaid(charge.id, month, next),
        paid: charge.paid,
        t
      }) : null,
      onEdit ? jsx15(Tip4, {
        label: t("edit"),
        children: jsx15(Button11, {
          "aria-label": t("edit"),
          onClick: () => onEdit(charge),
          size: "icon-xs",
          variant: "ghost",
          children: jsx15(icons4.Pencil, { size: 12 })
        })
      }) : null
    ].filter(Boolean)
  });
}

// desktop/src/lib/calendar.js
function weekStartFor(locale) {
  try {
    const tag = String(locale || "en");
    if (!Intl.DateTimeFormat.supportedLocalesOf([tag]).length) return 1;
    const resolved = new Intl.Locale(tag);
    const info = typeof resolved.getWeekInfo === "function" ? resolved.getWeekInfo() : resolved.weekInfo;
    const firstDay = info && Number(info.firstDay);
    if (Number.isInteger(firstDay) && firstDay >= 1 && firstDay <= 7) {
      return firstDay === 7 ? 0 : firstDay;
    }
  } catch {
  }
  return 1;
}
function weekdayLabels(locale, weekStart) {
  const start = Number.isInteger(weekStart) ? weekStart : 1;
  const formatter = (() => {
    try {
      return new Intl.DateTimeFormat(locale || "en", { weekday: "short" });
    } catch {
      return new Intl.DateTimeFormat("en", { weekday: "short" });
    }
  })();
  const labels = [];
  for (let index = 0; index < 7; index += 1) {
    const day = (start + index) % 7;
    labels.push(formatter.format(new Date(2024, 0, 7 + day)));
  }
  return labels;
}
function isoDate(year, month, day) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function buildMonthCells(year, month, weekStart) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const start = Number.isInteger(weekStart) ? weekStart : 1;
  const offset = (firstDay - start + 7) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells = new Array(offset).fill(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, date: isoDate(year, month, day) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
function chargesByDate(charges) {
  const map = /* @__PURE__ */ new Map();
  for (const charge of charges || []) {
    const date = charge && charge.date;
    if (!date) continue;
    if (!map.has(date)) map.set(date, []);
    map.get(date).push(charge);
  }
  return map;
}
function defaultSelectedDate(month, today) {
  if (!month || !month.is_current) return null;
  return typeof today === "string" && today ? today : null;
}

// desktop/src/pages/CalendarView.js
function CalendarView({ data, t, locale, busy, onTogglePaid, onMonthPaid, onEdit }) {
  const timeline = data.timeline || [];
  const selected = useValue5($month) || timeline[0] && timeline[0].label;
  const month = timeline.find((item) => item.label === selected) || timeline[0];
  const base = data.base_currency;
  const [selectedDate, setSelectedDate] = useState5(() => defaultSelectedDate(month, data.today));
  useEffect5(() => {
    setSelectedDate(defaultSelectedDate(month, data.today));
  }, [month && month.label, month && month.is_current, data.today]);
  const weekStart = useMemo2(() => weekStartFor(locale), [locale]);
  const labels = useMemo2(() => weekdayLabels(locale, weekStart), [locale, weekStart]);
  const cells = useMemo2(
    () => month ? buildMonthCells(month.year, month.month, weekStart) : [],
    [month && month.year, month && month.month, weekStart]
  );
  const byDate = useMemo2(() => chargesByDate(month ? month.charges : []), [month && month.charges]);
  const entryById = useMemo2(
    () => new Map((data.entries || []).map((entry) => [entry.id, entry])),
    [data.entries]
  );
  if (!month) return null;
  const allPaid = month.charges.length > 0 && month.charges.every((charge) => charge.paid);
  const dayCharges = selectedDate ? byDate.get(selectedDate) || [] : [];
  const editCharge = onEdit ? (charge) => onEdit(entryById.get(charge.id) || charge) : void 0;
  return jsxs12("div", {
    style: { display: "flex", flexDirection: "column", gap: 24 },
    children: [
      jsxs12("div", {
        className: "hs-toolbar",
        children: [
          jsx16("span", { className: "hs-toolbar__label", children: t("monthCol") }),
          jsxs12(Select3, {
            onValueChange: (value) => $month.set(value),
            value: month.label,
            children: [
              jsx16(SelectTrigger3, {
                className: "hs-select-trigger",
                children: jsx16(SelectValue3, {})
              }),
              jsx16(SelectContent3, {
                children: timeline.map(
                  (item) => jsx16(
                    SelectItem3,
                    {
                      value: item.label,
                      children: `${monthLabel(item.year, item.month, locale)}${item.total.value ? ` · ${formatMoney(item.total.value, base, locale)}` : ""}`
                    },
                    item.label
                  )
                )
              })
            ]
          }),
          jsxs12("span", {
            className: "hs-toolbar__meta hs-note",
            children: [
              jsx16("span", {
                children: `${t("totalShort")}: ${formatMoney(month.total.value, base, locale)}`
              }),
              month.paid_total.value ? jsx16("span", {
                children: ` · ${t("paid")}: ${formatMoney(month.paid_total.value, base, locale)}`
              }) : null
            ].filter(Boolean)
          })
        ]
      }),
      jsxs12(Section, {
        aside: jsx16(Button12, {
          disabled: busy,
          onClick: () => onMonthPaid && onMonthPaid(month.label, !allPaid),
          size: "sm",
          variant: "secondary",
          children: allPaid ? t("unmarkWholeMonth") : t("markWholeMonth")
        }),
        hint: month.is_current ? t("thisMonthHint") : t("monthHint"),
        title: monthLabel(month.year, month.month, locale),
        children: [
          jsxs12("div", {
            className: "hs-calendar",
            children: [
              jsx16("div", {
                className: "hs-calendar__weekdays",
                children: labels.map(
                  (label, index) => jsx16("span", { className: "hs-calendar__weekday", children: label }, `${label}-${index}`)
                )
              }),
              jsx16("div", {
                className: "hs-calendar__grid",
                role: "grid",
                children: cells.map((cell, index) => {
                  if (!cell) {
                    return jsx16(
                      "div",
                      { className: "hs-calendar__cell hs-calendar__cell--blank", role: "gridcell" },
                      `blank-${index}`
                    );
                  }
                  const dayCharges2 = byDate.get(cell.date) || [];
                  const isSelected = selectedDate === cell.date;
                  const isToday = cell.date === data.today;
                  return jsxs12(
                    "div",
                    {
                      className: `hs-calendar__cell${isSelected ? " is-selected" : ""}${isToday ? " is-today" : ""}`,
                      role: "gridcell",
                      children: [
                        jsx16("button", {
                          "aria-label": formatDate(cell.date, locale),
                          "aria-pressed": isSelected,
                          className: "hs-calendar__day",
                          onClick: () => setSelectedDate(cell.date),
                          type: "button",
                          children: cell.day
                        }),
                        jsx16("div", {
                          className: "hs-calendar__events",
                          children: dayCharges2.map(
                            (charge) => jsxs12(
                              "button",
                              {
                                "aria-label": `${charge.name}: ${formatMoney(charge.amount, charge.currency, locale)}`,
                                className: `hs-calendar__event${charge.paid ? " hs-calendar__event--paid" : ""}${charge.passed && !charge.paid ? " hs-calendar__event--passed" : ""}`,
                                onClick: () => setSelectedDate(cell.date),
                                type: "button",
                                children: [
                                  jsx16("span", {
                                    className: "hs-calendar__event-name",
                                    children: charge.name
                                  }),
                                  jsx16("span", {
                                    className: "hs-calendar__event-amount hs-calendar__event-amount--full hs-num",
                                    children: formatMoney(charge.amount, charge.currency, locale)
                                  }),
                                  jsx16("span", {
                                    "aria-hidden": "true",
                                    className: "hs-calendar__event-amount hs-calendar__event-amount--compact hs-num",
                                    children: formatCompactMoney(charge.amount, charge.currency, locale)
                                  })
                                ]
                              },
                              `${charge.id || charge.name}-${charge.date}`
                            )
                          )
                        })
                      ].filter(Boolean)
                    },
                    cell.date
                  );
                })
              })
            ]
          }),
          (month.charges || []).length === 0 ? jsx16("div", { className: "hs-note", children: t("emptyMonthHint") }) : null,
          selectedDate && dayCharges.length ? jsxs12("div", {
            className: "hs-calendar__detail",
            children: [
              jsx16("h3", {
                className: "hs-calendar__detail-title",
                children: formatDate(selectedDate, locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long"
                })
              }),
              jsx16("div", {
                className: "hs-list",
                children: dayCharges.map(
                  (charge) => jsx16(
                    ChargeRow,
                    { busy, charge, locale, onEdit: editCharge, onTogglePaid, t },
                    `${charge.id || charge.name}-${charge.date}`
                  )
                )
              })
            ]
          }) : null
        ].filter(Boolean)
      })
    ]
  });
}

// desktop/src/pages/MonthView.js
import {
  Button as Button13,
  EmptyState as EmptyState2,
  Select as Select4,
  SelectContent as SelectContent4,
  SelectItem as SelectItem4,
  SelectTrigger as SelectTrigger4,
  SelectValue as SelectValue4,
  useValue as useValue6
} from "@hermes/plugin-sdk";
import { jsx as jsx17, jsxs as jsxs13 } from "react/jsx-runtime";
function MonthView({ data, t, locale, busy, onTogglePaid, onMonthPaid, onEdit }) {
  const months = [...data.history || [], ...data.timeline];
  const selected = useValue6($month) || data.timeline[0] && data.timeline[0].label;
  const month = months.find((item) => item.label === selected) || data.timeline[0] || months[0];
  const allPaid = month.charges.length > 0 && month.charges.every((charge) => charge.paid);
  const base = data.base_currency;
  const entryById = new Map((data.entries || []).map((entry) => [entry.id, entry]));
  const editCharge = onEdit ? (charge) => onEdit(entryById.get(charge.id) || charge) : void 0;
  return jsxs13("div", {
    style: { display: "flex", flexDirection: "column", gap: 24 },
    children: [
      jsxs13("div", {
        className: "hs-toolbar",
        children: [
          jsx17("span", { className: "hs-toolbar__label", children: t("monthCol") }),
          jsxs13(Select4, {
            onValueChange: (value) => $month.set(value),
            value: month.label,
            children: [
              jsx17(SelectTrigger4, {
                className: "hs-select-trigger",
                children: jsx17(SelectValue4, {})
              }),
              jsx17(SelectContent4, {
                children: months.map(
                  (item) => jsx17(
                    SelectItem4,
                    {
                      value: item.label,
                      children: `${monthLabel(item.year, item.month, locale)}${item.total.value ? ` · ${formatMoney(item.total.value, base, locale)}` : ""}`
                    },
                    item.label
                  )
                )
              })
            ]
          })
        ]
      }),
      jsxs13("div", {
        className: "hs-summary",
        children: [
          jsx17(Metric, {
            emphasis: true,
            label: t("monthTotal"),
            sub: `${month.charges.length} · ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale)
          }),
          jsx17(Metric, {
            extra: jsx17(Progress, {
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
          jsx17(Metric, {
            label: t("statPlanned"),
            sub: currencyLine(month.unpaid_by_currency, locale),
            value: formatMoney(month.unpaid_total.value, base, locale)
          })
        ]
      }),
      jsxs13(Section, {
        aside: jsx17(Button13, {
          disabled: busy,
          onClick: () => onMonthPaid && onMonthPaid(month.label, !allPaid),
          size: "sm",
          variant: "secondary",
          children: allPaid ? t("unmarkWholeMonth") : t("markWholeMonth")
        }),
        hint: month.is_current ? t("thisMonthHint") : t("monthHint"),
        title: monthLabel(month.year, month.month, locale),
        children: [
          month.charges.length ? jsx17("div", {
            className: "hs-list",
            children: month.charges.map(
              (charge) => jsx17(
                ChargeRow,
                { busy, charge, locale, onEdit: editCharge, onTogglePaid, t },
                `${charge.id || charge.name}-${charge.date}`
              )
            )
          }) : jsx17(EmptyState2, { description: t("emptyMonthHint"), title: t("empty") })
        ]
      })
    ]
  });
}

// desktop/src/pages/OverviewView.js
import { Badge as Badge4, icons as icons5 } from "@hermes/plugin-sdk";
import { jsx as jsx20, jsxs as jsxs16 } from "react/jsx-runtime";

// desktop/src/components/charts/Donut.js
import { jsx as jsx18, jsxs as jsxs14 } from "react/jsx-runtime";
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
    return jsx18("div", {
      className: "hs-chart-empty hs-note",
      children: emptyLabel
    });
  }
  let angle = -Math.PI / 2;
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const paths = slices.map((slice, index) => {
    const span = (Number(slice.value) || 0) / total * Math.PI * 2;
    const path = jsx18(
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
  return jsxs14("div", {
    className: "hs-donut",
    children: [
      jsxs14("svg", {
        "aria-hidden": true,
        height: size,
        viewBox: `0 0 ${size} ${size}`,
        width: size,
        children: [
          ...paths,
          jsx18("text", {
            fill: "var(--ui-text-secondary)",
            fontSize: 15,
            fontWeight: 600,
            textAnchor: "middle",
            x: cx,
            y: cy - 2,
            children: center
          }),
          jsx18("text", {
            fill: "var(--ui-text-tertiary)",
            fontSize: 10.5,
            textAnchor: "middle",
            x: cx,
            y: cy + 13,
            children: centerHint
          })
        ]
      }),
      jsx18("div", {
        className: "hs-donut__legend",
        children: slices.map(
          (slice, index) => jsxs14(
            "div",
            {
              className: "hs-donut__item hs-note",
              children: [
                jsx18("span", {
                  className: "hs-donut__swatch",
                  style: { background: PALETTE[index % PALETTE.length] }
                }),
                jsx18("span", {
                  className: "hs-donut__label",
                  title: slice.title || slice.label,
                  children: slice.label
                }),
                jsx18("span", {
                  className: "hs-donut__value hs-num",
                  children: formatNumber(slice.value, locale, { maximumFractionDigits: 2 })
                }),
                jsx18("span", {
                  className: "hs-donut__share hs-num",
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
import { jsx as jsx19, jsxs as jsxs15 } from "react/jsx-runtime";
function LegendItem({ color, label }) {
  return jsxs15("span", {
    className: "hs-chart__legend-item",
    children: [
      jsx19("span", { className: "hs-chart__swatch", style: { background: color } }),
      jsx19("span", { children: label })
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
  return jsxs15("div", {
    className: "hs-chart",
    children: [
      jsxs15("div", {
        className: "hs-chart__legend hs-note",
        children: [
          jsx19(LegendItem, { color: "var(--ui-green)", label: labels?.paid || "Paid" }),
          jsx19(LegendItem, { color: "var(--ui-accent)", label: labels?.planned || "Planned" })
        ]
      }),
      jsx19("div", {
        className: "hs-chart__plot",
        children: timeline.map((month) => {
          const total = Number(month.total?.value ?? month.rub?.value) || 0;
          const paid = Number(month.paid_total?.value ?? month.paid_rub?.value) || 0;
          const height = Math.max(4, Math.round(total / max * 100));
          const paidShare = total ? Math.round(paid / total * 100) : 0;
          const active = selected === month.label;
          const label = `${month.label}: ${formatNumber(total, locale, { maximumFractionDigits: 2 })}`;
          const barClass = `hs-chart__bar${active ? " hs-chart__bar--active" : ""}${onPick ? " hs-chart__bar--pick" : ""}`;
          return jsxs15(
            "button",
            {
              "aria-label": label,
              "aria-pressed": active,
              className: barClass,
              onClick: () => onPick && onPick(month.label),
              type: "button",
              children: [
                jsx19("span", {
                  className: "hs-chart__value hs-note hs-num",
                  children: total ? formatNumber(total, locale, { maximumFractionDigits: 0 }) : ""
                }),
                jsxs15("span", {
                  className: "hs-chart__stack",
                  style: { height: `${height}%` },
                  children: [
                    paidShare ? jsx19("span", {
                      className: "hs-chart__paid",
                      style: { height: `${paidShare}%` }
                    }) : null,
                    jsx19("span", {
                      className: `hs-chart__planned${month.is_current ? "" : " hs-chart__planned--muted"}`,
                      style: { height: `${100 - paidShare}%` }
                    })
                  ]
                }),
                jsx19("span", {
                  className: month.is_current ? "hs-chart__label hs-chart__label--current hs-num" : "hs-chart__label hs-note hs-num",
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
  const budgets = data.budgets || {};
  const budgetRows = [
    budgets.monthly?.enabled ? { key: "monthly", label: t("settings_monthlyBudget"), row: budgets.monthly } : null,
    budgets.yearly?.enabled ? { key: "yearly", label: t("settings_yearlyBudget"), row: budgets.yearly } : null,
    ...(budgets.categories || []).map((row) => ({
      key: `category-${row.category}`,
      label: row.category || t("other"),
      row
    }))
  ].filter(Boolean);
  const priceChanges = insights.price_changes || [];
  const slices = (data.categories || []).filter((category) => category.total && category.total.value > 0).map((category) => ({
    label: category.category || t("other"),
    title: `${category.category || t("other")}: ${currencyLine(category.by_currency, locale)}`,
    value: category.total.value
  }));
  return jsxs16("div", {
    style: { display: "flex", flexDirection: "column", gap: 24 },
    children: [
      jsxs16("div", {
        className: "hs-summary",
        children: [
          jsx20(Metric, {
            emphasis: true,
            extra: jsx20(Progress, {
              labels: { paid: t("paid"), planned: t("planned") },
              locale,
              paid: month.paid.total.value,
              total: month.total.value
            }),
            icon: icons5.CreditCard,
            label: t("statMonth"),
            sub: `${month.charges.length} · ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale)
          }),
          jsx20(Metric, {
            icon: icons5.CheckCircle2,
            label: t("statPaidAhead"),
            sub: currencyLine(month.paid.by_currency, locale),
            tone: "var(--ui-green)",
            value: formatMoney(month.paid.total.value, base, locale)
          }),
          jsx20(Metric, {
            icon: icons5.Clock,
            label: t("statRemaining"),
            sub: currencyLine(month.remaining.by_currency, locale),
            value: formatMoney(month.remaining.total.value, base, locale)
          }),
          jsx20(Metric, {
            icon: icons5.BarChart3,
            label: t("statYear"),
            sub: `${t("perDay")}: ${formatMoney(insights.per_day, base, locale)} · ${t("perMonth")}: ${formatMoney(insights.per_month, base, locale)}`,
            value: formatMoney(yearly.total.value, base, locale)
          }),
          insights.frozen_count ? jsx20(Metric, {
            icon: icons5.Archive,
            label: t("statFrozen"),
            sub: `${t("perMonth")}: ${formatMoney(insights.frozen_per_month, base, locale)}`,
            tone: "var(--ui-text-tertiary)",
            value: formatMoney(insights.frozen_per_year, base, locale)
          }) : null
        ].filter(Boolean)
      }),
      budgetRows.length ? jsx20(Section, {
        title: t("settings_budgets"),
        children: jsxs16("div", {
          className: "hs-list",
          children: budgetRows.map(
            ({ key, label, row }) => jsxs16(
              "div",
              {
                className: "hs-stack hs-stack--sm",
                children: [
                  jsxs16("div", {
                    className: "hs-row",
                    children: [
                      jsx20("span", { className: "hs-row__name", children: label }),
                      jsx20("span", {
                        className: "hs-row__meta hs-num",
                        children: `${formatMoney(row.spent, base, locale)} / ${formatMoney(row.limit, base, locale)}`
                      })
                    ]
                  }),
                  jsx20(Progress, {
                    labels: { paid: t("paid"), planned: t("planned") },
                    locale,
                    paid: row.spent || 0,
                    total: row.limit || 1
                  }),
                  jsx20("span", {
                    className: `hs-note${row.exceeded ? " hs-error" : ""}`,
                    children: row.exceeded ? t("budgetExceeded", {
                      amount: formatMoney(Math.abs((row.spent || 0) - row.limit), base, locale)
                    }) : t("budgetRemaining", {
                      amount: formatMoney(row.remaining ?? row.limit, base, locale)
                    })
                  })
                ]
              },
              key
            )
          )
        })
      }) : null,
      jsxs16("div", {
        className: "hs-columns",
        children: [
          jsxs16(Section, {
            hint: t("structureHint"),
            title: t("structure"),
            children: [
              jsx20(Donut, {
                center: formatMoney(data.yearly.total.value, base, locale),
                centerHint: t("perYearTotal"),
                emptyLabel: t("emptyHint"),
                locale,
                slices
              })
            ]
          }),
          jsxs16(Section, {
            aside: jsx20("span", { className: "hs-note", children: t("clickMonth") }),
            hint: t("timelineHint"),
            title: t("timeline"),
            children: [
              jsx20(MonthBars, {
                labels: { paid: t("paid"), planned: t("planned") },
                locale,
                onPick: (label) => onOpenMonth && onOpenMonth(label),
                timeline: data.timeline
              })
            ]
          })
        ]
      }),
      jsxs16("div", {
        className: "hs-columns",
        children: [
          jsxs16(Section, {
            hint: t("topHint"),
            title: t("top"),
            children: [
              jsx20("div", {
                className: "hs-list",
                children: (insights.top || []).map(
                  (item) => jsxs16(
                    "div",
                    {
                      className: "hs-row",
                      children: [
                        jsx20("span", { className: "hs-row__name", children: item.name }),
                        jsx20("span", {
                          className: "hs-row__meta",
                          children: t(`periods.${item.period || "monthly"}`)
                        }),
                        jsx20("span", {
                          className: "hs-row__amount",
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
          jsxs16(Section, {
            hint: data.horizon ? `${data.horizon.days} ${t("daysShort")}` : "",
            title: t("upcoming"),
            children: [
              jsx20("div", {
                className: "hs-list",
                children: (data.upcoming || []).slice(0, 5).map(
                  (entry) => jsxs16(
                    "div",
                    {
                      className: "hs-row",
                      children: [
                        jsx20("span", { className: "hs-row__date", children: entry.next_charge }),
                        jsx20("span", { className: "hs-row__name", children: entry.name }),
                        entry.paid_this_month ? jsx20(Badge4, { variant: "success", size: "xs", children: t("paidBadge") }) : null,
                        jsx20("span", {
                          className: "hs-row__meta",
                          children: daysLabel(entry.days_left, t, locale)
                        }),
                        jsx20("span", {
                          className: "hs-row__amount",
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
      }),
      jsxs16("div", {
        className: "hs-columns",
        children: [
          jsxs16(Section, {
            hint: t("insightsHint"),
            title: t("insights"),
            children: [
              jsxs16("div", {
                style: { display: "flex", flexDirection: "column", gap: 6 },
                children: [
                  jsx20(Line, { label: t("perDay"), value: formatMoney(insights.per_day, base, locale) }),
                  jsx20(Line, { label: t("perMonth"), value: formatMoney(insights.per_month, base, locale) }),
                  jsx20(Line, {
                    label: t("perYear"),
                    value: formatMoney(yearly.total.value + yearly.one_off_total.value, base, locale)
                  }),
                  jsx20(Line, {
                    label: t("currencyShare"),
                    value: Object.entries(insights.currency_share || {}).sort((a, b) => b[1] - a[1]).map(([currency, share]) => `${currency} ${formatNumber(share, locale)}%`).join(" · ") || "—"
                  }),
                  jsx20(Line, {
                    label: t("paid"),
                    value: `${formatMoney(insights.paid_ahead ? insights.paid_ahead.total.value : 0, base, locale)} · ${t("statPlanned")}: ${formatMoney(insights.unpaid ? insights.unpaid.total.value : 0, base, locale)}`
                  })
                ]
              })
            ]
          }),
          data.frozen && data.frozen.count ? jsxs16(Section, {
            aside: jsx20("span", {
              className: "hs-note hs-num",
              children: `${t("perMonth")}: ${formatMoney(data.frozen.yearly.per_month, base, locale)} · ${t("perYear")}: ${formatMoney(data.frozen.yearly.total.value, base, locale)}`
            }),
            hint: t("frozenHint"),
            title: t("frozenPanel"),
            children: [
              jsx20("div", {
                className: "hs-list",
                children: data.frozen.entries.map(
                  (entry) => jsxs16(
                    "div",
                    {
                      className: "hs-row",
                      children: [
                        jsx20("span", { className: "hs-row__name", children: entry.name }),
                        entry.frozen_since ? jsx20("span", {
                          className: "hs-row__meta",
                          children: `${t("frozenSince")} ${entry.frozen_since}`
                        }) : null,
                        jsx20("span", {
                          className: "hs-row__meta hs-num",
                          children: entry.per_year ? formatMoney(entry.per_year, entry.currency, locale) : "—"
                        }),
                        jsx20("span", {
                          className: "hs-row__amount",
                          children: formatMoney(entry.base_year, base, locale)
                        }),
                        jsx20(FreezeButton, {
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
          }) : null
        ].filter(Boolean)
      }),
      priceChanges.length ? jsx20(Section, {
        hint: t("priceChangesHint"),
        title: t("priceChangesTitle"),
        children: jsx20("div", {
          className: "hs-list",
          children: priceChanges.slice(0, 8).map(
            (item) => jsxs16(
              "div",
              {
                className: "hs-row",
                children: [
                  jsx20("span", { className: "hs-row__name", children: item.name }),
                  jsx20("span", {
                    className: "hs-row__meta",
                    children: `${formatMoney(item.previous_amount, item.previous_currency, locale)} → ${formatMoney(item.amount, item.currency, locale)}`
                  }),
                  jsx20("span", {
                    className: "hs-row__meta",
                    children: item.changed_at ? formatDate(item.changed_at, locale) : "—"
                  })
                ]
              },
              `${item.id}-${item.changed_at}`
            )
          )
        })
      }) : null
    ].filter(Boolean)
  });
}

// desktop/src/pages/UpcomingView.js
import { Badge as Badge5, EmptyState as EmptyState3, SegmentedControl as SegmentedControl4, useValue as useValue7 } from "@hermes/plugin-sdk";
import { useMemo as useMemo3 } from "react";
import { jsx as jsx21, jsxs as jsxs17 } from "react/jsx-runtime";
function UpcomingView({ data, t, locale, busy, onTogglePaid }) {
  const horizon = useValue7($horizon);
  const groups = useMemo3(() => {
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
  return jsxs17("div", {
    style: { display: "flex", flexDirection: "column", gap: 24 },
    children: [
      jsxs17("div", {
        className: "hs-toolbar",
        children: [
          jsx21(SegmentedControl4, {
            onChange: (value) => $horizon.set(Number(value)),
            options: HORIZONS.map((days) => ({ id: String(days), label: `${days} ${t("daysShort")}` })),
            value: String(horizon)
          }),
          jsxs17("span", {
            className: "hs-note",
            children: [
              jsx21("span", {
                children: `${t("totalShort")}: ${formatMoney(total, base, locale)}`
              }),
              totalPaid ? jsx21("span", {
                children: ` · ${t("paid")}: ${formatMoney(totalPaid, base, locale)}`
              }) : null
            ].filter(Boolean)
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
        return jsx21(
          Section,
          {
            aside: jsx21("span", {
              className: "hs-note hs-num",
              children: `${currencyLine(byCurrency, locale)} · ${formatMoney(monthBase, base, locale)}`
            }),
            title: monthLabel(Number(key.slice(0, 4)), Number(key.slice(5, 7)), locale),
            children: jsx21("div", {
              className: "hs-list",
              children: items.map(
                (entry) => jsxs17(
                  "div",
                  {
                    className: "hs-row",
                    children: [
                      jsx21("span", { className: "hs-row__date", children: entry.next_charge }),
                      jsx21("span", {
                        className: "hs-row__days",
                        children: daysLabel(entry.days_left, t, locale)
                      }),
                      jsx21("span", { className: "hs-row__name", children: entry.name }),
                      entry.next_paid ? jsx21(Badge5, { variant: "success", size: "xs", children: t("paidBadge") }) : null,
                      jsx21("span", {
                        className: "hs-row__amount",
                        children: formatMoney(entry.amount, entry.currency, locale)
                      }),
                      jsx21("span", {
                        className: "hs-row__base hs-num",
                        children: entry.base_next ? `≈ ${formatMoney(entry.base_next, base, locale)}` : "—"
                      }),
                      entry.next_month ? jsx21(PaidButton, {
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
          },
          key
        );
      }) : jsx21(Section, {
        title: t("upcoming"),
        children: jsx21(EmptyState3, { description: t("emptyHorizonHint"), title: t("empty") })
      })
    ]
  });
}

// desktop/src/pages/YearView.js
import { RowButton, icons as icons6 } from "@hermes/plugin-sdk";
import { jsx as jsx22, jsxs as jsxs18 } from "react/jsx-runtime";
function YearView({ data, t, locale }) {
  const base = data.base_currency;
  const yearly = data.yearly;
  const history = data.history || [];
  const forecast = data.forecast || null;
  const openMonth = (label) => {
    $month.set(label);
    $tab.set("month");
  };
  return jsxs18("div", {
    style: { display: "flex", flexDirection: "column", gap: 24 },
    children: [
      jsxs18("div", {
        className: "hs-summary",
        children: [
          jsx22(Metric, {
            icon: icons6.RefreshCw,
            label: t("statYearRecurring"),
            sub: currencyLine(yearly.by_currency, locale),
            value: formatMoney(yearly.total.value, base, locale)
          }),
          jsx22(Metric, {
            icon: icons6.Send,
            label: t("statOneOff"),
            sub: currencyLine(yearly.one_off_by_currency, locale),
            value: formatMoney(yearly.one_off_total.value, base, locale)
          }),
          jsx22(Metric, {
            emphasis: true,
            icon: icons6.CreditCard,
            label: t("statYearAll"),
            sub: t("yearAllHint"),
            value: formatMoney(yearly.total_all, base, locale)
          }),
          forecast ? jsx22(Metric, {
            icon: icons6.BarChart3,
            label: t("forecastTitle"),
            sub: t("forecastAverage", {
              amount: formatMoney(forecast.average_month, base, locale)
            }),
            value: formatMoney(forecast.total?.value, base, locale)
          }) : null
        ].filter(Boolean)
      }),
      jsx22(Section, {
        hint: t("timelineHint"),
        title: t("timeline"),
        children: jsx22(MonthBars, {
          labels: { paid: t("paid"), planned: t("planned") },
          locale,
          onPick: openMonth,
          selected: null,
          timeline: data.timeline
        })
      }),
      jsx22(Section, {
        hint: t("monthTableHint"),
        title: t("monthTable"),
        children: jsx22("div", {
          className: "hs-table",
          children: [
            jsxs18("div", {
              className: "hs-table__head",
              role: "row",
              children: [
                jsx22("span", { className: "hs-table__cell hs-col--grow", children: t("monthCol") }),
                jsx22("span", { className: "hs-table__cell hs-col--count", children: t("countCol") }),
                jsx22("span", { className: "hs-table__cell hs-col--money", children: t("totalCol") }),
                jsx22("span", { className: "hs-table__cell hs-col--money", children: t("paidCol") }),
                jsx22("span", { className: "hs-table__cell hs-col--money", children: t("plannedCol") })
              ]
            }),
            ...data.timeline.map(
              (month) => jsxs18(
                RowButton,
                {
                  "aria-label": `${monthLabel(month.year, month.month, locale)}: ${formatMoney(month.total.value, base, locale)}`,
                  className: "hs-table__row",
                  onClick: () => openMonth(month.label),
                  children: [
                    jsx22("span", {
                      className: `hs-table__cell hs-col--grow${month.is_current ? " hs-table__cell--current" : ""}`,
                      children: monthLabel(month.year, month.month, locale)
                    }),
                    jsx22("span", {
                      className: "hs-table__cell hs-col--count hs-num",
                      children: month.charges.length
                    }),
                    jsx22("span", {
                      className: "hs-table__cell hs-col--money hs-num",
                      children: formatMoney(month.total.value, base, locale)
                    }),
                    jsx22("span", {
                      className: "hs-table__cell hs-col--money hs-num hs-tone-success",
                      children: month.paid_total.value ? formatMoney(month.paid_total.value, base, locale) : "—"
                    }),
                    jsx22("span", {
                      className: "hs-table__cell hs-col--money hs-num hs-row__meta",
                      children: formatMoney(month.unpaid_total.value, base, locale)
                    })
                  ]
                },
                month.label
              )
            )
          ]
        })
      }),
      history.length ? jsxs18(Section, {
        hint: t("historyHint"),
        title: t("historyTitle"),
        children: [
          jsx22(MonthBars, {
            labels: { paid: t("paid"), planned: t("planned") },
            locale,
            onPick: openMonth,
            selected: null,
            timeline: history
          }),
          jsx22("div", {
            className: "hs-table",
            children: [
              jsxs18("div", {
                className: "hs-table__head",
                role: "row",
                children: [
                  jsx22("span", { className: "hs-table__cell hs-col--grow", children: t("monthCol") }),
                  jsx22("span", { className: "hs-table__cell hs-col--count", children: t("countCol") }),
                  jsx22("span", { className: "hs-table__cell hs-col--money", children: t("totalCol") }),
                  jsx22("span", { className: "hs-table__cell hs-col--money", children: t("paidCol") }),
                  jsx22("span", { className: "hs-table__cell hs-col--money", children: t("plannedCol") })
                ]
              }),
              ...[...history].reverse().map(
                (month) => jsxs18(
                  RowButton,
                  {
                    "aria-label": `${monthLabel(month.year, month.month, locale)}: ${formatMoney(month.total.value, base, locale)}`,
                    className: "hs-table__row",
                    onClick: () => openMonth(month.label),
                    children: [
                      jsx22("span", {
                        className: "hs-table__cell hs-col--grow",
                        children: monthLabel(month.year, month.month, locale)
                      }),
                      jsx22("span", {
                        className: "hs-table__cell hs-col--count hs-num",
                        children: month.charges.length
                      }),
                      jsx22("span", {
                        className: "hs-table__cell hs-col--money hs-num",
                        children: formatMoney(month.total.value, base, locale)
                      }),
                      jsx22("span", {
                        className: "hs-table__cell hs-col--money hs-num hs-tone-success",
                        children: month.paid_total.value ? formatMoney(month.paid_total.value, base, locale) : "—"
                      }),
                      jsx22("span", {
                        className: "hs-table__cell hs-col--money hs-num hs-row__meta",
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
      }) : null
    ]
  });
}

// desktop/src/pages/App.js
var SETTINGS_PATH = "/settings?tab=plugins&plugin=hermes-subscriptions";
var CALENDARS_PATH = `${SETTINGS_PATH}&ppage=calendars`;
function CalendarTabIcon({ size = 13 }) {
  return jsx23(Codicon, { name: "calendar", size });
}
var TAB_ICONS = {
  Calendar: CalendarTabIcon,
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
  const configQuery = useQuery5({
    queryKey: [ID, "config"],
    queryFn: () => api.config(),
    staleTime: 6e4
  });
  const overviewQuery = useQuery5({
    queryKey: [ID, "overview", horizon],
    queryFn: () => api.overview({ days: horizon, months: 12, history: 12 }),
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
      api.sync().then(() => refreshAll()).catch((err) => toastError(host5, t, err));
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
      `${t("pageTitle")} · ${data.today}`,
      `${monthLabel(month.year, month.month, locale)}: ${currencyLine(month.by_currency, locale)}`,
      `${t("statPaidAhead")}: ${formatMoney(month.paid.total.value, base, locale)} · ${t("statRemaining")}: ${formatMoney(month.remaining.total.value, base, locale)}`,
      `${t("statYearAll")}: ${formatMoney(data.yearly.total_all, base, locale)}`,
      "",
      `${t("upcoming")}:`,
      ...(data.upcoming || []).slice(0, 8).map(
        (entry) => `  ${entry.next_charge} · ${entry.name} · ${formatMoney(entry.amount, entry.currency, locale)}`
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
  if (overviewQuery.isPending && !data) return jsx23(PageSkeleton, { t });
  if (overviewQuery.error) {
    return jsx23(ErrorView, {
      error: overviewQuery.error,
      onRetry: () => overviewQuery.refetch?.(),
      t
    });
  }
  if (!data) return null;
  const views = {
    all: AllView,
    calendar: CalendarView,
    month: MonthView,
    overview: OverviewView,
    upcoming: UpcomingView,
    year: YearView
  };
  const View = views[tab] || OverviewView;
  const showWelcome = (data.entries || []).length === 0 && !editing;
  return jsxs19("div", {
    className: "hs-page",
    dir: isRtlLocale(locale) ? "rtl" : "ltr",
    children: [
      jsx23(PageHeader, {
        children: jsxs19("header", {
          className: "hs-header",
          children: [
            jsx23("img", {
              alt: "",
              className: "hs-header__icon",
              height: 20,
              src: plugin_icon_default,
              width: 20
            }),
            jsx23("h1", { className: "hs-header__title", children: t("pageTitle") }),
            jsx23(Badge6, {
              className: "hs-header__count hs-num",
              variant: "muted",
              children: data.entries.length
            }),
            jsx23("span", {
              className: "hs-note hs-header__meta",
              children: `${t("updated")} ${data.generated_at.replace("T", " ")}`
            }),
            jsxs19("div", {
              className: "hs-header__actions",
              children: [
                jsx23(Tip5, {
                  label: t("google_status"),
                  children: jsxs19(Button14, {
                    "aria-label": t("google_status"),
                    className: "hs-header__action",
                    onClick: () => host5.navigate(CALENDARS_PATH),
                    size: "sm",
                    variant: "secondary",
                    children: [
                      jsx23(icons7.Cloud, { size: 13 }),
                      jsx23("span", { className: "hs-btn-label", children: t("google_status") })
                    ]
                  })
                }),
                jsx23(Tip5, {
                  label: t("palette.settings"),
                  children: jsx23(Button14, {
                    "aria-label": t("palette.settings"),
                    className: "hs-header__action",
                    onClick: () => host5.navigate(SETTINGS_PATH),
                    size: "icon-xs",
                    variant: "ghost",
                    children: jsx23(icons7.Settings, { size: 13 })
                  })
                }),
                google?.connected ? jsx23(Tip5, {
                  label: t("sync"),
                  children: jsxs19(Button14, {
                    "aria-label": t("sync"),
                    className: "hs-header__action",
                    disabled: busy === "sync",
                    onClick: () => void doSync(),
                    size: "sm",
                    variant: "secondary",
                    children: [
                      jsx23(icons7.RefreshCw, {
                        className: busy === "sync" ? "animate-spin" : "",
                        size: 13
                      }),
                      jsx23("span", { className: "hs-btn-label", children: t("sync") })
                    ]
                  })
                }) : null,
                conflictCount ? jsx23(Tip5, {
                  label: t("conflictsTitle"),
                  children: jsxs19(Button14, {
                    "aria-label": `${t("conflictsTitle")}: ${conflictCount}`,
                    className: "hs-header__action",
                    onClick: () => $conflictOpen.set(true),
                    size: "sm",
                    variant: "secondary",
                    children: [
                      jsx23(icons7.AlertTriangle, { size: 13 }),
                      jsx23("span", { children: conflictCount })
                    ]
                  })
                }) : null,
                jsxs19(DropdownMenu, {
                  children: [
                    jsx23(DropdownMenuTrigger, {
                      asChild: true,
                      children: jsx23(Button14, {
                        "aria-label": t("moreActions"),
                        className: "hs-header__action",
                        size: "icon-xs",
                        variant: "ghost",
                        children: jsx23(icons7.MoreHorizontal, { size: 13 })
                      })
                    }),
                    jsxs19(DropdownMenuContent, {
                      align: "end",
                      children: [
                        jsxs19(DropdownMenuItem, {
                          onSelect: () => void refreshAll(),
                          children: [
                            jsx23(icons7.RefreshCw, { size: 12 }),
                            jsx23("span", { children: t("refresh") })
                          ]
                        }),
                        jsxs19(DropdownMenuItem, {
                          onSelect: () => void copySummary(),
                          children: [
                            jsx23(icons7.Copy, { size: 12 }),
                            jsx23("span", { children: copied ? t("copied") : t("copySummary") })
                          ]
                        })
                      ]
                    })
                  ]
                }),
                jsx23(Tip5, {
                  label: t("add"),
                  children: jsxs19(Button14, {
                    "aria-label": t("add"),
                    className: "hs-header__action",
                    onClick: () => $editing.set({}),
                    size: "sm",
                    children: [
                      jsx23(icons7.Plus, { size: 13 }),
                      jsx23("span", { className: "hs-btn-label", children: t("add") })
                    ]
                  })
                })
              ].filter(Boolean)
            })
          ]
        })
      }),
      jsx23("div", {
        className: "hs-tabs-bar",
        children: jsx23(Tabs, {
          onValueChange: (value) => $tab.set(value),
          value: tab,
          children: jsx23(TabsList, {
            className: "hs-tabs-list",
            children: TABS.map((item) => {
              const Icon = TAB_ICONS[item.icon] || icons7.CreditCard;
              return jsxs19(
                TabsTrigger,
                {
                  className: "hs-tabs-trigger",
                  value: item.id,
                  children: [jsx23(Icon, { size: 13 }), jsx23("span", { children: t(item.labelKey) })]
                },
                item.id
              );
            })
          })
        })
      }),
      jsx23(Separator, {}),
      jsx23(ScrollArea, {
        style: { flex: 1, minHeight: 0 },
        children: jsxs19("div", {
          className: "hs-body",
          children: [
            data.rates && data.convert !== false ? jsx23("div", {
              className: "hs-note",
              children: data.rates.error ? errorText(t, {
                code: "fx_unavailable",
                params: { reason: data.rates.error }
              }) : t("chat.rate_line", {
                date: data.rates.date || "—",
                base: data.rates.base || data.base_currency,
                source: data.rates.source || ""
              })
            }) : null,
            data.convert !== false && (data.month?.total && data.month.total.complete === false || data.yearly?.total && data.yearly.total.complete === false) ? jsx23("div", { className: "hs-note", children: t("ratesIncomplete") }) : null,
            (data.warnings || []).length ? jsx23("div", {
              className: "hs-stack hs-stack--sm",
              children: data.warnings.map(
                (warning) => jsx23(
                  Notice,
                  {
                    tone: "warn",
                    icon: icons7.AlertTriangle,
                    children: (() => {
                      const key = `warnings.${warning.code}`;
                      const text = t(key, warning.params || {});
                      return text !== key ? text : t(`errors.${warning.code}`, warning.params || {});
                    })()
                  },
                  `${warning.code}-${JSON.stringify(warning.params || {})}`
                )
              )
            }) : null,
            showWelcome ? jsxs19(Section, {
              title: t("welcomeTitle"),
              children: [
                jsx23("p", { className: "hs-note", children: t("welcomeBody") }),
                jsxs19("div", {
                  style: { display: "flex", gap: 8, flexWrap: "wrap" },
                  children: [
                    jsxs19(Button14, {
                      onClick: () => $editing.set({}),
                      size: "sm",
                      children: [jsx23(icons7.Plus, { size: 13 }), jsx23("span", { children: t("add") })]
                    }),
                    google?.connected ? jsx23(Button14, {
                      onClick: () => $importOpen.set(true),
                      size: "sm",
                      variant: "secondary",
                      children: t("importOpen")
                    }) : null
                  ].filter(Boolean)
                })
              ]
            }) : null,
            jsx23(ErrorBoundary, {
              t,
              children: jsx23(View, {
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
      jsx23(SubscriptionEditor, {
        entry: editing,
        locale,
        onClose: () => $editing.set(null),
        open: !!editing,
        t
      }),
      jsx23(ConfirmDelete, {
        entry: removing,
        onClose: () => $removing.set(null),
        open: !!removing,
        t
      }),
      jsx23(ConflictDialog, { t }),
      jsx23(ImportDialog, { t }),
      jsx23(SyncDialog, { t })
    ]
  });
}

// desktop/src/pages/SettingsPage.js
import {
  Tabs as Tabs2,
  TabsList as TabsList2,
  TabsTrigger as TabsTrigger2,
  queryClient as queryClient14,
  useI18n as useI18n3,
  usePluginI18n as usePluginI18n2,
  useQuery as useQuery13
} from "@hermes/plugin-sdk";
import { useCallback as useCallback2, useEffect as useEffect9, useRef as useRef3, useState as useState12 } from "react";
import { jsx as jsx34, jsxs as jsxs30 } from "react/jsx-runtime";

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
var SETTINGS_SECTIONS = ["general", "budgets", "notifications", "calendars", "data", "about"];

// desktop/src/pages/settings/AboutSection.js
import { Button as Button15, ListRow, host as host6, useQuery as useQuery6 } from "@hermes/plugin-sdk";
import { jsx as jsx24, jsxs as jsxs20 } from "react/jsx-runtime";
var REPO = "https://github.com/NemoKing1210/hermes-subscriptions";
function AboutSection({ t }) {
  const api = getApi();
  const diagnostics = useQuery6({
    queryKey: [ID, "diagnostics"],
    queryFn: () => api.diagnostics(),
    staleTime: 3e4
  });
  return jsxs20(Section, {
    children: [
      jsx24(ListRow, {
        title: t("about_version"),
        description: diagnostics.data?.version || "—"
      }),
      jsx24(ListRow, {
        title: t("about_repository"),
        description: REPO,
        action: jsx24(Button15, {
          onClick: () => host6.openExternal?.(REPO),
          size: "xs",
          variant: "secondary",
          children: t("about_openRepository")
        })
      }),
      jsx24(ListRow, { title: t("about_license"), description: "MIT" }),
      jsx24(ListRow, {
        title: t("about_outbound"),
        description: t("about_outboundHosts")
      }),
      jsx24(ListRow, {
        title: t("about_dataPath"),
        description: diagnostics.data?.data_dir || "—"
      }),
      jsxs20("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx24("div", { className: "hs-note", children: t("about_diagnosticsHint") }),
          diagnostics.error ? jsx24("p", {
            className: "hs-error",
            role: "alert",
            children: errorText(t, diagnostics.error)
          }) : null,
          jsx24("pre", {
            className: "hs-pre",
            children: diagnostics.data ? JSON.stringify(diagnostics.data, null, 2) : diagnostics.error ? "—" : t("appLoading")
          })
        ].filter(Boolean)
      })
    ]
  });
}

// desktop/src/pages/settings/BudgetsSection.js
import { Input as Input3, ListRow as ListRow2, Textarea as Textarea2 } from "@hermes/plugin-sdk";
import { jsx as jsx25, jsxs as jsxs21 } from "react/jsx-runtime";
function parseCategories(text) {
  const result = {};
  for (const line of String(text || "").split(/\n+/)) {
    const entry = line.trim();
    if (!entry) continue;
    const index = entry.lastIndexOf("=");
    if (index <= 0) continue;
    const name = entry.slice(0, index).trim();
    const value = Number(
      entry.slice(index + 1).trim().replace(",", ".")
    );
    if (name && Number.isFinite(value) && value > 0) result[name] = Math.round(value * 100) / 100;
  }
  return result;
}
function categoriesText(categories) {
  return Object.entries(categories || {}).map(([name, value]) => `${name}=${value}`).join("\n");
}
function BudgetsSection({ config, save, t }) {
  const budgets = config?.budgets ?? {};
  const patch = (values) => save({ budgets: { ...budgets, ...values } });
  const commitLimit = (key, raw) => {
    const text = String(raw ?? "").trim().replace(",", ".");
    if (!text) {
      patch({ [key]: 0 });
      return;
    }
    const value = Number(text);
    if (!Number.isFinite(value) || value < 0) return;
    patch({ [key]: Math.round(value * 100) / 100 });
  };
  const monthly = budgets.monthly ? String(budgets.monthly) : "";
  const yearly = budgets.yearly ? String(budgets.yearly) : "";
  const categories = categoriesText(budgets.categories);
  return jsxs21("div", {
    className: "hs-settings-section",
    children: [
      jsx25(ListRow2, {
        title: t("settings_monthlyBudget"),
        description: t("settings_monthlyBudgetHint"),
        action: jsx25(Input3, {
          className: "hs-input--num",
          defaultValue: monthly,
          key: `monthly-${monthly}`,
          min: 0,
          onBlur: (event) => commitLimit("monthly", event.target.value),
          type: "number"
        })
      }),
      jsx25(ListRow2, {
        title: t("settings_yearlyBudget"),
        description: t("settings_monthlyBudgetHint"),
        action: jsx25(Input3, {
          className: "hs-input--num",
          defaultValue: yearly,
          key: `yearly-${yearly}`,
          min: 0,
          onBlur: (event) => commitLimit("yearly", event.target.value),
          type: "number"
        })
      }),
      jsx25(ListRow2, {
        title: t("settings_categoryBudgets"),
        description: t("settings_categoryBudgetsHint"),
        action: jsx25(Textarea2, {
          defaultValue: categories,
          key: `categories-${categories}`,
          onBlur: (event) => patch({ categories: parseCategories(event.target.value) }),
          placeholder: "Entertainment=50",
          style: { minHeight: 90, width: 260 }
        })
      })
    ]
  });
}

// desktop/src/pages/settings/CalendarsSection.js
import {
  Badge as Badge9,
  Button as Button18,
  ConfirmDialog as ConfirmDialog4,
  ListRow as ListRow6,
  Switch as Switch3,
  host as host9,
  queryClient as queryClient11,
  useQuery as useQuery10
} from "@hermes/plugin-sdk";
import { useState as useState9 } from "react";
import { jsx as jsx30, jsxs as jsxs26 } from "react/jsx-runtime";

// desktop/src/components/settings/CalendarPicker.js
import { Badge as Badge7, Button as Button16, Input as Input4, ListRow as ListRow3, queryClient as queryClient8, useQuery as useQuery7 } from "@hermes/plugin-sdk";
import { useState as useState7 } from "react";
import { jsx as jsx26, jsxs as jsxs22 } from "react/jsx-runtime";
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
      if (body.action === "create") setSummary("");
      return true;
    } catch (err) {
      setError(errorText(t, err));
      return false;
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
  };
  const items = calendars.data?.items || [];
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return jsxs22(Section, {
    hint: current ? `${current.summary} · ${current.id}` : t("calendar_none"),
    title: t("calendar_title"),
    children: [
      calendars.error ? jsx26("p", {
        className: "hs-error",
        role: "alert",
        children: errorText(t, calendars.error)
      }) : null,
      jsx26("div", {
        className: "hs-settings-section",
        children: items.map(
          (item) => jsx26(
            ListRow3,
            {
              title: item.summary,
              description: `${item.timeZone || "UTC"} · ${item.accessRole || ""}`,
              action: item.id === current?.id ? jsx26(Badge7, { variant: "success", children: t("calendar_selected") }) : jsx26(Button16, {
                disabled: !status.data?.connected && !status.data?.auth?.has_token,
                onClick: () => select2(item.id),
                size: "xs",
                variant: "secondary",
                children: t("calendar_select")
              })
            },
            item.id
          )
        )
      }),
      pending ? jsx26(Notice, {
        tone: "info",
        children: jsxs22("div", {
          className: "hs-stack hs-stack--sm",
          children: [
            jsx26("span", { children: t("calendar_switchPrompt") }),
            jsxs22("div", {
              style: { display: "flex", gap: 8, flexWrap: "wrap" },
              children: [
                jsx26(Button16, {
                  onClick: () => {
                    if (pending.action === "create") {
                      void apply({ ...pending, switchMode: "move" });
                    } else {
                      void apply({ action: "select", calendarId: pending.id, switchMode: "move" });
                    }
                  },
                  size: "xs",
                  variant: "secondary",
                  children: t("calendar_switchMove")
                }),
                jsx26(Button16, {
                  onClick: () => {
                    if (pending.action === "create") {
                      void apply({ ...pending, switchMode: "leave" });
                    } else {
                      void apply({ action: "select", calendarId: pending.id, switchMode: "leave" });
                    }
                  },
                  size: "xs",
                  variant: "ghost",
                  children: t("calendar_switchLeave")
                }),
                jsx26(Button16, {
                  onClick: () => setPending(null),
                  size: "xs",
                  variant: "ghost",
                  children: t("cancel")
                })
              ]
            })
          ]
        })
      }) : null,
      jsx26(ListRow3, {
        title: t("calendar_create"),
        description: t("calendar_createHint", { timeZone }),
        action: jsxs22("div", {
          style: { display: "flex", gap: 8, flexWrap: "wrap" },
          children: [
            jsx26(Input4, {
              onChange: (event) => setSummary(event.target.value),
              placeholder: t("calendar_createPlaceholder"),
              value: summary
            }),
            jsx26(Button16, {
              disabled: !summary.trim(),
              onClick: create,
              size: "xs",
              children: t("create")
            })
          ]
        })
      }),
      error ? jsx26("p", { className: "hs-error", children: error }) : null
    ].filter(Boolean)
  });
}

// desktop/src/components/settings/GoogleWizard.js
import { Badge as Badge8, Button as Button17, Input as Input5, ListRow as ListRow4, Textarea as Textarea3, host as host7, queryClient as queryClient9, useQuery as useQuery8 } from "@hermes/plugin-sdk";
import { useEffect as useEffect7, useState as useState8 } from "react";
import { jsx as jsx27, jsxs as jsxs23 } from "react/jsx-runtime";
var GOOGLE_LINKS = {
  credentials: "https://console.cloud.google.com/apis/credentials",
  audience: "https://console.cloud.google.com/auth/audience",
  library: "https://console.cloud.google.com/apis/library/calendar-json.googleapis.com",
  docs: "https://developers.google.com/identity/protocols/oauth2/native-app"
};
function stateTone(state) {
  if (state === "ready") return "success";
  if (state === "error") return "destructive";
  if (state === "expired" || state === "needs_auth") return "warn";
  return "muted";
}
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
      setMessage(errorText(t, err));
      return null;
    } finally {
      setBusy("");
    }
  };
  useEffect7(() => {
    if (authState !== "pending") return void 0;
    const handleState = (state2) => {
      setAuthState(state2.state);
      if (state2.state === "done") {
        setMessage("");
        void refresh();
      } else if (state2.state === "error") {
        setMessage(
          errorText(t, {
            code: state2.error || "google_auth_failed",
            params: state2.reason ? { reason: state2.reason } : {}
          })
        );
      }
    };
    const poll = () => void api.googleAuthStatus().then(handleState).catch((err) => setMessage(errorText(t, err)));
    if (ctx?.setInterval) {
      const dispose = ctx.setInterval(poll, 1500);
      return () => dispose?.();
    }
    const timer = setInterval(poll, 1500);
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
    if (state2.state === "error") {
      setMessage(
        errorText(t, {
          code: state2.error || "google_auth_failed",
          params: state2.reason ? { reason: state2.reason } : {}
        })
      );
    }
    return state2;
  });
  const cancelAuth = async () => {
    await run("cancel", () => api.googleAuthCancel());
    setAuthState("idle");
  };
  const data = status.data;
  const auth = data?.auth || {};
  const state = data?.state || "not_configured";
  return jsxs23(Section, {
    hint: t("google_statusHint"),
    meta: jsx27(Badge8, { variant: stateTone(state), children: t(`googleState_${state}`) }),
    title: t("google_status"),
    children: [
      jsxs23("div", {
        className: "hs-settings-section",
        children: [
          jsx27(ListRow4, {
            title: t("google_client"),
            description: auth.has_client ? t("google_clientReady") : t("google_clientMissing")
          }),
          jsx27(ListRow4, {
            title: t("google_token"),
            description: auth.has_token ? t("google_tokenReady") : t("google_tokenMissing")
          }),
          auth.client_id ? jsx27(ListRow4, { title: t("google_clientId"), description: auth.client_id }) : null,
          auth.scopes?.length ? jsx27(ListRow4, { title: t("google_scopes"), description: auth.scopes.join(", ") }) : null
        ].filter(Boolean)
      }),
      jsxs23("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx27("div", { className: "hs-note", children: t("google_links") }),
          jsxs23("div", {
            style: { display: "flex", flexWrap: "wrap", gap: 8 },
            children: [
              jsx27(Button17, {
                onClick: () => openExternal(GOOGLE_LINKS.credentials),
                size: "xs",
                variant: "secondary",
                children: t("google_openCredentials")
              }),
              jsx27(Button17, {
                onClick: () => openExternal(GOOGLE_LINKS.audience),
                size: "xs",
                variant: "ghost",
                children: t("google_openAudience")
              }),
              jsx27(Button17, {
                onClick: () => openExternal(GOOGLE_LINKS.library),
                size: "xs",
                variant: "ghost",
                children: t("google_openLibrary")
              }),
              jsx27(Button17, {
                onClick: () => openExternal(GOOGLE_LINKS.docs),
                size: "xs",
                variant: "ghost",
                children: t("google_openDocs")
              })
            ]
          })
        ]
      }),
      jsxs23("div", {
        className: "hs-step",
        children: [
          jsx27("div", { className: "hs-step__title", children: t("google_stepClient") }),
          jsx27(Textarea3, {
            onChange: (event) => setClientJson(event.target.value),
            placeholder: t("google_clientPlaceholder"),
            style: { fontFamily: "var(--font-mono)", fontSize: "0.75rem", minHeight: 70 },
            value: clientJson
          }),
          jsx27(Button17, {
            disabled: busy === "client" || !clientJson.trim(),
            onClick: () => void saveClient(),
            size: "xs",
            variant: "secondary",
            children: t("google_saveClient")
          })
        ]
      }),
      jsxs23("div", {
        className: "hs-step",
        children: [
          jsx27("div", { className: "hs-step__title", children: t("google_stepToken") }),
          jsx27(Textarea3, {
            onChange: (event) => setTokenJson(event.target.value),
            placeholder: t("google_tokenPlaceholder"),
            style: { fontFamily: "var(--font-mono)", fontSize: "0.75rem", minHeight: 70 },
            value: tokenJson
          }),
          jsx27(Button17, {
            disabled: busy === "token" || !tokenJson.trim(),
            onClick: () => void saveToken(),
            size: "xs",
            variant: "secondary",
            children: t("google_saveToken")
          })
        ]
      }),
      jsxs23("div", {
        className: "hs-step",
        children: [
          jsx27("div", { className: "hs-step__title", children: t("google_stepAuth") }),
          jsxs23("div", {
            style: { display: "flex", flexWrap: "wrap", gap: 8 },
            children: [
              jsx27(Button17, {
                disabled: busy === "start" || !auth.has_client,
                onClick: () => void startAuth(),
                size: "xs",
                children: t("google_startAuth")
              }),
              authUrl ? jsx27(Button17, {
                onClick: () => openExternal(authUrl),
                size: "xs",
                variant: "secondary",
                children: t("google_openAuth")
              }) : null,
              authState === "pending" ? jsx27(Button17, {
                onClick: () => void cancelAuth(),
                size: "xs",
                variant: "ghost",
                children: t("google_cancelAuth")
              }) : null
            ].filter(Boolean)
          }),
          authState === "pending" ? jsx27("div", { className: "hs-note", role: "status", children: t("google_authPending") }) : null,
          authState === "done" ? jsx27("div", {
            className: "hs-note hs-tone-success",
            children: t("google_authDone")
          }) : null,
          jsxs23("div", {
            style: { display: "flex", gap: 8, flexWrap: "wrap" },
            children: [
              jsx27(Input5, {
                onChange: (event) => setCode(event.target.value),
                placeholder: t("google_codePlaceholder"),
                value: code
              }),
              jsx27(Button17, {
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
      status.error ? jsx27("p", { className: "hs-error", role: "alert", children: errorText(t, status.error) }) : null,
      auth.error ? jsx27("p", {
        className: "hs-error",
        role: "alert",
        children: errorText(t, { code: auth.error })
      }) : null,
      message ? jsx27("p", { className: "hs-error", role: "alert", children: message }) : null
    ].filter(Boolean)
  });
}

// desktop/src/components/settings/PolicyControls.js
import { ListRow as ListRow5, ToggleRow, host as host8, queryClient as queryClient10, useQuery as useQuery9 } from "@hermes/plugin-sdk";
import { jsx as jsx29, jsxs as jsxs25 } from "react/jsx-runtime";

// desktop/src/pages/settings/controls.js
import { Input as Input6, Select as Select5, SelectContent as SelectContent5, SelectItem as SelectItem5, SelectTrigger as SelectTrigger5, SelectValue as SelectValue5 } from "@hermes/plugin-sdk";
import { jsx as jsx28, jsxs as jsxs24 } from "react/jsx-runtime";
function select(value, options, onChange) {
  return jsxs24(Select5, {
    value,
    onValueChange: onChange,
    children: [
      jsx28(SelectTrigger5, { className: "hs-select-trigger", children: jsx28(SelectValue5, {}) }),
      jsx28(SelectContent5, {
        children: options.map(([id, label]) => jsx28(SelectItem5, { value: id, children: label }, id))
      })
    ]
  });
}
function numberInput({ value, min, max, onChange }) {
  return jsx28(Input6, {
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
  return jsx29(Section, {
    children: jsxs25("div", {
      className: "hs-settings-section",
      children: [
        jsx29(ListRow5, {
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
        jsx29(ToggleRow, {
          checked: policies.syncOnChange !== false,
          description: t("policy_syncOnChangeHint"),
          label: t("policy_syncOnChange"),
          onChange: (value) => void save({ syncOnChange: !!value })
        }),
        jsx29(ListRow5, {
          title: t("policy_autoSync"),
          action: select(
            policies.autoSync || "off",
            AUTO_SYNC.map((id) => [id, t(`autoSync_${id}`)]),
            (value) => void save({ autoSync: value })
          )
        }),
        jsx29(ListRow5, {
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
    })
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
      const result = await api.disconnectGoogle({ confirm: true, removeEvents, revoke });
      setDisconnectOpen(false);
      if (result?.warning) {
        setError(errorText(t, { code: result.warning }));
      }
      host9.notify({ kind: "info", message: t("google_disconnected") });
      await queryClient11.invalidateQueries?.({ queryKey: [ID] });
    } catch (err) {
      setError(errorText(t, err));
    }
  };
  return jsxs26("div", {
    className: "hs-stack",
    style: { gap: 24 },
    children: [
      status.error ? jsx30("p", {
        className: "hs-error",
        role: "alert",
        children: errorText(t, status.error)
      }) : null,
      jsx30(Section, {
        aside: jsxs26("div", {
          className: "hs-toolbar",
          children: [
            data?.connected ? jsx30(Button18, {
              onClick: () => void startSync(),
              size: "xs",
              variant: "secondary",
              children: t("sync")
            }) : null,
            data?.connected ? jsx30(Button18, {
              onClick: () => $importOpen.set(true),
              size: "xs",
              variant: "secondary",
              children: t("importOpen")
            }) : null,
            data?.conflicts_count ? jsxs26(Button18, {
              onClick: () => $conflictOpen.set(true),
              size: "xs",
              variant: "secondary",
              children: [
                jsx30("span", { children: t("conflictsTitle") }),
                jsx30("span", { children: data.conflicts_count })
              ]
            }) : null
          ].filter(Boolean)
        }),
        meta: jsx30(Badge9, {
          variant: data?.connected ? "success" : "muted",
          children: data?.connected ? t("google_connected") : t("google_disconnectedState")
        }),
        title: t("google_title"),
        children: jsxs26("div", {
          className: "hs-settings-section",
          children: [
            jsx30(ListRow6, {
              title: t("google_lastSync"),
              description: data?.last_sync?.at ? `${data.last_sync.at} · ${data.last_sync.status || ""}` : t("google_neverSynced")
            }),
            data?.needs_import_review ? jsx30(ListRow6, {
              title: t("google_importGate"),
              description: t("google_importGateHint"),
              action: jsx30(Button18, {
                onClick: () => $importOpen.set(true),
                size: "xs",
                children: t("importOpen")
              })
            }) : null
          ].filter(Boolean)
        })
      }),
      jsx30(GoogleWizard, { ctx, t }),
      data?.auth?.has_token ? jsx30(CalendarPicker, { t }) : null,
      data?.auth?.has_token ? jsx30(PolicyControls, { t }) : null,
      data?.auth?.has_token ? jsxs26(Section, {
        className: "hs-danger-section",
        title: t("google_disconnectTitle"),
        children: [
          jsx30("p", { className: "hs-note", children: t("google_disconnectHint") }),
          jsx30(Button18, {
            onClick: () => setDisconnectOpen(true),
            size: "xs",
            variant: "destructive",
            children: t("google_disconnect")
          })
        ]
      }) : null,
      error ? jsx30("p", { className: "hs-error", role: "alert", children: error }) : null,
      jsx30(ConfirmDialog4, {
        confirmLabel: t("google_disconnect"),
        description: t("google_disconnectConfirm"),
        destructive: true,
        onClose: () => setDisconnectOpen(false),
        onConfirm: disconnect,
        open: disconnectOpen,
        title: t("google_disconnectTitle"),
        children: jsxs26("div", {
          className: "hs-stack hs-stack--sm",
          children: [
            jsxs26("div", {
              className: "hs-row",
              children: [
                jsx30(Switch3, {
                  "aria-label": t("google_disconnectRemoveEvents"),
                  checked: removeEvents,
                  onCheckedChange: (value) => setRemoveEvents(!!value),
                  size: "xs"
                }),
                jsx30("span", { className: "hs-note", children: t("google_disconnectRemoveEvents") })
              ]
            }),
            jsxs26("div", {
              className: "hs-row",
              children: [
                jsx30(Switch3, {
                  "aria-label": t("google_disconnectRevoke"),
                  checked: revoke,
                  onCheckedChange: (value) => setRevoke(!!value),
                  size: "xs"
                }),
                jsx30("span", { className: "hs-note", children: t("google_disconnectRevoke") })
              ]
            })
          ]
        })
      })
    ].filter(Boolean)
  });
}

// desktop/src/pages/settings/DataSection.js
import { Button as Button19, ListRow as ListRow7, SegmentedControl as SegmentedControl5, host as host10, queryClient as queryClient12, useQuery as useQuery11 } from "@hermes/plugin-sdk";
import { useRef as useRef2, useState as useState10 } from "react";
import { jsx as jsx31, jsxs as jsxs27 } from "react/jsx-runtime";
function DataSection({ t, locale = "en" }) {
  const api = getApi();
  const diagnostics = useQuery11({
    queryKey: [ID, "diagnostics"],
    queryFn: () => api.diagnostics(),
    staleTime: 3e4
  });
  const backups = useQuery11({
    queryKey: [ID, "backups"],
    queryFn: () => api.listBackups(),
    staleTime: 1e4
  });
  const trash = useQuery11({
    queryKey: [ID, "trash"],
    queryFn: () => api.trash(),
    staleTime: 1e4
  });
  const fileRef = useRef2(null);
  const [mode, setMode] = useState10("merge");
  const [importText, setImportText] = useState10("");
  const [importFormat, setImportFormat] = useState10("json");
  const [preview, setPreview] = useState10(null);
  const [importError, setImportError] = useState10("");
  const [busy, setBusy] = useState10("");
  const refresh = async () => {
    await queryClient12.invalidateQueries?.({ queryKey: [ID] });
  };
  const clearRates = async () => {
    try {
      await api.clearCache("rates");
      host10.notify({ kind: "info", message: t("settings_ratesCleared") });
      await refresh();
    } catch (err) {
      host10.notify({ kind: "error", message: errorText(t, err) });
    }
  };
  const runPreview = async (text, nextMode, format2) => {
    setBusy("preview");
    setImportError("");
    setPreview(null);
    try {
      const result = await api.importData({ data: text, mode: nextMode, preview: true, format: format2 });
      setPreview(result);
    } catch (err) {
      setImportError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  const onFile = async (event) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const isCsv = /\.csv$/i.test(file.name || "");
    const format2 = isCsv ? "csv" : "json";
    try {
      const text = await file.text();
      setImportText(text);
      setImportFormat(format2);
      await runPreview(text, mode, format2);
    } catch (err) {
      setImportError(errorText(t, err));
    }
  };
  const changeMode = (value) => {
    setMode(value);
    if (importText) void runPreview(importText, value, importFormat);
    else setPreview(null);
  };
  const cancelImport = () => {
    setPreview(null);
    setImportText("");
    setImportError("");
  };
  const applyImport = async () => {
    if (!importText) return;
    setBusy("apply");
    setImportError("");
    try {
      const result = await api.importData({
        data: importText,
        mode,
        preview: false,
        format: importFormat
      });
      setPreview(result);
      if (result.applied) {
        host10.notify({ kind: "info", message: t("settings_importDone") });
        await refresh();
      }
    } catch (err) {
      setImportError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  const restoreBackup = async (name) => {
    setBusy("backup-restore");
    try {
      await api.restoreBackup(name);
      host10.notify({ kind: "info", message: t("settings_restoredDone") });
      await refresh();
    } catch (err) {
      host10.notify({ kind: "error", message: errorText(t, err) });
    } finally {
      setBusy("");
    }
  };
  const deleteBackup = async (name) => {
    setBusy("backup-delete");
    try {
      await api.deleteBackup(name);
      await refresh();
    } catch (err) {
      host10.notify({ kind: "error", message: errorText(t, err) });
    } finally {
      setBusy("");
    }
  };
  const restoreTrash = async (trashId) => {
    setBusy("trash-restore");
    try {
      await api.restoreTrash(trashId);
      host10.notify({ kind: "info", message: t("settings_restoredDone") });
      await refresh();
    } catch (err) {
      host10.notify({ kind: "error", message: errorText(t, err) });
    } finally {
      setBusy("");
    }
  };
  const deleteTrash = async (trashId) => {
    setBusy("trash-delete");
    try {
      await api.deleteTrash(trashId);
      await refresh();
    } catch (err) {
      host10.notify({ kind: "error", message: errorText(t, err) });
    } finally {
      setBusy("");
    }
  };
  const paths = diagnostics.data?.paths || {};
  const importErrors = preview?.errors || [];
  const readyCount = (preview?.changes || []).length;
  const backupItems = backups.data?.items || [];
  const trashItems = trash.data?.items || [];
  return jsxs27(Section, {
    children: [
      jsx31(ListRow7, {
        title: t("settings_export"),
        description: t("settings_exportHint"),
        action: jsxs27("div", {
          style: { display: "flex", gap: 8, flexWrap: "wrap" },
          children: [
            jsx31(Button19, {
              onClick: () => window.open(api.exportUrl("json"), "_blank", "noopener,noreferrer"),
              size: "xs",
              variant: "secondary",
              children: "JSON"
            }),
            jsx31(Button19, {
              onClick: () => window.open(api.exportUrl("csv"), "_blank", "noopener,noreferrer"),
              size: "xs",
              variant: "secondary",
              children: "CSV"
            }),
            jsx31(Button19, {
              onClick: () => window.open(api.exportUrl("ics"), "_blank", "noopener,noreferrer"),
              size: "xs",
              variant: "secondary",
              children: "ICS"
            })
          ]
        })
      }),
      jsx31("input", {
        accept: ".json,.csv,application/json,text/csv",
        "aria-hidden": "true",
        onChange: (event) => void onFile(event),
        ref: fileRef,
        style: { display: "none" },
        tabIndex: -1,
        type: "file"
      }),
      jsx31(ListRow7, {
        title: t("settings_import"),
        description: t("settings_importHint"),
        action: jsx31(Button19, {
          disabled: busy === "preview",
          onClick: () => fileRef.current?.click(),
          size: "xs",
          variant: "secondary",
          children: t("settings_import")
        })
      }),
      importError ? jsx31("p", { className: "hs-error", role: "alert", children: importError }) : null,
      backups.error ? jsx31("p", { className: "hs-error", role: "alert", children: errorText(t, backups.error) }) : null,
      trash.error ? jsx31("p", { className: "hs-error", role: "alert", children: errorText(t, trash.error) }) : null,
      diagnostics.error ? jsx31("p", {
        className: "hs-error",
        role: "alert",
        children: errorText(t, diagnostics.error)
      }) : null,
      preview ? jsxs27("div", {
        className: "hs-stack hs-stack--sm",
        children: [
          jsx31(SegmentedControl5, {
            onChange: changeMode,
            options: [
              { id: "merge", label: t("settings_importMerge") },
              { id: "replace", label: t("settings_importReplace") }
            ],
            value: mode
          }),
          mode === "replace" ? jsx31("div", { className: "hs-note", children: t("settings_importReplaceHint") }) : null,
          jsx31("div", {
            className: "hs-note",
            children: t("settings_importPreview", {
              count: readyCount,
              created: preview.counts?.created ?? 0,
              updated: preview.counts?.updated ?? 0
            })
          }),
          importErrors.length ? jsxs27("div", {
            className: "hs-stack hs-stack--sm",
            children: [
              jsx31("div", {
                className: "hs-error",
                children: t("settings_importErrors", { count: importErrors.length })
              }),
              ...importErrors.map(
                (item, index) => jsx31(
                  "div",
                  {
                    className: "hs-note",
                    children: `${item.name || `#${item.index + 1}`}: ${errorText(t, {
                      code: item.code,
                      params: item.params
                    })}`
                  },
                  `${item.index}-${index}`
                )
              )
            ]
          }) : null,
          preview.applied ? jsx31("div", { className: "hs-note hs-tone-success", children: t("settings_importDone") }) : null,
          preview.applied && preview.backup ? jsx31("div", {
            className: "hs-note",
            children: t("settings_importBackup", { name: preview.backup })
          }) : null,
          jsxs27("div", {
            className: "hs-toolbar",
            children: [
              preview.applied || preview.ok === false ? null : jsx31(Button19, {
                disabled: busy === "apply" || importErrors.length > 0,
                onClick: () => void applyImport(),
                size: "xs",
                children: t("settings_importApply")
              }),
              jsx31(Button19, {
                onClick: cancelImport,
                size: "xs",
                variant: "ghost",
                children: preview.applied ? t("close") : t("cancel")
              })
            ].filter(Boolean)
          })
        ].filter(Boolean)
      }) : null,
      jsx31(ListRow7, {
        title: t("settings_backups"),
        description: t("settings_backupsHint")
      }),
      backupItems.length ? jsxs27("div", {
        className: "hs-list",
        children: backupItems.map(
          (item) => jsxs27(
            "div",
            {
              className: "hs-row",
              children: [
                jsx31("span", { className: "hs-row__name hs-code", children: item.name }),
                jsx31("span", {
                  className: "hs-row__meta",
                  children: item.subscriptions === null || item.subscriptions === void 0 ? String(item.size) : `${item.subscriptions} · ${item.size}`
                }),
                jsx31(Button19, {
                  disabled: busy === "backup-restore",
                  onClick: () => void restoreBackup(item.name),
                  size: "xs",
                  variant: "secondary",
                  children: t("restore")
                }),
                jsx31(Button19, {
                  disabled: busy === "backup-delete",
                  onClick: () => void deleteBackup(item.name),
                  size: "xs",
                  variant: "ghost",
                  children: t("remove")
                })
              ]
            },
            item.name
          )
        )
      }) : jsx31("div", { className: "hs-note", children: t("settings_backupsEmpty") }),
      jsx31(ListRow7, {
        title: t("trashTitle"),
        description: t("trashHint")
      }),
      trashItems.length ? jsxs27("div", {
        className: "hs-list",
        children: trashItems.map(
          (item) => jsxs27(
            "div",
            {
              className: "hs-row",
              children: [
                jsx31("span", { className: "hs-row__name", children: item.entry?.name || "—" }),
                jsx31("span", {
                  className: "hs-row__meta",
                  children: formatMoney(item.entry?.amount, item.entry?.currency, locale)
                }),
                jsx31(Button19, {
                  disabled: busy === "trash-restore",
                  onClick: () => void restoreTrash(item.trash_id),
                  size: "xs",
                  variant: "secondary",
                  children: t("restore")
                }),
                jsx31(Button19, {
                  disabled: busy === "trash-delete",
                  onClick: () => void deleteTrash(item.trash_id),
                  size: "xs",
                  variant: "ghost",
                  children: t("remove")
                })
              ]
            },
            item.trash_id
          )
        )
      }) : jsx31("div", { className: "hs-note", children: t("trashEmpty") }),
      jsx31(ListRow7, {
        title: t("settings_rates"),
        description: t("settings_ratesHint"),
        action: jsx31(Button19, {
          onClick: () => void clearRates(),
          size: "xs",
          variant: "secondary",
          children: t("settings_clearRates")
        })
      }),
      jsx31(ListRow7, {
        title: t("settings_dataPath"),
        description: diagnostics.data?.data_dir || "—"
      }),
      jsxs27("div", {
        className: "hs-paths",
        children: [
          jsx31("div", { className: "hs-note", children: t("settings_paths") }),
          ...Object.entries(paths).map(
            ([key, value]) => jsxs27(
              "div",
              {
                className: "hs-path-row hs-code",
                children: [
                  jsx31("span", { className: "hs-path-row__key", children: key }),
                  jsx31("span", { className: "hs-path-row__value", children: value })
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
import { Input as Input7, ListRow as ListRow8, ToggleRow as ToggleRow2 } from "@hermes/plugin-sdk";
import { jsx as jsx32, jsxs as jsxs28 } from "react/jsx-runtime";
function GeneralSection({ config, save, t }) {
  const general = config?.general ?? {};
  const patch = (values) => save({ general: values });
  const remindValue = (general.defaultRemindDays || [3, 1]).join(",");
  return jsxs28("div", {
    className: "hs-settings-section",
    children: [
      jsx32(ListRow8, {
        title: t("settings_baseCurrency"),
        description: t("settings_baseCurrencyHint"),
        action: select(
          general.baseCurrency ?? "auto",
          [["auto", t("settings_auto")], ...CURRENCIES.map((code) => [code, code])],
          (value) => patch({ baseCurrency: value })
        )
      }),
      jsx32(ToggleRow2, {
        checked: general.convert !== false,
        description: t("settings_convertHint"),
        label: t("settings_convert"),
        onChange: (value) => patch({ convert: !!value })
      }),
      jsx32(ListRow8, {
        title: t("settings_defaultTab"),
        action: select(
          general.defaultTab ?? "overview",
          TAB_IDS.map((id) => [id, t(`tab${id.charAt(0).toUpperCase()}${id.slice(1)}`)]),
          (value) => patch({ defaultTab: value })
        )
      }),
      jsx32(ListRow8, {
        title: t("settings_horizonDays"),
        action: select(
          String(general.horizonDays ?? 30),
          ["14", "30", "60", "90", "180", "365"].map((id) => [id, `${id} ${t("daysShort")}`]),
          (value) => patch({ horizonDays: Number(value) })
        )
      }),
      jsx32(ListRow8, {
        title: t("settings_remindDays"),
        description: t("settings_remindDaysHint"),
        action: jsx32(Input7, {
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
      jsx32(ToggleRow2, {
        checked: general.chatButton !== false,
        label: t("settings_chatButton"),
        onChange: (value) => patch({ chatButton: !!value })
      })
    ]
  });
}

// desktop/src/pages/settings/NotificationsSection.js
import {
  Badge as Badge10,
  Button as Button20,
  Input as Input8,
  ListRow as ListRow9,
  SegmentedControl as SegmentedControl6,
  ToggleRow as ToggleRow3,
  host as host11,
  queryClient as queryClient13,
  useI18n as useI18n2,
  useQuery as useQuery12
} from "@hermes/plugin-sdk";
import { useEffect as useEffect8, useState as useState11 } from "react";
import { jsx as jsx33, jsxs as jsxs29 } from "react/jsx-runtime";
var TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
function weekdayName2(locale, index) {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2024, 0, 1 + index));
  } catch {
    return String(index);
  }
}
function NotificationsSection({ t }) {
  const api = getApi();
  const { locale } = useI18n2();
  const status = useQuery12({
    queryKey: [ID, "telegram"],
    queryFn: () => api.telegramStatus(),
    staleTime: 5e3
  });
  const data = status.data;
  const [timeDraft, setTimeDraft] = useState11(data?.time ?? "09:00");
  const [testing, setTesting] = useState11(false);
  const [error, setError] = useState11("");
  useEffect8(() => {
    if (data?.time) setTimeDraft(data.time);
  }, [data?.time]);
  const save = async (patch) => {
    setError("");
    try {
      const updated = await api.saveTelegram(patch);
      queryClient13.setQueryData?.([ID, "telegram"], updated);
      await queryClient13.invalidateQueries?.({ queryKey: [ID, "config"] });
    } catch (err) {
      setError(errorText(t, err));
      await queryClient13.invalidateQueries?.({ queryKey: [ID, "telegram"] });
    }
  };
  const commitTime = () => {
    const next = String(timeDraft || "").trim();
    if (!TIME_RE.test(next)) {
      setError(t("errors.invalid_time", { value: next || "—" }));
      setTimeDraft(data?.time ?? "09:00");
      return;
    }
    if (next !== data?.time) void save({ time: next });
  };
  const sendTest = async () => {
    setError("");
    setTesting(true);
    try {
      await api.sendTelegramTest();
      host11.notify({ kind: "info", message: t("telegram_testSent") });
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setTesting(false);
    }
  };
  const targets = Array.isArray(data?.targets) ? data.targets : [];
  const currentTarget = data?.target ?? "telegram";
  const options = [["telegram", t("telegram_homeChannel")]];
  for (const target of targets) {
    if (target?.id && target.id !== "telegram") {
      options.push([target.id, target.name || target.id]);
    }
  }
  if (!options.some(([value]) => value === currentTarget)) {
    options.push([currentTarget, currentTarget]);
  }
  const job = data?.job;
  const active = Boolean(data?.enabled && job && job.enabled !== false);
  const lastRun = job?.last_run_at ? `${job.last_run_at}${job.last_status ? ` · ${job.last_status}` : ""}` : t("telegram_never");
  const nextRun = job?.next_run_at || t("telegram_never");
  return jsxs29("div", {
    className: "hs-stack",
    style: { gap: 24 },
    children: [
      jsx33(Section, {
        meta: jsx33(Badge10, {
          variant: active ? "success" : "muted",
          children: active ? t("telegram_active") : t("telegram_disabled")
        }),
        title: t("telegram_title"),
        hint: t("telegram_statusHint"),
        children: jsxs29("div", {
          className: "hs-settings-section",
          children: [
            data && data.available === false ? jsx33(Notice, {
              tone: "warn",
              children: data.error ? errorText(t, data.error) : t("telegram_unavailableHint")
            }) : null,
            status.error ? jsx33("p", { className: "hs-error", role: "alert", children: errorText(t, status.error) }) : null,
            jsx33(ToggleRow3, {
              checked: Boolean(data?.enabled),
              description: t("telegram_enabledHint"),
              label: t("telegram_enabled"),
              onChange: (value) => void save({ enabled: !!value })
            }),
            jsx33(ListRow9, {
              title: t("telegram_time"),
              description: t("telegram_timeHint"),
              action: jsx33(Input8, {
                type: "time",
                className: "hs-input--num",
                value: timeDraft,
                onChange: (event) => setTimeDraft(String(event.target.value || "")),
                onBlur: commitTime
              })
            }),
            jsx33(ListRow9, {
              title: t("telegram_schedule"),
              action: jsx33(SegmentedControl6, {
                onChange: (value) => void save({ schedule: value }),
                options: [
                  { id: "daily", label: t("telegram_scheduleDaily") },
                  { id: "weekly", label: t("telegram_scheduleWeekly") }
                ],
                value: data?.schedule || "daily"
              })
            }),
            (data?.schedule || "daily") === "weekly" ? jsx33(ListRow9, {
              title: t("telegram_weekday"),
              action: select(
                String(data?.weekday ?? 0),
                [0, 1, 2, 3, 4, 5, 6].map((index) => [String(index), weekdayName2(locale, index)]),
                (value) => void save({ weekday: Number(value) })
              )
            }) : null,
            jsx33(ToggleRow3, {
              checked: data?.remind_on_day !== false,
              description: t("telegram_remindOnDayHint"),
              label: t("telegram_remindOnDay"),
              onChange: (value) => void save({ remind_on_day: !!value })
            }),
            jsx33(ListRow9, {
              title: t("telegram_target"),
              description: t("telegram_targetHint"),
              action: select(currentTarget, options, (value) => void save({ target: value }))
            }),
            jsx33(ListRow9, {
              title: t("telegram_todayCount", { count: data?.today_count ?? 0 }),
              description: t("telegram_reminderHint")
            }),
            jsxs29("div", {
              className: "hs-stack hs-stack--sm",
              children: [
                jsx33("span", { className: "hs-field__label", children: t("telegram_previewTitle") }),
                jsx33("div", {
                  className: "hs-digest hs-note",
                  children: data?.preview || t("telegram_previewEmpty")
                })
              ]
            }),
            jsx33(ListRow9, {
              title: t("telegram_lastRun"),
              description: lastRun
            }),
            jsx33(ListRow9, {
              title: t("telegram_nextRun"),
              description: nextRun
            }),
            jsx33("div", {
              className: "hs-toolbar",
              children: jsx33(Button20, {
                onClick: () => void sendTest(),
                disabled: testing || data && data.available === false,
                size: "xs",
                variant: "secondary",
                children: testing ? t("telegram_testing") : t("telegram_sendTest")
              })
            })
          ].filter(Boolean)
        })
      }),
      error ? jsx33("p", { className: "hs-error", role: "alert", children: error }) : null
    ].filter(Boolean)
  });
}

// desktop/src/pages/SettingsPage.js
var TITLES = {
  general: "settings_general",
  budgets: "settings_budgets",
  notifications: "settings_notifications",
  calendars: "settings_calendars",
  data: "settings_data",
  about: "settings_about"
};
function SettingsPage({ section = "general", ctx }) {
  const t = makeT(usePluginI18n2(ID));
  const { locale } = useI18n3();
  const [activeSection, setActiveSection] = useState12(section);
  const api = getApi();
  const config = useQuery13({ queryKey: [ID, "config"], queryFn: () => api.config() });
  const pending = useRef3({});
  const timer = useRef3(null);
  const [status, setStatus] = useState12("idle");
  const [saveError, setSaveError] = useState12("");
  const flush = useCallback2(async () => {
    const patch = pending.current;
    pending.current = {};
    if (!Object.keys(patch).length) return;
    try {
      const updated = await api.saveConfig(patch);
      if (!Object.keys(pending.current).length) {
        queryClient14.setQueryData?.([ID, "config"], updated);
      }
      setSaveError("");
      setStatus("saved");
    } catch (err) {
      queryClient14.invalidateQueries?.({ queryKey: [ID, "config"] });
      setSaveError(errorText(t, err));
      setStatus("error");
    }
  }, [api]);
  const save = useCallback2(
    (patch) => {
      pending.current = mergeDeep(pending.current, patch);
      queryClient14.setQueryData?.([ID, "config"], (current) => mergeDeep(current ?? {}, patch));
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), 400);
    },
    [flush]
  );
  useEffect9(() => {
    setActiveSection(section);
  }, [section]);
  useEffect9(() => {
    return () => {
      clearTimeout(timer.current);
      if (Object.keys(pending.current).length) void flush();
    };
  }, [flush]);
  if (config.error) {
    return jsx34(ErrorView, { error: config.error, onRetry: () => config.refetch?.(), t });
  }
  const renderSection = () => {
    if (config.isPending) return jsx34(SettingsSkeleton, { t });
    const shared = { api, config: config.data, locale, t, ctx, save };
    if (activeSection === "budgets") return jsx34(BudgetsSection, shared);
    if (activeSection === "notifications") return jsx34(NotificationsSection, shared);
    if (activeSection === "calendars") return jsx34(CalendarsSection, shared);
    if (activeSection === "data") return jsx34(DataSection, shared);
    if (activeSection === "about") return jsx34(AboutSection, shared);
    return jsx34(GeneralSection, shared);
  };
  return jsxs30("div", {
    className: "hs-settings-section",
    dir: isRtlLocale(locale) ? "rtl" : "ltr",
    children: [
      jsx34(Tabs2, {
        onValueChange: (value) => setActiveSection(value),
        value: activeSection,
        children: jsx34(TabsList2, {
          className: "hs-settings__tabs",
          children: SETTINGS_SECTIONS.map(
            (id) => jsx34(
              TabsTrigger2,
              {
                value: id,
                children: t(TITLES[id])
              },
              id
            )
          )
        })
      }),
      status !== "idle" ? jsx34("div", {
        className: `hs-settings__status${status === "error" ? " hs-settings__error" : ""}`,
        "aria-live": "polite",
        role: "status",
        children: status === "error" ? saveError ? `${t("settings_saveFailed")}: ${saveError}` : t("settings_saveFailed") : status === "saving" ? t("settings_saving") : t("settings_saved")
      }) : null,
      renderSection(),
      jsx34(ConflictDialog, { t }),
      jsx34(ImportDialog, { t }),
      jsx34(SyncDialog, { t })
    ]
  });
}
function settingsPage(ctx, pick) {
  return {
    id: "settings",
    title: pick("meta.name", "Subscriptions"),
    icon: "credit-card",
    order: 49,
    render: () => jsx34(SettingsPage, { section: "general", ctx }),
    children: SETTINGS_SECTIONS.map((id) => ({
      id,
      title: pick(TITLES[id], id),
      render: () => jsx34(SettingsPage, { section: id, ctx })
    }))
  };
}

// desktop/src/styles.css
var styles_default = "/* Hermes Subscriptions — desktop surfaces.\n   Every colour, stroke and surface comes from the app's theme tokens, so the\n   plugin follows light/dark and custom themes. Disk plugins are not scanned\n   by Tailwind; this file is bundled into plugin.js and injected at register time. */\n\n.hs-page {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--ui-surface-background);\n  color: var(--ui-text-primary);\n  font-size: 0.8125rem;\n  line-height: 1.45;\n  container-type: inline-size;\n}\n\n/* Flat sections: no card surface, no border, whitespace + one hairline where needed. */\n.hs-section {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  min-width: 0;\n}\n\n.hs-section__head {\n  display: flex;\n  align-items: baseline;\n  flex-wrap: wrap;\n  gap: 8px;\n  min-width: 0;\n}\n\n.hs-section__icon {\n  align-self: center;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-section__title {\n  margin: 0;\n  font-size: 0.8125rem;\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n\n.hs-section__hint,\n.hs-section__meta {\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-section__aside {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-inline-start: auto;\n}\n\n.hs-columns {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 24px;\n  align-items: start;\n}\n\n.hs-columns--wide {\n  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);\n}\n\n.hs-summary {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));\n  gap: 16px 20px;\n  align-items: start;\n}\n\n.hs-metric {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  min-width: 0;\n  padding: 0;\n}\n\n.hs-metric--primary {\n  grid-column: span 2;\n}\n\n.hs-metric__label {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-metric__value {\n  font-size: 1.375rem;\n  font-weight: 600;\n  line-height: 1.2;\n  color: var(--ui-text-primary);\n}\n\n.hs-metric--primary .hs-metric__value {\n  font-size: 1.5rem;\n}\n\n.hs-metric__sub {\n  font-size: 0.75rem;\n}\n\n.hs-notice {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-notice__icon {\n  flex-shrink: 0;\n  margin-top: 2px;\n}\n\n.hs-notice--warn {\n  color: var(--ui-orange);\n}\n\n.hs-notice--danger {\n  color: var(--dt-destructive);\n}\n\n.hs-list {\n  display: flex;\n  flex-direction: column;\n}\n\n.hs-row__date {\n  flex-shrink: 0;\n  width: 88px;\n  font-size: 0.75rem;\n  color: var(--ui-text-secondary);\n  font-variant-numeric: tabular-nums;\n}\n\n.hs-row__name {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 0.8125rem;\n  color: var(--ui-text-primary);\n}\n\n.hs-row__amount {\n  flex-shrink: 0;\n  width: 96px;\n  text-align: end;\n  font-size: 0.8125rem;\n  font-weight: 500;\n  font-variant-numeric: tabular-nums;\n}\n\n.hs-row__meta {\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-row__days {\n  flex-shrink: 0;\n  width: 96px;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-row__base {\n  flex-shrink: 0;\n  width: 90px;\n  text-align: end;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n@container (max-width: 860px) {\n  .hs-columns,\n  .hs-columns--wide {\n    grid-template-columns: 1fr;\n  }\n}\n\n@container (max-width: 620px) {\n  .hs-summary {\n    grid-template-columns: 1fr;\n  }\n\n  .hs-metric,\n  .hs-metric:first-child {\n    padding: 8px 0;\n    border-inline-start: none;\n  }\n\n  .hs-metric:first-child {\n    padding-top: 0;\n  }\n\n  .hs-metric + .hs-metric {\n    border-top: 1px solid var(--ui-stroke-tertiary);\n  }\n\n  .hs-metric--primary {\n    grid-column: auto;\n  }\n\n  .hs-row__days,\n  .hs-row__base {\n    display: none;\n  }\n\n  .hs-list .hs-row {\n    flex-wrap: wrap;\n  }\n\n  .hs-col--money {\n    width: 72px;\n  }\n\n  .hs-col--count {\n    width: 32px;\n  }\n}\n\n@container (max-width: 820px) {\n  .hs-header__meta,\n  .hs-btn-label {\n    display: none;\n  }\n}\n\n.hs-header {\n  display: flex;\n  flex: 1;\n  align-items: center;\n  flex-wrap: nowrap;\n  gap: 8px;\n  min-width: 0;\n  padding: 0;\n}\n\n.hs-header__icon {\n  flex-shrink: 0;\n  width: 20px;\n  height: 20px;\n  border-radius: var(--radius-sm);\n  object-fit: contain;\n}\n\n.hs-header__title {\n  flex-shrink: 1;\n  min-width: 0;\n  margin: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 0.875rem;\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n\n.hs-header__meta {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.hs-header__actions {\n  display: flex;\n  align-items: center;\n  flex-shrink: 0;\n  flex-wrap: nowrap;\n  gap: 8px;\n  margin-inline-start: auto;\n}\n\n.hs-header__action {\n  flex-shrink: 0;\n}\n\n.hs-tabs-bar {\n  padding: 4px;\n  flex-shrink: 0;\n}\n\n.hs-tabs-list {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: flex-start;\n  height: auto;\n}\n\n.hs-tabs-trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.hs-scroll {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n}\n\n.hs-body {\n  display: flex;\n  flex-direction: column;\n  gap: 24px;\n  width: 100%;\n  max-width: 1180px;\n  margin: 0 auto;\n  padding: 16px 20px 28px;\n}\n\n.hs-grid {\n  display: grid;\n  gap: 12px;\n  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));\n}\n\n.hs-grid--wide {\n  grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));\n}\n\n.hs-muted {\n  color: var(--ui-text-tertiary);\n}\n\n.hs-soft {\n  color: var(--ui-text-secondary);\n}\n\n.hs-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 8px;\n  border-radius: var(--radius-sm);\n}\n\n.hs-row:hover {\n  background: var(--ui-row-hover-background);\n}\n\n.hs-row--top {\n  align-items: flex-start;\n}\n\n.hs-num {\n  font-variant-numeric: tabular-nums;\n}\n\n.hs-right {\n  text-align: end;\n}\n\n.hs-stack {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.hs-stack--sm {\n  gap: 4px;\n}\n\n.hs-table {\n  display: flex;\n  flex-direction: column;\n  font-size: 0.8125rem;\n}\n\n.hs-table__head,\n.hs-table__row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 8px;\n  text-align: start;\n}\n\n.hs-table__head {\n  color: var(--ui-text-tertiary);\n  font-size: 0.75rem;\n  font-weight: 500;\n  border-bottom: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-table__row {\n  width: 100%;\n  border: none;\n  border-radius: var(--radius-sm);\n  background: transparent;\n  color: var(--ui-text-secondary);\n  cursor: pointer;\n}\n\n.hs-table__row:hover {\n  background: var(--ui-row-hover-background);\n  color: var(--ui-text-primary);\n}\n\n.hs-table__row:focus-visible {\n  outline: 2px solid var(--ui-accent);\n  outline-offset: -2px;\n}\n\n.hs-table__cell {\n  min-width: 0;\n}\n\n.hs-table__cell--current {\n  color: var(--ui-text-primary);\n  font-weight: 600;\n}\n\n.hs-col--grow {\n  flex: 1;\n}\n\n.hs-col--count {\n  width: 44px;\n  text-align: end;\n}\n\n.hs-col--money {\n  width: 96px;\n  text-align: end;\n}\n\n.hs-tone-success {\n  color: var(--ui-green);\n}\n\n.hs-progress {\n  height: 6px;\n  width: 100%;\n  border-radius: 999px;\n  background: var(--ui-bg-quaternary);\n  overflow: hidden;\n}\n\n.hs-progress__bar {\n  height: 100%;\n  background: var(--ui-green);\n}\n\n.hs-error {\n  color: var(--dt-destructive);\n  font-size: 0.75rem;\n}\n\n.hs-note {\n  color: var(--ui-text-tertiary);\n  font-size: 0.6875rem;\n}\n\n.hs-settings-section {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.hs-settings__status {\n  font-size: 0.6875rem;\n  color: var(--ui-text-tertiary);\n  margin-bottom: 8px;\n}\n\n.hs-settings__error {\n  color: var(--ui-orange);\n}\n\n.hs-select-trigger {\n  min-width: 160px;\n}\n\n.hs-toolbar {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n\n.hs-toolbar__label {\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-toolbar__right {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-inline-start: auto;\n}\n\n.hs-toolbar__meta {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 4px;\n  margin-inline-start: auto;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-calendar {\n  display: flex;\n  flex-direction: column;\n  gap: 0;\n  min-width: 0;\n}\n\n.hs-calendar__weekdays {\n  display: grid;\n  grid-template-columns: repeat(7, minmax(0, 1fr));\n  gap: 1px;\n  padding-bottom: 6px;\n}\n\n.hs-calendar__weekday {\n  text-align: center;\n  font-size: 0.75rem;\n  font-weight: 500;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-calendar__grid {\n  display: grid;\n  grid-template-columns: repeat(7, minmax(0, 1fr));\n  gap: 1px;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n  background: var(--ui-stroke-tertiary);\n  overflow: hidden;\n  border-radius: var(--radius-sm);\n}\n\n.hs-calendar__cell {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n  min-height: 92px;\n  padding: 6px;\n  background: var(--ui-surface-background);\n}\n\n.hs-calendar__cell--blank {\n  background: var(--ui-bg-secondary);\n}\n\n.hs-calendar__cell.is-selected {\n  background: color-mix(in srgb, var(--ui-accent) 9%, var(--ui-surface-background));\n}\n\n.hs-calendar__cell.is-today .hs-calendar__day {\n  color: var(--ui-accent);\n  font-weight: 700;\n}\n\n.hs-calendar__day {\n  align-self: flex-start;\n  padding: 2px 4px;\n  border: none;\n  border-radius: var(--radius-xs);\n  background: transparent;\n  color: var(--ui-text-secondary);\n  font: inherit;\n  font-size: 0.75rem;\n  font-weight: 500;\n  line-height: 1;\n  cursor: pointer;\n}\n\n.hs-calendar__day:hover {\n  background: var(--chrome-action-hover);\n  color: var(--ui-text-primary);\n}\n\n.hs-calendar__events {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n}\n\n.hs-calendar__event {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 1px;\n  width: 100%;\n  min-width: 0;\n  padding: 3px 5px;\n  border: none;\n  border-radius: var(--radius-xs);\n  background: var(--ui-bg-tertiary);\n  color: var(--ui-text-primary);\n  font: inherit;\n  font-size: 0.6875rem;\n  line-height: 1.2;\n  text-align: start;\n  cursor: pointer;\n}\n\n.hs-calendar__event:hover {\n  background: var(--ui-control-active-background);\n}\n\n.hs-calendar__event--paid {\n  background: color-mix(in srgb, var(--ui-green) 14%, var(--ui-bg-tertiary));\n}\n\n.hs-calendar__day:focus-visible,\n.hs-calendar__event:focus-visible {\n  outline: 2px solid var(--ui-accent);\n  outline-offset: -2px;\n}\n\n.hs-check {\n  flex-shrink: 0;\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--ui-accent);\n}\n\n.hs-calendar__event--passed:not(.hs-calendar__event--paid) {\n  color: var(--ui-text-tertiary);\n}\n\n.hs-calendar__event-name {\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-weight: 500;\n}\n\n.hs-calendar__event-amount {\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--ui-text-secondary);\n  font-size: 0.6875rem;\n}\n\n.hs-calendar__event-amount--compact {\n  display: none;\n}\n\n.hs-calendar__event--paid .hs-calendar__event-amount {\n  color: var(--ui-green);\n}\n\n.hs-calendar__detail {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding-top: 14px;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-calendar__detail-title {\n  margin: 0;\n  font-size: 0.8125rem;\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n\n@container (max-width: 620px) {\n  .hs-calendar__weekday {\n    font-size: 0.6875rem;\n  }\n\n  .hs-calendar__cell {\n    min-height: 58px;\n    padding: 2px;\n    gap: 2px;\n  }\n\n  .hs-calendar__day {\n    padding: 1px 2px;\n    font-size: 0.6875rem;\n  }\n\n  .hs-calendar__event {\n    padding: 2px;\n  }\n\n  .hs-calendar__event-name {\n    display: none;\n  }\n\n  .hs-calendar__event-amount {\n    overflow: visible;\n    text-overflow: clip;\n    white-space: normal;\n    overflow-wrap: normal;\n    font-size: 0.65625rem;\n    line-height: 1.1;\n  }\n\n  .hs-calendar__event-amount--full {\n    display: none;\n  }\n\n  .hs-calendar__event-amount--compact {\n    display: inline;\n  }\n}\n\n.hs-search {\n  width: 13rem;\n  max-width: 100%;\n}\n\n.hs-row--muted .hs-subrow__name {\n  color: var(--ui-text-secondary);\n}\n\n.hs-subrow__main {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n\n.hs-subrow__title {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  min-width: 0;\n}\n\n.hs-subrow__name {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 0.8125rem;\n  font-weight: 500;\n  color: var(--ui-text-primary);\n}\n\n.hs-subrow__meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-row__actions {\n  display: flex;\n  align-items: center;\n  flex-shrink: 0;\n  gap: 4px;\n}\n\n.hs-tone-warn {\n  color: var(--ui-orange);\n}\n\n.hs-step {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding-top: 12px;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-step__title {\n  font-size: 0.75rem;\n  font-weight: 600;\n  color: var(--ui-text-secondary);\n}\n\n.hs-danger-section {\n  padding-top: 16px;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-form {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: 4px 0;\n}\n\n.hs-form__group {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  padding-top: 12px;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-form__group:first-child {\n  padding-top: 0;\n  border-top: none;\n}\n\n.hs-form__row {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));\n  gap: 12px;\n}\n\n.hs-field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n\n.hs-field__label {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 0.75rem;\n  font-weight: 500;\n  color: var(--ui-text-secondary);\n}\n\n.hs-field__hint {\n  font-weight: 400;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-form__switch {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  padding-top: 12px;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-conflict {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 12px 0;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-conflict:first-child {\n  padding-top: 0;\n  border-top: none;\n}\n\n.hs-conflict__head {\n  display: flex;\n  align-items: baseline;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.hs-conflict__title {\n  margin: 0;\n  font-size: 0.8125rem;\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n\n.hs-conflict__actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.hs-import-list {\n  display: flex;\n  flex-direction: column;\n  max-height: 360px;\n  overflow-y: auto;\n}\n\n.hs-import-row {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 10px 0;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-import-row:first-child {\n  padding-top: 0;\n  border-top: none;\n}\n\n.hs-import-row__head {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.hs-import-row__name {\n  font-size: 0.8125rem;\n  font-weight: 500;\n  color: var(--ui-text-primary);\n}\n\n.hs-import-row__actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.hs-chart {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.hs-chart__legend {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n}\n\n.hs-chart__legend-item {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.hs-chart__swatch {\n  flex-shrink: 0;\n  width: 8px;\n  height: 8px;\n  border-radius: 2px;\n}\n\n.hs-chart__plot {\n  display: flex;\n  align-items: flex-end;\n  gap: 6px;\n  height: 176px;\n}\n\n.hs-chart__bar {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  justify-content: flex-end;\n  min-width: 0;\n  height: 100%;\n  padding: 2px;\n  border: none;\n  border-radius: var(--radius-xs);\n  background: transparent;\n  color: inherit;\n  cursor: default;\n}\n\n.hs-chart__bar--pick {\n  cursor: pointer;\n}\n\n.hs-chart__bar--active {\n  background: var(--ui-control-active-background);\n}\n\n.hs-chart__value {\n  height: 12px;\n  font-size: 0.65625rem;\n}\n\n.hs-chart__stack {\n  display: flex;\n  flex-direction: column;\n  justify-content: flex-end;\n  width: 100%;\n}\n\n.hs-chart__paid {\n  background: var(--ui-green);\n}\n\n.hs-chart__planned {\n  background: var(--ui-accent);\n}\n\n.hs-chart__planned--muted {\n  opacity: 0.6;\n}\n\n.hs-chart__label {\n  font-size: 0.65625rem;\n}\n\n.hs-chart__label--current {\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n\n.hs-chart-empty {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  height: 160px;\n}\n\n.hs-donut {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n\n.hs-donut__legend {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  gap: 6px;\n  min-width: 200px;\n}\n\n.hs-donut__item {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.hs-donut__swatch {\n  flex-shrink: 0;\n  width: 8px;\n  height: 8px;\n  border-radius: 999px;\n}\n\n.hs-donut__label {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.hs-donut__share {\n  width: 40px;\n  text-align: end;\n}\n\n.hs-input--num {\n  width: 96px;\n}\n\n.hs-code {\n  font-family: var(--font-mono);\n  font-size: 0.6875rem;\n  word-break: break-all;\n}\n\n.hs-digest {\n  white-space: pre-line;\n  font-size: 0.75rem;\n  color: var(--ui-text-secondary);\n}\n\n.hs-pre {\n  margin: 0;\n  padding: 10px;\n  border: 1px solid var(--ui-stroke-tertiary);\n  border-radius: var(--radius-sm);\n  background: transparent;\n  color: var(--ui-text-secondary);\n  font-size: 0.75rem;\n  white-space: pre-wrap;\n  max-height: 240px;\n  overflow: auto;\n}\n\n.hs-paths {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding-top: 4px;\n}\n\n.hs-path-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n  font-size: 0.75rem;\n  color: var(--ui-text-tertiary);\n}\n\n.hs-path-row__key {\n  flex-shrink: 0;\n  min-width: 140px;\n  color: var(--ui-text-secondary);\n}\n\n.hs-path-row__value {\n  min-width: 0;\n  word-break: break-all;\n}\n\n.hs-conflict-diff {\n  display: grid;\n  grid-template-columns: minmax(80px, 1fr) minmax(0, 2fr) minmax(0, 2fr);\n  gap: 8px;\n  align-items: center;\n  font-size: 0.6875rem;\n}\n\n.hs-conflict-diff__label {\n  color: var(--ui-text-tertiary);\n}\n\n@container (max-width: 720px) {\n  .hs-body {\n    padding: 12px;\n  }\n\n  .hs-grid--wide {\n    grid-template-columns: 1fr;\n  }\n\n  .hs-conflict-diff {\n    grid-template-columns: 1fr;\n  }\n}\n\n@container (max-width: 520px) {\n  .hs-header {\n    gap: 4px;\n  }\n\n  .hs-header__count {\n    display: none;\n  }\n\n  .hs-header__actions {\n    gap: 4px;\n  }\n}\n\n.hs-page-header {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  height: 100%;\n  min-width: 0;\n  padding: 0 8px;\n  color: var(--ui-text-secondary);\n  container-type: inline-size;\n}\n\n.hs-page-header--inline {\n  height: auto;\n  flex-shrink: 0;\n  padding: 6px 16px;\n  border-bottom: 1px solid var(--ui-stroke-secondary);\n}\n\n[data-panel-page-header] > [data-slot='pane-tab'] {\n  flex: 1 1 auto;\n  max-width: none;\n}\n\n.hs-settings__tabs {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: flex-start;\n  gap: 6px;\n  height: auto;\n  margin-bottom: 14px;\n}\n\n/* ---- loading skeletons -------------------------------------------------- */\n\n.hs-skel {\n  flex-shrink: 0;\n}\n\n.hs-skeleton-page {\n  gap: 0;\n}\n\n.hs-skeleton-header {\n  flex: 0 0 auto;\n  flex-wrap: nowrap;\n  gap: 10px;\n  min-height: 46px;\n  padding: 10px 16px;\n  border-bottom: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-skel-icon {\n  width: 20px;\n  height: 20px;\n  border-radius: 6px;\n}\n\n.hs-skel-title {\n  width: 148px;\n  height: 15px;\n}\n\n.hs-skel-count {\n  width: 28px;\n  height: 18px;\n  border-radius: 999px;\n}\n\n.hs-skel-meta {\n  width: 156px;\n  height: 10px;\n}\n\n.hs-skel-actions {\n  gap: 8px;\n}\n\n.hs-skel-action {\n  width: 88px;\n  height: 28px;\n  border-radius: 7px;\n}\n\n.hs-skel-action--icon {\n  width: 28px;\n}\n\n.hs-skel-action--wide {\n  width: 112px;\n}\n\n.hs-skel-tabs {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n  padding: 8px 16px;\n  border-bottom: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-skel-tab {\n  height: 24px;\n  border-radius: 6px;\n}\n\n.hs-skeleton-body {\n  gap: 22px;\n}\n\n.hs-skel-metrics {\n  align-items: start;\n}\n\n.hs-skel-metric {\n  gap: 8px;\n}\n\n.hs-skel-metric-label {\n  width: 68px;\n  height: 8px;\n}\n\n.hs-skel-metric-value {\n  width: 92px;\n  height: 20px;\n}\n\n.hs-skel-metric-value--lg {\n  width: 124px;\n  height: 24px;\n}\n\n.hs-skel-progress {\n  width: 100%;\n  height: 6px;\n  border-radius: 999px;\n}\n\n.hs-skel-metric-sub {\n  width: 112px;\n  height: 8px;\n}\n\n.hs-skel-card {\n  gap: 12px;\n  padding: 12px;\n  border: 1px solid var(--ui-stroke-tertiary);\n  border-radius: var(--radius-sm);\n  background: var(--ui-surface-background);\n}\n\n.hs-skel-heading {\n  width: 120px;\n  height: 10px;\n}\n\n.hs-skel-note {\n  height: 8px;\n}\n\n.hs-skel-chart-bars {\n  display: flex;\n  align-items: flex-end;\n  gap: 6px;\n  height: 132px;\n  padding-top: 4px;\n}\n\n.hs-skel-chart-bar {\n  flex: 1;\n  min-width: 4px;\n  border-radius: 4px 4px 2px 2px;\n}\n\n.hs-skel-legend {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.hs-skel-legend-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n}\n\n.hs-skel-legend-label {\n  height: 8px;\n  margin-inline-end: 8px;\n}\n\n.hs-skel-list-rows {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.hs-skel-list-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}\n\n.hs-skel-list-main {\n  display: flex;\n  flex: 1;\n  min-width: 0;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.hs-skel-list-name {\n  height: 10px;\n}\n\n.hs-skel-list-sub {\n  height: 8px;\n}\n\n.hs-skel-list-amount {\n  width: 62px;\n  height: 14px;\n}\n\n.hs-skel-table-head,\n.hs-skel-table-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}\n\n.hs-skel-table-head {\n  padding-bottom: 6px;\n  border-bottom: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-skel-table-row {\n  height: 22px;\n}\n\n.hs-skel-table-cell {\n  height: 10px;\n}\n\n.hs-skel-grow {\n  flex: 1;\n  max-width: 70%;\n}\n\n.hs-skel-col {\n  width: 64px;\n}\n\n.hs-skel-conflicts {\n  gap: 12px;\n}\n\n.hs-skel-conflict-card {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 12px;\n  border: 1px solid var(--ui-stroke-tertiary);\n  border-radius: var(--radius-sm);\n}\n\n.hs-skel-conflict-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n\n.hs-skel-conflict-title {\n  height: 12px;\n}\n\n.hs-skel-badge {\n  width: 52px;\n  height: 16px;\n  border-radius: 999px;\n}\n\n.hs-skel-conflict-diff {\n  display: grid;\n  grid-template-columns: minmax(64px, 1fr) minmax(0, 2fr) minmax(0, 2fr);\n  gap: 8px;\n}\n\n.hs-skel-diff-col {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.hs-skel-diff-label {\n  width: 48px;\n  height: 7px;\n}\n\n.hs-skel-diff-value {\n  width: 100%;\n  height: 10px;\n}\n\n.hs-skel-diff-value--short {\n  width: 64%;\n}\n\n.hs-skel-conflict-actions {\n  display: flex;\n  gap: 8px;\n}\n\n.hs-skel-button {\n  width: 86px;\n  height: 26px;\n  border-radius: 6px;\n}\n\n.hs-skel-setting-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 10px 12px;\n  border: 1px solid var(--ui-stroke-tertiary);\n  border-radius: var(--radius-sm);\n}\n\n.hs-skel-setting-text {\n  display: flex;\n  flex: 1;\n  min-width: 0;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.hs-skel-setting-label {\n  height: 11px;\n}\n\n.hs-skel-setting-hint {\n  max-width: 100%;\n  height: 8px;\n}\n\n.hs-skel-setting-control {\n  flex-shrink: 0;\n  width: 128px;\n  height: 28px;\n  border-radius: 7px;\n}\n\n.hs-skel-setting-control--toggle {\n  width: 32px;\n  height: 18px;\n  border-radius: 999px;\n}\n\n.hs-skel-setting-note {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 4px 2px;\n}\n\n.hs-skel-import-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 10px 0;\n  border-top: 1px solid var(--ui-stroke-tertiary);\n}\n\n.hs-skel-import-row:first-child {\n  padding-top: 0;\n  border-top: none;\n}\n\n.hs-skel-import-check {\n  width: 16px;\n  height: 16px;\n  border-radius: 4px;\n}\n\n.hs-skel-import-body {\n  display: flex;\n  flex: 1;\n  min-width: 0;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.hs-skel-import-name {\n  height: 11px;\n}\n\n.hs-skel-import-meta {\n  height: 8px;\n}\n\n.hs-skel-import-action {\n  width: 72px;\n  height: 26px;\n  border-radius: 6px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .hs-skel {\n    animation: none;\n  }\n}\n";

// desktop/src/index.js
function ComposerButton({ label }) {
  const config = useQuery14({
    queryKey: [ID, "config"],
    queryFn: () => getApi().config(),
    staleTime: 6e4
  });
  if (config.data?.general?.chatButton === false) return null;
  return jsx35(Tip6, {
    label,
    children: jsx35(Button21, {
      "aria-label": label,
      onClick: () => host12.navigate(PAGE_PATH),
      size: "icon-sm",
      variant: "ghost",
      children: jsx35(icons8.CreditCard, { size: 14 })
    })
  });
}
function SubscriptionsChip(props) {
  const t = usePluginI18n3(ID);
  const { locale } = useI18n4();
  const attrs = parseChipAttrs(props?.attrs || {});
  const text = chipText(attrs, t);
  return jsx35(Tip6, {
    label: t("openPageTip"),
    children: jsx35(Button21, {
      "aria-label": text,
      dir: isRtlLocale(locale) ? "rtl" : "ltr",
      onClick: () => {
        if (attrs.filter) $filter.set(attrs.filter);
        $tab.set(attrs.view || (attrs.filter ? "all" : "overview"));
        host12.navigate(PAGE_PATH);
      },
      size: "xs",
      variant: "secondary",
      children: text
    })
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
    host12.navigate(PAGE_PATH);
  };
  return [
    {
      id: "page",
      area: ROUTES_AREA,
      data: { path: PAGE_PATH },
      render: () => jsx35(App, { ctx })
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
      id: "open-calendar",
      area: PALETTE_AREA,
      data: {
        id: "hermes-subscriptions.calendar",
        label: pick("palette.calendar", "Subscriptions: calendar"),
        keywords: ["subscriptions", "calendar", "month"],
        run: open("calendar")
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
        run: () => host12.navigate("/settings?tab=plugins&plugin=hermes-subscriptions")
      }
    },
    {
      id: "composer",
      area: COMPOSER_AREAS.actions,
      render: () => jsx35(ComposerButton, { label: pick("composer.subscriptions", "Subscriptions") })
    },
    {
      id: "directive",
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: { name: "subscriptions", render: (props) => jsx35(SubscriptionsChip, props) }
    },
    {
      id: "directive-subs",
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: { name: "subs", render: (props) => jsx35(SubscriptionsChip, props) }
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
