import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Skeleton,
  Switch,
  host,
  queryClient,
  useQuery,
  useValue,
} from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { $importIncludeUnmarked, $importOpen } from '../../state.js'

export function ImportDialog({ t }) {
  const api = getApi()
  const open = useValue($importOpen)
  const includeUnmarked = useValue($importIncludeUnmarked)
  const [actions, setActions] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const preview = useQuery({
    queryKey: [ID, 'import', includeUnmarked],
    queryFn: () => api.googleImportPreview({ includeUnmarked }),
    enabled: open,
    staleTime: 0,
  })
  const items = preview.data?.items || []

  useEffect(() => {
    if (!open || !preview.data) return
    const next = {}
    for (const item of preview.data.items || []) {
      if (item.source === 'legacy' && item.matchedSubscriptionId) next[item.remoteId] = 'link'
      else next[item.remoteId] = 'create'
    }
    setActions(next)
    setError('')
  }, [open, preview.data])

  const apply = async () => {
    if (!items.length) {
      $importOpen.set(false)
      return
    }
    setBusy('apply')
    setError('')
    try {
      const eventIds = items.map((item) => item.remoteId).filter((id) => actions[id] !== 'skip')
      const result = await api.googleImportApply({ eventIds, actions })
      host.notify({ kind: 'info', message: t('importDone', { count: result.imported + result.linked }) })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
      $importOpen.set(false)
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  const skip = async () => {
    setBusy('skip')
    setError('')
    try {
      await api.googleImportSkip()
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
      $importOpen.set(false)
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  return jsx(Dialog, {
    onOpenChange: (value) => !value && $importOpen.set(false),
    open,
    children: jsxs(DialogContent, {
      children: [
        jsxs(DialogHeader, {
          children: [
            jsx(DialogTitle, { children: t('importTitle') }),
            jsx(DialogDescription, { children: t('importHint') }),
          ],
        }),
        jsxs('div', {
          style: { alignItems: 'center', display: 'flex', gap: 8 },
          children: [
            jsx(Switch, {
              checked: includeUnmarked,
              onCheckedChange: (value) => $importIncludeUnmarked.set(!!value),
              size: 'xs',
            }),
            jsx('span', { className: 'hs-note', children: t('importIncludeUnmarked') }),
          ],
        }),
        error ? jsx('p', { className: 'hs-error', role: 'alert', children: error }) : null,
        preview.isPending
          ? jsx(Skeleton, { style: { height: 120, width: '100%' } })
          : items.length === 0
            ? jsx('p', { className: 'hs-note', children: t('importEmpty') })
            : jsx('div', {
                className: 'hs-stack',
                style: { maxHeight: 360, overflowY: 'auto' },
                children: items.map((item) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-import-item',
                      children: [
                        jsxs('div', {
                          style: { alignItems: 'center', display: 'flex', gap: 8, flexWrap: 'wrap' },
                          children: [
                            jsx('span', {
                              className: 'hs-note',
                              style: { color: 'var(--ui-text-primary)' },
                              children: item.fields?.name || item.rawSummary || item.remoteId,
                            }),
                            jsx('span', { className: 'hs-chip', children: t(`importSource_${item.source}`) }),
                            jsx('span', {
                              className: 'hs-chip',
                              children: t(`importConfidence_${item.confidence}`),
                            }),
                            item.matchedSubscriptionId
                              ? jsx('span', {
                                  className: 'hs-chip hs-chip--paid',
                                  children: t('importMatched'),
                                })
                              : null,
                            item.duplicateOf
                              ? jsx('span', {
                                  className: 'hs-chip hs-chip--frozen',
                                  children: t('importDuplicate'),
                                })
                              : null,
                          ].filter(Boolean),
                        }),
                        jsx('div', {
                          className: 'hs-note hs-code',
                          children: item.rawSummary || item.remoteId,
                        }),
                        jsxs('div', {
                          style: { alignItems: 'center', display: 'flex', gap: 8, flexWrap: 'wrap' },
                          children: [
                            jsx('span', { className: 'hs-note', children: t('importAction') }),
                            ...['create', 'link', 'skip'].map((action) =>
                              jsx(
                                Button,
                                {
                                  onClick: () =>
                                    setActions((current) => ({ ...current, [item.remoteId]: action })),
                                  size: 'xs',
                                  variant:
                                    (actions[item.remoteId] || 'create') === action ? 'secondary' : 'ghost',
                                  children: t(`importAction_${action}`),
                                },
                                action
                              )
                            ),
                          ],
                        }),
                      ],
                    },
                    item.remoteId
                  )
                ),
              }),
        jsxs(DialogFooter, {
          children: [
            jsx(Button, {
              disabled: busy === 'skip',
              onClick: () => void skip(),
              variant: 'ghost',
              children: t('importSkip'),
            }),
            jsx(Button, {
              onClick: () => $importOpen.set(false),
              variant: 'ghost',
              children: t('cancel'),
            }),
            jsx(Button, {
              disabled: busy === 'apply' || items.length === 0,
              onClick: () => void apply(),
              children: t('importApply'),
            }),
          ],
        }),
      ],
    }),
  })
}
