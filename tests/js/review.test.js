import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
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
  assert.match(app, /ppage=calendars/)
  assert.match(app, /icons\.Settings/)
  assert.match(app, /host\.navigate\(CALENDARS_PATH\)/)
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

test('desktop sources avoid scanner inline-shell false positive', () => {
  const files = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const url = new URL(name, dir)
      if (statSync(url).isDirectory()) walk(new URL(`${name}/`, dir))
      else if (name.endsWith('.js')) files.push(url)
    }
  }
  walk(new URL('../../desktop/src/', import.meta.url))
  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    assert.doesNotMatch(source, /!`/, file.pathname)
  }
})

test('committed bundle keeps UTF-8 text unescaped', () => {
  const bundle = readFileSync(new URL('../../desktop/plugin.js', import.meta.url), 'utf8')
  assert.match(bundle, /Подписки/)
  assert.doesNotMatch(bundle, /\\u[0-9a-fA-F]{4}/)
})

test('settings page exposes in-page section tabs', () => {
  const page = read('pages/SettingsPage.js')
  assert.match(page, /activeSection/)
  assert.match(page, /SETTINGS_SECTIONS\.map/)
  assert.match(page, /TabsList/)
  assert.match(page, /TabsTrigger/)
})

test('Google wizard localizes errors and handles failed auth polls', () => {
  const wizard = read('components/settings/GoogleWizard.js')
  assert.match(wizard, /import \{ errorText \} from '\.\.\/\.\.\/lib\/ui\.js'/)
  assert.match(wizard, /setMessage\(errorText\(t, err\)\)/)
  assert.doesNotMatch(wizard, /err\?\.message/)
  assert.match(wizard, /\.catch\(\(\) => \{\}\)/)
})

test('upcoming horizon options cover settings horizon values', async () => {
  const { HORIZONS } = await import('../../desktop/src/const.js')
  for (const value of [14, 30, 60, 90, 180, 365]) {
    assert.ok(HORIZONS.includes(value), String(value))
  }
})
