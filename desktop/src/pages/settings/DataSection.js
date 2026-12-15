import { Button, ListRow, host, useQuery, queryClient } from '@hermes/plugin-sdk'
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

  const clearRates = async () => {
    try {
      await api.clearCache('rates')
      host.notify({ kind: 'info', message: t('settings_ratesCleared') })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    }
  }

  const paths = diagnostics.data?.paths || {}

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
