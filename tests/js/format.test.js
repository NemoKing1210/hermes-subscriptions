import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  currencyLine,
  daysLabel,
  formatCompactMoney,
  formatDate,
  formatMoney,
  formatNumber,
  monthLabel,
} from '../../desktop/src/format.js'
import { makeT } from '../../desktop/src/lib/ui.js'

test('formatMoney formats common currencies and falls back on invalid codes', () => {
  const usd = formatMoney(15.99, 'USD', 'en')
  assert.match(usd, /15\.99/)
  assert.match(usd, /\$/)
  const rub = formatMoney(649, 'RUB', 'ru')
  assert.match(rub, /649/)
  assert.match(rub, /₽/)
  assert.match(formatMoney(649, '₽', 'ru'), /649/)
  assert.equal(formatMoney(10, 'BAD!', 'en'), '10 BAD!')
  assert.equal(formatMoney(null, 'USD', 'en'), '—')
  assert.equal(formatMoney('nope', 'USD', 'en'), 'nope USD')
})

test('formatNumber and currencyLine', () => {
  assert.match(formatNumber(1234.5, 'en'), /1,234\.5/)
  assert.equal(currencyLine({}, 'en'), '—')
  const line = currencyLine({ USD: 10, RUB: 400 }, 'en')
  assert.match(line, /10 USD/)
  assert.match(line, /400 RUB/)
})

test('formatDate and monthLabel follow locale', () => {
  const en = formatDate('2026-12-15', 'en')
  assert.match(en, /December/)
  assert.match(en, /15/)
  assert.match(en, /2026/)
  assert.equal(formatDate('not-a-date', 'en'), 'not-a-date')
  assert.match(monthLabel(2026, 12, 'en'), /December 2026/)
  assert.match(monthLabel(2026, 12, 'ru'), /декабрь/i)
})

test('daysLabel uses localized keys', () => {
  const t = makeT(() => '')
  assert.equal(daysLabel(0, t, 'en'), 'today')
  assert.equal(daysLabel(1, t, 'en'), 'tomorrow')
  assert.equal(daysLabel(3, t, 'en'), 'in 3 days')
  assert.equal(daysLabel(-2, t, 'en'), '2 days overdue')
  assert.equal(daysLabel(1, t, 'en'), 'tomorrow')
  assert.equal(daysLabel(null, t, 'en'), '')
})

test('formatCompactMoney compacts amounts for narrow calendar chips', () => {
  const rub = formatCompactMoney(4500, 'RUB', 'en')
  assert.match(rub, /4\.5K/)
  assert.match(formatCompactMoney(15.99, 'USD', 'en'), /\$|16/)
  assert.equal(formatCompactMoney(null, 'USD', 'en'), '—')
  assert.equal(formatCompactMoney('nope', 'BAD!', 'en'), 'nope BAD!')
})
