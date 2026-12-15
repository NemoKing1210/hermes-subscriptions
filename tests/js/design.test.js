import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../../desktop/src/', import.meta.url))

function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.(js|css)$/.test(name) ? [path] : []
  })
}

function read(path) {
  return readFileSync(join(SRC, path), 'utf8')
}

test('no boxed card or custom chip styling remains', () => {
  for (const path of sources(SRC)) {
    const text = readFileSync(path, 'utf8')
    assert.doesNotMatch(text, /hs-card|hs-chip/, path.slice(SRC.length))
  }
})

test('all views and settings use flat Section and native controls', () => {
  for (const path of [
    'pages/OverviewView.js',
    'pages/MonthView.js',
    'pages/UpcomingView.js',
    'pages/YearView.js',
    'pages/AllView.js',
  ]) {
    const source = read(path)
    assert.match(source, /Section/, path)
    assert.doesNotMatch(source, /\bPanel\b|StatCard|\bChip\b/, path)
  }
})

test('ui.js exports only flat primitives', () => {
  const ui = read('components/ui.js')
  for (const name of ['Section', 'Metric', 'Progress', 'Notice', 'Line']) {
    assert.ok(ui.includes(`export function ${name}`), name)
  }
  for (const name of ['Panel', 'SectionTitle', 'StatCard', 'Chip']) {
    assert.doesNotMatch(ui, new RegExp(`export function ${name}`), name)
  }
})

test('styles keep the header container and responsive columns', () => {
  const css = read('styles.css')
  assert.match(css, /\[data-panel-page-header\]\s*>\s*\[data-slot='pane-tab'\]/)
  assert.match(css, /\.hs-page-header\s*\{[^}]*container-type:\s*inline-size/)
  assert.match(css, /@container[^{]*\{[^@]*\.hs-columns/s)
})

test('header actions keep accessible names when labels collapse', () => {
  const app = read('pages/App.js')
  for (const key of ['google_status', 'sync', 'add', 'palette.settings', 'moreActions']) {
    assert.match(app, new RegExp(`'aria-label':\\s*t\\('${key}'\\)`), key)
  }
  assert.match(app, /'aria-label':\s*`\$\{t\('conflictsTitle'\)\}/)
  assert.ok((app.match(/jsx\(Tip/g) || []).length >= 5)
  const css = read('styles.css')
  assert.match(css, /\.hs-header\s*\{[^}]*flex-wrap:\s*nowrap/)
  assert.match(css, /\.hs-header__actions\s*\{[^}]*flex-wrap:\s*nowrap/)
  assert.match(css, /@container \(max-width: 820px\)[\s\S]*?\.hs-btn-label[\s\S]*?display:\s*none/)
})

test('header and tab layout does not use inline style overrides', () => {
  const app = read('pages/App.js')
  assert.doesNotMatch(app, /borderBottom:\s*'none'/)
  assert.doesNotMatch(app, /justifyContent:\s*'flex-start'/)
  const css = read('styles.css')
  assert.match(css, /\.hs-tabs-list/)
  assert.match(css, /\.hs-tabs-trigger/)
})

test('narrow panes collapse dense row metadata', () => {
  const css = read('styles.css')
  assert.match(css, /@container \(max-width: 620px\)[\s\S]*?\.hs-row__days[\s\S]*?display:\s*none/)
  assert.match(css, /@container \(max-width: 620px\)[\s\S]*?\.hs-row__base[\s\S]*?display:\s*none/)
  assert.match(css, /@container \(max-width: 620px\)[\s\S]*?\.hs-list \.hs-row[\s\S]*?flex-wrap:\s*wrap/)
})

test('icon/dialog/header controls have no native title props', () => {
  const app = read('pages/App.js')
  assert.doesNotMatch(
    app,
    /title:\s*t\('(?:google_statusHint|palette\.settings|syncHint|conflictsTitle|refresh|copySummaryHint)'\)/
  )
  for (const path of [
    'index.js',
    'components/rows/PaidButton.js',
    'components/rows/FreezeButton.js',
    'components/rows/SubRow.js',
    'components/charts/MonthBars.js',
  ]) {
    assert.doesNotMatch(read(path), /title:/, path)
  }
  for (const path of ['components/rows/PaidButton.js', 'components/rows/FreezeButton.js', 'index.js']) {
    assert.match(read(path), /aria-label/, path)
  }
})

test('calendar CSS preserves locale casing and keeps narrow amounts readable', () => {
  const css = read('styles.css')
  assert.doesNotMatch(css, /\.hs-calendar__detail-title\s*\{[^}]*text-transform:\s*capitalize/)
  const narrow = css.match(/@container \(max-width: 620px\)\s*\{([\s\S]*?)\.hs-search/)
  assert.ok(narrow, 'narrow calendar container block')
  assert.match(narrow[1], /\.hs-calendar__event-amount\s*\{[^}]*white-space:\s*normal/)
  assert.match(narrow[1], /\.hs-calendar__event-amount\s*\{[^}]*overflow:\s*visible/)
})
