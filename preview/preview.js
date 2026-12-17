import { useEffect, useRef, useState } from 'react'
import { Fragment, jsx } from 'react/jsx-runtime'
import { definePreview, icons } from '@nemoking/hermes-plugin-preview'
import { getApi, setRest } from '../desktop/src/api.js'
import { ID } from '../desktop/src/const.js'
import { BUNDLES } from '../desktop/src/i18n.js'
import { App } from '../desktop/src/pages/App.js'
import { SettingsPage } from '../desktop/src/pages/SettingsPage.js'
import { $conflictOpen, $importOpen } from '../desktop/src/state.js'
import pluginStyles from '../desktop/src/styles.css'
import scenariosData from './scenarios.json'
import staticBackend from './static-backend.js'
import {
  LOADING_CONTROLS,
  LOADING_CONTROL_ID,
  LOADING_STATES,
  dialogForTarget,
  queryKeyForTarget,
  shouldHoldRequest,
} from './loading.js'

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

const NEVER = new Promise(() => {})

function PreviewScreen({ view, section, target, services, ctx }) {
  const [generation, setGeneration] = useState(0)
  const previous = useRef(undefined)

  useEffect(() => {
    if (previous.current === target) return
    const initial = previous.current === undefined
    previous.current = target
    if (initial && target === 'none') return
    const queryKey = queryKeyForTarget(target)
    if (queryKey) services.queryClient.removeQueries?.({ queryKey })
    const dialog = dialogForTarget(target)
    if (dialog === 'conflicts') {
      $conflictOpen.set(true)
      $importOpen.set(false)
    } else if (dialog === 'import') {
      $importOpen.set(true)
      $conflictOpen.set(false)
    } else if (dialog === 'close') {
      $conflictOpen.set(false)
      $importOpen.set(false)
    }
    setGeneration((value) => value + 1)
  }, [target, services])

  const content =
    view === 'settings'
      ? jsx('div', {
          className: 'pv-settings',
          children: jsx(SettingsPage, { ctx, section: section || 'general' }),
        })
      : jsx(App, { ctx })
  return jsx(Fragment, { key: `${ID}-${generation}`, children: content })
}

export default definePreview({
  navigation: NAVIGATION,
  scenarios: SCENARIOS,
  locales: LOCALES,
  controls: LOADING_CONTROLS,
  states: LOADING_STATES,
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
    services.rest.use(async (request, next) => {
      const target = services.controls.get(LOADING_CONTROL_ID)
      if (shouldHoldRequest(target, request.path)) return NEVER
      return next(request)
    })
    return {
      onLocaleChange(locale) {
        return getApi()
          .setClientLocale(locale)
          .then(() => services.queryClient.invalidateQueries({ queryKey: ['hermes-subscriptions'] }))
          .catch(() => {})
      },
    }
  },
  render({ view, section, services, controls }) {
    const ctx = makeCtx(services)
    return jsx(PreviewScreen, {
      view,
      section,
      target: controls?.[LOADING_CONTROL_ID] || 'none',
      services,
      ctx,
    })
  },
})
