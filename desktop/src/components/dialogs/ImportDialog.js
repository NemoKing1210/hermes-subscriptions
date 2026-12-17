import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  SegmentedControl,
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
import { ImportDialogSkeleton } from '../skeletons.js'
import { $importIncludeUnmarked, $importOpen } from '../../state.js'

const IMPORT_ACTIONS = ['create', 'link', 'skip']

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
      if (item.matchedSubscriptionId) next[item.remoteId] = 'link'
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
          className: 'hs-row',
          children: [
            jsx(Switch, {
              'aria-label': t('importIncludeUnmarked'),
              checked: includeUnmarked,
              onCheckedChange: (value) => $importIncludeUnmarked.set(!!value),
              size: 'xs',
            }),
            jsx('span', { className: 'hs-note', children: t('importIncludeUnmarked') }),
          ],
        }),
        error ? jsx('p', { className: 'hs-error', role: 'alert', children: error }) : null,
        preview.error
          ? jsx('p', {
              className: 'hs-error',
              role: 'alert',
              children: errorText(t, preview.error),
            })
          : null,
        preview.isPending
          ? jsx(ImportDialogSkeleton, { t })
          : preview.error
            ? null
            : items.length === 0
              ? jsx('p', { className: 'hs-note', children: t('importEmpty') })
              : jsx('div', {
                  className: 'hs-import-list',
                  children: items.map((item) =>
                    jsxs(
                      'div',
                      {
                        className: 'hs-import-row',
                        children: [
                          jsxs('div', {
                            className: 'hs-import-row__head',
                            children: [
                              jsx('span', {
                                className: 'hs-import-row__name',
                                children: item.fields?.name || item.rawSummary || item.remoteId,
                              }),
                              jsx(Badge, {
                                variant: 'muted',
                                size: 'xs',
                                children: t(`importSource_${item.source}`),
                              }),
                              jsx(Badge, {
                                variant: 'outline',
                                size: 'xs',
                                children: t(`importConfidence_${item.confidence}`),
                              }),
                              item.matchedSubscriptionId
                                ? jsx(Badge, {
                                    variant: 'success',
                                    size: 'xs',
                                    children: t('importMatched'),
                                  })
                                : null,
                              item.duplicateOf
                                ? jsx(Badge, {
                                    variant: 'warn',
                                    size: 'xs',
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
                            className: 'hs-import-row__actions',
                            children: [
                              jsx(SegmentedControl, {
                                onChange: (action) =>
                                  setActions((current) => ({ ...current, [item.remoteId]: action })),
                                options: IMPORT_ACTIONS.map((action) => ({
                                  id: action,
                                  label: t(`importAction_${action}`),
                                })),
                                value: actions[item.remoteId] || 'create',
                              }),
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
