import {
  Button,
  EmptyState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useValue,
} from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { ChargeRow } from '../components/rows/ChargeRow.js'
import { Metric, Progress, Section } from '../components/ui.js'
import { currencyLine, formatMoney, monthLabel } from '../format.js'
import { $month } from '../state.js'

export function MonthView({ data, t, locale, busy, onTogglePaid, onMonthPaid, onEdit }) {
  const months = [...(data.history || []), ...data.timeline]
  const selected = useValue($month) || (data.timeline[0] && data.timeline[0].label)
  const month = months.find((item) => item.label === selected) || data.timeline[0] || months[0]
  const allPaid = month.charges.length > 0 && month.charges.every((charge) => charge.paid)
  const base = data.base_currency
  const entryById = new Map((data.entries || []).map((entry) => [entry.id, entry]))
  const editCharge = onEdit ? (charge) => onEdit(entryById.get(charge.id) || charge) : undefined

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 24 },
    children: [
      jsxs('div', {
        className: 'hs-toolbar',
        children: [
          jsx('span', { className: 'hs-toolbar__label', children: t('monthCol') }),
          jsxs(Select, {
            onValueChange: (value) => $month.set(value),
            value: month.label,
            children: [
              jsx(SelectTrigger, {
                className: 'hs-select-trigger',
                children: jsx(SelectValue, {}),
              }),
              jsx(SelectContent, {
                children: months.map((item) =>
                  jsx(
                    SelectItem,
                    {
                      value: item.label,
                      children: `${monthLabel(item.year, item.month, locale)}${item.total.value ? ` · ${formatMoney(item.total.value, base, locale)}` : ''}`,
                    },
                    item.label
                  )
                ),
              }),
            ],
          }),
        ],
      }),
      jsxs('div', {
        className: 'hs-summary',
        children: [
          jsx(Metric, {
            emphasis: true,
            label: t('monthTotal'),
            sub: `${month.charges.length} · ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale),
          }),
          jsx(Metric, {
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
          jsx(Metric, {
            label: t('statPlanned'),
            sub: currencyLine(month.unpaid_by_currency, locale),
            value: formatMoney(month.unpaid_total.value, base, locale),
          }),
        ],
      }),
      jsxs(Section, {
        aside: jsx(Button, {
          disabled: busy,
          onClick: () => onMonthPaid && onMonthPaid(month.label, !allPaid),
          size: 'sm',
          variant: 'secondary',
          children: allPaid ? t('unmarkWholeMonth') : t('markWholeMonth'),
        }),
        hint: month.is_current ? t('thisMonthHint') : t('monthHint'),
        title: monthLabel(month.year, month.month, locale),
        children: [
          month.charges.length
            ? jsx('div', {
                className: 'hs-list',
                children: month.charges.map((charge) =>
                  jsx(
                    ChargeRow,
                    { busy, charge, locale, onEdit: editCharge, onTogglePaid, t },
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
