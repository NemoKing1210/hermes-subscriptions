import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'

const SRC = new URL('../../desktop/src/', import.meta.url)

function sources(dir = SRC) {
  const files = []
  for (const name of readdirSync(dir)) {
    const url = new URL(name, dir)
    if (statSync(url).isDirectory()) files.push(...sources(new URL(`${name}/`, dir)))
    else if (name.endsWith('.js')) files.push(url)
  }
  return files
}

test('every image declares an alt attribute', () => {
  for (const url of sources()) {
    const source = readFileSync(url, 'utf8')
    let index = 0
    while ((index = source.indexOf("jsx('img'", index)) !== -1) {
      const snippet = source.slice(index, index + 260)
      assert.match(snippet, /alt:/, url.pathname)
      index += 8
    }
  }
})

test('custom interactive styles expose visible keyboard focus', () => {
  const css = readFileSync(new URL('../../desktop/src/styles.css', import.meta.url), 'utf8')
  for (const selector of ['.hs-calendar__day', '.hs-calendar__event']) {
    const pattern = new RegExp(`${selector.replaceAll('.', '\\.')}:focus-visible`)
    assert.match(css, pattern, selector)
  }
  assert.match(css, /\.hs-check\s*\{/)
})

test('hidden and icon-only controls keep accessible names', () => {
  const data = readFileSync(
    new URL('../../desktop/src/pages/settings/DataSection.js', import.meta.url),
    'utf8'
  )
  assert.match(data, /type: 'file'/)
  assert.match(data, /aria-hidden/)
  for (const path of [
    'components/rows/PaidButton.js',
    'components/rows/FreezeButton.js',
    'components/rows/SubRow.js',
    'pages/App.js',
    'pages/CalendarView.js',
  ]) {
    const source = readFileSync(new URL(`../../desktop/src/${path}`, import.meta.url), 'utf8')
    assert.match(source, /aria-label/, path)
  }
  const month = readFileSync(new URL('../../desktop/src/pages/MonthView.js', import.meta.url), 'utf8')
  assert.match(month, /Section/)
  const calendar = readFileSync(new URL('../../desktop/src/pages/CalendarView.js', import.meta.url), 'utf8')
  assert.match(calendar, /aria-pressed/)
  assert.match(calendar, /role: 'grid'/)
})
