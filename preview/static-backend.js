/**
 * Browser-side preview backend adapter for the shared preview framework.
 *
 * Mirrors the demo scenarios and REST surface of `preview/backend.py` without a
 * Python process: routing, persistence, scenario reset and downloads are owned
 * by `@nemoking/hermes-plugin-preview`; this module owns the domain logic.
 */

import { defineStaticBackend, PreviewApiError, reply } from '@nemoking/hermes-plugin-preview'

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

function apiError(code, status = 400, params = {}, detail = null) {
  return new PreviewApiError(code, { status, params, detail })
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

function idleSim() {
  return {
    authGeneration: 0,
    pendingAuthGeneration: null,
    authStartedMs: null,
    syncGeneration: 0,
    syncStartedMs: null,
    syncTimerIndex: 0,
  }
}

const SYNC_PHASES = [
  ['auth', 0],
  ['fetch', 1],
  ['merge', 2],
  ['write', 3],
  ['done', 4],
]

function ensureSim(state) {
  if (!state.sim || typeof state.sim !== 'object') state.sim = idleSim()
  return state.sim
}

function makeClock(ctx) {
  const date = ctx.helpers.now()
  return { date, ms: date.getTime(), iso: utcIso(date), today: todayOf(date) }
}

function resolveSeedValue(value, clock) {
  if (Array.isArray(value)) return value.map((item) => resolveSeedValue(item, clock))
  if (value && typeof value === 'object') {
    const out = {}
    for (const [key, item] of Object.entries(value)) out[key] = resolveSeedValue(item, clock)
    return out
  }
  if (typeof value !== 'string') return value
  if (value === '@now') return clock.iso
  if (value === '@month') return monthKey(clock.today)
  if (value === '@monthNumber') return clock.today.getMonth() + 1
  if (value === '@today') return isoDate(clock.today)
  const dateMatch = value.match(/^@today([+-]\d+)d$/)
  if (dateMatch) return isoDate(addDays(clock.today, Number(dateMatch[1])))
  const weekdayMatch = value.match(/^@weekday([+-]\d+)$/)
  if (weekdayMatch) {
    return (((weekdayOf(clock.today) + Number(weekdayMatch[1])) % 7) + 7) % 7
  }
  return value
}

function canonicalScenario(scenarios, requested) {
  const map = scenarios && typeof scenarios === 'object' ? scenarios : {}
  if (typeof requested === 'string' && hasOwn(map, requested)) return requested
  if (hasOwn(map, 'demo')) return 'demo'
  return Object.keys(map)[0] || 'demo'
}

function resolveScenarioSeed(scenarios, scenarioId, seen = new Set()) {
  const map = scenarios && typeof scenarios === 'object' ? scenarios : {}
  const raw = hasOwn(map, scenarioId) ? map[scenarioId] : map.demo || {}
  const entry = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  if (typeof entry.extends === 'string' && !seen.has(entry.extends) && hasOwn(map, entry.extends)) {
    const nextSeen = new Set(seen)
    nextSeen.add(entry.extends)
    const parent = resolveScenarioSeed(map, entry.extends, nextSeen)
    const merged = { ...parent, ...entry }
    if (entry.subscriptions === undefined && parent.subscriptions !== undefined) {
      merged.subscriptions = parent.subscriptions
    }
    if (
      parent.google &&
      entry.google &&
      typeof parent.google === 'object' &&
      typeof entry.google === 'object'
    ) {
      merged.google = { ...parent.google, ...entry.google }
    }
    return merged
  }
  return entry
}

function buildGoogleForScenario(seed, clock, clone) {
  const googleSeed = seed.google && typeof seed.google === 'object' ? seed.google : {}
  if (googleSeed.connected === false) return baseGoogleState()
  const google = connectedGoogleState(clock.date, Boolean(googleSeed.needs_import_review))
  google.needs_import_review = Boolean(googleSeed.needs_import_review)
  if (Array.isArray(googleSeed.conflicts)) {
    google.conflicts = resolveSeedValue(clone(googleSeed.conflicts), clock)
  }
  if (Array.isArray(googleSeed.import_items)) {
    google.import_items = resolveSeedValue(clone(googleSeed.import_items), clock)
  }
  return google
}

function makeFreshState(canonical, ctx) {
  const clock = makeClock(ctx)
  const scenarios = ctx.dataset && ctx.dataset.scenarios ? ctx.dataset.scenarios : {}
  const seed = resolveScenarioSeed(scenarios, canonical)
  const rawPayloads = Array.isArray(seed.subscriptions) ? seed.subscriptions : []
  const payloads = resolveSeedValue(ctx.helpers.clone(rawPayloads), clock)
  const subscriptions = payloads.map((payload) =>
    buildSubscription(payload, null, { now: clock.iso, today: clock.today })
  )
  return {
    scenario: canonical,
    subscriptions,
    config: defaultConfig(),
    clientLocale: 'en',
    chatLocale: 'en',
    google: buildGoogleForScenario(seed, clock, (value) => ctx.helpers.clone(value)),
    telegramJob: null,
    sync: idleSync(),
    sim: idleSim(),
  }
}

function bumpAuth(state, updates) {
  const google = state.google
  google.auth = { ...google.auth, ...updates }
  google.state = google.auth.state || google.state
  google.connected = Boolean(google.auth.has_token) && google.state === 'ready'
  if (google.auth.state === 'ready' && !google.calendar) google.calendar = google.calendars[0] || null
}

function advanceAuth(state, clock) {
  const sim = ensureSim(state)
  if (
    state.google.auth.state === 'pending' &&
    sim.pendingAuthGeneration !== null &&
    sim.pendingAuthGeneration === sim.authGeneration &&
    sim.authStartedMs !== null &&
    clock.ms - sim.authStartedMs >= 2500
  ) {
    bumpAuth(state, { has_token: true, has_refresh: true, state: 'ready', error: null })
    sim.pendingAuthGeneration = null
    sim.authStartedMs = null
  }
}

function advanceSync(state, clock) {
  const sim = ensureSim(state)
  const sync = state.sync
  if (!sync || !sync.running || sim.syncStartedMs === null) return
  while (sync.running && sim.syncTimerIndex < SYNC_PHASES.length) {
    const dueAt = sim.syncStartedMs + 450 * (sim.syncTimerIndex + 1)
    if (clock.ms < dueAt) break
    if (sync.cancel_requested) {
      Object.assign(sync, {
        running: false,
        phase: 'idle',
        finished_at: clock.iso,
        error: 'sync_cancelled',
        cancel_requested: false,
      })
      sim.syncStartedMs = null
      sim.syncTimerIndex = 0
      break
    }
    const [phase, processed] = SYNC_PHASES[sim.syncTimerIndex]
    sim.syncTimerIndex += 1
    sync.phase = phase
    sync.processed = Math.min(processed, sync.total || 4)
    if (phase === 'done') {
      Object.assign(sync, {
        running: false,
        phase: 'done',
        processed: sync.total || 4,
        created: 1,
        updated: 2,
        deleted: 0,
        pulled: 1,
        conflicts: (state.google.conflicts || []).length,
        warnings: [],
        finished_at: clock.iso,
        error: null,
      })
      state.google.last_sync = { at: clock.iso, status: 'ok' }
      sim.syncStartedMs = null
      sim.syncTimerIndex = 0
    }
  }
}

function advanceSimulation(state, clock) {
  if (!state.sync) state.sync = idleSync()
  advanceSync(state, clock)
  advanceAuth(state, clock)
}

function ratesFor(state, clock, base) {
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
    date: isoDate(clock.today),
    source: 'open.er-api.com',
    rates,
    error: null,
    stale: false,
  }
}

function integrationStatus(state) {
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

function overview(state, clock, days = 30, months = 12, history = 12) {
  const config = state.config
  const base = resolveBaseCurrency(config.general.baseCurrency, state.clientLocale || 'en')
  const convertEnabled = Boolean(config.general.convert)
  const ratesResult = convertEnabled
    ? ratesFor(state, clock, base)
    : { base, date: '', source: 'open.er-api.com', rates: {}, error: null, stale: false }
  let data = buildOverview(state.subscriptions, {
    today: clock.today,
    rates: ratesResult.rates || {},
    base,
    daysHorizon: Number(days) || 30,
    monthsAhead: Number(months) || 12,
    historyMonths: Number(history) || 0,
    now: clock.iso,
  })
  data.generated_at = clock.iso
  data.base_currency = base
  data.convert = convertEnabled
  if (!convertEnabled) {
    data = stripConverted(data)
    data.generated_at = clock.iso
    data.base_currency = base
    data.convert = false
  }
  data.rates = ratesResult
  data.integration = integrationStatus(state)
  return clone(data)
}

function googleStatus(state) {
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

function upsertSubscription(state, clock, payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw apiError('bad_request')
  const entries = state.subscriptions
  const payloadId = String(payload.id || '').trim()
  let index = -1
  if (payloadId) index = entries.findIndex((entry) => entry.id === payloadId)
  const existing = index >= 0 ? entries[index] : null
  const entry = buildSubscription(payload, existing, { now: clock.iso, today: clock.today })
  const folded = entry.name.trim().toLowerCase()
  if (entries.some((other, position) => position !== index && other.name.trim().toLowerCase() === folded)) {
    throw apiError('subscription_exists', 409, { name: entry.name })
  }
  if (index >= 0) entries[index] = entry
  else entries.push(entry)
  return entry
}

function deleteSubscription(state, subId) {
  const index = state.subscriptions.findIndex((entry) => entry.id === subId)
  if (index < 0) throw apiError('subscription_not_found', 404, { query: subId }, `missing ${subId}`)
  const [removed] = state.subscriptions.splice(index, 1)
  return removed
}

function touch(entry, clock) {
  entry.updated_at = clock.iso
  const current = Number(entry.revision || 1)
  entry.revision = (Number.isFinite(current) ? Math.trunc(current) : 1) + 1
  return entry
}

function resolveMonth(raw, clock) {
  const text = String(raw || 'current')
    .trim()
    .slice(0, 7)
  if (text === '' || text === 'current') return monthKey(clock.today)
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

function setPaid(state, clock, subId, month, paid) {
  const target = resolveMonth(month, clock)
  const entry = state.subscriptions.find((item) => item.id === subId)
  if (!entry) throw apiError('subscription_not_found', 404, { query: subId })
  applyPaid(entry, target, Boolean(paid))
  touch(entry, clock)
  return entry
}

function setPaidBulk(state, clock, month, paid) {
  const target = resolveMonth(month, clock)
  const year = Number(target.slice(0, 4))
  const number = Number(target.slice(5, 7))
  const start = new Date(year, number - 1, 1)
  const end = new Date(year, number, 0)
  const touched = []
  for (const entry of state.subscriptions) {
    if (!chargesBetween(entry, start, end).length) continue
    applyPaid(entry, target, Boolean(paid))
    touch(entry, clock)
    touched.push(entry.id)
  }
  return touched
}

function setFrozen(state, clock, subId, frozen, note) {
  const entry = state.subscriptions.find((item) => item.id === subId)
  if (!entry) throw apiError('subscription_not_found', 404, { query: subId })
  if (frozen) {
    const wasFrozen = Boolean(entry.frozen)
    entry.frozen = true
    if (!wasFrozen || !entry.frozen_since) entry.frozen_since = isoDate(clock.today)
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
  touch(entry, clock)
  return entry
}

function exportData(state, clock, format = 'json') {
  if (!['json', 'csv'].includes(format)) throw apiError('bad_request', 400, { field: 'format' })
  const day = isoDate(clock.today)
  if (format === 'json') {
    return {
      body: JSON.stringify(
        { version: 1, exported_at: clock.iso, subscriptions: state.subscriptions },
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

function importSubscriptions(state, clock, body) {
  if (!body || typeof body !== 'object') throw apiError('bad_request', 400, { field: 'data' })
  let raw = body.data
  if (typeof raw === 'string') {
    if ((body.format || 'auto') === 'csv') throw apiError('bad_request', 400, { field: 'data' })
    try {
      raw = JSON.parse(raw)
    } catch {
      throw apiError('import_invalid_json', 400)
    }
  }
  const items = Array.isArray(raw) ? raw : raw && Array.isArray(raw.subscriptions) ? raw.subscriptions : null
  if (!items) throw apiError('import_invalid_shape', 400)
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
    const entry = normalizeStoredSubscription(rawItem, { today: clock.today, now: clock.iso })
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
  return { ok: true, applied: true, preview: false, mode, counts, changes, errors, backup: null }
}

function diagnostics(state) {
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
    version: '1.2.5',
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

function telegramStatus(state) {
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

function updateTelegram(state, body) {
  const notifications = state.config.notifications
  const current = notifications.telegram
  const enabled = 'enabled' in body ? body.enabled : current.enabled
  const time = 'time' in body ? body.time : current.time
  const target = 'target' in body ? body.target : current.target
  const schedule = 'schedule' in body ? body.schedule : notifications.schedule || 'daily'
  const weekday = 'weekday' in body ? body.weekday : (notifications.weekday ?? 0)
  const remindOnDay = 'remind_on_day' in body ? body.remind_on_day : notifications.remind_on_day !== false
  if (typeof enabled !== 'boolean') throw apiError('bad_request', 400, { field: 'enabled' })
  if (typeof time !== 'string' || !TIME_RE.test(time.trim())) {
    throw apiError('invalid_time', 400, { value: time })
  }
  if (typeof target !== 'string' || !TELEGRAM_TARGET_RE.test(target.trim())) {
    throw apiError('invalid_target', 400, { value: target })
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
  return telegramStatus(state)
}

function updatePolicy(state, body) {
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
  return { ...policy }
}

function startSync(state, clock) {
  const google = state.google
  if (!google.connected) throw apiError('google_not_configured', 400)
  if (google.needs_import_review) throw apiError('import_review_required', 409)
  if (state.sync && state.sync.running) return clone(state.sync)
  const sim = ensureSim(state)
  sim.syncGeneration += 1
  sim.syncStartedMs = clock.ms
  sim.syncTimerIndex = 0
  state.sync = {
    ...idleSync(),
    running: true,
    phase: 'auth',
    total: 4,
    processed: 0,
    started_at: clock.iso,
  }
  return clone(state.sync)
}

function cancelSync(state) {
  if (state.sync && state.sync.running) state.sync.cancel_requested = true
  return clone(state.sync)
}

function resolveConflict(state, clock, conflictId, body) {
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
        upsertSubscription(state, clock, { id: conflict.subscriptionId, ...merged })
      } catch {
        // ignore invalid conflict merge
      }
    }
  } else if (action === 'delete_local' && conflict.subscriptionId) {
    try {
      deleteSubscription(state, conflict.subscriptionId)
    } catch {
      // already gone
    }
  }
  return { resolved: true }
}

function importPreview(state, body) {
  const includeUnmarked = Boolean(body && body.includeUnmarked)
  const items = (state.google.import_items || [])
    .filter((item) => includeUnmarked || item.source !== 'unmarked')
    .map(clone)
  return { items, total: items.length, calendar: state.google.calendar || null }
}

function importApply(state, clock, body) {
  if (!body || body.skip) {
    state.google.needs_import_review = false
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
      const entry = upsertSubscription(state, clock, entryPayload)
      imported += 1
      ids.push(entry.id)
    } catch {
      skipped += 1
    }
  }
  state.google.needs_import_review = false
  return { imported, linked, skipped, ids }
}

function changeCalendar(state, clock, body) {
  const action = String((body && body.action) || 'select').toLowerCase()
  const current = state.google.calendar
  let calendar
  if (action === 'create') {
    const summary = String((body && body.summary) || 'Subscriptions').trim() || 'Subscriptions'
    calendar = {
      id: `cal-${clock.ms}`,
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

function handleRequest(ctx) {
  const { method, state } = ctx
  const clock = makeClock(ctx)
  const query = ctx.query
  const path = ctx.path
  advanceSimulation(state, clock)
  const body =
    ctx.body !== null && ctx.body !== undefined ? ctx.body : method === 'POST' || method === 'PUT' ? {} : null
  const data = body && typeof body === 'object' && !Array.isArray(body) ? body : {}

  if (method === 'GET' && path === '/health') {
    const google = state.google
    const entries = state.subscriptions
    return {
      version: '1.2.5',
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
    return clone(state.config)
  }
  if (method === 'POST' && path === '/client-locale') {
    if (!body || typeof body.locale !== 'string') throw apiError('bad_request')
    state.clientLocale = resolveLocale(body.locale)
    return { locale: state.clientLocale }
  }
  if (method === 'GET' && path === '/overview') {
    const history = query.has('history') ? Number(query.get('history')) : 12
    return overview(state, clock, Number(query.get('days') || 30), Number(query.get('months') || 12), history)
  }
  if (method === 'GET' && path === '/subscriptions') {
    return { items: clone(state.subscriptions) }
  }
  if (method === 'POST' && path === '/subscriptions') {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw apiError('bad_request')
    const entry = upsertSubscription(state, clock, body)
    return { ok: true, entry: clone(entry) }
  }
  let match = path.match(/^\/subscriptions\/([^/]+)\/freeze$/)
  if (method === 'POST' && match) {
    const subId = decodeURIComponent(match[1])
    const entry = setFrozen(
      state,
      clock,
      subId,
      Boolean(data.frozen === undefined ? true : data.frozen),
      data.note
    )
    return { ok: true, entry: clone(entry) }
  }
  match = path.match(/^\/subscriptions\/([^/]+)$/)
  if (method === 'DELETE' && match) {
    const subId = decodeURIComponent(match[1])
    const confirm = String(query.get('confirm') || 'false').toLowerCase()
    if (!['1', 'true', 'yes'].includes(confirm)) throw apiError('bad_request')
    deleteSubscription(state, subId)
    return { ok: true, removed: subId }
  }
  if (method === 'POST' && path === '/paid') {
    if (!body || typeof body.id !== 'string' || !body.id.trim()) throw apiError('bad_request')
    const entry = setPaid(
      state,
      clock,
      body.id,
      String(body.month || 'current'),
      Boolean(body.paid === undefined ? true : body.paid)
    )
    return { ok: true, entry: clone(entry) }
  }
  if (method === 'POST' && path === '/paid/bulk') {
    const touched = setPaidBulk(
      state,
      clock,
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
    return importSubscriptions(state, clock, body)
  }
  if (method === 'GET' && path === '/diagnostics') return diagnostics(state)
  if (method === 'GET' && path === '/export') {
    const exported = exportData(state, clock, String(query.get('format') || 'json'))
    return reply.download(exported.filename, exported.mediaType, exported.body)
  }
  if (method === 'GET' && path === '/integrations/telegram') return telegramStatus(state)
  if (method === 'POST' && path === '/integrations/telegram') {
    return updateTelegram(state, data)
  }
  if (method === 'POST' && path === '/integrations/telegram/test') return { ok: true }
  if (path === '/integrations/google' && method === 'GET') return googleStatus(state)
  if (method === 'POST' && path === '/integrations/google/client') {
    let clientId
    if (typeof body.json === 'string' || (body.json && typeof body.json === 'object')) {
      clientId = parseClient(body.json)
    } else if (body.client_id && body.client_secret) {
      clientId = parseClient({ client_id: body.client_id, client_secret: body.client_secret })
    } else {
      throw apiError('google_bad_client')
    }
    bumpAuth(state, {
      has_client: true,
      client_id: clientId,
      state: state.google.auth.has_token ? 'ready' : 'needs_auth',
      error: null,
    })
    return googleStatus(state)
  }
  if (method === 'POST' && path === '/integrations/google/token') {
    const token = parseToken(body.token)
    bumpAuth(state, {
      has_token: true,
      has_refresh: Boolean(token.refresh_token),
      state: 'ready',
      error: null,
    })
    return googleStatus(state)
  }
  if (method === 'POST' && path === '/integrations/google/auth/start') {
    if (!state.google.auth.has_client) throw apiError('google_no_client')
    const sim = ensureSim(state)
    sim.authGeneration += 1
    sim.pendingAuthGeneration = sim.authGeneration
    sim.authStartedMs = clock.ms
    bumpAuth(state, { state: 'pending', error: null })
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
    const sim = ensureSim(state)
    sim.authGeneration += 1
    sim.pendingAuthGeneration = null
    sim.authStartedMs = null
    bumpAuth(state, { has_token: true, has_refresh: true, state: 'ready', error: null })
    return { state: 'done' }
  }
  if (method === 'POST' && path === '/integrations/google/auth/cancel') {
    const sim = ensureSim(state)
    sim.authGeneration += 1
    sim.pendingAuthGeneration = null
    sim.authStartedMs = null
    bumpAuth(state, { state: state.google.auth.has_token ? 'ready' : 'idle' })
    return { ok: true }
  }
  if (method === 'GET' && path === '/integrations/google/calendars') {
    return { items: clone(state.google.calendars) }
  }
  if (method === 'POST' && path === '/integrations/google/calendar') {
    return changeCalendar(state, clock, body)
  }
  if (method === 'POST' && path === '/integrations/google/policy') {
    return updatePolicy(state, data)
  }
  if (method === 'POST' && path === '/integrations/google/import/preview') {
    return importPreview(state, data)
  }
  if (method === 'POST' && path === '/integrations/google/import/apply') {
    return importApply(state, clock, data)
  }
  if (method === 'POST' && path === '/integrations/google/import/skip') {
    state.google.needs_import_review = false
    return { skipped: true }
  }
  if (method === 'POST' && path === '/integrations/google/sync') {
    return startSync(state, clock)
  }
  if (method === 'GET' && path === '/integrations/google/sync/status') {
    return clone(state.sync || idleSync())
  }
  if (method === 'POST' && path === '/integrations/google/sync/cancel') {
    return cancelSync(state)
  }
  if (method === 'GET' && path === '/integrations/google/conflicts') {
    return { items: clone(state.google.conflicts || []) }
  }
  match = path.match(/^\/integrations\/google\/conflicts\/([^/]+)\/resolve$/)
  if (method === 'POST' && match) {
    return resolveConflict(state, clock, decodeURIComponent(match[1]), data)
  }
  if (method === 'POST' && path === '/integrations/google/disconnect') {
    state.google = baseGoogleState()
    return { ok: true, disconnected: true, deleted: 0 }
  }
  throw apiError('not_found', 404)
}

export default defineStaticBackend({
  version: 1,
  reset(scenario, ctx) {
    const scenarios = ctx.dataset && ctx.dataset.scenarios ? ctx.dataset.scenarios : {}
    const canonical = canonicalScenario(scenarios, scenario)
    return makeFreshState(canonical, ctx)
  },
  handle(ctx) {
    return handleRequest(ctx)
  },
})
