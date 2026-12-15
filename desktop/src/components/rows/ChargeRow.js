import { Badge } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { formatMoney } from '../../format.js'
import { PaidButton } from './PaidButton.js'

export function ChargeRow({ charge, busy, t, locale, onTogglePaid }) {
  const month = (charge.date || '').slice(0, 7)
  return jsxs('div', {
    className: 'hs-row',
    children: [
      jsx('span', { className: 'hs-row__date', children: charge.date }),
      jsx('span', { className: 'hs-row__name', children: charge.name }),
      charge.category
        ? jsx(Badge, { variant: 'muted', size: 'xs', children: charge.category })
        : null,
      charge.paid ? jsx(Badge, { variant: 'success', size: 'xs', children: t('paidBadge') }) : null,
      charge.passed && !charge.paid
        ? jsx(Badge, { variant: 'muted', size: 'xs', children: t('passed') })
        : null,
      jsx('span', {
        className: 'hs-row__amount',
        children: formatMoney(charge.amount, charge.currency, locale),
      }),
      onTogglePaid
        ? jsx(PaidButton, {
            disabled: busy,
            onToggle: (next) => onTogglePaid(charge.id, month, next),
            paid: charge.paid,
            t,
          })
        : null,
    ].filter(Boolean),
  })
}
