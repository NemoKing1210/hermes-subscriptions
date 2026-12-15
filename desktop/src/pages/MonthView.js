import { Button, EmptyState, useValue } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { ChargeRow } from '../components/rows/ChargeRow.js'
import { Panel, Progress, SectionTitle, StatCard } from '../components/ui.js'
import { currencyLine, formatMoney, monthLabel } from '../format.js'
import { $month } from '../state.js'

export function MonthView({ data, t, locale, busy, onTogglePaid, onMonthPaid }) {
  const selected = useValue($month) || (data.timeline[0] && data.timeline[0].label)
  const month = data.timeline.find((item) => item.label === selected) || data.timeline[0]
  const allPaid = month.charges.length > 0 && month.charges.every((charge) => charge.paid)
  const base = data.base_currency

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 16 },
    children: [
      jsx('div', {
        style: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 6 },
        children: data.timeline.map((item) => {
          const active = item.label === month.label
          return jsx(
            'button',
            {
              'aria-pressed': active,
              onClick: () => $month.set(item.label),
              style: {
                background: active ? 'var(--ui-control-active-background)' : 'var(--ui-bg-quaternary)',
                border: 'none',
                borderRadius: 999,
                color: active ? 'var(--ui-text-primary)' : 'var(--ui-text-secondary)',
                cursor: 'pointer',
                fontSize: '0.6875rem',
                padding: '3px 10px',
              },
              type: 'button',
              children: `${monthLabel(item.year, item.month, locale)}${item.total.value ? ` · ${formatMoney(item.total.value, base, locale)}` : ''}`,
            },
            item.label
          )
        }),
      }),
      jsxs('div', {
        className: 'hs-grid',
        children: [
          jsx(StatCard, {
            icon: undefined,
            label: t('monthTotal'),
            sub: `${month.charges.length} · ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale),
          }),
          jsx(StatCard, {
            extra: jsx(Progress, {
              labels: { paid: t('paid'), planned: t('planned') },
              locale,
              paid: month.paid_total.value,
              total: month.total.value,
            }),
            label: t('statPaidAhead'),
            sub: currencyLine(month.paid_by_currency, locale),
            tone: 'var(--ui-green)',
            value: formatMoney(month.paid_total.value, base, locale),
          }),
          jsx(StatCard, {
            label: t('statPlanned'),
            sub: currencyLine(month.unpaid_by_currency, locale),
            value: formatMoney(month.unpaid_total.value, base, locale),
          }),
        ],
      }),
      jsxs(Panel, {
        children: [
          jsx(SectionTitle, {
            hint: month.is_current ? t('thisMonthHint') : t('monthHint'),
            right: jsx(Button, {
              disabled: busy,
              onClick: () => onMonthPaid && onMonthPaid(month.label, !allPaid),
              size: 'sm',
              variant: 'secondary',
              children: allPaid ? t('unmarkWholeMonth') : t('markWholeMonth'),
            }),
            title: monthLabel(month.year, month.month, locale),
          }),
          month.charges.length
            ? jsx('div', {
                style: { display: 'flex', flexDirection: 'column' },
                children: month.charges.map((charge) =>
                  jsx(
                    ChargeRow,
                    { busy, charge, locale, onTogglePaid, t },
                    `${charge.id || charge.name}-${charge.date}`
                  )
                ),
              })
            : jsx(EmptyState, { description: t('emptyMonthHint'), title: t('empty') }),
        ],
      }),
    ],
  })
}
