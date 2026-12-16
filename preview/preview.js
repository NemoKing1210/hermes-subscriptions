import { jsx } from 'react/jsx-runtime'
import { definePreview, icons } from '@nemoking/hermes-plugin-preview'
import { getApi, setRest } from '../desktop/src/api.js'
import { BUNDLES } from '../desktop/src/i18n.js'
import { App } from '../desktop/src/pages/App.js'
import { SettingsPage } from '../desktop/src/pages/SettingsPage.js'
import pluginStyles from '../desktop/src/styles.css'
import scenariosData from './scenarios.json'
import staticBackend from './static-backend.js'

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

const SCENARIOS = Object.entries(scenariosData.scenarios).map(([id, scenario]) => ({
  id,
  label: scenario.label || id,
  description: scenario.description || '',
}))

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
        id: 'settings:notifications',
        label: 'Notifications',
        view: 'settings',
        section: 'notifications',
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

const ctxByServices = new WeakMap()
let activeHost = null

function makeCtx(services) {
  if (ctxByServices.has(services)) return ctxByServices.get(services)
  const ctx = {
    rest: services.rest,
    os: {
      openExternal: services.os.openExternal,
      writeClipboard: services.os.writeClipboard,
    },
    setInterval: (fn, ms) => services.timers.setInterval(fn, ms),
  }
  ctxByServices.set(services, ctx)
  return ctx
}

export default definePreview({
  navigation: NAVIGATION,
  scenarios: SCENARIOS,
  locales: LOCALES,
  i18n: BUNDLES,
  styles: [pluginStyles],
  sdk: {
    host: {
      openExternal(url) {
        if (!url) return false
        if (String(url).includes('accounts.google.com')) {
          activeHost?.notify({
            kind: 'info',
            message: 'Preview: Google authorisation simulated — waiting for callback…',
          })
          return true
        }
        try {
          window.open(String(url), '_blank', 'noopener,noreferrer')
        } catch {
          return false
        }
        return true
      },
    },
  },
  staticBackend,
  setup(services) {
    activeHost = services.host
    setRest(services.rest)
    return {
      onLocaleChange(locale) {
        return getApi()
          .setClientLocale(locale)
          .then(() => services.queryClient.invalidateQueries({ queryKey: ['hermes-subscriptions'] }))
          .catch(() => {})
      },
    }
  },
  render({ view, section, services }) {
    const ctx = makeCtx(services)
    if (view === 'settings') {
      return jsx('div', {
        className: 'pv-settings',
        children: jsx(SettingsPage, { ctx, section: section || 'general' }),
      })
    }
    return jsx(App, { ctx })
  },
})
