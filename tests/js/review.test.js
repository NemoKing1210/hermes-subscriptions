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

test('history views combine past months with future timeline', () => {
  const app = read('pages/App.js')
  assert.match(app, /history:\s*12/)
  const month = read('pages/MonthView.js')
  assert.match(month, /data\.history/)
  const year = read('pages/YearView.js')
  assert.match(year, /data\.history/)
  assert.match(year, /historyTitle/)
  assert.match(year, /historyHint/)
})

test('notifications section renders the today digest preview', () => {
  const section = read('pages/settings/NotificationsSection.js')
  assert.match(section, /data\?\.preview/)
  assert.match(section, /telegram_previewTitle/)
  assert.match(section, /telegram_previewEmpty/)
  assert.match(section, /hs-digest/)
})

test('data section supports JSON import with preview and modes', () => {
  const section = read('pages/settings/DataSection.js')
  assert.match(section, /importData/)
  assert.match(section, /settings_import/)
  assert.match(section, /SegmentedControl/)
  assert.match(section, /settings_importMerge/)
  assert.match(section, /settings_importReplace/)
  assert.match(section, /type:\s*'file'/)
})

test('api client exposes importData', async () => {
  const { createApi } = await import('../../desktop/src/api.js')
  const calls = []
  const api = createApi((path, opts) => {
    calls.push([path, opts])
    return Promise.resolve({ ok: true })
  })
  await api.importData({ data: [], mode: 'merge', preview: true })
  assert.equal(calls[0][0], '/import')
  assert.equal(calls[0][1].method, 'POST')
  assert.deepEqual(calls[0][1].body, { data: [], mode: 'merge', preview: true })
})

test('RTL locales set dir and plugin styles use logical properties', () => {
  const app = read('pages/App.js')
  assert.match(app, /isRtlLocale/)
  assert.match(app, /dir:/)
  const settings = read('pages/SettingsPage.js')
  assert.match(settings, /isRtlLocale/)
  assert.match(settings, /dir:/)
  const index = read('index.js')
  assert.match(index, /isRtlLocale/)
  const css = read('styles.css')
  assert.doesNotMatch(css, /margin-left\s*:|margin-right\s*:|padding-left\s*:|padding-right\s*:/)
  assert.doesNotMatch(css, /border-left\s*:|border-right\s*:/)
  assert.doesNotMatch(css, /text-align:\s*(?:left|right)\b/)
})
