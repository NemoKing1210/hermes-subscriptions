import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { jsx } from 'react/jsx-runtime'
import { getApi, setRest } from '../desktop/src/api.js'
import { injectStyles } from '../desktop/src/lib/styles.js'
import { App } from '../desktop/src/pages/App.js'
import { SettingsPage } from '../desktop/src/pages/SettingsPage.js'
import pluginStyles from '../desktop/src/styles.css'
import config from './config.json'
import { host, icons, queryClient } from './sdk.js'
import { PreviewShell } from './shell.js'

const API_BASE = config.apiBase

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

const SCENARIOS = [
  {
    id: 'demo',
    label: 'Demo data',
    description: '11 subscriptions across periods, currencies and categories',
  },
  {
    id: 'frozen',
    label: 'Frozen & warnings',
    description: 'Frozen entries, missing amounts and an incomplete conversion',
  },
  {
    id: 'calendar',
    label: 'Calendar conflicts & import',
    description: 'Connected calendar with import review and open conflicts',
  },
  {
    id: 'empty',
    label: 'Empty / onboarding',
    description: 'No subscriptions or credentials — exercise the wizard',
  },
]

const NAVIGATION = [
  {
    id: 'views',
    label: 'Views',
    items: [
      {
        id: 'page',
        label: 'Subscriptions',
        view: 'page',
        section: 'general',
        icon: icons.CreditCard,
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    nested: true,
    items: [
      {
        id: 'settings:general',
        label: 'General',
        view: 'settings',
        section: 'general',
        icon: icons.Settings,
      },
      {
        id: 'settings:calendars',
        label: 'Calendars',
        view: 'settings',
        section: 'calendars',
        icon: icons.Calendar,
      },
      {
        id: 'settings:data',
        label: 'Data',
        view: 'settings',
        section: 'data',
        icon: icons.Archive,
      },
      {
        id: 'settings:about',
        label: 'About',
        view: 'settings',
        section: 'about',
        icon: icons.Info,
      },
    ],
  },
]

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

function PreviewEntry() {
  const [scenario, setScenario] = useState('demo')
  const [busyScenario, setBusyScenario] = useState(false)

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
    if (busyScenario || next === scenario) return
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

  const onLocaleChange = useCallback((locale) => {
    getApi()
      .setClientLocale(locale)
      .then(() => queryClient.invalidateQueries({ queryKey: ['hermes-subscriptions'] }))
      .catch(() => {})
  }, [])

  const renderStory = useCallback(({ view, section }) => {
    if (view === 'settings') {
      return jsx('div', {
        className: 'pv-settings',
        children: jsx(SettingsPage, { ctx, section: section || 'general' }),
      })
    }
    return jsx(App, { ctx })
  }, [])

  return jsx(PreviewShell, {
    config,
    navigation: NAVIGATION,
    locales: LOCALES,
    scenarios: SCENARIOS,
    scenario,
    scenarioBusy: busyScenario,
    onScenarioChange: (next) => void switchScenario(next),
    onResetScenario: () => void resetScenario(),
    onLocaleChange,
    renderStory,
  })
}

injectStyles(document, pluginStyles)
setRest(rest)
createRoot(document.getElementById('root')).render(jsx(PreviewEntry, {}))
