import { Button, Tip, icons } from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'

export function PaidButton({ paid, onToggle, disabled, t }) {
  const label = paid ? t('unmarkPaid') : t('markPaid')
  return jsx(Tip, {
    label,
    children: jsx(Button, {
      'aria-label': label,
      disabled,
      onClick: () => onToggle(!paid),
      size: 'icon-xs',
      variant: 'ghost',
      children: paid
        ? jsx(icons.CheckCircle2, { size: 13, style: { color: 'var(--ui-green)' } })
        : jsx(icons.CircleIcon, { size: 13, style: { color: 'var(--ui-text-quaternary)' } }),
    }),
  })
}
