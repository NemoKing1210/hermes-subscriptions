import { Button, ListRow, SegmentedControl, host, queryClient, useQuery } from '@hermes/plugin-sdk'
import { useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { Section } from '../../components/ui.js'
import { ID } from '../../const.js'
import { formatMoney } from '../../format.js'
import { errorText } from '../../lib/ui.js'

export function DataSection({ t, locale = 'en' }) {
  const api = getApi()
  const diagnostics = useQuery({
    queryKey: [ID, 'diagnostics'],
    queryFn: () => api.diagnostics(),
    staleTime: 30_000,
  })
  const backups = useQuery({
    queryKey: [ID, 'backups'],
    queryFn: () => api.listBackups(),
    staleTime: 10_000,
  })
  const trash = useQuery({
    queryKey: [ID, 'trash'],
    queryFn: () => api.trash(),
    staleTime: 10_000,
  })
  const fileRef = useRef(null)
  const [mode, setMode] = useState('merge')
  const [importText, setImportText] = useState('')
  const [importFormat, setImportFormat] = useState('json')
  const [preview, setPreview] = useState(null)
  const [importError, setImportError] = useState('')
  const [busy, setBusy] = useState('')

  const refresh = async () => {
    await queryClient.invalidateQueries?.({ queryKey: [ID] })
  }

  const clearRates = async () => {
    try {
      await api.clearCache('rates')
      host.notify({ kind: 'info', message: t('settings_ratesCleared') })
      await refresh()
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    }
  }

  const runPreview = async (text, nextMode, format) => {
    setBusy('preview')
    setImportError('')
    setPreview(null)
    try {
      const result = await api.importData({ data: text, mode: nextMode, preview: true, format })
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
    const isCsv = /\.csv$/i.test(file.name || '')
    const format = isCsv ? 'csv' : 'json'
    try {
      const text = await file.text()
      setImportText(text)
      setImportFormat(format)
      await runPreview(text, mode, format)
    } catch (err) {
      setImportError(errorText(t, err))
    }
  }

  const changeMode = (value) => {
    setMode(value)
    if (importText) void runPreview(importText, value, importFormat)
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
      const result = await api.importData({
        data: importText,
        mode,
        preview: false,
        format: importFormat,
      })
      setPreview(result)
      if (result.applied) {
        host.notify({ kind: 'info', message: t('settings_importDone') })
        await refresh()
      }
    } catch (err) {
      setImportError(errorText(t, err))
    } finally {
      setBusy('')
    }
  }

  const restoreBackup = async (name) => {
    setBusy('backup-restore')
    try {
      await api.restoreBackup(name)
      host.notify({ kind: 'info', message: t('settings_restoredDone') })
      await refresh()
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    } finally {
      setBusy('')
    }
  }

  const deleteBackup = async (name) => {
    setBusy('backup-delete')
    try {
      await api.deleteBackup(name)
      await refresh()
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    } finally {
      setBusy('')
    }
  }

  const restoreTrash = async (trashId) => {
    setBusy('trash-restore')
    try {
      await api.restoreTrash(trashId)
      host.notify({ kind: 'info', message: t('settings_restoredDone') })
      await refresh()
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    } finally {
      setBusy('')
    }
  }

  const deleteTrash = async (trashId) => {
    setBusy('trash-delete')
    try {
      await api.deleteTrash(trashId)
      await refresh()
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    } finally {
      setBusy('')
    }
  }

  const paths = diagnostics.data?.paths || {}
  const importErrors = preview?.errors || []
  const readyCount = (preview?.changes || []).length
  const backupItems = backups.data?.items || []
  const trashItems = trash.data?.items || []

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
            jsx(Button, {
              onClick: () => window.open(api.exportUrl('ics'), '_blank', 'noopener,noreferrer'),
              size: 'xs',
              variant: 'secondary',
              children: 'ICS',
            }),
          ],
        }),
      }),
      jsx('input', {
        accept: '.json,.csv,application/json,text/csv',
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
      backups.error
        ? jsx('p', { className: 'hs-error', role: 'alert', children: errorText(t, backups.error) })
        : null,
      trash.error
        ? jsx('p', { className: 'hs-error', role: 'alert', children: errorText(t, trash.error) })
        : null,
      diagnostics.error
        ? jsx('p', {
            className: 'hs-error',
            role: 'alert',
            children: errorText(t, diagnostics.error),
          })
        : null,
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
        title: t('settings_backups'),
        description: t('settings_backupsHint'),
      }),
      backupItems.length
        ? jsxs('div', {
            className: 'hs-list',
            children: backupItems.map((item) =>
              jsxs(
                'div',
                {
                  className: 'hs-row',
                  children: [
                    jsx('span', { className: 'hs-row__name hs-code', children: item.name }),
                    jsx('span', {
                      className: 'hs-row__meta',
                      children:
                        item.subscriptions === null || item.subscriptions === undefined
                          ? String(item.size)
                          : `${item.subscriptions} · ${item.size}`,
                    }),
                    jsx(Button, {
                      disabled: busy === 'backup-restore',
                      onClick: () => void restoreBackup(item.name),
                      size: 'xs',
                      variant: 'secondary',
                      children: t('restore'),
                    }),
                    jsx(Button, {
                      disabled: busy === 'backup-delete',
                      onClick: () => void deleteBackup(item.name),
                      size: 'xs',
                      variant: 'ghost',
                      children: t('remove'),
                    }),
                  ],
                },
                item.name
              )
            ),
          })
        : jsx('div', { className: 'hs-note', children: t('settings_backupsEmpty') }),
      jsx(ListRow, {
        title: t('trashTitle'),
        description: t('trashHint'),
      }),
      trashItems.length
        ? jsxs('div', {
            className: 'hs-list',
            children: trashItems.map((item) =>
              jsxs(
                'div',
                {
                  className: 'hs-row',
                  children: [
                    jsx('span', { className: 'hs-row__name', children: item.entry?.name || '—' }),
                    jsx('span', {
                      className: 'hs-row__meta',
                      children: formatMoney(item.entry?.amount, item.entry?.currency, locale),
                    }),
                    jsx(Button, {
                      disabled: busy === 'trash-restore',
                      onClick: () => void restoreTrash(item.trash_id),
                      size: 'xs',
                      variant: 'secondary',
                      children: t('restore'),
                    }),
                    jsx(Button, {
                      disabled: busy === 'trash-delete',
                      onClick: () => void deleteTrash(item.trash_id),
                      size: 'xs',
                      variant: 'ghost',
                      children: t('remove'),
                    }),
                  ],
                },
                item.trash_id
              )
            ),
          })
        : jsx('div', { className: 'hs-note', children: t('trashEmpty') }),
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
