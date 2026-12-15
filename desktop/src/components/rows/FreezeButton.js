import { Button, Tip, icons } from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'

export function FreezeButton({ frozen, onToggle, disabled, t }) {
  const label = frozen ? t('unfreeze') : t('freeze')
  return jsx(Tip, {
    label,
    children: jsx(Button, {
      'aria-label': label,
      disabled,
      onClick: () => onToggle(!frozen),
      size: 'icon-xs',
      variant: 'ghost',
      children: frozen
        ? jsx(icons.Play, { size: 12, style: { color: 'var(--ui-orange)' } })
        : jsx(icons.Pause, { size: 12 }),
    }),
  })
}
