import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_REMIND_DAYS,
  draftFromEntry,
  normalizeCurrencyInput,
  payloadFromDraft,
  pickDefaultRemindDays,
  validateDraft,
} from '../../desktop/src/lib/validation.js'

const BASE = {
  name: 'Netflix',
  amount: '15.99',
  currency: 'USD',
  period: 'monthly',
  day: '15',
  month: '1',
  weekday: '0',
  date: '',
  remind_days: '3,1',
  note: '',
  category: '',
  frozen: false,
}

test('validateDraft accepts valid monthly drafts', () => {
  assert.deepEqual(validateDraft(BASE), { ok: true, errors: {} })
})

test('validateDraft reports field error codes', () => {
  assert.equal(validateDraft({ ...BASE, name: '  ' }).errors.name, 'invalid_name')
  assert.equal(validateDraft({ ...BASE, amount: '-1' }).errors.amount, 'invalid_amount')
  assert.equal(validateDraft({ ...BASE, amount: 'abc' }).errors.amount, 'invalid_amount')
  assert.equal(validateDraft({ ...BASE, currency: 'rubles' }).errors.currency, 'invalid_currency')
  assert.equal(validateDraft({ ...BASE, day: '32' }).errors.day, 'invalid_day')
  assert.equal(validateDraft({ ...BASE, period: 'yearly', month: '13' }).errors.month, 'invalid_month')
  assert.equal(validateDraft({ ...BASE, period: 'weekly', weekday: '9' }).errors.weekday, 'invalid_weekday')
  assert.equal(validateDraft({ ...BASE, period: 'once', date: 'tomorrow' }).errors.date, 'invalid_date')
  assert.equal(validateDraft({ ...BASE, remind_days: '1,99' }).errors.remindDays, 'invalid_remind_days')
})

test('weekly ignores day and once requires a real date', () => {
  assert.deepEqual(validateDraft({ ...BASE, period: 'weekly', day: '99', weekday: '4' }), {
    ok: true,
    errors: {},
  })
  assert.deepEqual(validateDraft({ ...BASE, period: 'once', date: '2027-02-28' }), { ok: true, errors: {} })
  assert.equal(validateDraft({ ...BASE, period: 'once', date: '2026-02-30' }).errors.date, 'invalid_date')
})

test('normalizeCurrencyInput maps symbols and upper-cases ISO codes', () => {
  assert.equal(normalizeCurrencyInput('₽'), 'RUB')
  assert.equal(normalizeCurrencyInput('$'), 'USD')
  assert.equal(normalizeCurrencyInput('€'), 'EUR')
  assert.equal(normalizeCurrencyInput('eur'), 'EUR')
  assert.equal(normalizeCurrencyInput('nope'), '')
})

test('draftFromEntry and payloadFromDraft roundtrip', () => {
  const entry = {
    id: 's1',
    name: 'Cloud',
    amount: 5,
    currency: 'EUR',
    period: 'yearly',
    day: 20,
    month: 3,
    remind_days: [7, 1],
    note: 'plan',
    category: 'Software',
    frozen: true,
  }
  const draft = draftFromEntry(entry)
  assert.equal(draft.id, 's1')
  assert.equal(draft.amount, '5')
  assert.equal(draft.remind_days, '7,1')
  assert.equal(draft.month, '3')
  assert.equal(draft.frozen, true)

  const monthly = payloadFromDraft({ ...BASE, amount: '4,50', currency: '₽', category: 'Fun', id: 'x' })
  assert.equal(monthly.id, 'x')
  assert.equal(monthly.amount, 4.5)
  assert.equal(monthly.currency, 'RUB')
  assert.equal(monthly.day, 15)
  assert.deepEqual(monthly.remind_days, [1, 3])
  assert.equal(monthly.category, 'Fun')
  assert.equal(monthly.weekday, undefined)
  assert.equal(monthly.date, undefined)

  const weekly = payloadFromDraft({ ...BASE, period: 'weekly', weekday: '4' })
  assert.equal(weekly.weekday, 4)
  assert.equal(weekly.day, undefined)
  assert.equal(weekly.month, undefined)

  const once = payloadFromDraft({ ...BASE, period: 'once', date: '2027-02-28' })
  assert.equal(once.date, '2027-02-28')
  assert.equal(once.day, undefined)
  assert.equal(once.amount, 15.99)

  const cleared = payloadFromDraft({ ...BASE, amount: '' })
  assert.equal(cleared.amount, null)
})

test('pickDefaultRemindDays keeps a stable fallback array across renders', () => {
  assert.equal(pickDefaultRemindDays(undefined), DEFAULT_REMIND_DAYS)
  assert.equal(pickDefaultRemindDays(undefined), pickDefaultRemindDays(null))
  assert.deepEqual(pickDefaultRemindDays([]), [])
  const configured = [7, 1]
  assert.equal(pickDefaultRemindDays(configured), configured)
})
