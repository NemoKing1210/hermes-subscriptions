import { Button, Input, ListRow, queryClient, useQuery } from '@hermes/plugin-sdk'
import { useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { Panel, SectionTitle } from '../ui.js'

export function CalendarPicker({ t }) {
  const api = getApi()
  const status = useQuery({
    queryKey: [ID, 'google'],
    queryFn: () => api.googleStatus(),
    staleTime: 10_000,
  })
  const calendars = useQuery({
    queryKey: [ID, 'google', 'calendars'],
    queryFn: () => api.googleCalendars(),
    staleTime: 30_000,
  })
  const [summary, setSummary] = useState('')
  const [pending, setPending] = useState(null)
  const [error, setError] = useState('')
  const current = status.data?.calendar || null

  const apply = async (body) => {
    setError('')
    try {
      await api.googleCalendar(body)
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
      setPending(null)
    } catch (err) {
      setError(errorText(t, err))
    }
  }

  const select = (id) => {
    if (current?.id && current.id !== id) setPending({ action: 'select', id })
    else void apply({ action: 'select', calendarId: id })
  }

  const create = () => {
    const name = summary.trim()
    if (!name) return
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    if (current?.id) {
      setPending({ action: 'create', summary: name, timeZone })
      return
    }
    void apply({ action: 'create', summary: name, timeZone })
    setSummary('')
  }

  const items = calendars.data?.items || []
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

  return jsxs(Panel, {
    children: [
      jsx(SectionTitle, {
        hint: current ? `${current.summary} · ${current.id}` : t('calendar_none'),
        title: t('calendar_title'),
      }),
      jsx('div', {
        className: 'hs-stack hs-stack--sm',
        children: items.map((item) =>
          jsxs(
            'div',
            {
              className: 'hs-row',
              children: [
                jsxs('div', {
                  style: { display: 'flex', flex: 1, minWidth: 0, flexDirection: 'column' },
                  children: [
                    jsx('span', {
                      className: 'hs-note',
                      style: { color: 'var(--ui-text-primary)' },
                      children: item.summary,
                    }),
                    jsx('span', {
                      className: 'hs-note',
                      children: `${item.timeZone || 'UTC'} · ${item.accessRole || ''}`,
                    }),
                  ],
                }),
                item.id === current?.id
                  ? jsx('span', { className: 'hs-chip hs-chip--paid', children: t('calendar_selected') })
                  : jsx(Button, {
                      disabled: !status.data?.connected && !status.data?.auth?.has_token,
                      onClick: () => select(item.id),
                      size: 'xs',
                      variant: 'secondary',
                      children: t('calendar_select'),
                    }),
              ],
            },
            item.id
          )
        ),
      }),
      pending
        ? jsxs('div', {
            className: 'hs-card',
            children: [
              jsx('div', { className: 'hs-note', children: t('calendar_switchPrompt') }),
              jsxs('div', {
                style: { display: 'flex', gap: 8, flexWrap: 'wrap' },
                children: [
                  jsx(Button, {
                    onClick: () => {
                      if (pending.action === 'create') {
                        void apply({ ...pending, switchMode: 'move' })
                        setSummary('')
                      } else {
                        void apply({ action: 'select', calendarId: pending.id, switchMode: 'move' })
                      }
                    },
                    size: 'xs',
                    variant: 'secondary',
                    children: t('calendar_switchMove'),
                  }),
                  jsx(Button, {
                    onClick: () => {
                      if (pending.action === 'create') {
                        void apply({ ...pending, switchMode: 'leave' })
                        setSummary('')
                      } else {
                        void apply({ action: 'select', calendarId: pending.id, switchMode: 'leave' })
                      }
                    },
                    size: 'xs',
                    variant: 'ghost',
                    children: t('calendar_switchLeave'),
                  }),
                  jsx(Button, {
                    onClick: () => setPending(null),
                    size: 'xs',
                    variant: 'ghost',
                    children: t('cancel'),
                  }),
                ],
              }),
            ],
          })
        : null,
      jsxs(ListRow, {
        title: t('calendar_create'),
        description: t('calendar_createHint', { timeZone }),
        action: jsxs('div', {
          style: { display: 'flex', gap: 8, flexWrap: 'wrap' },
          children: [
            jsx(Input, {
              onChange: (event) => setSummary(event.target.value),
              placeholder: t('calendar_createPlaceholder'),
              value: summary,
            }),
            jsx(Button, {
              disabled: !summary.trim(),
              onClick: create,
              size: 'xs',
              children: t('create'),
            }),
          ],
        }),
      }),
      error ? jsx('p', { className: 'hs-error', children: error }) : null,
    ],
  })
}
