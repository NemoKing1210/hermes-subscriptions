import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi, setRest } from '../desktop/src/api.js'
import { injectStyles } from '../desktop/src/lib/styles.js'
import { App } from '../desktop/src/pages/App.js'
import { SettingsPage } from '../desktop/src/pages/SettingsPage.js'
import pluginStyles from '../desktop/src/styles.css'
import { host, queryClient, useValue } from './sdk.js'
import { $locale, $route, $toasts } from './state.js'

const API_BASE = '/api/plugins/hermes-subscriptions'
const PREFS_KEY = 'hermes-subscriptions-preview'

const LOCALES = [
  ['en', 'English'],
  ['ru', 'Русский'],
  ['uk', 'Українська'],
  ['es', 'Español'],
  ['pt', 'Português'],
  ['de', 'Deutsch'],
  ['fr', 'Français'],
  ['it', 'Italiano'],
  ['tr', 'Türkçe'],
  ['zh', '中文'],
  ['zh-hant', '繁體中文'],
  ['ja', '日本語'],
  ['ko', '한국어'],
  ['ar', 'العربية'],
]

const WIDTHS = [
  ['340', '340px'],
  ['480', '480px'],
  ['720', '720px'],
  ['1024', '1024px'],
  ['full', 'Full'],
]

const SCENARIOS = [
  ['demo', 'Demo data'],
  ['frozen', 'Frozen & warnings'],
  ['calendar', 'Calendar conflicts & import'],
  ['empty', 'Empty / onboarding'],
]

const SECTIONS = [
  ['general', 'General'],
  ['calendars', 'Calendars'],
  ['data', 'Data'],
  ['about', 'About'],
]

function loadPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // localStorage may be unavailable; the sandbox still works
  }
}

async function rest(path, opts = {}) {
  const method = opts.method || 'GET'
  const headers = {}
  let body
  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(opts.body)
  }
  const response = await fetch(`${API_BASE}${path}`, { method, headers, body })
  const text = await response.text()
  let payload = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = text
    }
  }
  if (!response.ok) {
    const err = new Error(
      (payload && typeof payload === 'object' && (payload.detail || payload.code)) ||
        `HTTP ${response.status}`
    )
    if (payload && typeof payload === 'object') {
      err.code = payload.code
      err.params = payload.params
      err.detail = payload.detail
    }
    throw err
  }
  return payload
}

async function writeClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the clipboard fallback
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

const ctx = {
  rest,
  os: {
    openExternal: async (url) => host.openExternal(url),
    writeClipboard,
  },
  setInterval: (fn, ms) => {
    const id = window.setInterval(fn, ms)
    return () => window.clearInterval(id)
  },
}

function PreviewApp() {
  const prefs = loadPrefs()
  const [theme, setTheme] = useState(prefs.theme === 'dark' ? 'dark' : 'light')
  const [width, setWidth] = useState(WIDTHS.some(([id]) => id === prefs.width) ? prefs.width : '1024')
  const [locale, setLocale] = useState(LOCALES.some(([id]) => id === prefs.locale) ? prefs.locale : 'en')
  const [scenario, setScenario] = useState('demo')
  const [busyScenario, setBusyScenario] = useState(false)
  const route = useValue($route)
  const toasts = useValue($toasts)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    $locale.set(locale)
    savePrefs({ theme, width, locale })
    getApi()
      .setClientLocale(locale)
      .then(() => queryClient.invalidateQueries({ queryKey: ['hermes-subscriptions'] }))
      .catch(() => {})
  }, [locale, theme, width])

  useEffect(() => {
    let active = true
    fetch('/__preview/state')
      .then((response) => response.json())
      .then((data) => {
        if (active && data?.scenario) setScenario(data.scenario)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (typeof window.EventSource !== 'function') return undefined
    const source = new window.EventSource('/__preview/events')
    source.onmessage = () => window.location.reload()
    return () => source.close()
  }, [])

  const switchScenario = async (next) => {
    if (busyScenario) return
    setBusyScenario(true)
    try {
      await fetch(`/__preview/reset?scenario=${encodeURIComponent(next)}`, { method: 'POST' })
      window.location.reload()
    } catch {
      setBusyScenario(false)
      host.notify({ kind: 'error', message: 'Could not reset preview data' })
    }
  }

  const resetScenario = () => switchScenario(scenario)

  return jsxs('div', {
    className: 'pv-shell',
    children: [
      jsx('header', {
        className: 'pv-toolbar',
        children: [
          jsxs('div', {
            className: 'pv-brand',
            children: [
              jsx('span', { className: 'pv-brand__mark', children: 'S' }),
              jsxs('div', {
                children: [
                  jsx('div', { className: 'pv-brand__title', children: 'Hermes Subscriptions' }),
                  jsx('div', { className: 'pv-brand__sub', children: 'Browser preview sandbox' }),
                ],
              }),
            ],
          }),
          jsxs('div', {
            className: 'pv-toolbar__group',
            children: [
              jsx('span', { className: 'pv-toolbar__label', children: 'View' }),
              jsxs('div', {
                className: 'pv-toolbar__seg',
                children: [
                  jsx('button', {
                    className: `pv-tool-btn${route.view === 'page' ? ' is-active' : ''}`,
                    onClick: () => $route.set({ view: 'page', section: 'general' }),
                    type: 'button',
                    children: 'Subscriptions',
                  }),
                  jsx('button', {
                    className: `pv-tool-btn${route.view === 'settings' ? ' is-active' : ''}`,
                    onClick: () => $route.set({ view: 'settings', section: 'general' }),
                    type: 'button',
                    children: 'Settings',
                  }),
                ],
              }),
              route.view === 'settings'
                ? jsx('div', {
                    className: 'pv-toolbar__seg',
                    children: SECTIONS.map(([id, label]) =>
                      jsx(
                        'button',
                        {
                          className: `pv-tool-btn${route.section === id ? ' is-active' : ''}`,
                          onClick: () => $route.set({ view: 'settings', section: id }),
                          type: 'button',
                          children: label,
                        },
                        id
                      )
                    ),
                  })
                : null,
            ].filter(Boolean),
          }),
          jsxs('div', {
            className: 'pv-toolbar__group',
            children: [
              jsx('span', { className: 'pv-toolbar__label', children: 'Width' }),
              jsx('div', {
                className: 'pv-toolbar__seg',
                children: WIDTHS.map(([id, label]) =>
                  jsx(
                    'button',
                    {
                      className: `pv-tool-btn${width === id ? ' is-active' : ''}`,
                      onClick: () => setWidth(id),
                      type: 'button',
                      children: label,
                    },
                    id
                  )
                ),
              }),
            ],
          }),
          jsxs('div', {
            className: 'pv-toolbar__group',
            children: [
              jsx('button', {
                className: 'pv-tool-btn',
                onClick: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
                title: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
                type: 'button',
                children: theme === 'dark' ? '☀ Light' : '☾ Dark',
              }),
              jsxs('label', {
                className: 'pv-toolbar__field',
                children: [
                  jsx('span', { className: 'pv-toolbar__label', children: 'Locale' }),
                  jsx('select', {
                    className: 'pv-tool-select',
                    onChange: (event) => setLocale(event.target.value),
                    value: locale,
                    children: LOCALES.map(([id, label]) =>
                      jsx('option', { value: id, children: `${id} — ${label}` }, id)
                    ),
                  }),
                ],
              }),
              jsxs('label', {
                className: 'pv-toolbar__field',
                children: [
                  jsx('span', { className: 'pv-toolbar__label', children: 'Scenario' }),
                  jsx('select', {
                    className: 'pv-tool-select',
                    disabled: busyScenario,
                    onChange: (event) => void switchScenario(event.target.value),
                    value: scenario,
                    children: SCENARIOS.map(([id, label]) =>
                      jsx('option', { value: id, children: label }, id)
                    ),
                  }),
                ],
              }),
              jsx('button', {
                className: 'pv-tool-btn pv-tool-btn--reset',
                disabled: busyScenario,
                onClick: () => void resetScenario(),
                type: 'button',
                children: 'Reset data',
              }),
            ],
          }),
        ],
      }),
      jsx('main', {
        className: 'pv-stage',
        children: jsx('div', {
          className: 'pv-window',
          style: { width: width === 'full' ? '100%' : `${width}px` },
          children:
            route.view === 'settings'
              ? jsx('div', {
                  className: 'pv-settings',
                  children: jsx(SettingsPage, { section: route.section || 'general', ctx }),
                })
              : jsx(App, { ctx }),
        }),
      }),
      jsx('div', {
        'aria-live': 'polite',
        className: 'pv-toasts',
        children: toasts.map((toast) =>
          jsx('div', { className: `pv-toast pv-toast--${toast.kind}`, children: toast.message }, toast.id)
        ),
      }),
    ],
  })
}

injectStyles(document, pluginStyles)
setRest(rest)
createRoot(document.getElementById('root')).render(jsx(PreviewApp, {}))
