import { Button, ListRow, SegmentedControl, host, queryClient, useQuery } from '@hermes/plugin-sdk'
import { useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { Section } from '../../components/ui.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'

export function DataSection({ t }) {
  const api = getApi()
  const diagnostics = useQuery({
    queryKey: [ID, 'diagnostics'],
    queryFn: () => api.diagnostics(),
    staleTime: 30_000,
  })
  const fileRef = useRef(null)
  const [mode, setMode] = useState('merge')
  const [importText, setImportText] = useState('')
  const [preview, setPreview] = useState(null)
  const [importError, setImportError] = useState('')
  const [busy, setBusy] = useState('')

  const clearRates = async () => {
    try {
      await api.clearCache('rates')
      host.notify({ kind: 'info', message: t('settings_ratesCleared') })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    }
  }

  const runPreview = async (text, nextMode) => {
    setBusy('preview')
    setImportError('')
    setPreview(null)
    try {
      const result = await api.importData({ data: text, mode: nextMode, preview: true })
      setPreview(result)
    } catch (err) {
      setImportError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  const onFile = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const text = await file.text()
      setImportText(text)
      await runPreview(text, mode)
    } catch (err) {
      setImportError(errorText(t, err))
    }
  }

  const changeMode = (value) => {
    setMode(value)
    if (importText) void runPreview(importText, value)
    else setPreview(null)
  }

  const cancelImport = () => {
    setPreview(null)
    setImportText('')
    setImportError('')
  }

  const applyImport = async () => {
    if (!importText) return
    setBusy('apply')
    setImportError('')
    try {
      const result = await api.importData({ data: importText, mode, preview: false })
      setPreview(result)
      if (result.applied) {
        host.notify({ kind: 'info', message: t('settings_importDone') })
        await queryClient.invalidateQueries?.({ queryKey: [ID] })
      }
    } catch (err) {
      setImportError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  const paths = diagnostics.data?.paths || {}
  const importErrors = preview?.errors || []
  const readyCount = (preview?.changes || []).length

  return jsxs(Section, {
    children: [
      jsx(ListRow, {
        title: t('settings_export'),
        description: t('settings_exportHint'),
        action: jsxs('div', {
          style: { display: 'flex', gap: 8, flexWrap: 'wrap' },
          children: [
            jsx(Button, {
              onClick: () => window.open(api.exportUrl('json'), '_blank', 'noopener,noreferrer'),
              size: 'xs',
              variant: 'secondary',
              children: 'JSON',
            }),
            jsx(Button, {
              onClick: () => window.open(api.exportUrl('csv'), '_blank', 'noopener,noreferrer'),
              size: 'xs',
              variant: 'secondary',
              children: 'CSV',
            }),
          ],
        }),
      }),
      jsx('input', {
        accept: '.json,application/json',
        'aria-hidden': 'true',
        onChange: (event) => void onFile(event),
        ref: fileRef,
        style: { display: 'none' },
        tabIndex: -1,
        type: 'file',
      }),
      jsx(ListRow, {
        title: t('settings_import'),
        description: t('settings_importHint'),
        action: jsx(Button, {
          disabled: busy === 'preview',
          onClick: () => fileRef.current?.click(),
          size: 'xs',
          variant: 'secondary',
          children: t('settings_import'),
        }),
      }),
      importError ? jsx('p', { className: 'hs-error', role: 'alert', children: importError }) : null,
      preview
        ? jsxs('div', {
            className: 'hs-stack hs-stack--sm',
            children: [
              jsx(SegmentedControl, {
                onChange: changeMode,
                options: [
                  { id: 'merge', label: t('settings_importMerge') },
                  { id: 'replace', label: t('settings_importReplace') },
                ],
                value: mode,
              }),
              mode === 'replace'
                ? jsx('div', { className: 'hs-note', children: t('settings_importReplaceHint') })
                : null,
              jsx('div', {
                className: 'hs-note',
                children: t('settings_importPreview', {
                  count: readyCount,
                  created: preview.counts?.created ?? 0,
                  updated: preview.counts?.updated ?? 0,
                }),
              }),
              importErrors.length
                ? jsxs('div', {
                    className: 'hs-stack hs-stack--sm',
                    children: [
                      jsx('div', {
                        className: 'hs-error',
                        children: t('settings_importErrors', { count: importErrors.length }),
                      }),
                      ...importErrors.map((item, index) =>
                        jsx(
                          'div',
                          {
                            className: 'hs-note',
                            children: `${item.name || `#${item.index + 1}`}: ${errorText(t, {
                              code: item.code,
                              params: item.params,
                            })}`,
                          },
                          `${item.index}-${index}`
                        )
                      ),
                    ],
                  })
                : null,
              preview.applied
                ? jsx('div', { className: 'hs-note hs-tone-success', children: t('settings_importDone') })
                : null,
              preview.applied && preview.backup
                ? jsx('div', {
                    className: 'hs-note',
                    children: t('settings_importBackup', { name: preview.backup }),
                  })
                : null,
              jsxs('div', {
                className: 'hs-toolbar',
                children: [
                  preview.applied || preview.ok === false
                    ? null
                    : jsx(Button, {
                        disabled: busy === 'apply' || importErrors.length > 0,
                        onClick: () => void applyImport(),
                        size: 'xs',
                        children: t('settings_importApply'),
                      }),
                  jsx(Button, {
                    onClick: cancelImport,
                    size: 'xs',
                    variant: 'ghost',
                    children: preview.applied ? t('close') : t('cancel'),
                  }),
                ].filter(Boolean),
              }),
            ].filter(Boolean),
          })
        : null,
      jsx(ListRow, {
        title: t('settings_rates'),
        description: t('settings_ratesHint'),
        action: jsx(Button, {
          onClick: () => void clearRates(),
          size: 'xs',
          variant: 'secondary',
          children: t('settings_clearRates'),
        }),
      }),
      jsx(ListRow, {
        title: t('settings_dataPath'),
        description: diagnostics.data?.data_dir || '—',
      }),
      jsxs('div', {
        className: 'hs-paths',
        children: [
          jsx('div', { className: 'hs-note', children: t('settings_paths') }),
          ...Object.entries(paths).map(([key, value]) =>
            jsxs(
              'div',
              {
                className: 'hs-path-row hs-code',
                children: [
                  jsx('span', { className: 'hs-path-row__key', children: key }),
                  jsx('span', { className: 'hs-path-row__value', children: value }),
                ],
              },
              key
            )
          ),
        ],
      }),
    ],
  })
}
