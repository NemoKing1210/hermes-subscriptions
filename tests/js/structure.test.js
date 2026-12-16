import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../../desktop/src/${path}`, import.meta.url), 'utf8')

test('preview config declares the plugin identity and icon', () => {
  const config = JSON.parse(readFileSync(new URL('../../preview/config.json', import.meta.url), 'utf8'))

  assert.equal(config.title, 'Hermes Subscriptions')
  assert.equal(config.subtitle, 'Preview sandbox')
  assert.equal(config.apiBase, '/api/plugins/hermes-subscriptions')
  assert.equal(config.storageKey, 'hermes-subscriptions-preview')
  assert.equal(config.icon, './plugin-icon.png')
  assert.equal(config.iconFile, 'docs/assets/plugin-icon.png')
  assert.ok(statSync(new URL('../../desktop/assets/plugin-icon.png', import.meta.url)).size > 0)
})

test('page is wrapped in an error boundary', () => {
  const boundary = read('components/ErrorBoundary.js')
  assert.match(boundary, /getDerivedStateFromError/)
  assert.match(boundary, /ErrorState/)
  assert.match(read('pages/App.js'), /ErrorBoundary/)
  assert.match(read('components/ErrorView.js'), /ErrorState/)
})

test('views render the required sections and helpers', () => {
  const overview = read('pages/OverviewView.js')
  for (const key of ['structure', 'timeline', 'top', 'insights', 'upcoming']) {
    assert.match(overview, new RegExp(`t\\('${key}`))
  }
  const month = read('pages/MonthView.js')
  assert.match(month, /monthTotal/)
  assert.match(month, /markWholeMonth/)
  assert.match(month, /ChargeRow/)
  const upcoming = read('pages/UpcomingView.js')
  assert.match(upcoming, /upcoming/)
  assert.match(upcoming, /HORIZONS/)
  const year = read('pages/YearView.js')
  assert.match(year, /monthTable/)
  assert.match(year, /MonthBars/)
  const all = read('pages/AllView.js')
  assert.match(all, /allSubs/)
  assert.match(all, /SubRow/)
  assert.match(all, /filterMatch/)
  assert.match(all, /sortEntries/)
  assert.match(all, /SearchField/)
})

test('icon-only controls carry aria-labels', () => {
  for (const path of [
    'components/rows/PaidButton.js',
    'components/rows/FreezeButton.js',
    'components/rows/SubRow.js',
    'pages/App.js',
  ]) {
    assert.match(read(path), /aria-label/, path)
  }
})

test('page header shows the plugin icon before the title', () => {
  const app = read('pages/App.js')
  assert.match(app, /import\s+pluginIcon\s+from\s+'\.\.\/\.\.\/assets\/plugin-icon\.png'/)
  assert.match(app, /jsx\('img',\s*\{[\s\S]*?className:\s*'hs-header__icon'[\s\S]*?src:\s*pluginIcon/)
  assert.ok(
    app.indexOf("className: 'hs-header__icon'") < app.indexOf("className: 'hs-header__title'"),
    'icon should render before the page title'
  )
  const css = read('styles.css')
  assert.match(css, /\.hs-header__icon\s*\{[^}]*width:\s*\d+px/)
  assert.match(css, /\.hs-header__icon\s*\{[^}]*height:\s*\d+px/)
})

test('page header uses the workspace header projection with a container fallback', () => {
  const header = read('components/PageHeader.js')
  assert.match(header, /WorkspacePageHeaderControl/)
  assert.match(header, /hs-page-header--inline/)
  assert.match(read('styles.css'), /\.hs-page-header\s*\{[^}]*container-type: inline-size/)
})

test('editor validates drafts and saves through the API client', () => {
  const editor = read('components/dialogs/SubscriptionEditor.js')
  assert.match(editor, /validateDraft/)
  assert.match(editor, /draftFromEntry/)
  assert.match(editor, /payloadFromDraft/)
  assert.match(editor, /saveSubscription/)
  for (const key of [
    'fieldName',
    'fieldAmount',
    'fieldCurrency',
    'fieldPeriod',
    'fieldNote',
    'fieldRemind',
    'fieldFrozen',
  ]) {
    assert.ok(editor.includes(`'${key}'`), key)
  }
})

test('copy summary uses the os clipboard door and no raw dom/html injection', () => {
  const app = read('pages/App.js')
  assert.match(app, /writeClipboard/)
  assert.match(app, /ctx\?\.os/)
  for (const path of ['pages/App.js', 'pages/AllView.js', 'components/dialogs/SubscriptionEditor.js']) {
    const source = read(path)
    assert.doesNotMatch(source, /dangerouslySetInnerHTML/)
    assert.doesNotMatch(source, /\.innerHTML\s*=/)
    assert.doesNotMatch(source, /\beval\(/)
  }
})

test('app uses TABS from const and gates sync by connection', () => {
  const app = read('pages/App.js')
  assert.match(app, /TABS/)
  assert.match(app, /google/)
  assert.match(app, /sync/)
  assert.match(read('components/dialogs/ConfirmDelete.js'), /ConfirmDialog/)
  assert.match(read('components/dialogs/ConfirmDelete.js'), /deleteSubscription/)
})

test('settings page has all four sections wired to the config save debounce', () => {
  const page = read('pages/SettingsPage.js')
  assert.match(page, /saveConfig/)
  for (const name of ['general', 'calendars', 'data', 'about']) {
    assert.match(page, new RegExp(`'${name}'`))
    assert.ok(page.includes(`${name.charAt(0).toUpperCase()}${name.slice(1)}Section`), name)
  }
  assert.match(read('pages/settings/GeneralSection.js'), /baseCurrency/)
  assert.match(read('pages/settings/CalendarsSection.js'), /GoogleWizard/)
  assert.match(read('pages/settings/CalendarsSection.js'), /CalendarPicker/)
  assert.match(read('pages/settings/CalendarsSection.js'), /PolicyControls/)
  assert.match(read('pages/settings/DataSection.js'), /exportUrl/)
  assert.match(read('pages/settings/AboutSection.js'), /diagnostics/)
})

test('Google wizard uses external links and polls auth without rendering secrets', () => {
  const wizard = read('components/settings/GoogleWizard.js')
  assert.match(wizard, /openExternal/)
  assert.match(wizard, /googleAuthStart/)
  assert.match(wizard, /googleAuthStatus/)
  assert.match(wizard, /googleAuthCode/)
  assert.match(wizard, /googleAuthCancel/)
  assert.match(wizard, /saveGoogleClient/)
  assert.match(wizard, /saveGoogleToken/)
  assert.doesNotMatch(wizard, /dangerouslySetInnerHTML/)
  assert.doesNotMatch(wizard, /refresh_token\s*:/)
  assert.doesNotMatch(wizard, /access_token\s*:/)
})

test('conflict dialog handles stale conflicts and destructive actions', () => {
  const dialog = read('components/dialogs/ConflictDialog.js')
  assert.match(dialog, /conflict_stale/)
  assert.match(dialog, /buildResolution/)
  assert.match(dialog, /resolveConflict/)
  assert.match(dialog, /ConfirmDialog/)
  assert.match(dialog, /aria-label|role=/)
})

test('import and sync dialogs are wired', () => {
  const importer = read('components/dialogs/ImportDialog.js')
  assert.match(importer, /googleImportPreview/)
  assert.match(importer, /googleImportApply/)
  assert.match(importer, /googleImportSkip/)
  assert.match(importer, /includeUnmarked/)
  const sync = read('components/dialogs/SyncDialog.js')
  assert.match(sync, /syncStatus/)
  assert.match(sync, /cancelSync/)
  assert.match(sync, /refetchInterval|setInterval/)
})

test('app wires conflicts, import and sync dialogs plus auto sync', () => {
  const app = read('pages/App.js')
  assert.match(app, /ConflictDialog/)
  assert.match(app, /ImportDialog/)
  assert.match(app, /SyncDialog/)
  assert.match(app, /syncDue/)
  assert.match(app, /conflicts\.data/)
})

test('calendar picker and policy controls cover selection, creation and switching', () => {
  const picker = read('components/settings/CalendarPicker.js')
  assert.match(picker, /googleCalendars/)
  assert.match(picker, /googleCalendar/)
  assert.match(picker, /switchMode/)
  assert.match(picker, /create/)
  const policy = read('components/settings/PolicyControls.js')
  assert.match(policy, /conflictPolicy/)
  assert.match(policy, /syncOnChange/)
  assert.match(policy, /autoSync/)
  assert.match(policy, /syncDebounceMs|debounce/i)
})

test('index registers every desktop surface and cleans up', () => {
  const index = read('index.js')
  for (const token of [
    'ROUTES_AREA',
    'SIDEBAR_NAV_AREA',
    'PALETTE_AREA',
    'COMPOSER_AREAS.actions',
    'TRANSCRIPT_DIRECTIVE_AREA',
    'registerSettingsPage',
    'BUNDLES',
    'injectStyles',
    'onLocaleChange',
    "codicon: 'credit-card'",
    'PAGE_PATH',
  ]) {
    assert.ok(index.includes(token), token)
  }
  assert.match(index, /name:\s*'subscriptions'/)
  assert.match(index, /name:\s*'subs'/)
  assert.match(index, /parseChipAttrs/)
  assert.match(index, /\$tab\.set/)
  assert.match(index, /\$filter\.set/)
  assert.doesNotMatch(index, /focusedSessionProfile/)
  assert.match(index, /chatButton/)
})

test('page header uses native SDK actions and an overflow menu', () => {
  const app = read('pages/App.js')
  for (const token of [
    'DropdownMenu',
    'DropdownMenuTrigger',
    'DropdownMenuContent',
    'DropdownMenuItem',
    'MoreHorizontal',
    'moreActions',
    'Tip',
    'Badge',
  ]) {
    assert.ok(app.includes(token), token)
  }
  assert.match(app, /refreshAll/)
  assert.match(app, /copySummary/)
  assert.doesNotMatch(
    app,
    /title:\s*t\('(?:google_statusHint|palette\.settings|syncHint|conflictsTitle|refresh|copySummaryHint)'\)/
  )
  assert.match(app, /Notice/)
  assert.doesNotMatch(app, /\bPanel\b/)
  for (const label of ['google_status', 'palette.settings', 'sync', 'conflictsTitle', 'moreActions', 'add']) {
    assert.match(app, new RegExp(label.replace('.', '\\.')))
  }
  const css = read('styles.css')
  assert.match(css, /\.hs-page-header\s*\{[^}]*container-type:\s*inline-size/)
  assert.match(css, /\.hs-btn-label/)
})

test('composer button and directive chip use SDK Button/Tip without native title', () => {
  const index = read('index.js')
  assert.match(index, /Tip/)
  assert.match(index, /variant:\s*'secondary'/)
  assert.doesNotMatch(index, /hs-chip/)
  assert.doesNotMatch(index, /title:/)
})

test('overview uses flat sections and summary metrics', () => {
  const overview = read('pages/OverviewView.js')
  for (const token of ['Section', 'Metric', 'Progress', 'Badge', 'Donut', 'MonthBars']) {
    assert.ok(overview.includes(token), token)
  }
  assert.doesNotMatch(overview, /\bPanel\b|StatCard|\bChip\b|hs-card|hs-chip/)
})

test('month view uses a select navigator and flat summary sections', () => {
  const month = read('pages/MonthView.js')
  for (const token of ['Select', 'Section', 'Metric', 'Progress']) {
    assert.ok(month.includes(token), token)
  }
  assert.doesNotMatch(month, /\bPanel\b|StatCard|\bChip\b|hs-card|hs-chip/)
  const charge = read('components/rows/ChargeRow.js')
  assert.match(charge, /Badge/)
  assert.doesNotMatch(charge, /\bChip\b|hs-chip/)
  for (const path of ['components/rows/PaidButton.js', 'components/rows/FreezeButton.js']) {
    assert.match(read(path), /Tip/)
    assert.match(read(path), /aria-label/)
    assert.doesNotMatch(read(path), /title:/)
  }
})

test('upcoming view uses flat month sections and badges', () => {
  const upcoming = read('pages/UpcomingView.js')
  for (const token of ['SegmentedControl', 'Section', 'Badge', 'EmptyState']) {
    assert.ok(upcoming.includes(token), token)
  }
  assert.doesNotMatch(upcoming, /\bPanel\b|\bChip\b|hs-card|hs-chip/)
})

test('year view uses flat metrics and RowButton table rows', () => {
  const year = read('pages/YearView.js')
  for (const token of ['RowButton', 'Section', 'Metric', 'MonthBars']) {
    assert.ok(year.includes(token), token)
  }
  assert.doesNotMatch(year, /\bPanel\b|StatCard|hs-card/)
})

test('all view and subscription row use flat list primitives', () => {
  const all = read('pages/AllView.js')
  for (const token of ['SegmentedControl', 'SearchField', 'Section']) {
    assert.ok(all.includes(token), token)
  }
  assert.doesNotMatch(all, /\bPanel\b|\bChip\b|hs-card|hs-chip/)
  assert.doesNotMatch(all, /t\('add'\)/)
  const row = read('components/rows/SubRow.js')
  for (const token of ['Badge', 'Tip', 'aria-label']) {
    assert.ok(row.includes(token), token)
  }
  assert.doesNotMatch(row, /\bChip\b|hs-chip/)
  assert.doesNotMatch(row, /title:/)
})

test('settings shell uses native tabs and native toggle rows', () => {
  const page = read('pages/SettingsPage.js')
  for (const token of ['Tabs', 'TabsList', 'TabsTrigger', 'Skeleton', 'saveConfig']) {
    assert.ok(page.includes(token), token)
  }
  assert.doesNotMatch(page, /variant:\s*'primary'/)
  const general = read('pages/settings/GeneralSection.js')
  for (const token of ['ToggleRow', 'ListRow', 'save']) {
    assert.ok(general.includes(token), token)
  }
  assert.match(general, /convert:/)
  assert.match(general, /chatButton:/)
  assert.doesNotMatch(general, /hs-card|Panel/)
})

test('calendar settings use flat sections and native rows', () => {
  for (const path of [
    'pages/settings/CalendarsSection.js',
    'components/settings/GoogleWizard.js',
    'components/settings/CalendarPicker.js',
    'components/settings/PolicyControls.js',
  ]) {
    const source = read(path)
    assert.match(source, /Section/)
    assert.doesNotMatch(source, /\bPanel\b|hs-card|\bChip\b|hs-chip|hs-danger-zone/, path)
  }
  assert.match(read('pages/settings/CalendarsSection.js'), /destructive/)
  assert.match(read('components/settings/PolicyControls.js'), /ToggleRow/)
  assert.match(read('components/settings/GoogleWizard.js'), /hs-step/)
})

test('data and about sections use flat sections and list rows', () => {
  for (const path of ['pages/settings/DataSection.js', 'pages/settings/AboutSection.js']) {
    const source = read(path)
    assert.match(source, /Section/)
    assert.match(source, /ListRow/)
    assert.doesNotMatch(source, /hs-card|\bPanel\b|hs-chip/)
  }
  assert.match(read('pages/settings/DataSection.js'), /hs-path-row/)
  assert.match(read('pages/settings/AboutSection.js'), /hs-pre/)
})

test('dialogs use flat groups and native segmented choices', () => {
  for (const path of [
    'components/dialogs/SubscriptionEditor.js',
    'components/dialogs/ConflictDialog.js',
    'components/dialogs/ImportDialog.js',
    'components/dialogs/SyncDialog.js',
  ]) {
    assert.doesNotMatch(read(path), /\bPanel\b|hs-card|hs-chip/, path)
  }
  const editor = read('components/dialogs/SubscriptionEditor.js')
  assert.match(editor, /hs-form/)
  assert.match(editor, /hs-field/)
  const conflict = read('components/dialogs/ConflictDialog.js')
  assert.match(conflict, /hs-conflict/)
  assert.match(conflict, /SegmentedControl/)
  assert.match(conflict, /ConfirmDialog/)
  const importer = read('components/dialogs/ImportDialog.js')
  assert.match(importer, /SegmentedControl/)
  assert.match(importer, /hs-import-row/)
  for (const action of ["'create'", "'link'", "'skip'"]) assert.ok(importer.includes(action), action)
  const sync = read('components/dialogs/SyncDialog.js')
  assert.match(sync, /Progress/)
})

test('charts avoid native title tooltips on controls', () => {
  const bars = read('components/charts/MonthBars.js')
  assert.match(bars, /aria-label/)
  assert.doesNotMatch(bars, /^\s*title,\s*$/m)
  assert.doesNotMatch(bars, /\btitle:\s/)
  const donut = read('components/charts/Donut.js')
  assert.doesNotMatch(donut, /hs-card/)
})

test('calendar view builds a month grid with day details and edit actions', () => {
  const view = read('pages/CalendarView.js')
  for (const token of [
    'Section',
    'Select',
    'ChargeRow',
    'buildMonthCells',
    'weekdayLabels',
    'weekStartFor',
    'chargesByDate',
    'defaultSelectedDate',
    'emptyMonthHint',
    'markWholeMonth',
  ]) {
    assert.ok(view.includes(token), token)
  }
  assert.doesNotMatch(view, /\bPanel\b|StatCard|\bChip\b|hs-card|hs-chip/)
  const charge = read('components/rows/ChargeRow.js')
  assert.match(charge, /onEdit/)
  assert.match(charge, /Tip/)
  assert.match(charge, /icons\.Pencil/)
  assert.match(charge, /aria-label/)
})

test('calendar tab is registered across tabs, palette and chips', () => {
  const consts = read('const.js')
  assert.match(consts, /id:\s*'calendar'/)
  assert.match(consts, /labelKey:\s*'tabCalendar'/)
  assert.match(consts, /icon:\s*'Calendar'/)
  const app = read('pages/App.js')
  assert.match(app, /CalendarView/)
  assert.match(app, /Codicon/)
  assert.match(app, /Calendar:/)
  const chips = read('lib/chips.js')
  assert.match(chips, /calendar:\s*'tabCalendar'/)
  const index = read('index.js')
  assert.match(index, /palette\.calendar/)
  assert.match(index, /hermes-subscriptions\.calendar/)
  assert.match(index, /open\('calendar'\)/)
  const fallback = read('lib/ui.js')
  assert.match(fallback, /tabCalendar:/)
  assert.match(fallback, /'palette\.calendar':/)
})

test('settings page also hosts plugin dialogs', () => {
  const page = read('pages/SettingsPage.js')
  for (const name of ['ConflictDialog', 'ImportDialog', 'SyncDialog']) {
    assert.ok(page.includes(name), name)
  }
})

test('desktop source imports only the allowed specifiers', () => {
  const SRC = new URL('../../desktop/src/', import.meta.url)
  const files = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = new URL(name, dir)
      if (statSync(path).isDirectory()) walk(new URL(`${name}/`, dir))
      else if (name.endsWith('.js')) files.push(path)
    }
  }
  walk(SRC)
  const allowed = new Set(['@hermes/plugin-sdk', 'react', 'react/jsx-runtime'])
  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    for (const match of source.matchAll(/from\s+["']([^"']+)["']/g)) {
      const spec = match[1]
      assert.ok(spec.startsWith('.') || allowed.has(spec), `${file.pathname}: ${spec}`)
    }
  }
})
