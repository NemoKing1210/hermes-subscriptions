import {
  Badge,
  Button,
  Input,
  ListRow,
  SegmentedControl,
  ToggleRow,
  host,
  queryClient,
  useI18n,
  useQuery,
} from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { Notice, Section } from '../../components/ui.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { select } from './controls.js'

const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/

function weekdayName(locale, index) {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(2024, 0, 1 + index))
  } catch {
    return String(index)
  }
}

export function NotificationsSection({ t }) {
  const api = getApi()
  const { locale } = useI18n()
  const status = useQuery({
    queryKey: [ID, 'telegram'],
    queryFn: () => api.telegramStatus(),
    staleTime: 5_000,
  })
  const data = status.data
  const [timeDraft, setTimeDraft] = useState(data?.time ?? '09:00')
  const [testing, setTesting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (data?.time) setTimeDraft(data.time)
  }, [data?.time])

  const save = async (patch) => {
    setError('')
    try {
      const updated = await api.saveTelegram(patch)
      queryClient.setQueryData?.([ID, 'telegram'], updated)
      await queryClient.invalidateQueries?.({ queryKey: [ID, 'config'] })
    } catch (err) {
      setError(errorText(t, err))
      await queryClient.invalidateQueries?.({ queryKey: [ID, 'telegram'] })
    }
  }

  const commitTime = () => {
    const next = String(timeDraft || '').trim()
    if (!TIME_RE.test(next)) {
      setError(t('errors.invalid_time', { value: next || '—' }))
      setTimeDraft(data?.time ?? '09:00')
      return
    }
    if (next !== data?.time) void save({ time: next })
  }

  const sendTest = async () => {
    setError('')
    setTesting(true)
    try {
      await api.sendTelegramTest()
      host.notify({ kind: 'info', message: t('telegram_testSent') })
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setTesting(false)
    }
  }

  const targets = Array.isArray(data?.targets) ? data.targets : []
  const currentTarget = data?.target ?? 'telegram'
  const options = [['telegram', t('telegram_homeChannel')]]
  for (const target of targets) {
    if (target?.id && target.id !== 'telegram') {
      options.push([target.id, target.name || target.id])
    }
  }
  if (!options.some(([value]) => value === currentTarget)) {
    options.push([currentTarget, currentTarget])
  }

  const job = data?.job
  const active = Boolean(data?.enabled && job && job.enabled !== false)
  const lastRun = job?.last_run_at
    ? `${job.last_run_at}${job.last_status ? ` · ${job.last_status}` : ''}`
    : t('telegram_never')
  const nextRun = job?.next_run_at || t('telegram_never')

  return jsxs('div', {
    className: 'hs-stack',
    style: { gap: 24 },
    children: [
      jsx(Section, {
        meta: jsx(Badge, {
          variant: active ? 'success' : 'muted',
          children: active ? t('telegram_active') : t('telegram_disabled'),
        }),
        title: t('telegram_title'),
        hint: t('telegram_statusHint'),
        children: jsxs('div', {
          className: 'hs-settings-section',
          children: [
            data && data.available === false
              ? jsx(Notice, {
                  tone: 'warn',
                  children: data.error ? errorText(t, data.error) : t('telegram_unavailableHint'),
                })
              : null,
            status.error
              ? jsx('p', { className: 'hs-error', role: 'alert', children: errorText(t, status.error) })
              : null,
            jsx(ToggleRow, {
              checked: Boolean(data?.enabled),
              description: t('telegram_enabledHint'),
              label: t('telegram_enabled'),
              onChange: (value) => void save({ enabled: !!value }),
            }),
            jsx(ListRow, {
              title: t('telegram_time'),
              description: t('telegram_timeHint'),
              action: jsx(Input, {
                type: 'time',
                className: 'hs-input--num',
                value: timeDraft,
                onChange: (event) => setTimeDraft(String(event.target.value || '')),
                onBlur: commitTime,
              }),
            }),
            jsx(ListRow, {
              title: t('telegram_schedule'),
              action: jsx(SegmentedControl, {
                onChange: (value) => void save({ schedule: value }),
                options: [
                  { id: 'daily', label: t('telegram_scheduleDaily') },
                  { id: 'weekly', label: t('telegram_scheduleWeekly') },
                ],
                value: data?.schedule || 'daily',
              }),
            }),
            (data?.schedule || 'daily') === 'weekly'
              ? jsx(ListRow, {
                  title: t('telegram_weekday'),
                  action: select(
                    String(data?.weekday ?? 0),
                    [0, 1, 2, 3, 4, 5, 6].map((index) => [String(index), weekdayName(locale, index)]),
                    (value) => void save({ weekday: Number(value) })
                  ),
                })
              : null,
            jsx(ToggleRow, {
              checked: data?.remind_on_day !== false,
              description: t('telegram_remindOnDayHint'),
              label: t('telegram_remindOnDay'),
              onChange: (value) => void save({ remind_on_day: !!value }),
            }),
            jsx(ListRow, {
              title: t('telegram_target'),
              description: t('telegram_targetHint'),
              action: select(currentTarget, options, (value) => void save({ target: value })),
            }),
            jsx(ListRow, {
              title: t('telegram_todayCount', { count: data?.today_count ?? 0 }),
              description: t('telegram_reminderHint'),
            }),
            jsxs('div', {
              className: 'hs-stack hs-stack--sm',
              children: [
                jsx('span', { className: 'hs-field__label', children: t('telegram_previewTitle') }),
                jsx('div', {
                  className: 'hs-digest hs-note',
                  children: data?.preview || t('telegram_previewEmpty'),
                }),
              ],
            }),
            jsx(ListRow, {
              title: t('telegram_lastRun'),
              description: lastRun,
            }),
            jsx(ListRow, {
              title: t('telegram_nextRun'),
              description: nextRun,
            }),
            jsx('div', {
              className: 'hs-toolbar',
              children: jsx(Button, {
                onClick: () => void sendTest(),
                disabled: testing || (data && data.available === false),
                size: 'xs',
                variant: 'secondary',
                children: testing ? t('telegram_testing') : t('telegram_sendTest'),
              }),
            }),
          ].filter(Boolean),
        }),
      }),
      error ? jsx('p', { className: 'hs-error', role: 'alert', children: error }) : null,
    ].filter(Boolean),
  })
}
