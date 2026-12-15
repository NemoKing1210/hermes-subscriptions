import { test } from 'node:test'
import assert from 'node:assert/strict'
import { filterMatch, scheduleKey, sortEntries, syncDue } from '../../desktop/src/lib/labels.js'

test('scheduleKey returns period key and params', () => {
  assert.deepEqual(scheduleKey({ period: 'monthly', day: 15 }), {
    key: 'periods.monthly',
    params: { day: 15, month: '', weekday: '' },
  })
  assert.equal(scheduleKey({ period: 'weekly', weekday: 2 }).key, 'periods.weekly')
  assert.equal(scheduleKey({ period: 'once', date: '2027-01-01' }).params.date, undefined)
  assert.equal(scheduleKey({}).key, 'periods.monthly')
})

test('filterMatch covers all filters and frozen/paid states', () => {
  const monthly = { period: 'monthly', frozen: false }
  const once = { period: 'once', frozen: false }
  const frozen = { period: 'monthly', frozen: true }
  assert.equal(filterMatch(monthly, 'all', false), true)
  assert.equal(filterMatch(monthly, 'recurring', false), true)
  assert.equal(filterMatch(once, 'recurring', false), false)
  assert.equal(filterMatch(once, 'oneoff', false), true)
  assert.equal(filterMatch(monthly, 'oneoff', false), false)
  assert.equal(filterMatch(monthly, 'paid', true), true)
  assert.equal(filterMatch(monthly, 'paid', false), false)
  assert.equal(filterMatch(frozen, 'paid', true), false)
  assert.equal(filterMatch(frozen, 'frozen', false), true)
  assert.equal(filterMatch(monthly, 'frozen', false), false)
  assert.equal(filterMatch(frozen, 'recurring', false), false)
})

test('sortEntries sorts by date, year, amount and name without mutating', () => {
  const entries = [
    { name: 'Beta', next_charge: '2026-12-20', base_year: 100, amount: 5 },
    { name: 'Alpha', next_charge: null, base_year: 500, amount: 50 },
    { name: 'Gamma', next_charge: '2026-12-15', base_year: 200, amount: 10 },
  ]
  const original = entries.map((entry) => entry.name)
  assert.deepEqual(
    sortEntries(entries, 'date').map((e) => e.name),
    ['Gamma', 'Beta', 'Alpha']
  )
  assert.deepEqual(
    sortEntries(entries, 'year').map((e) => e.name),
    ['Alpha', 'Gamma', 'Beta']
  )
  assert.deepEqual(
    sortEntries(entries, 'amount').map((e) => e.name),
    ['Alpha', 'Gamma', 'Beta']
  )
  assert.deepEqual(
    sortEntries(entries, 'name').map((e) => e.name),
    ['Alpha', 'Beta', 'Gamma']
  )
  assert.deepEqual(
    entries.map((entry) => entry.name),
    original
  )
})

test('syncDue respects interval boundaries', () => {
  const now = Date.UTC(2026, 11, 15, 12, 0, 0)
  const hour = 3600_000
  assert.equal(syncDue('off', null, now), false)
  assert.equal(syncDue('6h', null, now), true)
  assert.equal(syncDue('6h', new Date(now - 5 * hour).toISOString(), now), false)
  assert.equal(syncDue('6h', new Date(now - 6 * hour).toISOString(), now), true)
  assert.equal(syncDue('daily', new Date(now - 23 * hour).toISOString(), now), false)
  assert.equal(syncDue('daily', new Date(now - 24 * hour).toISOString(), now), true)
  assert.equal(syncDue('weekly', new Date(now - 6 * 24 * hour).toISOString(), now), false)
  assert.equal(syncDue('weekly', new Date(now - 7 * 24 * hour).toISOString(), now), true)
  assert.equal(syncDue('daily', 'not-a-date', now), true)
})
