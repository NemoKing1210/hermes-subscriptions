/**
 * Browser-side mock backend for the static (GitHub Pages) preview build.
 *
 * Mirrors the demo scenarios and REST surface of `preview/api.py` without a
 * Python process: an in-memory store persisted to localStorage, pure overview
 * and schedule calculations, simulated Google OAuth/sync, and export helpers.
 */

const PERIODS = new Set(['monthly', 'quarterly', 'yearly', 'weekly', 'once'])
const PER_YEAR_FACTORS = { monthly: 12, quarterly: 4, yearly: 1, weekly: 52, once: 0 }
const DEFAULT_REMIND_DAYS = [3, 1]
const MAX_NAME_LEN = 120
const MAX_NOTE_LEN = 2000
const MAX_CATEGORY_LEN = 60
const MAX_REMIND_DAY = 30
const CONFLICT_POLICIES = ['ask', 'local', 'remote']
const AUTO_SYNC = ['off', '6h', 'daily', 'weekly']
const TABS = ['overview', 'month', 'calendar', 'upcoming', 'year', 'all']
const SUPPORTED_LOCALES = [
  'en',
  'ru',
  'es',
  'pt',
  'de',
  'fr',
  'it',
  'uk',
  'tr',
  'zh',
  'zh-hant',
  'ja',
  'ko',
  'ar',
]
const LOCALE_CURRENCY = {
  ru: 'RUB',
  uk: 'UAH',
  de: 'EUR',
  fr: 'EUR',
  it: 'EUR',
  es: 'EUR',
  pt: 'EUR',
  ja: 'JPY',
  ko: 'KRW',
  zh: 'CNY',
  'zh-hant': 'CNY',
  tr: 'TRY',
  ar: 'SAR',
  en: 'USD',
}
const USD_VALUES = {
  USD: 1.0,
  EUR: 1.08,
  GBP: 1.27,
  RUB: 0.0125,
  UAH: 0.024,
  JPY: 0.0066,
  CNY: 0.14,
  KRW: 0.00073,
  TRY: 0.029,
  SAR: 0.267,
  CHF: 1.12,
  CAD: 0.73,
  AUD: 0.66,
  BRL: 0.19,
  INR: 0.012,
  PLN: 0.25,
}
const CURRENCY_ALIASES = {
  '₽': 'RUB',
  руб: 'RUB',
  'руб.': 'RUB',
  rub: 'RUB',
  rur: 'RUB',
  р: 'RUB',
  $: 'USD',
  usd: 'USD',
  доллар: 'USD',
  бакс: 'USD',
  '€': 'EUR',
  eur: 'EUR',
  евро: 'EUR',
  '£': 'GBP',
  gbp: 'GBP',
  '¥': 'JPY',
  jpy: 'JPY',
  '₴': 'UAH',
  uah: 'UAH',
  '₺': 'TRY',
  try: 'TRY',
}
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const ISO_CURRENCY_RE = /^[A-Za-z]{3}$/
const CSV_HEADER = [
  'id',
  'name',
  'amount',
  'currency',
  'period',
  'day',
  'month',
  'weekday',
  'date',
  'remind_days',
  'note',
  'category',
  'frozen',
  'paid_months',
]

export class PreviewApiError extends Error {
  constructor(code, status = 400, params = {}, detail = null) {
    super(detail || code)
    this.name = 'PreviewApiError'
    this.code = code
    this.status = status
    this.params = params
    this.detail = detail
  }
}

function apiError(code, status = 400, params = {}, detail = null) {
  return new PreviewApiError(code, status, params, detail)
}

function clone(value) {
  if (value === undefined) return undefined
  return JSON.parse(JSON.stringify(value))
}

function pad(value, size = 2) {
  return String(value).padStart(size, '0')
}

function isoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function utcIso(date) {
  return `${date.toISOString().slice(0, 19)}Z`
}

function parseIsoDate(text) {
  if (typeof text !== 'string') return null
  const trimmed = text.trim()
  if (!DATE_RE.test(trimmed)) return null
  const [year, month, day] = trimmed.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
    return null
  }
  return parsed
}

function todayOf(now) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function dayDiff(later, earlier) {
  const a = Date.UTC(later.getFullYear(), later.getMonth(), later.getDate())
  const b = Date.UTC(earlier.getFullYear(), earlier.getMonth(), earlier.getDate())
  return Math.round((a - b) / 86400000)
}

function monthKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

function shiftMonth(year, month, delta) {
  const index = year * 12 + (month - 1) + delta
  return [Math.floor(index / 12), (((index % 12) + 12) % 12) + 1]
}

function monthEnd(year, month) {
  return new Date(year, month, 0)
}

function safeDate(year, month, day) {
  const last = monthEnd(year, month).getDate()
  return new Date(year, month - 1, Math.max(1, Math.min(day, last)))
}

function weekdayOf(date) {
  return (date.getDay() + 6) % 7
}

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function round1(value) {
  return Math.round((value + Number.EPSILON) * 10) / 10
}

function round8(value) {
  return Math.round(value * 1e8) / 1e8
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key)
}

function newId() {
  const cryptoApi = globalThis.crypto
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID()
  return `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function resolveLocale(value) {
  if (typeof value !== 'string' || !value.trim()) return 'en'
  const candidate = value.trim().toLowerCase().replace(/_/g, '-')
  if (SUPPORTED_LOCALES.includes(candidate)) return candidate
  const base = candidate.split('-')[0]
  return SUPPORTED_LOCALES.includes(base) ? base : 'en'
}

function normalizeCurrency(raw, fallback = 'USD') {
  if (raw === null || raw === undefined) return fallback
  const text = String(raw).trim()
  if (!text) return fallback
  const alias = CURRENCY_ALIASES[text.toLowerCase()]
  if (alias) return alias
  if (ISO_CURRENCY_RE.test(text)) return text.toUpperCase()
  return fallback
}

function resolveBaseCurrency(setting, locale) {
  if (typeof setting === 'string') {
    const text = setting.trim()
    if (text && text.toLowerCase() !== 'auto') {
      const code = normalizeCurrency(text, '')
      if (code) return code
    }
  }
  const candidate = String(locale || 'en')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
  if (LOCALE_CURRENCY[candidate]) return LOCALE_CURRENCY[candidate]
  const base = candidate.split('-')[0]
  return LOCALE_CURRENCY[base] || 'USD'
}

function rateFor(currency, base, rates) {
  const code = normalizeCurrency(currency, 'USD')
  const baseCode = normalizeCurrency(base, 'USD')
  if (code === baseCode) return 1.0
  const value = Number(rates ? rates[code] : NaN)
  if (!Number.isFinite(value) || value <= 0) return null
  return value
}

function toBase(amount, currency, base, rates) {
  if (amount === null || amount === undefined || amount === '' || typeof amount === 'boolean') return null
  const value = Number(String(amount).trim().replace(',', '.'))
  if (!Number.isFinite(value)) return null
  const rate = rateFor(currency, base, rates)
  if (rate === null) return null
  return round2(value * rate)
}

function sumByCurrency(pairs) {
  const totals = {}
  for (const [amount, currency] of pairs) {
    if (amount === null || amount === undefined || amount === '' || typeof amount === 'boolean') continue
    const value = Number(String(amount).trim().replace(',', '.'))
    if (!Number.isFinite(value)) continue
    const code = normalizeCurrency(currency, 'USD')
    totals[code] = round2((totals[code] || 0) + value)
  }
  return totals
}

function baseTotal(byCurrency, base, rates) {
  let total = 0
  const missing = []
  for (const [currency, amount] of Object.entries(byCurrency || {})) {
    if (amount === null || amount === undefined || amount === '' || typeof amount === 'boolean') continue
    const value = Number(String(amount).trim().replace(',', '.'))
    if (!Number.isFinite(value) || value === 0) continue
    const converted = toBase(value, currency, base, rates)
    if (converted === null) missing.push(normalizeCurrency(currency, 'USD'))
    else total += converted
  }
  return { value: round2(total), complete: missing.length === 0, missing }
}

function parseAmount(value) {
  if (typeof value === 'boolean') throw new TypeError('bool is not an amount')
  let number
  if (typeof value === 'number') number = value
  else {
    const text = String(value).trim().replace(',', '.')
    if (!text) throw new Error('empty amount')
    number = Number(text)
  }
  if (!Number.isFinite(number) || number < 0) throw new Error('amount out of range')
  return round2(number)
}

function tolerantAmount(value) {
  if (value === null || value === undefined || value === '') return null
  try {
    return Math.max(parseAmount(value), 0)
  } catch {
    return null
  }
}

function intInRange(value, lo, hi) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null
  if (typeof value === 'number' && !Number.isInteger(value)) return null
  if (typeof value === 'string' && !/^-?\d+$/.test(value.trim())) return null
  const number = Number(value)
  if (!Number.isFinite(number) || !Number.isInteger(number)) return null
  return Math.max(lo, Math.min(hi, number))
}

function strictInt(value, lo, hi) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null
  if (typeof value === 'number' && !Number.isInteger(value)) return null
  if (typeof value === 'string' && !/^-?\d+$/.test(value.trim())) return null
  const number = Number(value)
  if (!Number.isFinite(number) || !Number.isInteger(number)) return null
  return number >= lo && number <= hi ? number : null
}

function parseRemindDaysStrict(value) {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return [...new Set(DEFAULT_REMIND_DAYS.map(Number))].sort((a, b) => a - b)
  }
  let items
  if (typeof value === 'string')
    items = value
      .trim()
      .split(/[,\s]+/)
      .filter(Boolean)
  else if (Array.isArray(value)) items = value
  else throw apiError('invalid_remind_days')
  const result = new Set()
  for (const item of items) {
    if (typeof item === 'boolean') throw apiError('invalid_remind_days')
    if (typeof item === 'number' && !Number.isInteger(item)) throw apiError('invalid_remind_days')
    const text = String(item).trim()
    if (!/^-?\d+$/.test(text)) throw apiError('invalid_remind_days')
    const number = Number(text)
    if (number < 0 || number > MAX_REMIND_DAY) throw apiError('invalid_remind_days')
    result.add(number)
  }
  return [...result].sort((a, b) => a - b)
}

function normalizeRemindDays(value, fallback = DEFAULT_REMIND_DAYS) {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return [...new Set(fallback.map(Number))].sort((a, b) => a - b)
  }
  return parseRemindDaysStrict(value)
}

function tolerantRemindDays(value) {
  const defaults = [...new Set(DEFAULT_REMIND_DAYS.map(Number))].sort((a, b) => a - b)
  if (value === null || value === undefined || value === '') return defaults
  let items
  if (typeof value === 'string') {
    items = value
      .trim()
      .split(/[,\s]+/)
      .filter(Boolean)
    if (!items.length) return defaults
  } else if (Array.isArray(value)) {
    items = value
  } else {
    return defaults
  }
  const result = new Set()
  for (const item of items) {
    if (typeof item === 'boolean') continue
    if (typeof item === 'number' && !Number.isInteger(item)) continue
    const text = String(item).trim()
    if (!/^-?\d+$/.test(text)) continue
    const number = Number(text)
    if (number >= 0 && number <= MAX_REMIND_DAY) result.add(number)
  }
  if (!result.size && !(Array.isArray(value) && value.length === 0)) return defaults
  return [...result].sort((a, b) => a - b)
}

function paidMonthsOf(value) {
  if (!Array.isArray(value)) return []
  const months = new Set()
  for (const item of value) {
    const text = String(item ?? '')
      .trim()
      .slice(0, 7)
    if (MONTH_RE.test(text)) months.add(text)
  }
  return [...months].sort()
}

function validDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value.trim())) return null
  return parseIsoDate(value) ? value.trim() : null
}

function scheduleCore(entry) {
  const keys = [
    'name',
    'amount',
    'currency',
    'period',
    'day',
    'month',
    'weekday',
    'date',
    'remind_days',
    'note',
    'category',
    'frozen',
    'frozen_since',
    'frozen_note',
    'paid_months',
  ]
  const out = {}
  for (const key of keys) if (hasOwn(entry, key)) out[key] = entry[key]
  return out
}

function applySchedule(payload, existing, period, today) {
  const same = existing && existing.period === period
  const out = {}
  if (period === 'once') {
    const raw = hasOwn(payload, 'date') ? payload.date : same ? existing.date : null
    const cleaned = validDate(raw)
    if (cleaned === null) throw apiError('invalid_date')
    out.date = cleaned
    return out
  }
  if (period === 'weekly') {
    let raw = payload.weekday
    if (raw === null || raw === undefined || raw === '') raw = same ? existing.weekday : 0
    const weekday = strictInt(raw, 0, 6)
    if (weekday === null) throw apiError('invalid_weekday')
    out.weekday = weekday
    return out
  }
  const rawDay = hasOwn(payload, 'day') ? payload.day : same ? existing.day : null
  if (rawDay === null || rawDay === undefined || rawDay === '') throw apiError('invalid_day')
  const day = strictInt(rawDay, 1, 31)
  if (day === null) throw apiError('invalid_day')
  out.day = day
  if (period === 'yearly') {
    const rawMonth = hasOwn(payload, 'month') ? payload.month : same ? existing.month : null
    if (rawMonth === null || rawMonth === undefined || rawMonth === '') throw apiError('invalid_month')
    const month = strictInt(rawMonth, 1, 12)
    if (month === null) throw apiError('invalid_month')
    out.month = month
  } else if (period === 'quarterly') {
    let rawMonth = payload.month
    if (rawMonth === null || rawMonth === undefined || rawMonth === '') {
      rawMonth = same ? existing.month : null
    }
    if (rawMonth === null || rawMonth === undefined || rawMonth === '') rawMonth = today.getMonth() + 1
    const month = strictInt(rawMonth, 1, 12)
    if (month === null) throw apiError('invalid_month')
    out.month = month
  }
  return out
}

function normalizeStoredSubscription(raw, { now = utcIso(new Date()), today = todayOf(new Date()) } = {}) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const name = String(source.name || '')
    .trim()
    .slice(0, MAX_NAME_LEN)
  const entry = { id: String(source.id || '').trim() || newId(), name }
  const amount = tolerantAmount(source.amount)
  if (amount !== null) entry.amount = amount
  entry.currency = normalizeCurrency(source.currency, 'USD')
  let period = String(source.period || 'monthly')
    .trim()
    .toLowerCase()
  if (!PERIODS.has(period)) period = 'monthly'
  entry.period = period
  if (period === 'once') {
    entry.date = validDate(source.date) || isoDate(today)
  } else if (period === 'weekly') {
    const weekday = intInRange(source.weekday, 0, 6)
    entry.weekday = weekday === null ? 0 : weekday
  } else {
    const day = intInRange(source.day, 1, 31)
    entry.day = day === null ? 1 : day
    if (period === 'yearly' || period === 'quarterly') {
      const month = intInRange(source.month, 1, 12)
      entry.month = month === null ? (period === 'quarterly' ? today.getMonth() + 1 : 1) : month
    }
  }
  entry.remind_days = tolerantRemindDays(source.remind_days)
  entry.note = String(source.note || '')
    .trim()
    .slice(0, MAX_NOTE_LEN)
  entry.category = String(source.category || '')
    .trim()
    .slice(0, MAX_CATEGORY_LEN)
  const frozen = Boolean(source.frozen)
  entry.frozen = frozen
  if (frozen) {
    entry.frozen_since = validDate(source.frozen_since) || isoDate(today)
    if (source.frozen_note) entry.frozen_note = String(source.frozen_note).trim()
  }
  const paid = paidMonthsOf(source.paid_months)
  if (paid.length) entry.paid_months = paid
  const created = typeof source.created_at === 'string' && source.created_at ? source.created_at : now
  const updated = typeof source.updated_at === 'string' && source.updated_at ? source.updated_at : created
  entry.created_at = created
  entry.updated_at = updated
  const revision = Number(source.revision || 1)
  entry.revision = Math.max(1, Number.isFinite(revision) ? Math.trunc(revision) : 1)
  return entry
}

function buildSubscription(
  payload,
  existing = null,
  { now = utcIso(new Date()), today = todayOf(new Date()) } = {}
) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw apiError('bad_request')
  const base = existing ? normalizeStoredSubscription(existing, { now, today }) : null
  const pick = (key, fallback) => {
    if (hasOwn(payload, key)) return payload[key]
    if (base && hasOwn(base, key)) return base[key]
    return fallback
  }
  const name = String(pick('name', base ? base.name : '') || '').trim()
  if (!name || name.length > MAX_NAME_LEN) throw apiError('invalid_name')
  const currency = normalizeCurrency(pick('currency', 'USD'), '')
  if (!currency) throw apiError('invalid_currency')
  const period = String(pick('period', 'monthly') || '')
    .trim()
    .toLowerCase()
  if (!PERIODS.has(period)) throw apiError('invalid_period')
  const entry = { id: base ? base.id : String(payload.id || '').trim() || newId(), name }
  let amount
  if (hasOwn(payload, 'amount')) {
    const raw = payload.amount
    if (raw === null || raw === '') amount = null
    else {
      try {
        amount = parseAmount(raw)
      } catch {
        throw apiError('invalid_amount')
      }
    }
  } else {
    amount = base ? (base.amount ?? null) : null
  }
  if (amount !== null) entry.amount = amount
  entry.currency = currency
  entry.period = period
  Object.assign(entry, applySchedule(payload, base, period, today))
  if (hasOwn(payload, 'remind_days')) entry.remind_days = normalizeRemindDays(payload.remind_days)
  else
    entry.remind_days = base
      ? [...(base.remind_days || DEFAULT_REMIND_DAYS)]
      : [...DEFAULT_REMIND_DAYS].sort((a, b) => a - b)
  entry.note = String(pick('note', '') || '')
    .trim()
    .slice(0, MAX_NOTE_LEN)
  entry.category = String(pick('category', '') || '')
    .trim()
    .slice(0, MAX_CATEGORY_LEN)
  const frozen = hasOwn(payload, 'frozen') ? Boolean(payload.frozen) : base ? Boolean(base.frozen) : false
  entry.frozen = frozen
  if (frozen) {
    if (payload.frozen_since) entry.frozen_since = String(payload.frozen_since).slice(0, 10)
    else if (base && base.frozen_since) entry.frozen_since = base.frozen_since
    else entry.frozen_since = isoDate(today)
    const frozenNote = hasOwn(payload, 'frozen_note') ? payload.frozen_note : base ? base.frozen_note : null
    if (frozenNote) entry.frozen_note = String(frozenNote).trim()
  }
  let paid
  if (hasOwn(payload, 'paid_months')) {
    paid = paidMonthsOf(payload.paid_months)
    if (payload.paid_months && !Array.isArray(payload.paid_months)) {
      throw apiError('validation_error', 400, { field: 'paid_months' })
    }
  } else {
    paid = base ? paidMonthsOf(base.paid_months) : []
  }
  if (paid.length) entry.paid_months = paid
  if (!base) {
    entry.created_at = now
    entry.updated_at = now
    entry.revision = 1
    return entry
  }
  const currentCore = scheduleCore(entry)
  const baseCore = scheduleCore(base)
  if (JSON.stringify(currentCore) === JSON.stringify(baseCore)) {
    entry.created_at = base.created_at
    entry.updated_at = base.updated_at
    entry.revision = base.revision
  } else {
    entry.created_at = base.created_at
    entry.updated_at = now
    entry.revision = Number(base.revision || 1) + 1
  }
  return entry
}

function periodOf(entry) {
  const value = String(entry.period || 'monthly')
    .trim()
    .toLowerCase()
  return PERIODS.has(value) ? value : 'monthly'
}

function intField(entry, key, lo, hi, fallback) {
  const value = entry[key]
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallback
  }
  if (typeof value === 'number' && !Number.isInteger(value)) return fallback
  if (typeof value === 'string' && !/^-?\d+$/.test(value.trim())) return fallback
  const number = Number(value)
  if (!Number.isFinite(number) || !Number.isInteger(number)) return fallback
  return Math.max(lo, Math.min(hi, number))
}

function onceDate(entry) {
  return parseIsoDate(entry.date)
}

function monthlyFields(entry) {
  return [
    intField(entry, 'day', 1, 31, 1),
    intField(entry, 'month', 1, 12, 1),
    intField(entry, 'weekday', 0, 6, 0),
  ]
}

function matchesAnchor(period, month, anchorMonth) {
  if (period === 'monthly') return true
  if (period === 'quarterly') return (((month - anchorMonth) % 3) + 3) % 3 === 0
  if (period === 'yearly') return month === anchorMonth
  return false
}

function nextCharge(entry, today) {
  const period = periodOf(entry)
  if (period === 'once') {
    const due = onceDate(entry)
    return due && due.getTime() >= today.getTime() ? due : null
  }
  if (period === 'weekly') {
    const weekday = intField(entry, 'weekday', 0, 6, 0)
    return addDays(today, (weekday - weekdayOf(today) + 7) % 7)
  }
  const [day, anchorMonth] = monthlyFields(entry)
  for (let offset = 0; offset < 121; offset += 1) {
    const [year, month] = shiftMonth(today.getFullYear(), today.getMonth() + 1, offset)
    if (!matchesAnchor(period, month, anchorMonth)) continue
    const candidate = safeDate(year, month, day)
    if (candidate.getTime() >= today.getTime()) return candidate
  }
  return null
}

function chargesBetween(entry, start, end) {
  if (start.getTime() > end.getTime()) return []
  const period = periodOf(entry)
  if (period === 'once') {
    const due = onceDate(entry)
    return due && due.getTime() >= start.getTime() && due.getTime() <= end.getTime() ? [due] : []
  }
  if (period === 'weekly') {
    const weekday = intField(entry, 'weekday', 0, 6, 0)
    let cursor = addDays(start, (weekday - weekdayOf(start) + 7) % 7)
    const result = []
    while (cursor.getTime() <= end.getTime()) {
      result.push(cursor)
      cursor = addDays(cursor, 7)
    }
    return result
  }
  const [day, anchorMonth] = monthlyFields(entry)
  const span = end.getFullYear() * 12 + end.getMonth() + 1 - (start.getFullYear() * 12 + start.getMonth() + 1)
  const result = []
  for (let offset = 0; offset < Math.max(span, 0) + 1; offset += 1) {
    const [year, month] = shiftMonth(start.getFullYear(), start.getMonth() + 1, offset)
    if (!matchesAnchor(period, month, anchorMonth)) continue
    const candidate = safeDate(year, month, day)
    if (candidate.getTime() >= start.getTime() && candidate.getTime() <= end.getTime()) {
      result.push(candidate)
    }
  }
  return result
}

function perYear(entry) {
  if (entry.amount === null || entry.amount === undefined || entry.amount === '') return null
  if (typeof entry.amount === 'boolean') return null
  const amount = Number(String(entry.amount).trim().replace(',', '.'))
  if (!Number.isFinite(amount)) return null
  const factor = PER_YEAR_FACTORS[periodOf(entry)]
  if (factor === undefined) return null
  return round2(amount * factor)
}

function isPaid(entry, when) {
  const months = entry.paid_months
  if (!Array.isArray(months)) return false
  const target = monthKey(when)
  return months.some((item) => String(item).trim().slice(0, 7) === target)
}

function dayAfterMonths(day, months) {
  const [year, month] = shiftMonth(day.getFullYear(), day.getMonth() + 1, months)
  return new Date(year, month - 1, 1)
}

function enrichEntry(entry, { today, rates, base, monthStart, monthEnd: monthEndDate, now }) {
  const enriched = normalizeStoredSubscription(entry, { now, today })
  const nxt = nextCharge(enriched, today)
  enriched.next_charge = nxt ? isoDate(nxt) : null
  enriched.next_month = nxt ? monthKey(nxt) : null
  enriched.next_paid = Boolean(nxt) && isPaid(enriched, nxt)
  enriched.days_left = nxt ? dayDiff(nxt, today) : null
  const yearly = perYear(enriched)
  enriched.per_year = yearly
  enriched.per_month = yearly ? round2(yearly / 12) : yearly
  const currency = enriched.currency
  enriched.base_year = toBase(yearly, currency, base, rates)
  enriched.base_next = toBase(enriched.amount, currency, base, rates)
  const monthDates = chargesBetween(enriched, monthStart, monthEndDate)
  const first = monthDates[0] || null
  enriched.month_charge = first ? isoDate(first) : null
  enriched.paid_this_month = Boolean(first) && isPaid(enriched, first)
  enriched.reminder_only =
    (enriched.amount === null || enriched.amount === undefined) && enriched.period === 'once'
  return enriched
}

function chargeItem(entry, when, today) {
  return {
    id: entry.id ?? null,
    name: entry.name,
    date: isoDate(when),
    amount: entry.amount ?? null,
    currency: entry.currency,
    passed: when.getTime() < today.getTime(),
    paid: isPaid(entry, when),
    category: entry.category || '',
  }
}

function chargesForEntries(entries, start, end, today) {
  const charges = []
  for (const entry of entries) {
    for (const when of chargesBetween(entry, start, end)) {
      charges.push(chargeItem(entry, when, today))
    }
  }
  charges.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1
    if (a.name !== b.name) return a.name < b.name ? -1 : 1
    return 0
  })
  return charges
}

function sumCharges(charges) {
  return sumByCurrency(charges.map((charge) => [charge.amount, charge.currency]))
}

function buildOverview(
  entries,
  { today, rates, base, daysHorizon = 30, monthsAhead = 12, historyMonths = 0, now = utcIso(new Date()) } = {}
) {
  const horizonDays = Math.max(1, Math.min(Number(daysHorizon) || 30, 730))
  const months = Math.max(1, Math.min(Number(monthsAhead) || 12, 36))
  const historyCount = Math.max(0, Math.min(Number(historyMonths) || 0, 36))
  const normalized = entries
    .filter((raw) => raw && typeof raw === 'object' && !Array.isArray(raw))
    .map((raw) => normalizeStoredSubscription(raw, { today, now }))
  const activeRaw = normalized.filter((entry) => !entry.frozen)
  const frozenRaw = normalized.filter((entry) => entry.frozen)
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const [nextYear, nextMonth] = shiftMonth(today.getFullYear(), today.getMonth() + 1, 1)
  const monthEndDate = new Date(nextYear, nextMonth - 1, 0)
  const enrichOptions = { today, rates, base, monthStart, monthEnd: monthEndDate, now }
  const active = activeRaw.map((entry) => enrichEntry(entry, enrichOptions))
  const frozenEntries = frozenRaw.map((entry) => enrichEntry(entry, enrichOptions))
  const warnings = active
    .filter((entry) => (entry.amount === null || entry.amount === undefined) && entry.period !== 'once')
    .map((entry) => ({ code: 'missing_amount', params: { name: entry.name } }))
  const upcoming = active
    .filter((entry) => entry.next_charge)
    .sort((a, b) => (a.next_charge < b.next_charge ? -1 : a.next_charge > b.next_charge ? 1 : 0))
  const upcomingHorizon = upcoming.filter(
    (entry) => entry.days_left !== null && entry.days_left <= horizonDays
  )
  const monthCharges = chargesForEntries(active, monthStart, monthEndDate, today)
  const paidCharges = monthCharges.filter((charge) => charge.paid)
  const unpaidCharges = monthCharges.filter((charge) => !charge.paid)
  const remainderCharges = unpaidCharges.filter((charge) => !charge.passed)
  const monthByCurrency = sumCharges(monthCharges)
  const paidByCurrency = sumCharges(paidCharges)
  const unpaidByCurrency = sumCharges(unpaidCharges)
  const remainderByCurrency = sumCharges(remainderCharges)
  const yearEnd = dayAfterMonths(today, months)
  const yearEndIso = isoDate(yearEnd)
  const recurring = active.filter((entry) => entry.period !== 'once' && entry.per_year !== null)
  const yearlyByCurrency = sumByCurrency(recurring.map((entry) => [entry.per_year, entry.currency]))
  const oneOffEntries = active.filter(
    (entry) => entry.period === 'once' && entry.next_charge && entry.next_charge <= yearEndIso
  )
  const oneOff = oneOffEntries.map((entry) => ({
    name: entry.name,
    date: entry.next_charge,
    amount: entry.amount ?? null,
    currency: entry.currency,
  }))
  const oneOffByCurrency = sumByCurrency(oneOffEntries.map((entry) => [entry.amount, entry.currency]))
  const yearlyTotal = baseTotal(yearlyByCurrency, base, rates)
  const oneOffTotal = baseTotal(oneOffByCurrency, base, rates)
  const totalAll = round2(yearlyTotal.value + oneOffTotal.value)
  const timeline = []
  for (let index = 0; index < months; index += 1) {
    const [year, month] = shiftMonth(today.getFullYear(), today.getMonth() + 1, index)
    const start = new Date(year, month - 1, 1)
    const end = new Date(year, month, 0)
    const charges = chargesForEntries(active, start, end, today)
    const byCurrency = sumCharges(charges)
    const paidMap = sumCharges(charges.filter((charge) => charge.paid))
    const unpaidMap = sumCharges(charges.filter((charge) => !charge.paid))
    timeline.push({
      year,
      month,
      label: `${pad(month)}.${year}`,
      is_current: index === 0,
      charges,
      by_currency: byCurrency,
      paid_by_currency: paidMap,
      unpaid_by_currency: unpaidMap,
      total: baseTotal(byCurrency, base, rates),
      paid_total: baseTotal(paidMap, base, rates),
      unpaid_total: baseTotal(unpaidMap, base, rates),
    })
  }
  const history = []
  for (let offset = -historyCount; offset < 0; offset += 1) {
    const [year, month] = shiftMonth(today.getFullYear(), today.getMonth() + 1, offset)
    const start = new Date(year, month - 1, 1)
    const end = new Date(year, month, 0)
    const charges = chargesForEntries(active, start, end, today)
    const byCurrency = sumCharges(charges)
    const paidMap = sumCharges(charges.filter((charge) => charge.paid))
    const unpaidMap = sumCharges(charges.filter((charge) => !charge.paid))
    history.push({
      year,
      month,
      label: `${pad(month)}.${year}`,
      is_current: false,
      charges,
      by_currency: byCurrency,
      paid_by_currency: paidMap,
      unpaid_by_currency: unpaidMap,
      total: baseTotal(byCurrency, base, rates),
      paid_total: baseTotal(paidMap, base, rates),
      unpaid_total: baseTotal(unpaidMap, base, rates),
    })
  }
  const categoryBuckets = new Map()
  for (const entry of active) {
    const name = entry.category || ''
    if (!categoryBuckets.has(name)) {
      categoryBuckets.set(name, {
        category: name,
        items: 0,
        by_currency: {},
        one_off_by_currency: {},
      })
    }
    const bucket = categoryBuckets.get(name)
    bucket.items += 1
    if (entry.per_year) {
      const currency = entry.currency
      bucket.by_currency[currency] = round2((bucket.by_currency[currency] || 0) + Number(entry.per_year))
    }
    if (
      entry.period === 'once' &&
      entry.amount !== null &&
      entry.amount !== undefined &&
      entry.next_charge &&
      entry.next_charge <= yearEndIso
    ) {
      const currency = entry.currency
      const amount = Number(entry.amount)
      bucket.by_currency[currency] = round2((bucket.by_currency[currency] || 0) + amount)
      bucket.one_off_by_currency[currency] = round2((bucket.one_off_by_currency[currency] || 0) + amount)
    }
  }
  const categories = [...categoryBuckets.values()]
    .map((bucket) => ({ ...bucket, total: baseTotal(bucket.by_currency, base, rates) }))
    .sort((a, b) => {
      if (b.total.value !== a.total.value) return b.total.value - a.total.value
      return a.category < b.category ? -1 : a.category > b.category ? 1 : 0
    })
  const horizonByCurrency = sumByCurrency(upcomingHorizon.map((entry) => [entry.amount, entry.currency]))
  const horizonPaidByCurrency = sumByCurrency(
    upcomingHorizon.filter((entry) => entry.paid_this_month).map((entry) => [entry.amount, entry.currency])
  )
  const horizonUnpaidByCurrency = sumByCurrency(
    upcomingHorizon.filter((entry) => !entry.paid_this_month).map((entry) => [entry.amount, entry.currency])
  )
  const frozenMonthCharges = chargesForEntries(frozenEntries, monthStart, monthEndDate, today).map(
    (charge) => ({
      name: charge.name,
      date: charge.date,
      amount: charge.amount,
      currency: charge.currency,
    })
  )
  const frozenMonthByCurrency = sumByCurrency(
    frozenMonthCharges.map((charge) => [charge.amount, charge.currency])
  )
  const frozenYearByCurrency = sumByCurrency(
    frozenEntries.filter((entry) => entry.per_year !== null).map((entry) => [entry.per_year, entry.currency])
  )
  const frozenYearTotal = baseTotal(frozenYearByCurrency, base, rates)
  const frozenPerMonth = round2(frozenYearTotal.value / 12)
  const top = active
    .filter((entry) => entry.base_year)
    .sort((a, b) => b.base_year - a.base_year)
    .slice(0, 5)
  const currencyShare = {}
  for (const [currency, value] of Object.entries(yearlyByCurrency)) {
    const converted = toBase(value, currency, base, rates)
    if (converted && yearlyTotal.value) {
      currencyShare[currency] = round1((converted / yearlyTotal.value) * 100)
    }
  }
  const paidMonths = [
    ...new Set(
      active.flatMap((entry) =>
        Array.isArray(entry.paid_months) ? entry.paid_months.filter((item) => typeof item === 'string') : []
      )
    ),
  ].sort()
  return {
    today: isoDate(today),
    base_currency: base,
    entries: [...active, ...frozenEntries],
    frozen: {
      count: frozenEntries.length,
      entries: frozenEntries,
      month: {
        charges: frozenMonthCharges,
        by_currency: frozenMonthByCurrency,
        total: baseTotal(frozenMonthByCurrency, base, rates),
      },
      next: frozenEntries
        .filter((entry) => entry.next_charge)
        .map((entry) => ({
          name: entry.name,
          amount: entry.amount ?? null,
          currency: entry.currency,
          next_charge: entry.next_charge,
        })),
      yearly: {
        by_currency: frozenYearByCurrency,
        per_month: frozenPerMonth,
        total: frozenYearTotal,
      },
    },
    upcoming: upcomingHorizon,
    upcoming_all: upcoming,
    month: {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      label: monthKey(today),
      charges: monthCharges,
      by_currency: monthByCurrency,
      total: baseTotal(monthByCurrency, base, rates),
      paid: {
        charges: paidCharges,
        by_currency: paidByCurrency,
        total: baseTotal(paidByCurrency, base, rates),
      },
      unpaid: {
        charges: unpaidCharges,
        by_currency: unpaidByCurrency,
        total: baseTotal(unpaidByCurrency, base, rates),
      },
      remaining: {
        charges: remainderCharges,
        by_currency: remainderByCurrency,
        total: baseTotal(remainderByCurrency, base, rates),
      },
    },
    horizon: {
      days: horizonDays,
      by_currency: horizonByCurrency,
      total: baseTotal(horizonByCurrency, base, rates),
      paid_by_currency: horizonPaidByCurrency,
      paid_total: baseTotal(horizonPaidByCurrency, base, rates),
      unpaid_by_currency: horizonUnpaidByCurrency,
      unpaid_total: baseTotal(horizonUnpaidByCurrency, base, rates),
    },
    insights: {
      per_day: round2(totalAll / 365),
      per_month: round2(totalAll / 12),
      top: top.map((entry) => ({
        name: entry.name,
        amount: entry.amount ?? null,
        currency: entry.currency,
        period: entry.period,
        per_year: entry.per_year,
        base_year: entry.base_year,
      })),
      currency_share: currencyShare,
      paid_ahead: {
        count: paidCharges.length,
        by_currency: paidByCurrency,
        total: baseTotal(paidByCurrency, base, rates),
      },
      unpaid: {
        count: unpaidCharges.length,
        by_currency: unpaidByCurrency,
        total: baseTotal(unpaidByCurrency, base, rates),
      },
      paid_months: paidMonths,
      frozen_count: frozenEntries.length,
      frozen_per_month: frozenPerMonth,
      frozen_per_year: frozenYearTotal.value,
    },
    yearly: {
      by_currency: yearlyByCurrency,
      total: yearlyTotal,
      recurring_entries: recurring.length,
      one_off: oneOff,
      one_off_by_currency: oneOffByCurrency,
      one_off_total: oneOffTotal,
      total_all: totalAll,
    },
    timeline,
    history,
    categories,
    rates,
    warnings,
  }
}

function stripConverted(node) {
  if (Array.isArray(node)) return node.map(stripConverted)
  if (node && typeof node === 'object') {
    if ('value' in node && 'complete' in node && 'missing' in node) {
      return {
        value: null,
        complete: false,
        missing: [...(node.missing || [])].sort(),
      }
    }
    const out = {}
    for (const [key, value] of Object.entries(node)) {
      if (
        [
          'base_year',
          'base_next',
          'per_day',
          'per_month',
          'frozen_per_month',
          'frozen_per_year',
          'total_all',
        ].includes(key)
      ) {
        out[key] = null
      } else if (key === 'currency_share') {
        out[key] = {}
      } else {
        out[key] = stripConverted(value)
      }
    }
    return out
  }
  return node
}

const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const TELEGRAM_TARGET_RE = /^[a-z][a-z0-9_-]*(?::[^\s]+)?$/

function defaultConfig() {
  return {
    version: 3,
    general: {
      baseCurrency: 'auto',
      convert: true,
      defaultTab: 'overview',
      horizonDays: 30,
      defaultRemindDays: [3, 1],
      chatButton: true,
    },
    notifications: {
      telegram: {
        enabled: false,
        time: '09:00',
        target: 'telegram',
      },
      schedule: 'daily',
      weekday: 0,
      remind_on_day: true,
    },
    budgets: { monthly: 0, yearly: 0, categories: {} },
  }
}

function normalizeConfig(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const general =
    source.general && typeof source.general === 'object' && !Array.isArray(source.general)
      ? source.general
      : {}
  const defaults = defaultConfig().general
  let baseCurrency = 'auto'
  if (typeof general.baseCurrency === 'string') {
    const text = general.baseCurrency.trim()
    if (text.toLowerCase() === 'auto') baseCurrency = 'auto'
    else if (ISO_CURRENCY_RE.test(text)) baseCurrency = text.toUpperCase()
  }
  let horizonDays = Number(general.horizonDays)
  if (typeof general.horizonDays === 'boolean' || !Number.isFinite(horizonDays)) {
    horizonDays = defaults.horizonDays
  } else horizonDays = Math.max(7, Math.min(730, Math.trunc(horizonDays)))
  let remindDays = [...defaults.defaultRemindDays]
  const rawRemind = general.defaultRemindDays
  if (Array.isArray(rawRemind) || typeof rawRemind === 'string') {
    const items =
      typeof rawRemind === 'string'
        ? rawRemind
            .trim()
            .split(/[,\s]+/)
            .filter(Boolean)
        : rawRemind
    const parsed = []
    for (const item of items) {
      if (typeof item === 'boolean') continue
      const number = Number(item)
      if (!Number.isInteger(number) || number < 0 || number > MAX_REMIND_DAY) continue
      parsed.push(number)
    }
    if (parsed.length || (Array.isArray(rawRemind) && rawRemind.length === 0)) {
      remindDays = [...new Set(parsed)].sort((a, b) => a - b)
    }
  }
  const notifications =
    source.notifications && typeof source.notifications === 'object' && !Array.isArray(source.notifications)
      ? source.notifications
      : {}
  const telegram =
    notifications.telegram &&
    typeof notifications.telegram === 'object' &&
    !Array.isArray(notifications.telegram)
      ? notifications.telegram
      : {}
  const budgetsSource =
    source.budgets && typeof source.budgets === 'object' && !Array.isArray(source.budgets)
      ? source.budgets
      : {}
  const budgetAmount = (value) => {
    if (typeof value === 'boolean' || value === null || value === undefined) return 0
    const number = Number(String(value).trim().replace(',', '.'))
    return Number.isFinite(number) && number > 0 ? round2(number) : 0
  }
  const categoryBudgets = {}
  if (
    budgetsSource.categories &&
    typeof budgetsSource.categories === 'object' &&
    !Array.isArray(budgetsSource.categories)
  ) {
    for (const [rawName, rawAmount] of Object.entries(budgetsSource.categories)) {
      const name = String(rawName || '')
        .trim()
        .slice(0, MAX_CATEGORY_LEN)
      const amount = budgetAmount(rawAmount)
      if (name && amount > 0) categoryBudgets[name] = amount
    }
  }
  return {
    version: 3,
    general: {
      baseCurrency,
      convert: typeof general.convert === 'boolean' ? general.convert : defaults.convert,
      defaultTab:
        typeof general.defaultTab === 'string' && TABS.includes(general.defaultTab)
          ? general.defaultTab
          : defaults.defaultTab,
      horizonDays,
      defaultRemindDays: remindDays,
      chatButton: typeof general.chatButton === 'boolean' ? general.chatButton : defaults.chatButton,
    },
    notifications: {
      telegram: {
        enabled: typeof telegram.enabled === 'boolean' ? telegram.enabled : false,
        time:
          typeof telegram.time === 'string' && TIME_RE.test(telegram.time.trim())
            ? telegram.time.trim()
            : '09:00',
        target:
          typeof telegram.target === 'string' && TELEGRAM_TARGET_RE.test(telegram.target.trim())
            ? telegram.target.trim()
            : 'telegram',
      },
      schedule: ['daily', 'weekly'].includes(notifications.schedule) ? notifications.schedule : 'daily',
      weekday:
        Number.isInteger(notifications.weekday) && notifications.weekday >= 0 && notifications.weekday <= 6
          ? notifications.weekday
          : 0,
      remind_on_day: typeof notifications.remind_on_day === 'boolean' ? notifications.remind_on_day : true,
    },
    budgets: {
      monthly: budgetAmount(budgetsSource.monthly),
      yearly: budgetAmount(budgetsSource.yearly),
      categories: categoryBudgets,
    },
  }
}

function mergeConfig(base, patch) {
  const result = clone(base)
  for (const [key, value] of Object.entries(patch || {})) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      result[key] &&
      typeof result[key] === 'object'
    ) {
      result[key] = mergeConfig(result[key], value)
    } else {
      result[key] = clone(value)
    }
  }
  return result
}

function idleSync() {
  return {
    running: false,
    phase: 'idle',
    total: 0,
    processed: 0,
    created: 0,
    updated: 0,
    deleted: 0,
    pulled: 0,
    conflicts: 0,
    warnings: [],
    started_at: null,
    finished_at: null,
    error: null,
    cancel_requested: false,
    rerun_requested: false,
  }
}

function baseGoogleState() {
  return {
    connected: false,
    state: 'not_configured',
    auth: {
      state: 'not_configured',
      has_client: false,
      has_token: false,
      has_refresh: false,
      scopes: [],
      expiry: null,
      client_id: null,
      token_path: null,
      error: null,
    },
    calendars: [
      {
        id: 'cal-subscriptions',
        summary: 'Subscriptions',
        primary: true,
        timeZone: 'UTC',
        accessRole: 'owner',
      },
      {
        id: 'cal-personal',
        summary: 'Personal',
        primary: false,
        timeZone: 'UTC',
        accessRole: 'owner',
      },
      {
        id: 'cal-work',
        summary: 'Work',
        primary: false,
        timeZone: 'UTC',
        accessRole: 'writer',
      },
    ],
    calendar: null,
    policies: {
      conflictPolicy: 'ask',
      syncOnChange: true,
      autoSync: 'off',
      syncDebounceMs: 1500,
    },
    last_sync: null,
    conflicts: [],
    needs_import_review: false,
    import_items: [],
  }
}

function connectedGoogleState(now, withReview = false) {
  const state = baseGoogleState()
  state.connected = true
  state.state = 'ready'
  state.auth = {
    state: 'ready',
    has_client: true,
    has_token: true,
    has_refresh: true,
    scopes: ['https://www.googleapis.com/auth/calendar.events'],
    expiry: utcIso(new Date(now.getTime() + 3600000)),
    client_id: 'preview-demo-client.apps.googleusercontent.com',
    token_path: 'preview://sandbox-token',
    error: null,
  }
  state.calendar = state.calendars[0]
  state.last_sync = {
    at: utcIso(new Date(now.getTime() - 3600000)),
    status: 'ok',
  }
  state.needs_import_review = withReview
  return state
}

function seedConflicts(nowIso) {
  return [
    {
      id: 'conflict-amount-note',
      kind: 'field_conflict',
      subscriptionId: 'sub-netflix',
      eventId: 'evt-netflix-1',
      version: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      base: { name: 'Netflix', amount: 15.99, note: 'Standard plan' },
      local: { name: 'Netflix', amount: 17.99, note: 'Standard plan' },
      remote: { name: 'Netflix', amount: 15.99, note: 'Family plan' },
      suggested: { name: 'Netflix', amount: 15.99, note: 'Standard plan' },
      fields: [
        { field: 'amount', base: 15.99, local: 17.99, remote: 15.99 },
        { field: 'note', base: 'Standard plan', local: 'Standard plan', remote: 'Family plan' },
      ],
      localRevision: 2,
    },
    {
      id: 'conflict-adobe-remote',
      kind: 'remote_deleted',
      subscriptionId: 'sub-adobe',
      eventId: 'evt-adobe-9',
      version: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      base: { name: 'Adobe Creative Cloud', amount: 29.99 },
      local: { name: 'Adobe Creative Cloud', amount: 29.99 },
      remote: null,
      suggested: { name: 'Adobe Creative Cloud', amount: 29.99 },
      fields: [],
      localRevision: 1,
    },
  ]
}

function seedImportItems() {
  return [
    {
      remoteId: 'evt-import-1',
      source: 'managed',
      fields: {
        id: 'sub-youtube',
        name: 'YouTube Premium',
        amount: 11.99,
        currency: 'USD',
        period: 'monthly',
        day: 14,
        category: 'Entertainment',
        note: 'Imported from calendar',
        remind_days: [3, 1],
      },
      confidence: 'high',
      rawSummary: 'YouTube Premium',
      matchedSubscriptionId: null,
      duplicateOf: null,
      parseNote: null,
    },
    {
      remoteId: 'evt-import-2',
      source: 'unmarked',
      fields: {
        name: 'Netflix',
        amount: 15.99,
        currency: 'USD',
        period: 'monthly',
        day: 5,
        category: 'Entertainment',
        remind_days: [3, 1],
      },
      confidence: 'medium',
      rawSummary: 'Netflix subscription',
      matchedSubscriptionId: 'sub-netflix',
      duplicateOf: 'sub-netflix',
      parseNote: 'Matches an existing subscription',
    },
    {
      remoteId: 'evt-import-3',
      source: 'managed',
      fields: {
        id: 'sub-dropbox',
        name: 'Dropbox Plus',
        amount: 9.99,
        currency: 'USD',
        period: 'monthly',
        day: 8,
        category: 'Cloud',
        remind_days: [3],
      },
      confidence: 'high',
      rawSummary: 'Dropbox Plus',
      matchedSubscriptionId: null,
      duplicateOf: null,
      parseNote: null,
    },
  ]
}

function demoPayloads(today) {
  const month = monthKey(today)
  return [
    {
      id: 'sub-netflix',
      name: 'Netflix',
      amount: 15.99,
      currency: 'USD',
      period: 'monthly',
      day: 5,
      category: 'Entertainment',
      note: 'Standard plan',
      remind_days: [3, 1],
      paid_months: [month],
    },
    {
      id: 'sub-spotify',
      name: 'Spotify Family',
      amount: 10.99,
      currency: 'EUR',
      period: 'monthly',
      day: 12,
      category: 'Music',
      note: 'Shared with family',
      remind_days: [2],
      paid_months: [month],
    },
    {
      id: 'sub-yandex',
      name: 'Yandex Plus',
      amount: 399,
      currency: 'RUB',
      period: 'monthly',
      day: 18,
      category: 'Services',
      note: '',
      remind_days: [3, 1],
    },
    {
      id: 'sub-adobe',
      name: 'Adobe Creative Cloud',
      amount: 29.99,
      currency: 'USD',
      period: 'monthly',
      day: 22,
      category: 'Software',
      note: 'Photography plan',
      remind_days: [5, 1],
    },
    {
      id: 'sub-notion',
      name: 'Notion Plus',
      amount: 96,
      currency: 'USD',
      period: 'yearly',
      month: today.getMonth() + 1,
      day: 28,
      category: 'Productivity',
      note: 'Annual renewal',
      remind_days: [7, 1],
    },
    {
      id: 'sub-copilot',
      name: 'GitHub Copilot',
      amount: 10,
      currency: 'USD',
      period: 'monthly',
      day: 1,
      category: 'Software',
      remind_days: [1],
      paid_months: [month],
    },
    {
      id: 'sub-domain',
      name: 'Domain renewal',
      amount: 12,
      currency: 'EUR',
      period: 'yearly',
      month: today.getMonth() + 1,
      day: 30,
      category: 'Hosting',
      note: 'example.dev',
      remind_days: [7, 3, 1],
    },
    {
      id: 'sub-fitness',
      name: 'Fitness Club',
      amount: 4500,
      currency: 'RUB',
      period: 'quarterly',
      month: today.getMonth() + 1,
      day: 20,
      category: 'Health',
      note: 'Quarterly membership',
      remind_days: [3, 1],
    },
    {
      id: 'sub-backblaze',
      name: 'Backblaze Backup',
      amount: 79,
      currency: 'USD',
      period: 'once',
      date: isoDate(addDays(today, 20)),
      category: 'Hardware',
      note: 'Annual plan',
      remind_days: [3],
    },
    {
      id: 'sub-coffee',
      name: 'Coffee Box',
      amount: 24,
      currency: 'USD',
      period: 'weekly',
      weekday: (weekdayOf(today) + 2) % 7,
      category: 'Food',
      note: 'Weekly delivery',
      remind_days: [1],
    },
    {
      id: 'sub-icloud',
      name: 'iCloud+ 50GB',
      amount: 0.99,
      currency: 'USD',
      period: 'monthly',
      day: 15,
      category: 'Cloud',
      note: 'Paused while travelling',
      remind_days: [1],
      frozen: true,
      frozen_since: isoDate(addDays(today, -21)),
      frozen_note: 'Paused until spring',
    },
  ]
}

function frozenPayloads(today) {
  return [
    {
      id: 'sub-old-gym',
      name: 'Old Gym',
      amount: 35,
      currency: 'USD',
      period: 'monthly',
      day: 4,
      category: 'Health',
      note: 'Frozen subscription',
      remind_days: [1],
      frozen: true,
      frozen_since: isoDate(addDays(today, -60)),
      frozen_note: 'Moved to another city',
    },
    {
      id: 'sub-unused-cloud',
      name: 'Unused Cloud Storage',
      amount: 99,
      currency: 'EUR',
      period: 'yearly',
      month: today.getMonth() + 1,
      day: 10,
      category: 'Cloud',
      frozen: true,
      frozen_since: isoDate(addDays(today, -14)),
    },
    {
      id: 'sub-mystery',
      name: 'Mystery Service',
      currency: 'USD',
      period: 'monthly',
      day: 10,
      category: 'Services',
      note: 'No amount set — should raise a warning',
      remind_days: [1],
    },
    {
      id: 'sub-warranty',
      name: 'Warranty reminder',
      currency: 'USD',
      period: 'once',
      date: isoDate(addDays(today, 10)),
      category: 'Other',
      note: 'Reminder only (no amount)',
    },
    {
      id: 'sub-tokyo',
      name: 'Tokyo Pass',
      amount: 1200,
      currency: 'JPY',
      period: 'monthly',
      day: 25,
      category: 'Travel',
      note: 'JPY rate omitted on purpose — incomplete conversion',
      remind_days: [3],
    },
    {
      id: 'sub-saas',
      name: 'Design SaaS',
      amount: 18.5,
      currency: 'USD',
      period: 'monthly',
      day: 9,
      category: 'Software',
      remind_days: [3, 1],
    },
    {
      id: 'sub-annual-vpn',
      name: 'VPN Annual',
      amount: 59.99,
      currency: 'USD',
      period: 'yearly',
      month: today.getMonth() + 1,
      day: 26,
      category: 'Software',
      remind_days: [7, 1],
    },
  ]
}

function defaultStorage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

export function createStaticBackend(options = {}) {
  const storageKey = options.storageKey || 'preview-backend'
  const storage = options.storage === undefined ? defaultStorage() : options.storage
  const nowFn = options.nowFn || (() => new Date())
  const timers = new Set()
  let authGeneration = 0
  let syncGeneration = 0
  let state = null

  function now() {
    return nowFn()
  }

  function today() {
    return todayOf(now())
  }

  function isoNow() {
    return utcIso(now())
  }

  function clearTimers() {
    for (const timer of timers) clearTimeout(timer)
    timers.clear()
  }

  function scheduleTimer(callback, ms) {
    const timer = setTimeout(() => {
      timers.delete(timer)
      callback()
    }, ms)
    timers.add(timer)
    return timer
  }

  function makeFreshState(scenario) {
    const day = today()
    let payloads = demoPayloads(day)
    if (scenario === 'empty') payloads = []
    else if (scenario === 'frozen') payloads = frozenPayloads(day)
    const subscriptions = payloads.map((payload) =>
      buildSubscription(payload, null, { now: isoNow(), today: day })
    )
    let google
    if (scenario === 'empty') google = baseGoogleState()
    else if (scenario === 'calendar') {
      google = connectedGoogleState(now(), true)
      google.conflicts = seedConflicts(isoNow())
      google.import_items = seedImportItems()
    } else {
      google = connectedGoogleState(now(), false)
    }
    return {
      scenario,
      subscriptions,
      config: defaultConfig(),
      clientLocale: 'en',
      chatLocale: 'en',
      google,
      telegramJob: null,
    }
  }

  function persist() {
    if (!storage) return
    try {
      storage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // storage can be unavailable or full; the sandbox still works in memory
    }
  }

  function load() {
    let raw = null
    if (storage) {
      try {
        const text = storage.getItem(storageKey)
        if (text) raw = JSON.parse(text)
      } catch {
        raw = null
      }
    }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
    const scenario = ['demo', 'empty', 'frozen', 'calendar'].includes(raw.scenario) ? raw.scenario : 'demo'
    const fresh = makeFreshState(scenario)
    const loaded = {
      scenario,
      subscriptions: Array.isArray(raw.subscriptions)
        ? raw.subscriptions
            .filter((item) => item && typeof item === 'object')
            .map((item) => normalizeStoredSubscription(item, { now: isoNow(), today: today() }))
        : fresh.subscriptions,
      config: raw.config ? normalizeConfig(raw.config) : fresh.config,
      clientLocale: resolveLocale(raw.clientLocale || 'en'),
      chatLocale: resolveLocale(raw.chatLocale || 'en'),
      google:
        raw.google && typeof raw.google === 'object' ? { ...fresh.google, ...raw.google } : fresh.google,
      telegramJob: raw.telegramJob && typeof raw.telegramJob === 'object' ? raw.telegramJob : null,
    }
    loaded.google.auth = { ...fresh.google.auth, ...(raw.google && raw.google.auth) }
    loaded.google.policies = { ...fresh.google.policies, ...(raw.google && raw.google.policies) }
    loaded.google.calendars = Array.isArray(loaded.google.calendars)
      ? loaded.google.calendars
      : fresh.google.calendars
    loaded.google.conflicts = Array.isArray(loaded.google.conflicts) ? loaded.google.conflicts : []
    loaded.google.import_items = Array.isArray(loaded.google.import_items) ? loaded.google.import_items : []
    if (loaded.google.auth.state === 'pending') {
      loaded.google.auth.state = loaded.google.auth.has_token ? 'ready' : 'needs_auth'
      loaded.google.state = loaded.google.auth.state
    }
    return loaded
  }

  function reset(scenario = 'demo') {
    const next = ['demo', 'empty', 'frozen', 'calendar'].includes(scenario) ? scenario : 'demo'
    clearTimers()
    authGeneration += 1
    syncGeneration += 1
    state = makeFreshState(next)
    persist()
    return { ok: true, scenario: next }
  }

  function currentToday() {
    return today()
  }

  function ratesFor(base) {
    const baseValue = USD_VALUES[base] || 1.0
    const omit = state.scenario === 'frozen' ? ['JPY'] : []
    const rates = {}
    for (const [code, value] of Object.entries(USD_VALUES)) {
      if (omit.includes(code)) continue
      rates[code] = round8(value / baseValue)
    }
    rates[base] = 1.0
    return {
      base,
      date: isoDate(currentToday()),
      source: 'open.er-api.com',
      rates,
      error: null,
      stale: false,
    }
  }

  function integrationStatus() {
    const google = state.google
    return {
      connected: Boolean(google.connected),
      state: google.state,
      calendar: google.calendar || null,
      last_sync: google.last_sync || null,
      conflicts: (google.conflicts || []).length,
      needs_import_review: Boolean(google.needs_import_review),
    }
  }

  function overview(days = 30, months = 12, history = 12) {
    const config = state.config
    const base = resolveBaseCurrency(config.general.baseCurrency, state.clientLocale || 'en')
    const convertEnabled = Boolean(config.general.convert)
    const ratesResult = convertEnabled
      ? ratesFor(base)
      : { base, date: '', source: 'open.er-api.com', rates: {}, error: null, stale: false }
    let data = buildOverview(state.subscriptions, {
      today: currentToday(),
      rates: ratesResult.rates || {},
      base,
      daysHorizon: Number(days) || 30,
      monthsAhead: Number(months) || 12,
      historyMonths: Number(history) || 0,
      now: isoNow(),
    })
    data.generated_at = isoNow()
    data.base_currency = base
    data.convert = convertEnabled
    if (!convertEnabled) {
      data = stripConverted(data)
      data.generated_at = isoNow()
      data.base_currency = base
      data.convert = false
    }
    data.rates = ratesResult
    data.integration = integrationStatus()
    return clone(data)
  }

  function googleStatus() {
    const google = state.google
    return clone({
      provider: 'google',
      state: google.state,
      connected: Boolean(google.connected),
      calendar: google.calendar || null,
      policies: { ...google.policies },
      last_sync: google.last_sync || null,
      conflicts_count: (google.conflicts || []).length,
      needs_import_review: Boolean(google.needs_import_review),
      auth: { ...google.auth },
    })
  }

  function bumpAuth(updates) {
    const google = state.google
    google.auth = { ...google.auth, ...updates }
    google.state = google.auth.state || google.state
    google.connected = Boolean(google.auth.has_token) && google.state === 'ready'
    if (google.auth.state === 'ready' && !google.calendar) google.calendar = google.calendars[0] || null
  }

  function upsertSubscription(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw apiError('bad_request')
    const entries = state.subscriptions
    const payloadId = String(payload.id || '').trim()
    let index = -1
    if (payloadId) {
      index = entries.findIndex((entry) => entry.id === payloadId)
    } else {
      const name = String(payload.name || '')
        .trim()
        .toLowerCase()
      if (name) index = entries.findIndex((entry) => entry.name.trim().toLowerCase() === name)
    }
    const existing = index >= 0 ? entries[index] : null
    const entry = buildSubscription(payload, existing, { now: isoNow(), today: currentToday() })
    if (index >= 0) entries[index] = entry
    else entries.push(entry)
    persist()
    return entry
  }

  function deleteSubscription(subId) {
    const index = state.subscriptions.findIndex((entry) => entry.id === subId)
    if (index < 0) throw apiError('subscription_not_found', 404, {}, `missing ${subId}`)
    const [removed] = state.subscriptions.splice(index, 1)
    persist()
    return removed
  }

  function touch(entry) {
    entry.updated_at = isoNow()
    const current = Number(entry.revision || 1)
    entry.revision = (Number.isFinite(current) ? Math.trunc(current) : 1) + 1
    return entry
  }

  function resolveMonth(raw) {
    const text = String(raw || 'current')
      .trim()
      .slice(0, 7)
    if (text === '' || text === 'current') return monthKey(currentToday())
    if (!MONTH_RE.test(text)) throw apiError('bad_request', 400, { field: 'month' })
    return text
  }

  function applyPaid(entry, target, paid) {
    const months = new Set(
      (Array.isArray(entry.paid_months) ? entry.paid_months : [])
        .map((value) => String(value).trim().slice(0, 7))
        .filter((value) => MONTH_RE.test(value))
    )
    if (paid) months.add(target)
    else months.delete(target)
    if (months.size) entry.paid_months = [...months].sort()
    else delete entry.paid_months
    return entry
  }

  function setPaid(subId, month, paid) {
    const target = resolveMonth(month)
    const entry = state.subscriptions.find((item) => item.id === subId)
    if (!entry) throw apiError('subscription_not_found', 404)
    applyPaid(entry, target, Boolean(paid))
    touch(entry)
    persist()
    return entry
  }

  function setPaidBulk(month, paid) {
    const target = resolveMonth(month)
    const year = Number(target.slice(0, 4))
    const number = Number(target.slice(5, 7))
    const start = new Date(year, number - 1, 1)
    const end = new Date(year, number, 0)
    const touched = []
    for (const entry of state.subscriptions) {
      if (!chargesBetween(entry, start, end).length) continue
      applyPaid(entry, target, Boolean(paid))
      touch(entry)
      touched.push(entry.id)
    }
    if (touched.length) persist()
    return touched
  }

  function setFrozen(subId, frozen, note) {
    const entry = state.subscriptions.find((item) => item.id === subId)
    if (!entry) throw apiError('subscription_not_found', 404)
    if (frozen) {
      const wasFrozen = Boolean(entry.frozen)
      entry.frozen = true
      if (!wasFrozen || !entry.frozen_since) entry.frozen_since = isoDate(currentToday())
      if (note !== null && note !== undefined) {
        const cleaned = String(note).trim()
        if (cleaned) entry.frozen_note = cleaned
        else delete entry.frozen_note
      }
    } else {
      entry.frozen = false
      delete entry.frozen_since
      delete entry.frozen_note
    }
    touch(entry)
    persist()
    return entry
  }

  function exportData(format = 'json') {
    if (!['json', 'csv'].includes(format)) throw apiError('bad_request', 400, { field: 'format' })
    const day = isoDate(currentToday())
    if (format === 'json') {
      return {
        body: JSON.stringify(
          { version: 1, exported_at: isoNow(), subscriptions: state.subscriptions },
          null,
          2
        ),
        mediaType: 'application/json',
        filename: `subscriptions-${day}.json`,
      }
    }
    const escapeCell = (value) => {
      const text = value === null || value === undefined ? '' : String(value)
      return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const rows = [CSV_HEADER.join(',')]
    for (const entry of state.subscriptions) {
      rows.push(
        [
          entry.id || '',
          entry.name || '',
          entry.amount === null || entry.amount === undefined ? '' : entry.amount,
          entry.currency || '',
          entry.period || '',
          entry.day ?? '',
          entry.month ?? '',
          entry.weekday ?? '',
          entry.date ?? '',
          (entry.remind_days || []).join(';'),
          entry.note || '',
          entry.category || '',
          entry.frozen ? 'true' : 'false',
          (entry.paid_months || []).join(';'),
        ]
          .map(escapeCell)
          .join(',')
      )
    }
    return {
      body: `${rows.join('\n')}\n`,
      mediaType: 'text/csv; charset=utf-8',
      filename: `subscriptions-${day}.csv`,
    }
  }

  function importSubscriptions(body) {
    if (!body || typeof body !== 'object') throw apiError('bad_request', 400, { field: 'data' })
    let raw = body.data
    if (typeof raw === 'string') {
      if ((body.format || 'auto') === 'csv') throw apiError('bad_request', 400, { field: 'data' })
      try {
        raw = JSON.parse(raw)
      } catch {
        throw apiError('bad_request', 400, { field: 'data' })
      }
    }
    const items = Array.isArray(raw)
      ? raw
      : raw && Array.isArray(raw.subscriptions)
        ? raw.subscriptions
        : null
    if (!items) throw apiError('bad_request', 400, { field: 'data' })
    const mode = String(body.mode || 'merge').toLowerCase()
    if (!['merge', 'replace'].includes(mode)) throw apiError('bad_request', 400, { field: 'mode' })
    const preview = Boolean(body.preview)
    const result = mode === 'replace' ? [] : state.subscriptions.map((entry) => ({ ...entry }))
    const errors = []
    const changes = []
    let created = 0
    let updated = 0
    items.forEach((rawItem, index) => {
      if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
        errors.push({ index, name: '', code: 'bad_request', params: { field: 'subscriptions' } })
        return
      }
      const name = String(rawItem.name || '').trim()
      if (!name) {
        errors.push({ index, name: '', code: 'invalid_name', params: {} })
        return
      }
      if (rawItem.amount !== undefined && rawItem.amount !== null && rawItem.amount !== '') {
        const amount = Number(String(rawItem.amount).replace(',', '.'))
        if (!Number.isFinite(amount) || amount < 0) {
          errors.push({ index, name, code: 'invalid_amount', params: {} })
          return
        }
      }
      const entry = normalizeStoredSubscription(rawItem, { today: currentToday(), now: isoNow() })
      if (mode === 'merge') {
        let target = result.findIndex((item) => item.id === entry.id)
        if (target === -1)
          target = result.findIndex((item) => item.name.trim().toLowerCase() === name.toLowerCase())
        if (target !== -1) {
          result[target] = { ...result[target], ...entry, id: result[target].id }
          updated += 1
          changes.push({ index, action: 'update', id: result[target].id, name })
          return
        }
      }
      result.push(entry)
      created += 1
      changes.push({ index, action: 'create', id: entry.id, name })
    })
    const counts = { created, updated, skipped: errors.length }
    if (errors.length || preview) {
      return { ok: !errors.length, applied: false, preview, mode, counts, changes, errors }
    }
    state.subscriptions = result
    persist()
    return { ok: true, applied: true, preview: false, mode, counts, changes, errors, backup: null }
  }

  function diagnostics() {
    const google = state.google
    const googleState = {
      state: google.state,
      connected: Boolean(google.connected),
      has_client: Boolean(google.auth.has_client),
      has_token: Boolean(google.auth.has_token),
      calendar: google.calendar || null,
      last_sync: google.last_sync || null,
      conflicts: (google.conflicts || []).length,
      needs_import_review: Boolean(google.needs_import_review),
    }
    const paths = {
      subscriptions: 'preview://hermes-subscriptions/subscriptions.json',
      config: 'preview://hermes-subscriptions/config.json',
      state: 'preview://hermes-subscriptions/state.json',
      rates: 'preview://hermes-subscriptions/cache/rates.json',
      google_credentials: 'preview://hermes-subscriptions/integrations/google/credentials.json',
      google_state: 'preview://hermes-subscriptions/integrations/google/state.json',
      google_settings: 'preview://hermes-subscriptions/integrations/google/settings.json',
    }
    const files = {}
    for (const key of Object.keys(paths)) files[key] = 0
    files.subscriptions = JSON.stringify(state.subscriptions).length
    files.config = JSON.stringify(state.config).length
    return {
      version: '1.2.0',
      data_dir: 'preview://browser',
      paths,
      files,
      google: googleState,
      storage: {
        subscriptions_error: null,
        state_error: null,
        quarantined: [],
      },
    }
  }

  function telegramStatus() {
    const config = state.config.notifications.telegram
    return {
      provider: 'telegram',
      available: true,
      enabled: config.enabled,
      time: config.time,
      target: config.target,
      job: state.telegramJob ? clone(state.telegramJob) : null,
      targets: [{ id: 'telegram:1144568245', name: 'Preview chat', type: 'dm' }],
      gateway: { running: true, connected: true, state: 'connected' },
      script: 'hermes-subscriptions-reminders.py',
      schedule: state.config.notifications.schedule || 'daily',
      weekday: state.config.notifications.weekday ?? 0,
      remind_on_day: state.config.notifications.remind_on_day !== false,
      today_count: 0,
      preview: '',
    }
  }

  function updateTelegram(body) {
    const notifications = state.config.notifications
    const current = notifications.telegram
    const enabled = 'enabled' in body ? body.enabled : current.enabled
    const time = 'time' in body ? body.time : current.time
    const target = 'target' in body ? body.target : current.target
    const schedule = 'schedule' in body ? body.schedule : notifications.schedule || 'daily'
    const weekday = 'weekday' in body ? body.weekday : (notifications.weekday ?? 0)
    const remindOnDay = 'remind_on_day' in body ? body.remind_on_day : notifications.remind_on_day !== false
    if (typeof enabled !== 'boolean') throw apiError('bad_request', 400, { field: 'enabled' })
    if (typeof time !== 'string' || !TIME_RE.test(time.trim())) throw apiError('invalid_time', 400)
    if (typeof target !== 'string' || !TELEGRAM_TARGET_RE.test(target.trim())) {
      throw apiError('invalid_target', 400)
    }
    if (!['daily', 'weekly'].includes(schedule)) throw apiError('bad_request', 400, { field: 'schedule' })
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      throw apiError('bad_request', 400, { field: 'weekday' })
    }
    if (typeof remindOnDay !== 'boolean') throw apiError('bad_request', 400, { field: 'remind_on_day' })
    state.config.notifications.telegram = {
      enabled,
      time: time.trim(),
      target: target.trim(),
    }
    state.config.notifications.schedule = schedule
    state.config.notifications.weekday = weekday
    state.config.notifications.remind_on_day = remindOnDay
    if (enabled) {
      state.telegramJob = {
        id: 'preview-telegram-job',
        name: 'hermes-subscriptions-telegram',
        enabled: true,
        state: 'scheduled',
        deliver: target.trim(),
        next_run_at: `2026-12-16T${time.trim()}:00Z`,
        last_run_at: null,
        last_status: null,
      }
    } else {
      state.telegramJob = null
    }
    persist()
    return telegramStatus()
  }

  function updatePolicy(body) {
    const policy = { ...state.google.policies }
    if ('conflictPolicy' in body && CONFLICT_POLICIES.includes(body.conflictPolicy)) {
      policy.conflictPolicy = body.conflictPolicy
    }
    if ('syncOnChange' in body && typeof body.syncOnChange === 'boolean') {
      policy.syncOnChange = body.syncOnChange
    }
    if ('autoSync' in body && AUTO_SYNC.includes(body.autoSync)) policy.autoSync = body.autoSync
    if ('syncDebounceMs' in body) {
      const number = Number(body.syncDebounceMs)
      if (!Number.isFinite(number)) throw apiError('bad_request')
      policy.syncDebounceMs = Math.max(0, Math.min(10000, Math.trunc(number)))
    }
    state.google.policies = policy
    persist()
    return { ...policy }
  }

  function startSync() {
    const google = state.google
    if (!google.connected) throw apiError('google_not_configured', 400)
    if (google.needs_import_review) throw apiError('import_review_required', 409)
    if (state.sync && state.sync.running) return clone(state.sync)
    const generation = ++syncGeneration
    state.sync = {
      ...idleSync(),
      running: true,
      phase: 'auth',
      total: 4,
      processed: 0,
      started_at: isoNow(),
    }
    const phases = [
      ['auth', 0],
      ['fetch', 1],
      ['merge', 2],
      ['write', 3],
      ['done', 4],
    ]
    phases.forEach(([phase, processed], index) => {
      scheduleTimer(
        () => {
          if (generation !== syncGeneration || !state.sync.running) return
          if (state.sync.cancel_requested) {
            Object.assign(state.sync, {
              running: false,
              phase: 'idle',
              finished_at: isoNow(),
              error: 'sync_cancelled',
              cancel_requested: false,
            })
            persist()
            return
          }
          state.sync.phase = phase
          state.sync.processed = Math.min(processed, state.sync.total || 4)
          if (phase === 'done') {
            Object.assign(state.sync, {
              running: false,
              phase: 'done',
              processed: state.sync.total || 4,
              created: 1,
              updated: 2,
              deleted: 0,
              pulled: 1,
              conflicts: (state.google.conflicts || []).length,
              warnings: [],
              finished_at: isoNow(),
              error: null,
            })
            state.google.last_sync = { at: isoNow(), status: 'ok' }
            persist()
          }
        },
        450 * (index + 1)
      )
    })
    return clone(state.sync)
  }

  function cancelSync() {
    if (state.sync && state.sync.running) state.sync.cancel_requested = true
    return clone(state.sync)
  }

  function resolveConflict(conflictId, body) {
    const conflict = (state.google.conflicts || []).find((item) => item.id === conflictId)
    if (!conflict) throw apiError('conflict_not_found', 404)
    if (body && body.version !== null && body.version !== undefined && body.version !== conflict.version) {
      throw apiError('conflict_stale', 409)
    }
    state.google.conflicts = state.google.conflicts.filter((item) => item.id !== conflictId)
    const choices = body && typeof body.choices === 'object' ? body.choices : null
    const action = body ? body.action : null
    if (conflict.kind === 'field_conflict' && choices) {
      const merged = {}
      for (const [field, side] of Object.entries(choices)) {
        const source = side === 'local' ? conflict.local : conflict.remote
        if (source && field in source) merged[field] = source[field]
      }
      if (Object.keys(merged).length && conflict.subscriptionId) {
        try {
          upsertSubscription({ id: conflict.subscriptionId, ...merged })
        } catch {
          // ignore invalid conflict merge
        }
      }
    } else if (action === 'delete_local' && conflict.subscriptionId) {
      try {
        deleteSubscription(conflict.subscriptionId)
      } catch {
        // already gone
      }
    }
    persist()
    return { resolved: true }
  }

  function importPreview(body) {
    const includeUnmarked = Boolean(body && body.includeUnmarked)
    const items = (state.google.import_items || [])
      .filter((item) => includeUnmarked || item.source !== 'unmarked')
      .map(clone)
    return { items, total: items.length, calendar: state.google.calendar || null }
  }

  function importApply(body) {
    if (!body || body.skip) {
      state.google.needs_import_review = false
      persist()
      return { skipped: true }
    }
    const eventIds = Array.isArray(body.eventIds) ? body.eventIds : []
    const actions = body.actions && typeof body.actions === 'object' ? body.actions : {}
    const items = Object.fromEntries((state.google.import_items || []).map((item) => [item.remoteId, item]))
    let imported = 0
    let linked = 0
    let skipped = 0
    const ids = []
    for (const eventId of eventIds) {
      const item = items[eventId]
      if (!item) continue
      const action = actions[eventId] || 'create'
      if (action === 'skip') {
        skipped += 1
        continue
      }
      if (action === 'link' && item.matchedSubscriptionId) {
        linked += 1
        ids.push(item.matchedSubscriptionId)
        continue
      }
      const fields = { ...(item.fields || {}) }
      const entryPayload = { ...fields }
      delete entryPayload.id
      if (fields.id) entryPayload.id = fields.id
      try {
        const entry = upsertSubscription(entryPayload)
        imported += 1
        ids.push(entry.id)
      } catch {
        skipped += 1
      }
    }
    state.google.needs_import_review = false
    persist()
    return { imported, linked, skipped, ids }
  }

  function changeCalendar(body) {
    const action = String((body && body.action) || 'select').toLowerCase()
    const current = state.google.calendar
    let calendar
    if (action === 'create') {
      const summary = String((body && body.summary) || 'Subscriptions').trim() || 'Subscriptions'
      calendar = {
        id: `cal-${Date.now()}`,
        summary,
        primary: false,
        timeZone: String((body && body.timeZone) || 'UTC'),
        accessRole: 'owner',
      }
      state.google.calendars.push(calendar)
    } else if (action === 'select') {
      const calendarId = String((body && body.calendarId) || '').trim()
      const found = state.google.calendars.find((item) => item.id === calendarId)
      if (!found) throw apiError('calendar_not_found', 404)
      calendar = { ...found }
    } else {
      throw apiError('bad_request')
    }
    const same = current && current.id === calendar.id
    const mode = current && !same ? String((body && body.switchMode) || 'move') : 'select'
    state.google.calendar = calendar
    state.google.needs_import_review = same ? Boolean(state.google.needs_import_review) : false
    persist()
    return {
      ok: true,
      calendar,
      mode,
      needsImportReview: Boolean(state.google.needs_import_review),
    }
  }

  function parseClient(raw) {
    let parsed = raw
    if (typeof raw === 'string') {
      try {
        parsed = JSON.parse(raw)
      } catch {
        throw apiError('google_bad_client')
      }
    }
    if (!parsed || typeof parsed !== 'object') throw apiError('google_bad_client')
    const installed = parsed.installed || parsed.web || parsed
    if (!installed || typeof installed !== 'object' || !installed.client_id) {
      throw apiError('google_bad_client')
    }
    return String(installed.client_id)
  }

  function parseToken(raw) {
    let parsed = raw
    if (typeof raw === 'string') {
      try {
        parsed = JSON.parse(raw)
      } catch {
        throw apiError('google_bad_token')
      }
    }
    if (!parsed || typeof parsed !== 'object' || !(parsed.refresh_token || parsed.access_token)) {
      throw apiError('google_bad_token')
    }
    return parsed
  }

  async function handleRequest(rawPath, opts = {}) {
    const method = String(opts.method || 'GET').toUpperCase()
    const url = new URL(String(rawPath || '/'), 'http://preview.local')
    const path = url.pathname
    const query = url.searchParams
    const body =
      opts.body !== null && opts.body !== undefined
        ? opts.body
        : method === 'POST' || method === 'PUT'
          ? {}
          : null
    const data = body && typeof body === 'object' && !Array.isArray(body) ? body : {}

    if (method === 'GET' && path === '/__preview/state') return { scenario: state.scenario }
    if (method === 'POST' && path === '/__preview/reset') {
      const scenario = data.scenario || query.get('scenario') || 'demo'
      return reset(String(scenario))
    }
    if (method === 'GET' && path === '/__preview/ping') return { ok: true }

    if (method === 'GET' && path === '/health') {
      const google = state.google
      const entries = state.subscriptions
      return {
        version: '1.2.0',
        subscriptions: entries.length,
        frozen: entries.filter((entry) => entry.frozen).length,
        connected: Boolean(google.connected),
        conflicts: (google.conflicts || []).length,
        storage_corrupt: false,
      }
    }
    if (method === 'GET' && path === '/config') return clone(state.config)
    if (method === 'PUT' && path === '/config') {
      if (!body || typeof body !== 'object' || !body.patch || typeof body.patch !== 'object') {
        throw apiError('bad_request')
      }
      state.config = normalizeConfig(mergeConfig(state.config, body.patch))
      persist()
      return clone(state.config)
    }
    if (method === 'POST' && path === '/client-locale') {
      if (!body || typeof body.locale !== 'string') throw apiError('bad_request')
      state.clientLocale = resolveLocale(body.locale)
      persist()
      return { locale: state.clientLocale }
    }
    if (method === 'GET' && path === '/overview') {
      const history = query.has('history') ? Number(query.get('history')) : 12
      return overview(Number(query.get('days') || 30), Number(query.get('months') || 12), history)
    }
    if (method === 'GET' && path === '/subscriptions') {
      return { items: clone(state.subscriptions) }
    }
    if (method === 'POST' && path === '/subscriptions') {
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw apiError('bad_request')
      const entry = upsertSubscription(body)
      return { ok: true, entry: clone(entry) }
    }
    let match = path.match(/^\/subscriptions\/([^/]+)\/freeze$/)
    if (method === 'POST' && match) {
      const subId = decodeURIComponent(match[1])
      const entry = setFrozen(subId, Boolean(data.frozen === undefined ? true : data.frozen), data.note)
      return { ok: true, entry: clone(entry) }
    }
    match = path.match(/^\/subscriptions\/([^/]+)$/)
    if (method === 'DELETE' && match) {
      const subId = decodeURIComponent(match[1])
      const confirm = String(query.get('confirm') || 'false').toLowerCase()
      if (!['1', 'true', 'yes'].includes(confirm)) throw apiError('bad_request')
      deleteSubscription(subId)
      return { ok: true, removed: subId }
    }
    if (method === 'POST' && path === '/paid') {
      if (!body || typeof body.id !== 'string' || !body.id.trim()) throw apiError('bad_request')
      const entry = setPaid(
        body.id,
        String(body.month || 'current'),
        Boolean(body.paid === undefined ? true : body.paid)
      )
      return { ok: true, entry: clone(entry) }
    }
    if (method === 'POST' && path === '/paid/bulk') {
      const touched = setPaidBulk(
        String(data.month || 'current'),
        Boolean(data.paid === undefined ? true : data.paid)
      )
      return { ok: true, touched }
    }
    if (method === 'POST' && path === '/cache/clear') {
      if (!body || typeof body.kind !== 'string') throw apiError('bad_request')
      if (body.kind !== 'rates') throw apiError('bad_request', 400, { field: 'kind' })
      return { cleared: ['rates'] }
    }
    if (method === 'GET' && path === '/backups') return { items: [] }
    if (method === 'GET' && path === '/trash') return { items: [] }
    if (method === 'POST' && path === '/import') {
      return importSubscriptions(body)
    }
    if (method === 'GET' && path === '/diagnostics') return diagnostics()
    if (method === 'GET' && path === '/export') {
      const exported = exportData(String(query.get('format') || 'json'))
      return exported
    }
    if (method === 'GET' && path === '/integrations/telegram') return telegramStatus()
    if (method === 'POST' && path === '/integrations/telegram') {
      return updateTelegram(data)
    }
    if (method === 'POST' && path === '/integrations/telegram/test') return { ok: true }
    if (path === '/integrations/google' && method === 'GET') return googleStatus()
    if (method === 'POST' && path === '/integrations/google/client') {
      let clientId
      if (typeof body.json === 'string' || (body.json && typeof body.json === 'object')) {
        clientId = parseClient(body.json)
      } else if (body.client_id && body.client_secret) {
        clientId = parseClient({ client_id: body.client_id, client_secret: body.client_secret })
      } else {
        throw apiError('google_bad_client')
      }
      bumpAuth({
        has_client: true,
        client_id: clientId,
        state: state.google.auth.has_token ? 'ready' : 'needs_auth',
        error: null,
      })
      persist()
      return googleStatus()
    }
    if (method === 'POST' && path === '/integrations/google/token') {
      const token = parseToken(body.token)
      bumpAuth({
        has_token: true,
        has_refresh: Boolean(token.refresh_token),
        state: 'ready',
        error: null,
      })
      persist()
      return googleStatus()
    }
    if (method === 'POST' && path === '/integrations/google/auth/start') {
      if (!state.google.auth.has_client) throw apiError('google_no_client')
      const generation = ++authGeneration
      bumpAuth({ state: 'pending', error: null })
      persist()
      scheduleTimer(() => {
        if (generation !== authGeneration) return
        if (state.google.auth.state === 'pending') {
          bumpAuth({ has_token: true, has_refresh: true, state: 'ready', error: null })
          persist()
        }
      }, 2500)
      return {
        url: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=preview-demo&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A4173%2Foauth',
        redirect_uri: 'http://127.0.0.1:4173/oauth',
      }
    }
    if (method === 'GET' && path === '/integrations/google/auth/status') {
      return { state: state.google.auth.state || 'idle' }
    }
    if (method === 'POST' && path === '/integrations/google/auth/code') {
      if (!body || typeof body.code !== 'string' || !body.code.trim()) throw apiError('bad_request')
      authGeneration += 1
      bumpAuth({ has_token: true, has_refresh: true, state: 'ready', error: null })
      persist()
      return { state: 'done' }
    }
    if (method === 'POST' && path === '/integrations/google/auth/cancel') {
      authGeneration += 1
      bumpAuth({ state: state.google.auth.has_token ? 'ready' : 'idle' })
      persist()
      return { ok: true }
    }
    if (method === 'GET' && path === '/integrations/google/calendars') {
      return { items: clone(state.google.calendars) }
    }
    if (method === 'POST' && path === '/integrations/google/calendar') {
      return changeCalendar(body)
    }
    if (method === 'POST' && path === '/integrations/google/policy') {
      return updatePolicy(data)
    }
    if (method === 'POST' && path === '/integrations/google/import/preview') {
      return importPreview(data)
    }
    if (method === 'POST' && path === '/integrations/google/import/apply') {
      return importApply(data)
    }
    if (method === 'POST' && path === '/integrations/google/import/skip') {
      state.google.needs_import_review = false
      persist()
      return { skipped: true }
    }
    if (method === 'POST' && path === '/integrations/google/sync') {
      return startSync()
    }
    if (method === 'GET' && path === '/integrations/google/sync/status') {
      return clone(state.sync || idleSync())
    }
    if (method === 'POST' && path === '/integrations/google/sync/cancel') {
      return cancelSync()
    }
    if (method === 'GET' && path === '/integrations/google/conflicts') {
      return { items: clone(state.google.conflicts || []) }
    }
    match = path.match(/^\/integrations\/google\/conflicts\/([^/]+)\/resolve$/)
    if (method === 'POST' && match) {
      return resolveConflict(decodeURIComponent(match[1]), data)
    }
    if (method === 'POST' && path === '/integrations/google/disconnect') {
      state.google = baseGoogleState()
      persist()
      return { ok: true, disconnected: true, deleted: 0 }
    }
    throw apiError('not_found', 404)
  }

  state = load() || makeFreshState('demo')
  state.sync = idleSync()

  return {
    state() {
      return { scenario: state.scenario }
    },
    reset,
    request(rawPath, opts = {}) {
      return handleRequest(rawPath, opts)
    },
    exportData,
    dispose() {
      clearTimers()
      authGeneration += 1
      syncGeneration += 1
    },
  }
}
