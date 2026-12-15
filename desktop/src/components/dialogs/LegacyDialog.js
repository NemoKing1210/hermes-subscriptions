import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Skeleton,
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
import { $legacyOpen } from '../../state.js'

export function LegacyDialog({ t }) {
  const api = getApi()
  const open = useValue($legacyOpen)
  const [selected, setSelected] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const preview = useQuery({
    queryKey: [ID, 'legacy'],
    queryFn: () => api.legacyPreview(),
    enabled: open,
    staleTime: 0,
  })
  const items = preview.data?.items || []

  useEffect(() => {
    if (!open || !preview.data) return
    const next = {}
    for (const item of preview.data.items || []) next[item.legacyIndex] = !item.duplicateOf
    setSelected(next)
    setError('')
  }, [open, preview.data])

  const apply = async () => {
    setBusy(true)
    setError('')
    try {
      const indices = items
        .filter((item) => selected[item.legacyIndex] !== false)
        .map((item) => item.legacyIndex)
      const result = await api.legacyImport({ confirm: true, selectedIndices: indices })
      host.notify({ kind: 'info', message: t('legacyImported', { count: result.imported }) })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
      $legacyOpen.set(false)
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy(false)
    }
  }

  return jsx(Dialog, {
    onOpenChange: (value) => !value && $legacyOpen.set(false),
    open,
    children: jsxs(DialogContent, {
      children: [
        jsxs(DialogHeader, {
          children: [
            jsx(DialogTitle, { children: t('legacyTitle') }),
            jsx(DialogDescription, { children: t('legacyHint') }),
          ],
        }),
        error ? jsx('p', { className: 'hs-error', role: 'alert', children: error }) : null,
        preview.isPending
          ? jsx(Skeleton, { style: { height: 120, width: '100%' } })
          : items.length === 0
            ? jsx('p', { className: 'hs-note', children: t('legacyEmpty') })
            : jsx('div', {
                className: 'hs-stack',
                style: { maxHeight: 360, overflowY: 'auto' },
                children: items.map((item) =>
                  jsxs(
                    'label',
                    {
                      className: 'hs-import-item',
                      style: { alignItems: 'center', display: 'flex', gap: 8, cursor: 'pointer' },
                      children: [
                        jsx('input', {
                          checked: selected[item.legacyIndex] !== false,
                          onChange: (event) =>
                            setSelected((current) => ({
                              ...current,
                              [item.legacyIndex]: !!event.target.checked,
                            })),
                          type: 'checkbox',
                        }),
                        jsxs('span', {
                          style: { display: 'flex', flex: 1, flexDirection: 'column', minWidth: 0 },
                          children: [
                            jsx('span', {
                              className: 'hs-note',
                              style: { color: 'var(--ui-text-primary)' },
                              children: item.entry?.name,
                            }),
                            jsx('span', {
                              className: 'hs-note',
                              children: `${item.entry?.period || ''} · ${item.entry?.currency || ''} ${item.entry?.amount ?? ''}`,
                            }),
                          ],
                        }),
                        item.duplicateOf
                          ? jsx('span', {
                              className: 'hs-chip hs-chip--frozen',
                              children: t('importDuplicate'),
                            })
                          : null,
                      ],
                    },
                    item.legacyIndex
                  )
                ),
              }),
        jsxs(DialogFooter, {
          children: [
            jsx(Button, {
              onClick: () => $legacyOpen.set(false),
              variant: 'ghost',
              children: t('cancel'),
            }),
            jsx(Button, {
              disabled: busy || items.length === 0,
              onClick: () => void apply(),
              children: t('legacyImport'),
            }),
          ],
        }),
      ],
    }),
  })
}
