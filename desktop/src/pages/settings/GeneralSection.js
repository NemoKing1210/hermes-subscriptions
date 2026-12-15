import { Input, ListRow, Switch } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { CURRENCIES, TAB_IDS } from '../../const.js'
import { select } from './controls.js'

export function GeneralSection({ config, save, t }) {
  const general = config?.general ?? {}
  const patch = (values) => save({ general: values })
  const remindValue = (general.defaultRemindDays || [3, 1]).join(',')
  return jsxs('div', {
    className: 'hs-settings-section',
    children: [
      jsx(ListRow, {
        title: t('settings_baseCurrency'),
        description: t('settings_baseCurrencyHint'),
        action: select(
          general.baseCurrency ?? 'auto',
          [['auto', t('settings_auto')], ...CURRENCIES.map((code) => [code, code])],
          (value) => patch({ baseCurrency: value })
        ),
      }),
      jsx(ListRow, {
        title: t('settings_convert'),
        description: t('settings_convertHint'),
        action: jsx(Switch, {
          checked: general.convert !== false,
          onCheckedChange: (value) => patch({ convert: !!value }),
          size: 'xs',
        }),
      }),
      jsx(ListRow, {
        title: t('settings_defaultTab'),
        action: select(
          general.defaultTab ?? 'overview',
          TAB_IDS.map((id) => [id, t(`tab${id.charAt(0).toUpperCase()}${id.slice(1)}`)]),
          (value) => patch({ defaultTab: value })
        ),
      }),
      jsx(ListRow, {
        title: t('settings_horizonDays'),
        action: select(
          String(general.horizonDays ?? 30),
          ['14', '30', '60', '90', '180', '365'].map((id) => [id, `${id} ${t('daysShort')}`]),
          (value) => patch({ horizonDays: Number(value) })
        ),
      }),
      jsx(ListRow, {
        title: t('settings_remindDays'),
        description: t('settings_remindDaysHint'),
        action: jsx(Input, {
          className: 'hs-input--num',
          defaultValue: remindValue,
          key: remindValue,
          onChange: (event) => {
            const text = String(event.target.value || '').trim()
            if (text === '') {
              patch({ defaultRemindDays: [] })
              return
            }
            if (!/^[\d,\s]+$/.test(text)) return
            const days = [
              ...new Set(
                text
                  .split(/[,\s]+/)
                  .filter(Boolean)
                  .map(Number)
              ),
            ]
            if (days.some((day) => !Number.isInteger(day) || day < 0 || day > 30)) return
            patch({ defaultRemindDays: days.sort((a, b) => a - b) })
          },
        }),
      }),
      jsx(ListRow, {
        title: t('settings_chatButton'),
        action: jsx(Switch, {
          checked: general.chatButton !== false,
          onCheckedChange: (value) => patch({ chatButton: !!value }),
          size: 'xs',
        }),
      }),
    ],
  })
}
