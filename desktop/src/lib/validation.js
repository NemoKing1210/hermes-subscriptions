import { PERIODS } from '../const.js'

const SYMBOLS = {
  '₽': 'RUB',
  руб: 'RUB',
  'руб.': 'RUB',
  $: 'USD',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
  '₴': 'UAH',
  '₺': 'TRY',
}

export function normalizeCurrencyInput(value) {
  if (typeof value !== 'string') return ''
  const raw = value.trim()
  if (!raw) return ''
  const mapped = SYMBOLS[raw] || SYMBOLS[raw.toLowerCase()]
  if (mapped) return mapped
  return /^[A-Za-z]{3}$/.test(raw) ? raw.toUpperCase() : ''
}

export const DEFAULT_REMIND_DAYS = [3, 1]

export function pickDefaultRemindDays(configured) {
  return Array.isArray(configured) ? configured : DEFAULT_REMIND_DAYS
}

export function draftFromEntry(entry = {}, options = {}) {
  const defaultRemind = pickDefaultRemindDays(options.defaultRemindDays)
  return {
    id: entry.id || undefined,
    name: entry.name || '',
    amount: entry.amount === undefined || entry.amount === null ? '' : String(entry.amount),
    currency: entry.currency || 'USD',
    period: entry.period || 'monthly',
    day: entry.day ? String(entry.day) : '',
    month: String(entry.month || 1),
    weekday: String(entry.weekday ?? 0),
    date: entry.date || '',
    remind_days: (entry.remind_days || defaultRemind).join(','),
    note: entry.note || '',
    category: entry.category || '',
    frozen: !!entry.frozen,
  }
}

function parseAmount(raw) {
  if (raw === null || raw === undefined) return null
  const text = String(raw).trim().replace(',', '.')
  if (!text) return null
  const value = Number(text)
  return Number.isFinite(value) ? value : Number.NaN
}

function parseRemindDays(raw) {
  const text = String(raw ?? '').trim()
  if (!text) return []
  const result = new Set()
  for (const part of text.split(/[,\s]+/)) {
    if (!part) continue
    if (!/^\d+$/.test(part)) return null
    const value = Number(part)
    if (!Number.isInteger(value) || value < 0 || value > 30) return null
    result.add(value)
  }
  return [...result].sort((a, b) => a - b)
}

function parseInteger(raw) {
  if (raw === null || raw === undefined) return null
  const text = String(raw).trim()
  if (!text || !/^-?\d+$/.test(text)) return null
  return Number(text)
}

function validIsoDate(raw) {
  if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return false
  const [year, month, day] = raw.trim().split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function validateDraft(draft = {}) {
  const errors = {}
  const name = String(draft.name ?? '').trim()
  if (!name || name.length > 120) errors.name = 'invalid_name'

  const amount = parseAmount(draft.amount)
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) errors.amount = 'invalid_amount'

  if (!normalizeCurrencyInput(draft.currency)) errors.currency = 'invalid_currency'

  const period = String(draft.period || 'monthly')
  if (!PERIODS.includes(period)) {
    errors.period = 'invalid_period'
  } else if (period === 'monthly' || period === 'quarterly' || period === 'yearly') {
    const day = parseInteger(draft.day)
    if (day === null || day < 1 || day > 31) errors.day = 'invalid_day'
    if (period === 'yearly' || period === 'quarterly') {
      const month = parseInteger(draft.month)
      if (month === null || month < 1 || month > 12) errors.month = 'invalid_month'
    }
  } else if (period === 'weekly') {
    const weekday = parseInteger(draft.weekday)
    if (weekday === null || weekday < 0 || weekday > 6) errors.weekday = 'invalid_weekday'
  } else if (period === 'once') {
    if (!validIsoDate(draft.date)) errors.date = 'invalid_date'
  }

  if (parseRemindDays(draft.remind_days) === null) errors.remindDays = 'invalid_remind_days'

  return { ok: Object.keys(errors).length === 0, errors }
}

export function payloadFromDraft(draft = {}) {
  const payload = {
    name: String(draft.name ?? '').trim(),
    amount: parseAmount(draft.amount),
    currency: normalizeCurrencyInput(draft.currency) || String(draft.currency || '').trim(),
    period: String(draft.period || 'monthly'),
  }
  if (draft.id) payload.id = draft.id
  const period = payload.period
  if (period === 'monthly' || period === 'quarterly' || period === 'yearly') {
    payload.day = parseInteger(draft.day)
    if (period === 'yearly' || period === 'quarterly') payload.month = parseInteger(draft.month)
  } else if (period === 'weekly') {
    payload.weekday = parseInteger(draft.weekday)
  } else if (period === 'once') {
    payload.date = String(draft.date ?? '').trim()
  }
  payload.remind_days = parseRemindDays(draft.remind_days) || []
  payload.note = String(draft.note ?? '').trim()
  payload.category = String(draft.category ?? '').trim()
  payload.frozen = !!draft.frozen
  return payload
}
