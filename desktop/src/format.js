import { tp } from './i18n.js'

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

function currencyCode(currency) {
  if (typeof currency !== 'string') return ''
  const raw = currency.trim()
  if (!raw) return ''
  const mapped = SYMBOLS[raw] || SYMBOLS[raw.toLowerCase()]
  if (mapped) return mapped
  return /^[A-Za-z]{3}$/.test(raw) ? raw.toUpperCase() : ''
}

export function formatNumber(value, locale = 'en', options = {}) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  try {
    return new Intl.NumberFormat(locale, options).format(number)
  } catch {
    return String(number)
  }
}

export function formatMoney(amount, currency, locale = 'en') {
  if (amount === null || amount === undefined || amount === '') return '—'
  const number = Number(amount)
  if (!Number.isFinite(number)) return `${amount} ${currency || ''}`.trim()
  const code = currencyCode(currency)
  if (code) {
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(number)
    } catch {
      // fall through to the plain fallback
    }
  }
  return `${formatNumber(number, locale)} ${currency || ''}`.trim()
}

export function formatCompactMoney(amount, currency, locale = 'en') {
  if (amount === null || amount === undefined || amount === '') return '—'
  const number = Number(amount)
  if (!Number.isFinite(number)) return `${amount} ${currency || ''}`.trim()
  const code = currencyCode(currency)
  if (code) {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
        notation: 'compact',
        currencyDisplay: 'narrowSymbol',
        maximumFractionDigits: 1,
      }).format(number)
    } catch {
      // fall through to the plain formatter
    }
  }
  return formatMoney(amount, currency, locale)
}

export function formatDate(iso, locale = 'en', options = {}) {
  if (!iso || typeof iso !== 'string') return iso ? String(iso) : '—'
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  if (Number.isNaN(date.getTime())) return iso
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      ...options,
    }).format(date)
  } catch {
    return iso
  }
}

export function monthLabel(year, month, locale = 'en') {
  const date = new Date(Number(year), Number(month) - 1, 1)
  if (Number.isNaN(date.getTime())) return `${month}.${year}`
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date)
  } catch {
    return `${month}.${year}`
  }
}

export function daysLabel(days, t, locale = 'en') {
  if (days === null || days === undefined) return ''
  if (days < 0) return tp(t, 'labels.days_overdue', locale, Math.abs(days), { count: Math.abs(days) })
  if (days === 0) return t('labels.today')
  if (days === 1) return t('labels.tomorrow')
  return tp(t, 'labels.days_in', locale, days, { count: days })
}

export function currencyLine(byCurrency, locale = 'en') {
  const parts = Object.entries(byCurrency || {})
    .filter(([, value]) => value)
    .map(([currency, value]) => `${formatNumber(value, locale)} ${currency}`)
  return parts.length ? parts.join(' + ') : '—'
}
