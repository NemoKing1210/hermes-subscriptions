import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { draftFromEntry } from '../../desktop/src/lib/validation.js'
import { monthKeyFromLabel } from '../../desktop/src/lib/labels.js'

const read = (path) => readFileSync(new URL(`../../desktop/src/${path}`, import.meta.url), 'utf8')

test('monthKeyFromLabel converts UI timeline labels to backend month keys', () => {
  assert.equal(monthKeyFromLabel('12.2026'), '2026-12')
  assert.equal(monthKeyFromLabel('01.2027'), '2027-01')
  assert.equal(monthKeyFromLabel('2026-12'), '2026-12')
  assert.equal(monthKeyFromLabel('nonsense'), 'nonsense')
})

test('draftFromEntry uses configured default reminder days', () => {
  assert.equal(draftFromEntry({ name: 'A' }, { defaultRemindDays: [7, 1] }).remind_days, '7,1')
  assert.equal(
    draftFromEntry({ name: 'A', remind_days: [2] }, { defaultRemindDays: [7, 1] }).remind_days,
    '2'
  )
})

test('App initializes dependencies before the auto-sync effect', () => {
  const app = read('pages/App.js')
  const autoSync = app.indexOf('const autoSyncTried')
  assert.ok(autoSync > 0)
  assert.ok(app.indexOf('const refreshAll') < autoSync)
  assert.ok(app.indexOf('const google = googleQuery.data') < autoSync)
  assert.match(app, /monthKeyFromLabel/)
  assert.match(app, /api\.setPaidBulk\(monthKeyFromLabel\(month\), paid\)/)
  assert.match(app, /general\.defaultTab/)
  assert.match(app, /general\.horizonDays/)
})

test('settings and calendar picker apply the review fixes', () => {
  const general = read('pages/settings/GeneralSection.js')
  assert.match(general, /save\(\{ general: values \}\)/)
  assert.match(general, /defaultRemindDays/)
  const picker = read('components/settings/CalendarPicker.js')
  assert.match(picker, /pending\.action === 'create'/)
  assert.match(picker, /switchMode: 'move'/)
  const upcoming = read('pages/UpcomingView.js')
  assert.match(upcoming, /entry\.next_paid/)
  assert.match(upcoming, /entry\.next_month/)
})
