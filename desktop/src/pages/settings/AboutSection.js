import { Button, ListRow, host, useQuery } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { Section } from '../../components/ui.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'

const REPO = 'https://github.com/NemoKing1210/hermes-subscriptions'

export function AboutSection({ t }) {
  const api = getApi()
  const diagnostics = useQuery({
    queryKey: [ID, 'diagnostics'],
    queryFn: () => api.diagnostics(),
    staleTime: 30_000,
  })
  return jsxs(Section, {
    children: [
      jsx(ListRow, {
        title: t('about_version'),
        description: diagnostics.data?.version || '—',
      }),
      jsx(ListRow, {
        title: t('about_repository'),
        description: REPO,
        action: jsx(Button, {
          onClick: () => host.openExternal?.(REPO),
          size: 'xs',
          variant: 'secondary',
          children: t('about_openRepository'),
        }),
      }),
      jsx(ListRow, { title: t('about_license'), description: 'MIT' }),
      jsx(ListRow, {
        title: t('about_outbound'),
        description: t('about_outboundHosts'),
      }),
      jsx(ListRow, {
        title: t('about_dataPath'),
        description: diagnostics.data?.data_dir || '—',
      }),
      jsxs('div', {
        className: 'hs-stack hs-stack--sm',
        children: [
          jsx('div', { className: 'hs-note', children: t('about_diagnosticsHint') }),
          diagnostics.error
            ? jsx('p', {
                className: 'hs-error',
                role: 'alert',
                children: errorText(t, diagnostics.error),
              })
            : null,
          jsx('pre', {
            className: 'hs-pre',
            children: diagnostics.data
              ? JSON.stringify(diagnostics.data, null, 2)
              : diagnostics.error
                ? '—'
                : t('appLoading'),
          }),
        ].filter(Boolean),
      }),
    ],
  })
}
