#!/usr/bin/env node
/**
 * Browser preview sandbox for the desktop half of the plugin.
 *
 *   npm run preview
 *
 * - bundles preview/main.js with esbuild (aliasing @hermes/plugin-sdk to the
 *   mock in preview/sdk.js, watching for changes and live-reloading the page)
 * - spawns preview/api.py, a stdlib Python server backed by the real
 *   hermes_subscriptions Service with seeded demo data and a simulated Google
 *   integration
 * - proxies /api/plugins/hermes-subscriptions/* and /__preview/* to Python
 */

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import dns from 'node:dns/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { context as esbuildContext } from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PREVIEW = path.join(ROOT, 'preview')
const BUILD_DIR = path.join(PREVIEW, '.build')
const BUILD_FILE = path.join(BUILD_DIR, 'preview.js')
const DATA_DIR = path.join(ROOT, '.preview-data')

const CONFIG = JSON.parse(readFileSync(path.join(PREVIEW, 'config.json'), 'utf8'))
const API_BASE = String(CONFIG.apiBase || '').replace(/\/$/, '')
const ICON_ROUTE = CONFIG.icon ? `/${String(CONFIG.icon).replace(/^\.?\//, '')}` : null
const CODICON_DIR = path.join(ROOT, 'node_modules', '@vscode', 'codicons', 'dist')

const args = process.argv.slice(2)
const wantOpen = args.includes('--open')
const scenarioArg = args.find((arg) => arg.startsWith('--scenario='))
const initialScenario = scenarioArg ? scenarioArg.slice('--scenario='.length) : 'demo'
const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')

mkdirSync(BUILD_DIR, { recursive: true })
mkdirSync(DATA_DIR, { recursive: true })

function spawnApi() {
  return new Promise((resolve, reject) => {
    const child = spawn(
      python,
      [
        path.join(PREVIEW, 'api.py'),
        '--data-dir',
        DATA_DIR,
        '--port',
        '0',
        '--scenario',
        initialScenario,
        '--prefix',
        API_BASE,
      ],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }
    )
    let stdout = ''
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      child.kill()
      reject(new Error(`preview API did not start in time${stdout ? `: ${stdout}` : ''}`))
    }, 15000)
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', (chunk) => {
      stdout += chunk
      const match = stdout.match(/^PORT (\d+)/m)
      if (match && !settled) {
        settled = true
        clearTimeout(timer)
        resolve({ child, port: Number(match[1]) })
      }
    })
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', (chunk) => {
      process.stderr.write(`[api] ${chunk}`)
    })
    child.on('error', (err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(err)
    })
    child.on('exit', (code) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(new Error(`preview API exited with code ${code}`))
    })
  })
}

const reloadClients = new Set()

function broadcastReload() {
  for (const res of reloadClients) {
    try {
      res.write('data: reload\n\n')
    } catch {
      reloadClients.delete(res)
    }
  }
}

async function buildPreview() {
  let initial = true
  const ctx = await esbuildContext({
    entryPoints: [path.join(PREVIEW, 'main.js')],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    loader: { '.css': 'text', '.png': 'dataurl' },
    alias: { '@hermes/plugin-sdk': path.join(PREVIEW, 'sdk.js') },
    define: { 'process.env.PREVIEW_STATIC': '"false"' },
    outfile: BUILD_FILE,
    sourcemap: 'inline',
    logLevel: 'silent',
    plugins: [
      {
        name: 'preview-reload',
        setup(build) {
          build.onEnd((result) => {
            if (result.errors.length) {
              console.error('[preview] build failed:')
              for (const error of result.errors) console.error(error.text)
              return
            }
            if (initial) {
              initial = false
              return
            }
            console.log('[preview] rebuilt — reloading browser')
            broadcastReload()
          })
        },
      },
    ],
  })
  await ctx.rebuild()
  await ctx.watch()
  return ctx
}

function sendJson(res, status, payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

function proxyToApi(req, res, apiPort) {
  const chunks = []
  req.on('data', (chunk) => chunks.push(chunk))
  req.on('end', async () => {
    const body = Buffer.concat(chunks)
    try {
      const response = await fetch(`http://127.0.0.1:${apiPort}${req.url}`, {
        method: req.method,
        headers: body.length
          ? { 'Content-Type': req.headers['content-type'] || 'application/json' }
          : undefined,
        body: ['GET', 'HEAD'].includes(req.method || 'GET') ? undefined : body,
      })
      const buffer = Buffer.from(await response.arrayBuffer())
      const headers = {
        'Content-Type': response.headers.get('content-type') || 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Length': buffer.length,
      }
      const disposition = response.headers.get('content-disposition')
      if (disposition) headers['Content-Disposition'] = disposition
      res.writeHead(response.status, headers)
      res.end(buffer)
    } catch (err) {
      if (!res.headersSent) {
        sendJson(res, 502, { code: 'network_error', params: {}, detail: err.message })
      }
    }
  })
}

function serveFile(res, file, type) {
  try {
    const body = readFileSync(file)
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    })
    res.end(body)
  } catch {
    sendJson(res, 404, { code: 'not_found', params: {}, detail: 'Not found' })
  }
}

function serveIndex(res) {
  try {
    const file = path.join(PREVIEW, 'index.html')
    const title = `${CONFIG.title} · ${CONFIG.subtitle}`
    const body = Buffer.from(
      readFileSync(file, 'utf8').replace(/<title>.*?<\/title>/, `<title>${title}</title>`),
      'utf8'
    )
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    })
    res.end(body)
  } catch {
    sendJson(res, 404, { code: 'not_found', params: {}, detail: 'Not found' })
  }
}

async function listen(server, startPort) {
  for (let port = startPort; port < startPort + 20; port += 1) {
    const ok = await new Promise((resolve) => {
      const onError = () => {
        server.off('listening', onListening)
        resolve(false)
      }
      const onListening = () => {
        server.off('error', onError)
        resolve(true)
      }
      server.once('error', onError)
      server.once('listening', onListening)
      server.listen(port, '127.0.0.1')
    })
    if (ok) return port
  }
  throw new Error(`could not find a free port near ${startPort}`)
}

function openBrowser(url) {
  const command =
    process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '', url]]
      : process.platform === 'darwin'
        ? ['open', [url]]
        : ['xdg-open', [url]]
  try {
    const child = spawn(command[0], command[1], { detached: true, stdio: 'ignore' })
    child.unref()
  } catch {
    // opening the browser is best-effort; the URL is printed
  }
}

async function main() {
  // Warm DNS resolution for localhost to avoid a first-request delay on some Windows setups.
  await dns.lookup('127.0.0.1').catch(() => {})

  console.log('[preview] seeding sandbox data…')
  const { child: apiChild, port: apiPort } = await spawnApi()
  console.log('[preview] building desktop bundle…')
  const esbuildCtx = await buildPreview()

  const server = createServer((req, res) => {
    const pathname = new URL(req.url || '/', 'http://127.0.0.1').pathname
    if (pathname === '/' || pathname === '/index.html') {
      serveIndex(res)
      return
    }
    if (pathname === '/preview.js') {
      serveFile(res, BUILD_FILE, 'text/javascript; charset=utf-8')
      return
    }
    if (pathname === '/preview.css') {
      serveFile(res, path.join(PREVIEW, 'styles.css'), 'text/css; charset=utf-8')
      return
    }
    if (pathname === '/shell.css') {
      serveFile(res, path.join(PREVIEW, 'shell.css'), 'text/css; charset=utf-8')
      return
    }
    if (pathname === '/codicon.css') {
      serveFile(res, path.join(CODICON_DIR, 'codicon.css'), 'text/css; charset=utf-8')
      return
    }
    if (pathname === '/codicon.ttf') {
      serveFile(res, path.join(CODICON_DIR, 'codicon.ttf'), 'font/ttf')
      return
    }
    if (ICON_ROUTE && pathname === ICON_ROUTE) {
      serveFile(res, path.join(ROOT, CONFIG.iconFile || 'docs/assets/plugin-icon.png'), 'image/png')
      return
    }
    if (pathname === '/__preview/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      })
      res.write(': connected\n\n')
      reloadClients.add(res)
      req.on('close', () => reloadClients.delete(res))
      return
    }
    if (
      (API_BASE && (pathname === API_BASE || pathname.startsWith(`${API_BASE}/`))) ||
      pathname.startsWith('/api/plugins/') ||
      pathname.startsWith('/__preview/')
    ) {
      proxyToApi(req, res, apiPort)
      return
    }
    if (pathname === '/favicon.ico') {
      res.writeHead(204)
      res.end()
      return
    }
    sendJson(res, 404, { code: 'not_found', params: {}, detail: 'Not found' })
  })

  const port = await listen(server, Number(process.env.PORT) || 4173)
  const url = `http://127.0.0.1:${port}`
  console.log('')
  console.log(`  ${CONFIG.title} preview: ${url}`)
  console.log(`  Sandbox data: ${DATA_DIR}`)
  console.log('  Scenarios: demo | frozen | calendar | empty (switch in the toolbar)')
  console.log('  Press Ctrl+C to stop.')
  console.log('')
  if (wantOpen || args.includes('--open')) openBrowser(url)

  const shutdown = async () => {
    reloadClients.clear()
    server.close()
    await esbuildCtx.dispose().catch(() => {})
    try {
      apiChild.kill()
    } catch {
      // already gone
    }
    process.exit(0)
  }
  process.on('SIGINT', () => void shutdown())
  process.on('SIGTERM', () => void shutdown())
  process.on('exit', () => {
    try {
      apiChild.kill()
    } catch {
      // ignore
    }
  })
}

main().catch((err) => {
  console.error('[preview] failed to start:', err.message)
  if (err.code === 'ENOENT' && err.path && !existsSync(err.path)) {
    console.error('[preview] missing python executable — set PYTHON to your Python 3.11+ binary')
  }
  process.exit(1)
})
