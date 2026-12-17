import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const SDK_INDEX = join(
  ROOT,
  'node_modules',
  '@nemoking',
  'hermes-plugin-preview',
  'src',
  'browser',
  'sdk',
  'index.js'
)

async function loadSkeletons() {
  const dir = mkdtempSync(join(ROOT, 'tests', '.skel-'))
  const outfile = join(dir, 'skeletons.mjs')
  try {
    await esbuild.build({
      entryPoints: [join(ROOT, 'desktop', 'src', 'components', 'skeletons.js')],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile,
      external: ['react', 'react/jsx-runtime', 'react-dom'],
      nodePaths: [join(ROOT, 'node_modules')],
      plugins: [
        {
          name: 'sdk-mock',
          setup(build) {
            build.onResolve({ filter: /^@hermes\/plugin-sdk$/ }, () => ({
              path: SDK_INDEX,
            }))
          },
        },
      ],
    })
    return await import(pathToFileURL(outfile).href)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const { ConflictDialogSkeleton, ImportDialogSkeleton, PageSkeleton, SettingsSkeleton } = await loadSkeletons()

const t = (key) => (key === 'appLoading' ? 'Loading…' : key)

function count(markup, pattern) {
  return (markup.match(pattern) || []).length
}

test('PageSkeleton mirrors the page header, tabs, metrics, charts and list', () => {
  const markup = renderToStaticMarkup(createElement(PageSkeleton, { t }))
  assert.match(markup, /role="status"/)
  assert.match(markup, /aria-busy="true"/)
  assert.match(markup, /aria-label="Loading…"/)
  assert.match(markup, /hs-skeleton-page/)
  assert.match(markup, /hs-skeleton-header/)
  assert.match(markup, /hs-skel-tabs/)
  assert.equal(count(markup, /hs-skel-tab(?=[\s"])/g), 6)
  assert.equal(count(markup, /hs-skel-metric(?=[\s"])/g), 5)
  assert.match(markup, /hs-skel-primary/)
  assert.match(markup, /hs-skel-chart/)
  assert.equal(count(markup, /hs-skel-chart-bar(?=[\s"])/g) >= 8, true)
  assert.match(markup, /hs-skel-list/)
  assert.match(markup, /hs-skel-table/)
  assert.equal(count(markup, /pv-skeleton/g) >= 20, true)
})

test('SettingsSkeleton renders structured setting rows without raw text placeholders', () => {
  const markup = renderToStaticMarkup(createElement(SettingsSkeleton, { t }))
  assert.match(markup, /role="status"/)
  assert.match(markup, /hs-skel-settings/)
  assert.equal(count(markup, /hs-skel-setting-row(?=[\s"])/g), 3)
  assert.match(markup, /hs-skel-setting-label/)
  assert.match(markup, /hs-skel-setting-hint/)
  assert.match(markup, /hs-skel-setting-control/)
  assert.equal(count(markup, /pv-skeleton/g) >= 12, true)
})

test('ConflictDialogSkeleton renders conflict cards with diff columns', () => {
  const markup = renderToStaticMarkup(createElement(ConflictDialogSkeleton, { t }))
  assert.match(markup, /role="status"/)
  assert.match(markup, /hs-skel-conflicts/)
  assert.equal(count(markup, /hs-skel-conflict-card(?=[\s"])/g), 2)
  assert.equal(count(markup, /hs-skel-diff-col(?=[\s"])/g), 6)
  assert.match(markup, /hs-skel-conflict-actions/)
})

test('ImportDialogSkeleton renders import rows with checkbox, name and action', () => {
  const markup = renderToStaticMarkup(createElement(ImportDialogSkeleton, { t }))
  assert.match(markup, /role="status"/)
  assert.match(markup, /hs-skel-imports/)
  assert.equal(count(markup, /hs-skel-import-row(?=[\s"])/g), 3)
  assert.match(markup, /hs-skel-import-check/)
  assert.match(markup, /hs-skel-import-name/)
  assert.match(markup, /hs-skel-import-action/)
})

test('skeleton header does not inherit page-filling flex from hs-header', () => {
  const css = readFileSync(new URL('../../desktop/src/styles.css', import.meta.url), 'utf8')
  assert.match(css, /\.hs-skeleton-header\s*\{[^}]*flex:\s*0\s+0\s+auto/s)
})
