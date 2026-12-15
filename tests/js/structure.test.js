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
