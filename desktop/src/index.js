import {
  Button,
  COMPOSER_AREAS,
  PALETTE_AREA,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  Tip,
  TRANSCRIPT_DIRECTIVE_AREA,
  host,
  icons,
  useI18n,
  usePluginI18n,
  useQuery,
} from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'
import { getApi, setRest } from './api.js'
import { ID, PAGE_PATH, TAB_IDS } from './const.js'
import { BUNDLES, isRtlLocale } from './i18n.js'
import { chipText, parseChipAttrs } from './lib/chips.js'
import { injectStyles } from './lib/styles.js'
import { App } from './pages/App.js'
import { settingsPage } from './pages/SettingsPage.js'
import { $filter, $tab } from './state.js'
import styles from './styles.css'

function ComposerButton({ label }) {
  const config = useQuery({
    queryKey: [ID, 'config'],
    queryFn: () => getApi().config(),
    staleTime: 60_000,
  })
  if (config.data?.general?.chatButton === false) return null
  return jsx(Tip, {
    label,
    children: jsx(Button, {
      'aria-label': label,
      onClick: () => host.navigate(PAGE_PATH),
      size: 'icon-sm',
      variant: 'ghost',
      children: jsx(icons.CreditCard, { size: 14 }),
    }),
  })
}

function SubscriptionsChip(props) {
  const t = usePluginI18n(ID)
  const { locale } = useI18n()
  const attrs = parseChipAttrs(props?.attrs || {})
  const text = chipText(attrs, t)
  return jsx(Tip, {
    label: t('openPageTip'),
    children: jsx(Button, {
      'aria-label': text,
      dir: isRtlLocale(locale) ? 'rtl' : 'ltr',
      onClick: () => {
        if (attrs.filter) $filter.set(attrs.filter)
        $tab.set(attrs.view || (attrs.filter ? 'all' : 'overview'))
        host.navigate(PAGE_PATH)
      },
      size: 'xs',
      variant: 'secondary',
      children: text,
    }),
  })
}

function translate(ctx) {
  return (key, fallback) => {
    const value = ctx.i18n?.t?.(key)
    return value && value !== key ? value : fallback
  }
}

function contributions(ctx) {
  const pick = translate(ctx)
  const open = (view) => () => {
    if (view && TAB_IDS.includes(view)) $tab.set(view)
    host.navigate(PAGE_PATH)
  }
  return [
    {
      id: 'page',
      area: ROUTES_AREA,
      data: { path: PAGE_PATH },
      render: () => jsx(App, { ctx }),
    },
    {
      id: 'nav',
      area: SIDEBAR_NAV_AREA,
      order: 61,
      data: {
        path: PAGE_PATH,
        label: pick('nav.subscriptions', 'Subscriptions'),
        codicon: 'credit-card',
      },
    },
    {
      id: 'open',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.open',
        label: pick('palette.open', 'Subscriptions: open page'),
        keywords: ['subscriptions', 'billing', 'payments'],
        run: open(),
      },
    },
    {
      id: 'open-month',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.month',
        label: pick('palette.month', 'Subscriptions: this month'),
        keywords: ['subscriptions', 'month'],
        run: open('month'),
      },
    },
    {
      id: 'open-calendar',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.calendar',
        label: pick('palette.calendar', 'Subscriptions: calendar'),
        keywords: ['subscriptions', 'calendar', 'month'],
        run: open('calendar'),
      },
    },
    {
      id: 'open-upcoming',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.upcoming',
        label: pick('palette.upcoming', 'Subscriptions: upcoming charges'),
        keywords: ['subscriptions', 'upcoming'],
        run: open('upcoming'),
      },
    },
    {
      id: 'open-year',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.year',
        label: pick('palette.year', 'Subscriptions: year and charts'),
        keywords: ['subscriptions', 'year'],
        run: open('year'),
      },
    },
    {
      id: 'sync',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.sync',
        label: pick('palette.sync', 'Subscriptions: sync calendar'),
        keywords: ['subscriptions', 'sync', 'calendar'],
        run: () => ctx.rest('/integrations/google/sync', { method: 'POST', body: {} }),
      },
    },
    {
      id: 'settings',
      area: PALETTE_AREA,
      data: {
        id: 'hermes-subscriptions.settings',
        label: pick('palette.settings', 'Subscriptions: settings'),
        keywords: ['subscriptions', 'settings', 'google', 'calendar'],
        run: () => host.navigate('/settings?tab=plugins&plugin=hermes-subscriptions'),
      },
    },
    {
      id: 'composer',
      area: COMPOSER_AREAS.actions,
      render: () => jsx(ComposerButton, { label: pick('composer.subscriptions', 'Subscriptions') }),
    },
    {
      id: 'directive',
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: { name: 'subscriptions', render: (props) => jsx(SubscriptionsChip, props) },
    },
    {
      id: 'directive-subs',
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: { name: 'subs', render: (props) => jsx(SubscriptionsChip, props) },
    },
  ]
}

export default {
  id: 'hermes-subscriptions',
  name: 'Subscriptions',
  defaultEnabled: false,
  register(ctx) {
    setRest(ctx.rest)
    ctx.i18n?.register?.(BUNDLES)

    const disposeStyles = injectStyles(typeof document === 'undefined' ? null : document, styles)
    let disposeContributions = null
    let disposeSettings = null

    const contribute = () => {
      disposeContributions?.()
      disposeSettings?.()
      disposeContributions = ctx.registerMany(contributions(ctx))
      disposeSettings = ctx.registerSettingsPage?.(settingsPage(ctx, translate(ctx)))
    }

    contribute()
    const disposeLocale = ctx.i18n?.onLocaleChange?.(contribute)
    ctx.onDispose?.(() => {
      disposeLocale?.()
      disposeContributions?.()
      disposeSettings?.()
      disposeStyles?.()
    })
  },
}
