#!/usr/bin/env node
/**
 * Build the browser preview as a static site for GitHub Pages.
 *
 *   npm run preview:build
 *
 * `scripts/preview.mjs` is the local dev server (live reload + Python API);
 * this script emits a self-contained `dist/preview/` folder instead:
 * the esbuild bundle talks to `preview/static-api.js` in the browser, so no
 * Python process or server-side API is needed.
 */

import { build } from 'esbuild'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PREVIEW = path.join(ROOT, 'preview')
const OUT = path.join(ROOT, 'dist', 'preview')
const CODICON_DIR = path.join(ROOT, 'node_modules', '@vscode', 'codicons', 'dist')

const CONFIG = JSON.parse(readFileSync(path.join(PREVIEW, 'config.json'), 'utf8'))

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

await build({
  entryPoints: [path.join(PREVIEW, 'main.js')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  charset: 'utf8',
  minify: true,
  legalComments: 'none',
  loader: { '.css': 'text', '.png': 'dataurl' },
  alias: { '@hermes/plugin-sdk': path.join(PREVIEW, 'sdk.js') },
  define: { 'process.env.PREVIEW_STATIC': '"true"' },
  outfile: path.join(OUT, 'preview.js'),
  logLevel: 'silent',
})

cpSync(path.join(PREVIEW, 'styles.css'), path.join(OUT, 'preview.css'))
cpSync(path.join(PREVIEW, 'shell.css'), path.join(OUT, 'shell.css'))
cpSync(path.join(CODICON_DIR, 'codicon.css'), path.join(OUT, 'codicon.css'))
cpSync(path.join(CODICON_DIR, 'codicon.ttf'), path.join(OUT, 'codicon.ttf'))

const title = `${CONFIG.title} · ${CONFIG.subtitle}`
const html = readFileSync(path.join(PREVIEW, 'index.html'), 'utf8').replace(
  /<title>.*?<\/title>/,
  `<title>${title.replace(/[<>&]/g, '')}</title>`
)
writeFileSync(path.join(OUT, 'index.html'), html)
writeFileSync(path.join(OUT, '.nojekyll'), '')

if (CONFIG.icon) {
  const iconFile = path.join(ROOT, CONFIG.iconFile || 'docs/assets/plugin-icon.png')
  cpSync(iconFile, path.join(OUT, path.basename(CONFIG.icon)))
}

console.log(`[preview:build] static preview built in ${path.relative(ROOT, OUT)}`)
