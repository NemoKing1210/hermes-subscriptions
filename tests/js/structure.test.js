import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../../desktop/src/${path}`, import.meta.url), 'utf8')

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
  assert.match(read('pages/settings/DataSection.js'), /legacyPreview/)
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

test('import, sync and legacy dialogs are wired', () => {
  const importer = read('components/dialogs/ImportDialog.js')
  assert.match(importer, /googleImportPreview/)
  assert.match(importer, /googleImportApply/)
  assert.match(importer, /googleImportSkip/)
  assert.match(importer, /includeUnmarked/)
  const sync = read('components/dialogs/SyncDialog.js')
  assert.match(sync, /syncStatus/)
  assert.match(sync, /cancelSync/)
  assert.match(sync, /refetchInterval|setInterval/)
  const legacy = read('components/dialogs/LegacyDialog.js')
  assert.match(legacy, /legacyPreview/)
  assert.match(legacy, /legacyImport/)
})

test('app wires conflicts, import, sync and legacy dialogs plus auto sync', () => {
  const app = read('pages/App.js')
  assert.match(app, /ConflictDialog/)
  assert.match(app, /ImportDialog/)
  assert.match(app, /SyncDialog/)
  assert.match(app, /LegacyDialog/)
  assert.match(app, /syncDue/)
  assert.match(app, /legacyPreview/)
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
