import {
  Button,
  ScrollArea,
  Separator,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  host,
  icons,
  queryClient,
  useI18n,
  usePluginI18n,
  useQuery,
  useValue,
} from '@hermes/plugin-sdk'
import { useCallback, useEffect, useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../api.js'
import { ConfirmDelete } from '../components/dialogs/ConfirmDelete.js'
import { ConflictDialog } from '../components/dialogs/ConflictDialog.js'
import { ImportDialog } from '../components/dialogs/ImportDialog.js'
import { LegacyDialog } from '../components/dialogs/LegacyDialog.js'
import { SyncDialog } from '../components/dialogs/SyncDialog.js'
import { SubscriptionEditor } from '../components/dialogs/SubscriptionEditor.js'
import { ErrorBoundary } from '../components/ErrorBoundary.js'
import { ErrorView } from '../components/ErrorView.js'
import { PageHeader } from '../components/PageHeader.js'
import { Panel } from '../components/ui.js'
import { ID, TABS } from '../const.js'
import { currencyLine, formatMoney, monthLabel } from '../format.js'
import { monthKeyFromLabel, syncDue } from '../lib/labels.js'
import { makeT, toastError } from '../lib/ui.js'
import {
  $conflictOpen,
  $editing,
  $horizon,
  $importOpen,
  $legacyOpen,
  $month,
  $removing,
  $syncOpen,
  $tab,
} from '../state.js'
import { AllView } from './AllView.js'
import { MonthView } from './MonthView.js'
import { OverviewView } from './OverviewView.js'
import { UpcomingView } from './UpcomingView.js'
import { YearView } from './YearView.js'

const TAB_ICONS = {
  BarChart3: icons.BarChart3,
  Clock: icons.Clock,
  Send: icons.Send,
  CreditCard: icons.CreditCard,
  Layers3: icons.Layers3,
}

export function App({ ctx }) {
  const t = makeT(usePluginI18n(ID))
  const { locale } = useI18n()
  const api = getApi()
  const tab = useValue($tab)
  const horizon = useValue($horizon)
  const editing = useValue($editing)
  const removing = useValue($removing)
  const [busy, setBusy] = useState('')
  const [copied, setCopied] = useState(false)

  const configQuery = useQuery({
    queryKey: [ID, 'config'],
    queryFn: () => api.config(),
    staleTime: 60_000,
  })
  const overviewQuery = useQuery({
    queryKey: [ID, 'overview', horizon],
    queryFn: () => api.overview({ days: horizon, months: 12 }),
    staleTime: 30_000,
  })
  const healthQuery = useQuery({
    queryKey: [ID, 'health'],
    queryFn: () => api.health(),
    staleTime: 15_000,
  })
  const googleQuery = useQuery({
    queryKey: [ID, 'google'],
    queryFn: () => api.googleStatus(),
    staleTime: 10_000,
  })
  const conflicts = useQuery({
    queryKey: [ID, 'conflicts'],
    queryFn: () => api.googleConflicts(),
    staleTime: 10_000,
  })
  const legacy = useQuery({
    queryKey: [ID, 'legacy'],
    queryFn: () => api.legacyPreview(),
    staleTime: 60_000,
  })

  const refreshAll = useCallback(async () => {
    await queryClient.invalidateQueries?.({ queryKey: [ID] })
  }, [])

  const run = useCallback(async (key, work) => {
    setBusy(key)
    try {
      return await work()
    } finally {
      setBusy('')
    }
  }, [])

  const data = overviewQuery.data
  const health = healthQuery.data
  const google = googleQuery.data
  const conflictCount = conflicts.data?.items?.length ?? google?.conflicts_count ?? health?.conflicts ?? 0

  const configApplied = useRef(false)
  useEffect(() => {
    const general = configQuery.data?.general
    if (!general || configApplied.current) return
    configApplied.current = true
    if (general.horizonDays) $horizon.set(Number(general.horizonDays))
    if (general.defaultTab) $tab.set(general.defaultTab)
  }, [configQuery.data])

  useEffect(() => {
    api.setClientLocale(locale).catch(() => {})
  }, [api, locale])

  const autoSyncTried = useRef(false)
  useEffect(() => {
    if (!google?.connected || google?.needs_import_review || autoSyncTried.current) return
    const autoSync = google?.policies?.autoSync
    const lastSyncAt = google?.last_sync?.at
    if (syncDue(autoSync, lastSyncAt, Date.now())) {
      autoSyncTried.current = true
      api
        .sync()
        .then(() => refreshAll())
        .catch(() => {})
    }
  }, [api, google, refreshAll])

  const onTogglePaid = async (id, month, paid) => {
    try {
      await run(`paid:${id}`, () => api.setPaid(id, month, paid))
      host.notify({ kind: 'info', message: paid ? t('markedPaid') : t('unmarkedPaid') })
      await refreshAll()
    } catch (err) {
      toastError(host, t, err)
    }
  }

  const onToggleFrozen = async (entry, frozen) => {
    try {
      await run(`freeze:${entry.id}`, () => api.freeze(entry.id, frozen, ''))
      await refreshAll()
      host.notify({ kind: 'info', message: frozen ? t('frozenDone') : t('unfrozenDone') })
    } catch (err) {
      toastError(host, t, err)
    }
  }

  const onMonthPaid = async (month, paid) => {
    try {
      await run('paid:month', () => api.setPaidBulk(monthKeyFromLabel(month), paid))
      host.notify({ kind: 'info', message: paid ? t('markedWhole') : t('unmarkedWhole') })
      await refreshAll()
    } catch (err) {
      toastError(host, t, err)
    }
  }

  const doSync = async () => {
    $syncOpen.set(true)
    try {
      await run('sync', () => api.sync())
      host.notify({ kind: 'info', message: t('syncStarted') })
      await refreshAll()
    } catch (err) {
      $syncOpen.set(false)
      toastError(host, t, err)
    }
  }

  const copySummary = async () => {
    if (!data) return
    const month = data.month
    const base = data.base_currency
    const lines = [
      `${t('pageTitle')} · ${data.today}`,
      `${monthLabel(month.year, month.month, locale)}: ${currencyLine(month.by_currency, locale)}`,
      `${t('statPaidAhead')}: ${formatMoney(month.paid.total.value, base, locale)} · ${t('statRemaining')}: ${formatMoney(month.remaining.total.value, base, locale)}`,
      `${t('statYearAll')}: ${formatMoney(data.yearly.total_all, base, locale)}`,
      '',
      `${t('upcoming')}:`,
      ...(data.upcoming || [])
        .slice(0, 8)
        .map(
          (entry) =>
            `  ${entry.next_charge} · ${entry.name} · ${formatMoney(entry.amount, entry.currency, locale)}`
        ),
    ]
    const writeClipboard = ctx?.os?.writeClipboard
    const ok = writeClipboard ? await writeClipboard(lines.join('\n')) : false
    if (ok === false || ok === undefined) {
      host.notify({ kind: 'error', message: t('copyFailed') })
      return
    }
    setCopied(true)
    host.notify({ kind: 'info', message: t('copied') })
    setTimeout(() => setCopied(false), 2000)
  }

  if (overviewQuery.isPending && !data) {
    return jsxs('div', {
      style: { display: 'flex', flexDirection: 'column', gap: 12, padding: 16 },
      children: [
        jsx(Skeleton, { style: { height: 36, width: '100%' } }),
        jsx(Skeleton, { style: { height: 96, width: '100%' } }),
        jsx(Skeleton, { style: { height: 200, width: '100%' } }),
      ],
    })
  }
  if (overviewQuery.error) {
    return jsx(ErrorView, {
      error: overviewQuery.error,
      onRetry: () => overviewQuery.refetch?.(),
      t,
    })
  }
  if (!data) return null

  const views = {
    all: AllView,
    month: MonthView,
    overview: OverviewView,
    upcoming: UpcomingView,
    year: YearView,
  }
  const View = views[tab] || OverviewView
  const showWelcome = (data.entries || []).length === 0 && !editing

  return jsxs('div', {
    className: 'hs-page',
    children: [
      jsx(PageHeader, {
        children: jsxs('header', {
          className: 'hs-header',
          style: { borderBottom: 'none', padding: 0, flex: 1 },
          children: [
            jsx('h1', {
              className: 'text-sm font-semibold',
              style: { color: 'var(--ui-text-primary)' },
              children: t('pageTitle'),
            }),
            jsx('span', {
              className: 'hs-chip hs-num',
              children: data.entries.length,
            }),
            jsx('span', {
              className: 'hs-note',
              children: `${t('updated')} ${data.generated_at.replace('T', ' ')}`,
            }),
            jsxs('div', {
              className: 'hs-header__actions',
              children: [
                google?.connected
                  ? jsxs(Button, {
                      disabled: busy === 'sync',
                      onClick: () => void doSync(),
                      size: 'sm',
                      title: t('syncHint'),
                      variant: 'secondary',
                      children: [
                        jsx(icons.RefreshCw, {
                          className: busy === 'sync' ? 'animate-spin' : '',
                          size: 13,
                        }),
                        jsx('span', { children: t('sync') }),
                      ],
                    })
                  : null,
                conflictCount
                  ? jsxs(Button, {
                      onClick: () => $conflictOpen.set(true),
                      size: 'sm',
                      title: t('conflictsTitle'),
                      variant: 'secondary',
                      children: [
                        jsx(icons.AlertTriangle, { size: 13 }),
                        jsx('span', { children: conflictCount }),
                      ],
                    })
                  : null,
                jsx(Button, {
                  'aria-label': t('refresh'),
                  onClick: () => void refreshAll(),
                  size: 'icon-xs',
                  title: t('refresh'),
                  variant: 'ghost',
                  children: jsx(icons.RefreshCw, { size: 13 }),
                }),
                jsx(Button, {
                  'aria-label': copied ? t('copied') : t('copySummary'),
                  onClick: () => void copySummary(),
                  size: 'icon-xs',
                  title: copied ? t('copied') : t('copySummaryHint'),
                  variant: 'ghost',
                  children: jsx(icons.Copy, { size: 13 }),
                }),
                jsxs(Button, {
                  onClick: () => $editing.set({}),
                  size: 'sm',
                  children: [jsx(icons.Plus, { size: 13 }), jsx('span', { children: t('add') })],
                }),
              ].filter(Boolean),
            }),
          ],
        }),
      }),
      jsx('div', {
        className: 'hs-tabs-bar',
        children: jsx(Tabs, {
          onValueChange: (value) => $tab.set(value),
          value: tab,
          children: jsx(TabsList, {
            style: { flexWrap: 'wrap', height: 'auto', justifyContent: 'flex-start' },
            children: TABS.map((item) => {
              const Icon = TAB_ICONS[item.icon] || icons.CreditCard
              return jsxs(
                TabsTrigger,
                {
                  style: { alignItems: 'center', display: 'inline-flex', gap: 6 },
                  value: item.id,
                  children: [jsx(Icon, { size: 13 }), jsx('span', { children: t(item.labelKey) })],
                },
                item.id
              )
            }),
          }),
        }),
      }),
      jsx(Separator, {}),
      jsx(ScrollArea, {
        style: { flex: 1, minHeight: 0 },
        children: jsxs('div', {
          className: 'hs-body',
          children: [
            data.rates && data.convert !== false
              ? jsx('div', {
                  className: 'hs-note',
                  children: data.rates.error
                    ? t('errors.fx_unavailable')
                    : t('chat.rate_line', {
                        date: data.rates.date || '—',
                        base: data.rates.base || data.base_currency,
                        source: data.rates.source || '',
                      }),
                })
              : null,
            data.convert !== false &&
            ((data.month?.total && data.month.total.complete === false) ||
              (data.yearly?.total && data.yearly.total.complete === false))
              ? jsx('div', { className: 'hs-note', children: t('ratesIncomplete') })
              : null,
            (data.warnings || []).length
              ? jsx(Panel, {
                  style: { borderColor: 'var(--ui-orange)' },
                  children: data.warnings.map((warning) =>
                    jsxs(
                      'div',
                      {
                        className: 'hs-note',
                        style: { alignItems: 'center', display: 'flex', gap: 6 },
                        children: [
                          jsx(icons.AlertTriangle, {
                            size: 12,
                            style: { color: 'var(--ui-orange)' },
                          }),
                          jsx('span', {
                            children: (() => {
                              const key = `warnings.${warning.code}`
                              const text = t(key, warning.params || {})
                              return text !== key ? text : t(`errors.${warning.code}`, warning.params || {})
                            })(),
                          }),
                        ],
                      },
                      `${warning.code}-${JSON.stringify(warning.params || {})}`
                    )
                  ),
                })
              : null,
            legacy.data?.found && (legacy.data.total || 0) > 0
              ? jsxs(Panel, {
                  children: [
                    jsx('h2', { className: 'hs-card__title', children: t('legacyBannerTitle') }),
                    jsx('p', {
                      className: 'hs-note',
                      children: t('legacyBanner', { count: legacy.data.total || 0 }),
                    }),
                    jsx(Button, {
                      onClick: () => $legacyOpen.set(true),
                      size: 'sm',
                      variant: 'secondary',
                      children: t('legacyOpen'),
                    }),
                  ],
                })
              : null,
            showWelcome
              ? jsxs(Panel, {
                  children: [
                    jsx('h2', { className: 'hs-card__title', children: t('welcomeTitle') }),
                    jsx('p', { className: 'hs-note', children: t('welcomeBody') }),
                    jsxs('div', {
                      style: { display: 'flex', gap: 8, flexWrap: 'wrap' },
                      children: [
                        jsxs(Button, {
                          onClick: () => $editing.set({}),
                          size: 'sm',
                          children: [jsx(icons.Plus, { size: 13 }), jsx('span', { children: t('add') })],
                        }),
                        google?.connected
                          ? jsx(Button, {
                              onClick: () => $importOpen.set(true),
                              size: 'sm',
                              variant: 'secondary',
                              children: t('importOpen'),
                            })
                          : null,
                      ].filter(Boolean),
                    }),
                  ],
                })
              : null,
            jsx(ErrorBoundary, {
              t,
              children: jsx(View, {
                busy,
                data,
                locale,
                onAdd: () => $editing.set({}),
                onEdit: (entry) => $editing.set(entry),
                onMonthPaid,
                onOpenMonth: (label) => {
                  $month.set(label)
                  $tab.set('month')
                },
                onRemove: (entry) => $removing.set(entry),
                onToggleFrozen,
                onTogglePaid,
                t,
              }),
            }),
          ].filter(Boolean),
        }),
      }),
      jsx(SubscriptionEditor, {
        entry: editing,
        locale,
        onClose: () => $editing.set(null),
        open: !!editing,
        t,
      }),
      jsx(ConfirmDelete, {
        entry: removing,
        onClose: () => $removing.set(null),
        open: !!removing,
        t,
      }),
      jsx(ConflictDialog, { t }),
      jsx(ImportDialog, { t }),
      jsx(SyncDialog, { t }),
      jsx(LegacyDialog, { t }),
    ],
  })
}
