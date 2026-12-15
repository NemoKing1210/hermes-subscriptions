import { Button, ListRow, host, useQuery, queryClient } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { $legacyOpen } from '../../state.js'
import { errorText } from '../../lib/ui.js'

export function DataSection({ t }) {
  const api = getApi()
  const legacy = useQuery({
    queryKey: [ID, 'legacy'],
    queryFn: () => api.legacyPreview(),
    staleTime: 30_000,
  })
  const diagnostics = useQuery({
    queryKey: [ID, 'diagnostics'],
    queryFn: () => api.diagnostics(),
    staleTime: 30_000,
  })

  const clearRates = async () => {
    try {
      await api.clearCache('rates')
      host.notify({ kind: 'info', message: t('settings_ratesCleared') })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    }
  }

  const legacyCount = legacy.data?.total || 0
  const paths = diagnostics.data?.paths || {}

  return jsxs('div', {
    className: 'hs-settings-section',
    children: [
      jsx(ListRow, {
        title: t('settings_legacy'),
        description: legacy.data?.found
          ? t('settings_legacyFound', { count: legacyCount })
          : t('settings_legacyNone'),
        action: jsx(Button, {
          disabled: !legacy.data?.found || !legacyCount,
          onClick: () => $legacyOpen.set(true),
          size: 'xs',
          variant: 'secondary',
          children: t('settings_legacyImport'),
        }),
      }),
      jsx(ListRow, {
        title: t('settings_export'),
        description: t('settings_exportHint'),
        action: jsxs('div', {
          className: 'hs-header__actions',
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
        action: diagnostics.data?.legacy_plugin?.present
          ? jsx('span', { className: 'hs-chip hs-chip--frozen', children: t('settings_legacyPlugin') })
          : null,
      }),
      jsxs('div', {
        className: 'hs-stack hs-stack--sm',
        children: [
          jsx('div', { className: 'hs-note', children: t('settings_paths') }),
          ...Object.entries(paths).map(([key, value]) =>
            jsxs(
              'div',
              {
                className: 'hs-note hs-code',
                style: { display: 'flex', gap: 8 },
                children: [
                  jsx('span', { style: { flexShrink: 0, minWidth: 140 }, children: key }),
                  jsx('span', { children: value }),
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
