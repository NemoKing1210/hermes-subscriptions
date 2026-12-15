import { Button, ConfirmDialog, ListRow, Switch, host, queryClient, useQuery } from '@hermes/plugin-sdk'
import { useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { CalendarPicker } from '../../components/settings/CalendarPicker.js'
import { GoogleWizard } from '../../components/settings/GoogleWizard.js'
import { PolicyControls } from '../../components/settings/PolicyControls.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { $conflictOpen, $importOpen, $syncOpen } from '../../state.js'

export function CalendarsSection({ t, ctx }) {
  const api = getApi()
  const status = useQuery({
    queryKey: [ID, 'google'],
    queryFn: () => api.googleStatus(),
    staleTime: 10_000,
  })
  const [disconnectOpen, setDisconnectOpen] = useState(false)
  const [removeEvents, setRemoveEvents] = useState(true)
  const [revoke, setRevoke] = useState(true)
  const [error, setError] = useState('')
  const data = status.data

  const startSync = async () => {
    setError('')
    try {
      await api.sync()
      $syncOpen.set(true)
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      setError(errorText(t, err))
    }
  }

  const disconnect = async () => {
    setError('')
    try {
      await api.disconnectGoogle({ confirm: true, removeEvents, revoke })
      setDisconnectOpen(false)
      host.notify({ kind: 'info', message: t('google_disconnected') })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      setError(errorText(t, err))
    }
  }

  return jsxs('div', {
    className: 'hs-stack',
    style: { gap: 16 },
    children: [
      jsxs('div', {
        className: 'hs-card',
        children: [
          jsxs('div', {
            className: 'hs-card__head',
            children: [
              jsx('h2', { className: 'hs-card__title', children: t('google_title') }),
              jsx('span', {
                className: `hs-chip${data?.connected ? ' hs-chip--paid' : ''}`,
                children: data?.connected ? t('google_connected') : t('google_disconnectedState'),
              }),
              jsxs('div', {
                className: 'hs-header__actions',
                children: [
                  data?.connected
                    ? jsxs(Button, {
                        onClick: () => void startSync(),
                        size: 'xs',
                        variant: 'secondary',
                        children: t('sync'),
                      })
                    : null,
                  data?.connected
                    ? jsx(Button, {
                        onClick: () => $importOpen.set(true),
                        size: 'xs',
                        variant: 'secondary',
                        children: t('importOpen'),
                      })
                    : null,
                  data?.conflicts_count
                    ? jsxs(Button, {
                        onClick: () => $conflictOpen.set(true),
                        size: 'xs',
                        variant: 'secondary',
                        children: [
                          jsx('span', { children: t('conflictsTitle') }),
                          jsx('span', { children: data.conflicts_count }),
                        ],
                      })
                    : null,
                ].filter(Boolean),
              }),
            ],
          }),
          jsx(ListRow, {
            title: t('google_lastSync'),
            description: data?.last_sync?.at
              ? `${data.last_sync.at} · ${data.last_sync.status || ''}`
              : t('google_neverSynced'),
          }),
          data?.needs_import_review
            ? jsx(ListRow, {
                title: t('google_importGate'),
                description: t('google_importGateHint'),
                action: jsx(Button, {
                  onClick: () => $importOpen.set(true),
                  size: 'xs',
                  children: t('importOpen'),
                }),
              })
            : null,
        ],
      }),
      jsx(GoogleWizard, { ctx, t }),
      data?.auth?.has_token ? jsx(CalendarPicker, { t }) : null,
      data?.auth?.has_token ? jsx(PolicyControls, { t }) : null,
      data?.auth?.has_token
        ? jsxs('div', {
            className: 'hs-card hs-danger-zone',
            children: [
              jsx('h2', { className: 'hs-card__title', children: t('google_disconnectTitle') }),
              jsx('p', { className: 'hs-note', children: t('google_disconnectHint') }),
              jsx(Button, {
                onClick: () => setDisconnectOpen(true),
                size: 'xs',
                variant: 'secondary',
                children: t('google_disconnect'),
              }),
            ],
          })
        : null,
      error ? jsx('p', { className: 'hs-error', role: 'alert', children: error }) : null,
      jsx(ConfirmDialog, {
        confirmLabel: t('google_disconnect'),
        description: t('google_disconnectConfirm'),
        destructive: true,
        onClose: () => setDisconnectOpen(false),
        onConfirm: disconnect,
        open: disconnectOpen,
        title: t('google_disconnectTitle'),
        children: jsxs('div', {
          className: 'hs-stack hs-stack--sm',
          children: [
            jsxs('div', {
              style: { alignItems: 'center', display: 'flex', gap: 8 },
              children: [
                jsx(Switch, {
                  checked: removeEvents,
                  onCheckedChange: (value) => setRemoveEvents(!!value),
                  size: 'xs',
                }),
                jsx('span', { className: 'hs-note', children: t('google_disconnectRemoveEvents') }),
              ],
            }),
            jsxs('div', {
              style: { alignItems: 'center', display: 'flex', gap: 8 },
              children: [
                jsx(Switch, {
                  checked: revoke,
                  onCheckedChange: (value) => setRevoke(!!value),
                  size: 'xs',
                }),
                jsx('span', { className: 'hs-note', children: t('google_disconnectRevoke') }),
              ],
            }),
          ],
        }),
      }),
    ].filter(Boolean),
  })
}
