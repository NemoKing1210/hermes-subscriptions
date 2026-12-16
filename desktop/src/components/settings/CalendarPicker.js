import { Badge, Button, Input, ListRow, queryClient, useQuery } from '@hermes/plugin-sdk'
import { useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { Notice, Section } from '../ui.js'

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
      if (body.action === 'create') setSummary('')
      return true
    } catch (err) {
      setError(errorText(t, err))
      return false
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
  }

  const items = calendars.data?.items || []
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

  return jsxs(Section, {
    hint: current ? `${current.summary} · ${current.id}` : t('calendar_none'),
    title: t('calendar_title'),
    children: [
      calendars.error
        ? jsx('p', {
            className: 'hs-error',
            role: 'alert',
            children: errorText(t, calendars.error),
          })
        : null,
      jsx('div', {
        className: 'hs-settings-section',
        children: items.map((item) =>
          jsx(
            ListRow,
            {
              title: item.summary,
              description: `${item.timeZone || 'UTC'} · ${item.accessRole || ''}`,
              action:
                item.id === current?.id
                  ? jsx(Badge, { variant: 'success', children: t('calendar_selected') })
                  : jsx(Button, {
                      disabled: !status.data?.connected && !status.data?.auth?.has_token,
                      onClick: () => select(item.id),
                      size: 'xs',
                      variant: 'secondary',
                      children: t('calendar_select'),
                    }),
            },
            item.id
          )
        ),
      }),
      pending
        ? jsx(Notice, {
            tone: 'info',
            children: jsxs('div', {
              className: 'hs-stack hs-stack--sm',
              children: [
                jsx('span', { children: t('calendar_switchPrompt') }),
                jsxs('div', {
                  style: { display: 'flex', gap: 8, flexWrap: 'wrap' },
                  children: [
                    jsx(Button, {
                      onClick: () => {
                        if (pending.action === 'create') {
                          void apply({ ...pending, switchMode: 'move' })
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
            }),
          })
        : null,
      jsx(ListRow, {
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
    ].filter(Boolean),
  })
}
