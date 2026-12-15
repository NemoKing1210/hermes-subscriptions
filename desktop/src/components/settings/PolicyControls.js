import { ListRow, ToggleRow, host, queryClient, useQuery } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { AUTO_SYNC } from '../../lib/options.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { numberInput, select } from '../../pages/settings/controls.js'
import { Section } from '../ui.js'

export function PolicyControls({ t }) {
  const api = getApi()
  const status = useQuery({
    queryKey: [ID, 'google'],
    queryFn: () => api.googleStatus(),
    staleTime: 10_000,
  })
  const policies = status.data?.policies || {}
  const save = async (patch) => {
    try {
      await api.updateGooglePolicy({ ...policies, ...patch })
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    }
  }
  return jsx(Section, {
    children: jsxs('div', {
      className: 'hs-settings-section',
      children: [
        jsx(ListRow, {
          title: t('policy_conflict'),
          description: t('policy_conflictHint'),
          action: select(
            policies.conflictPolicy || 'ask',
            [
              ['ask', t('policy_ask')],
              ['local', t('policy_local')],
              ['remote', t('policy_remote')],
            ],
            (value) => void save({ conflictPolicy: value })
          ),
        }),
        jsx(ToggleRow, {
          checked: policies.syncOnChange !== false,
          description: t('policy_syncOnChangeHint'),
          label: t('policy_syncOnChange'),
          onChange: (value) => void save({ syncOnChange: !!value }),
        }),
        jsx(ListRow, {
          title: t('policy_autoSync'),
          action: select(
            policies.autoSync || 'off',
            AUTO_SYNC.map((id) => [id, t(`autoSync_${id}`)]),
            (value) => void save({ autoSync: value })
          ),
        }),
        jsx(ListRow, {
          title: t('policy_syncDebounceMs'),
          description: t('policy_syncDebounceMsHint'),
          action: numberInput({
            value: policies.syncDebounceMs ?? 1500,
            min: 0,
            max: 10000,
            onChange: (value) => void save({ syncDebounceMs: value }),
          }),
        }),
      ],
    }),
  })
}
