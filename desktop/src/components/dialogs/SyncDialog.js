import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  queryClient,
  useQuery,
  useValue,
} from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { $syncOpen } from '../../state.js'
import { Progress } from '../ui.js'

export function SyncDialog({ t }) {
  const api = getApi()
  const open = useValue($syncOpen)
  const status = useQuery({
    queryKey: [ID, 'sync'],
    queryFn: () => api.syncStatus(),
    enabled: open,
    refetchInterval: (query) => (query.state.data?.running ? 1000 : false),
    staleTime: 0,
  })
  const data = status.data || {}
  const cancel = async () => {
    try {
      await api.cancelSync()
      await status.refetch?.()
    } catch {
      // ignore cancellation errors, the dialog shows the status
    }
  }
  const close = async () => {
    $syncOpen.set(false)
    await queryClient.invalidateQueries?.({ queryKey: [ID] })
  }
  const total = Number(data.total) || 0
  const processed = Number(data.processed) || 0
  return jsx(Dialog, {
    onOpenChange: (value) => !value && void close(),
    open,
    children: jsxs(DialogContent, {
      children: [
        jsxs(DialogHeader, {
          children: [
            jsx(DialogTitle, { children: t('syncTitle') }),
            jsx(DialogDescription, { children: t('syncHint') }),
          ],
        }),
        jsxs('div', {
          className: 'hs-stack hs-stack--sm',
          role: 'status',
          'aria-live': 'polite',
          children: [
            status.error
              ? jsx('p', {
                  className: 'hs-error',
                  role: 'alert',
                  children: errorText(t, status.error),
                })
              : null,
            jsx('div', {
              className: 'hs-note',
              children: data.running ? t('syncRunning') : data.error ? '' : t('syncDone'),
            }),
            jsx('div', {
              className: 'hs-note',
              children: `${t('syncPhase')}: ${data.phase || 'idle'} · ${processed}/${total}`,
            }),
            total ? jsx(Progress, { paid: processed, total }) : null,
            jsxs('div', {
              className: 'hs-note hs-num',
              children: [
                `${t('syncCreated')}: ${data.created || 0}`,
                ` · ${t('syncUpdated')}: ${data.updated || 0}`,
                ` · ${t('syncDeleted')}: ${data.deleted || 0}`,
                ` · ${t('syncPulled')}: ${data.pulled || 0}`,
                ` · ${t('conflictsTitle')}: ${data.conflicts || 0}`,
              ].join(''),
            }),
            data.error
              ? jsx('p', {
                  className: 'hs-error',
                  role: 'alert',
                  children: errorText(t, { code: data.error }),
                })
              : null,
            (data.warnings || []).map((warning, index) =>
              jsx(
                'div',
                {
                  className: 'hs-note',
                  children: t(`warnings.${warning.code}`, warning.params || {}),
                },
                `${warning.code}-${index}`
              )
            ),
          ].filter(Boolean),
        }),
        jsxs(DialogFooter, {
          children: [
            data.running
              ? jsx(Button, {
                  onClick: () => void cancel(),
                  variant: 'secondary',
                  children: t('syncCancel'),
                })
              : null,
            jsx(Button, { onClick: () => void close(), children: t('close') }),
          ].filter(Boolean),
        }),
      ],
    }),
  })
}
