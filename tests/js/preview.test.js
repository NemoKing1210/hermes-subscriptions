import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  DEFAULT_PREFS,
  HEIGHT_MAX,
  HEIGHT_MIN,
  PREFS_VERSION,
  WIDTH_MAX,
  WIDTH_MIN,
  ZOOM_MAX,
  ZOOM_MIN,
  clampHeight,
  clampWidth,
  migrateStoredPrefs,
  nextWidthPreset,
  normalizePrefs,
  normalizeZoom,
  prefsFromQuery,
  queryFromPrefs,
  stepZoom,
} from '../../preview/lib/preferences.js'

test('theme defaults to automatic system detection', () => {
  assert.equal(DEFAULT_PREFS.theme, 'system')
  assert.equal(normalizePrefs().theme, 'system')
  assert.equal(normalizePrefs({ theme: 'neon' }).theme, 'system')
})

test('stored preferences from before auto-theme drop the pinned light/dark value', () => {
  const old = migrateStoredPrefs({ theme: 'light', width: 480 })
  assert.equal(old.theme, undefined)
  assert.equal(old.width, 480)

  const current = migrateStoredPrefs({ prefsVersion: PREFS_VERSION, theme: 'dark', width: 480 })
  assert.equal(current.theme, 'dark')
  assert.equal(current.width, 480)
  assert.deepEqual(migrateStoredPrefs(null), {})
})

test('normalizePrefs fills defaults and sanitizes every value', () => {
  assert.deepEqual(normalizePrefs(), DEFAULT_PREFS)
  assert.equal(normalizePrefs({ theme: 'neon' }).theme, DEFAULT_PREFS.theme)
  assert.equal(normalizePrefs({ background: 'stripes' }).background, DEFAULT_PREFS.background)
  assert.equal(normalizePrefs({ width: 10 }).width, WIDTH_MIN)
  assert.equal(normalizePrefs({ width: 9999 }).width, WIDTH_MAX)
  assert.equal(normalizePrefs({ width: 'full' }).width, 'full')
  assert.equal(normalizePrefs({ width: '720' }).width, 720)
  assert.equal(normalizePrefs({ width: 'huge' }).width, DEFAULT_PREFS.width)
  assert.equal(normalizePrefs({ height: 'fit' }).height, 'fit')
  assert.equal(normalizePrefs({ height: 10 }).height, HEIGHT_MIN)
  assert.equal(normalizePrefs({ height: 9999 }).height, HEIGHT_MAX)
  assert.equal(normalizePrefs({ zoom: 0.1 }).zoom, ZOOM_MIN)
  assert.equal(normalizePrefs({ zoom: 9 }).zoom, ZOOM_MAX)
  assert.equal(normalizePrefs({ zoom: '1.25' }).zoom, 1.25)
  assert.equal(normalizePrefs({ frame: 'false' }).frame, false)
  assert.equal(normalizePrefs({ sidebar: '0' }).sidebar, false)
  assert.equal(normalizePrefs({ controls: 'off' }).controls, false)
  assert.equal(normalizePrefs({ locale: '  ru  ' }).locale, 'ru')
  assert.equal(normalizePrefs({ locale: '' }).locale, DEFAULT_PREFS.locale)
})

test('clamp helpers respect the supported bounds', () => {
  assert.equal(clampWidth(0), WIDTH_MIN)
  assert.equal(clampWidth(300.4), 300)
  assert.equal(clampWidth(99999), WIDTH_MAX)
  assert.equal(clampHeight(0), HEIGHT_MIN)
  assert.equal(clampHeight(640), 640)
  assert.equal(clampHeight(99999), HEIGHT_MAX)
  assert.equal(normalizeZoom('not-a-number'), 1)
  assert.equal(normalizeZoom(1.236), 1.24)
})

test('width and zoom stepping walk the presets in order', () => {
  assert.equal(nextWidthPreset(340, -1), 340)
  assert.equal(nextWidthPreset(340, 1), 480)
  assert.equal(nextWidthPreset(900, 1), 1024)
  assert.equal(nextWidthPreset(900, -1), 720)
  assert.equal(nextWidthPreset(1280, 1), 'full')
  assert.equal(nextWidthPreset('full', 1), 'full')
  assert.equal(nextWidthPreset('full', -1), 1280)
  assert.equal(nextWidthPreset(2000, 1), 'full')
  assert.equal(nextWidthPreset(2000, -1), 1280)

  assert.equal(stepZoom(1, 1), 1.1)
  assert.equal(stepZoom(1, -1), 0.9)
  assert.equal(stepZoom(ZOOM_MAX, 1), ZOOM_MAX)
  assert.equal(stepZoom(ZOOM_MIN, -1), ZOOM_MIN)
  assert.equal(stepZoom(0.95, 1), 1)
  assert.equal(stepZoom(0.95, -1), 0.9)
})

test('query helpers round-trip shareable preferences', () => {
  const empty = prefsFromQuery('')
  assert.deepEqual(empty, {})

  const partial = prefsFromQuery(
    '?theme=dark&width=full&height=720&zoom=1.25&background=grid&locale=ru&view=settings&section=data&sidebar=0'
  )
  assert.equal(partial.theme, 'dark')
  assert.equal(partial.width, 'full')
  assert.equal(partial.height, 720)
  assert.equal(partial.zoom, 1.25)
  assert.equal(partial.background, 'grid')
  assert.equal(partial.locale, 'ru')
  assert.equal(partial.view, 'settings')
  assert.equal(partial.section, 'data')
  assert.equal(partial.sidebar, false)

  const invalid = prefsFromQuery('?theme=neon&width=-5&height=auto&zoom=100&background=x&locale=')
  assert.equal(invalid.theme, undefined)
  assert.equal(invalid.width, undefined)
  assert.equal(invalid.height, undefined)
  assert.equal(invalid.zoom, ZOOM_MAX)
  assert.equal(invalid.background, undefined)
  assert.equal(invalid.locale, undefined)

  assert.equal(queryFromPrefs(DEFAULT_PREFS), '')
  const custom = {
    ...DEFAULT_PREFS,
    theme: 'dark',
    width: 480,
    height: 720,
    zoom: 0.9,
    background: 'dots',
    locale: 'ru',
    view: 'settings',
    section: 'data',
    sidebar: false,
  }
  const query = queryFromPrefs(custom)
  assert.match(query, /(^|&)theme=dark/)
  assert.deepEqual(normalizePrefs({ ...DEFAULT_PREFS, ...prefsFromQuery(query) }), custom)
})

test('preview themes replicate Hermes nous light and dark tokens', () => {
  const css = readFileSync(new URL('../../preview/styles.css', import.meta.url), 'utf8')
  const darkStart = css.indexOf("[data-theme='dark']")
  const light = css.slice(0, darkStart)
  const dark = css.slice(darkStart)

  assert.doesNotMatch(css, /#6f55f2|#8b75ff/, 'the old placeholder accents must be gone')
  assert.match(light, /--ui-accent:\s*var\(--theme-midground\)/)
  assert.match(light, /--ui-text-primary:\s*color-mix\(in srgb, var\(--ui-base\) 94%, transparent\)/)
  assert.match(light, /--ui-stroke-secondary:\s*color-mix\(/)
  assert.match(light, /--ui-surface-background:\s*var\(--ui-bg-editor\)/)
  assert.match(light, /--ui-sidebar-surface-background:\s*var\(--ui-bg-sidebar\)/)
  assert.match(light, /--radius-scalar:\s*0\.2/)

  assert.match(light, /--theme-foreground:\s*#1f2328/)
  assert.match(light, /--theme-primary:\s*#0053fd/)
  assert.match(light, /--theme-background-seed:\s*#ffffff/)
  assert.match(light, /--theme-mix-chrome:\s*92%/)
  assert.match(light, /--ui-green:\s*#1f8a65/)
  assert.match(light, /--ui-red:\s*#cf2d56/)
  assert.match(light, /--dt-primary-foreground:\s*#ffffff/)
  assert.match(light, /--dt-destructive:\s*#cf222e/)

  assert.match(dark, /--theme-foreground:\s*#e6edf3/)
  assert.match(dark, /--theme-primary:\s*#4a84fe/)
  assert.match(dark, /--theme-background-seed:\s*#0d1117/)
  assert.match(dark, /--theme-mix-chrome:\s*74%/)
  assert.match(dark, /--theme-mix-card:\s*38%/)
  assert.match(dark, /--ui-green:\s*#55a583/)
  assert.match(dark, /--ui-red:\s*#e75e78/)
  assert.match(dark, /--dt-primary-foreground:\s*#161616/)
  assert.match(dark, /--dt-destructive:\s*#f85149/)
})

test('preview serves the Hermes codicon font for SDK icons', () => {
  const html = readFileSync(new URL('../../preview/index.html', import.meta.url), 'utf8')
  const sdk = readFileSync(new URL('../../preview/sdk.js', import.meta.url), 'utf8')
  const server = readFileSync(new URL('../../scripts/preview.mjs', import.meta.url), 'utf8')
  const builder = readFileSync(new URL('../../scripts/build-preview.mjs', import.meta.url), 'utf8')
  const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))

  assert.match(html, /<link rel="stylesheet" href="\.\/codicon\.css"/)
  assert.match(sdk, /className: cx\('codicon', `codicon-\$\{name\}`/)
  assert.ok(pkg.devDependencies['@vscode/codicons'], 'codicons must be a devDependency')
  assert.match(server, /pathname === '\/codicon\.css'/)
  assert.match(server, /pathname === '\/codicon\.ttf'/)
  assert.match(builder, /codicon\.ttf/)
})

test('viewport size presets animate width and height without lag during drag', () => {
  const css = readFileSync(new URL('../../preview/shell.css', import.meta.url), 'utf8')
  const slotRule = css.match(/\.pv-window-slot\s*\{[^}]*\}/)?.[0] || ''
  const windowRule = css.match(/\.pv-window\s*\{[^}]*\}/)?.[0] || ''

  assert.match(slotRule, /transition:[^;]*width[^;]*height/s)
  assert.match(windowRule, /transition:[^;]*width[^;]*height/s)
  assert.match(css, /\.pv-window-slot\.is-resizing[\s\S]*?transition:\s*none/)
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?transition:\s*none/)
})

test('side panels collapse and slide smoothly on desktop and mobile', () => {
  const css = readFileSync(new URL('../../preview/shell.css', import.meta.url), 'utf8')
  const shell = readFileSync(new URL('../../preview/shell.js', import.meta.url), 'utf8')
  const sidebarRule = css.match(/\.pv-sidebar\s*\{[^}]*\}/)?.[0] || ''
  const controlsRule = css.match(/\.pv-controls\s*\{[^}]*\}/)?.[0] || ''

  assert.match(sidebarRule, /transition:[^;]*width/s)
  assert.match(controlsRule, /transition:[^;]*width/s)
  assert.match(css, /\.pv-sidebar\.is-closed[\s\S]*?width:\s*0/)
  assert.match(css, /\.pv-controls\.is-closed[\s\S]*?width:\s*0/)
  assert.match(css, /translateX\(-100%\)/)
  assert.match(css, /translateX\(100%\)/)
  assert.match(css, /\.pv-drawer-backdrop\.is-open/)
  assert.match(shell, /pv-sidebar\$\{[^}]*is-closed/)
  assert.match(shell, /pv-controls\$\{[^}]*is-closed/)
  assert.match(shell, /pv-drawer-backdrop\$\{[^}]*is-open/)
})

test('panel headers share the canvas toolbar height token', () => {
  const css = readFileSync(new URL('../../preview/shell.css', import.meta.url), 'utf8')
  const panelHead = css.match(/\.pv-panel__head\s*\{[^}]*\}/)?.[0] || ''
  const canvasbar = css.match(/\.pv-canvasbar\s*\{[^}]*\}/)?.[0] || ''

  assert.match(css, /--pv-canvasbar-height:\s*43px/)
  assert.match(panelHead, /height:\s*var\(--pv-canvasbar-height\)/)
  assert.match(canvasbar, /min-height:\s*var\(--pv-canvasbar-height\)/)
})

test('preview config drives the shell identity and icon', () => {
  const html = readFileSync(new URL('../../preview/index.html', import.meta.url), 'utf8')
  const config = JSON.parse(readFileSync(new URL('../../preview/config.json', import.meta.url), 'utf8'))
  const shell = readFileSync(new URL('../../preview/shell.js', import.meta.url), 'utf8')
  const favicon = html.match(/<link rel="icon" type="image\/png" href="([^"]+)"/)

  assert.ok(favicon, 'preview should declare a PNG favicon')
  assert.equal(config.icon, favicon[1])
  assert.match(shell, /src:\s*config\.icon/)
  assert.ok(config.title && config.subtitle && config.apiBase && config.storageKey)
  assert.match(shell, /KeyboardShortcuts|shortcuts/)
  assert.match(shell, /Resize width|pv-resize/)
})
