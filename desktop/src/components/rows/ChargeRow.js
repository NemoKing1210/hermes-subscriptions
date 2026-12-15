import { jsx, jsxs } from 'react/jsx-runtime'
import { formatMoney } from '../../format.js'
import { Chip } from '../ui.js'
import { PaidButton } from './PaidButton.js'

export function ChargeRow({ charge, busy, t, locale, onTogglePaid }) {
  const month = (charge.date || '').slice(0, 7)
  return jsxs('div', {
    className: 'hs-row',
    children: [
      jsx('div', {
        className: 'hs-num hs-soft',
        style: { flexShrink: 0, width: 92, fontSize: '0.6875rem' },
        children: charge.date,
      }),
      jsx('div', {
        className: 'truncate',
        style: { flex: 1, minWidth: 0, fontSize: '0.75rem' },
        title: charge.name,
        children: charge.name,
      }),
      charge.category ? jsx(Chip, { children: charge.category }) : null,
      charge.paid ? jsx(Chip, { tone: 'paid', children: t('paidBadge') }) : null,
      charge.passed && !charge.paid ? jsx(Chip, { children: t('passed') }) : null,
      jsx('div', {
        className: 'hs-num',
        style: { flexShrink: 0, textAlign: 'right', width: 92, fontSize: '0.75rem', fontWeight: 500 },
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
