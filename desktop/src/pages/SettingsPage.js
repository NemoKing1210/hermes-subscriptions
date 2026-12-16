import {
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  queryClient,
  useI18n,
  usePluginI18n,
  useQuery,
} from '@hermes/plugin-sdk'
import { useCallback, useEffect, useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../api.js'
import { ConflictDialog } from '../components/dialogs/ConflictDialog.js'
import { ImportDialog } from '../components/dialogs/ImportDialog.js'
import { SyncDialog } from '../components/dialogs/SyncDialog.js'
import { ErrorView } from '../components/ErrorView.js'
import { ID } from '../const.js'
import { isRtlLocale } from '../i18n.js'
import { mergeDeep } from '../lib/settings.js'
import { errorText, makeT } from '../lib/ui.js'
import { SETTINGS_SECTIONS } from '../lib/options.js'
import { AboutSection } from './settings/AboutSection.js'
import { BudgetsSection } from './settings/BudgetsSection.js'
import { CalendarsSection } from './settings/CalendarsSection.js'
import { DataSection } from './settings/DataSection.js'
import { GeneralSection } from './settings/GeneralSection.js'
import { NotificationsSection } from './settings/NotificationsSection.js'

const TITLES = {
  general: 'settings_general',
  budgets: 'settings_budgets',
  notifications: 'settings_notifications',
  calendars: 'settings_calendars',
  data: 'settings_data',
  about: 'settings_about',
}

export function SettingsPage({ section = 'general', ctx }) {
  const t = makeT(usePluginI18n(ID))
  const { locale } = useI18n()
  const [activeSection, setActiveSection] = useState(section)
  const api = getApi()
  const config = useQuery({ queryKey: [ID, 'config'], queryFn: () => api.config() })
  const pending = useRef({})
  const timer = useRef(null)
  const [status, setStatus] = useState('idle')
  const [saveError, setSaveError] = useState('')

  const flush = useCallback(async () => {
    const patch = pending.current
    pending.current = {}
    if (!Object.keys(patch).length) return
    try {
      const updated = await api.saveConfig(patch)
      if (!Object.keys(pending.current).length) {
        queryClient.setQueryData?.([ID, 'config'], updated)
      }
      setSaveError('')
      setStatus('saved')
    } catch (err) {
      queryClient.invalidateQueries?.({ queryKey: [ID, 'config'] })
      setSaveError(errorText(t, err))
      setStatus('error')
    }
  }, [api])

  const save = useCallback(
    (patch) => {
      pending.current = mergeDeep(pending.current, patch)
      queryClient.setQueryData?.([ID, 'config'], (current) => mergeDeep(current ?? {}, patch))
      setStatus('saving')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => void flush(), 400)
    },
    [flush]
  )

  useEffect(() => {
    setActiveSection(section)
  }, [section])

  useEffect(() => {
    return () => {
      clearTimeout(timer.current)
      if (Object.keys(pending.current).length) void flush()
    }
  }, [flush])

  if (config.error) {
    return jsx(ErrorView, { error: config.error, onRetry: () => config.refetch?.(), t })
  }

  const renderSection = () => {
    if (config.isPending) {
      return jsxs('div', {
        className: 'hs-stack',
        children: [
          jsx(Skeleton, { style: { height: 56, width: '100%' } }),
          jsx(Skeleton, { style: { height: 56, width: '100%' } }),
          jsx(Skeleton, { style: { height: 56, width: '100%' } }),
        ],
      })
    }
    const shared = { api, config: config.data, locale, t, ctx, save }
    if (activeSection === 'budgets') return jsx(BudgetsSection, shared)
    if (activeSection === 'notifications') return jsx(NotificationsSection, shared)
    if (activeSection === 'calendars') return jsx(CalendarsSection, shared)
    if (activeSection === 'data') return jsx(DataSection, shared)
    if (activeSection === 'about') return jsx(AboutSection, shared)
    return jsx(GeneralSection, shared)
  }

  return jsxs('div', {
    className: 'hs-settings-section',
    dir: isRtlLocale(locale) ? 'rtl' : 'ltr',
    children: [
      jsx(Tabs, {
        onValueChange: (value) => setActiveSection(value),
        value: activeSection,
        children: jsx(TabsList, {
          className: 'hs-settings__tabs',
          children: SETTINGS_SECTIONS.map((id) =>
            jsx(
              TabsTrigger,
              {
                value: id,
                children: t(TITLES[id]),
              },
              id
            )
          ),
        }),
      }),
      status !== 'idle'
        ? jsx('div', {
            className: `hs-settings__status${status === 'error' ? ' hs-settings__error' : ''}`,
            'aria-live': 'polite',
            role: 'status',
            children:
              status === 'error'
                ? saveError
                  ? `${t('settings_saveFailed')}: ${saveError}`
                  : t('settings_saveFailed')
                : status === 'saving'
                  ? t('settings_saving')
                  : t('settings_saved'),
          })
        : null,
      renderSection(),
      jsx(ConflictDialog, { t }),
      jsx(ImportDialog, { t }),
      jsx(SyncDialog, { t }),
    ],
  })
}

export function settingsPage(ctx, pick) {
  return {
    id: 'settings',
    title: pick('meta.name', 'Subscriptions'),
    icon: 'credit-card',
    order: 49,
    render: () => jsx(SettingsPage, { section: 'general', ctx }),
    children: SETTINGS_SECTIONS.map((id) => ({
      id,
      title: pick(TITLES[id], id),
      render: () => jsx(SettingsPage, { section: id, ctx }),
    })),
  }
}
