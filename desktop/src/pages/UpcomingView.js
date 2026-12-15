import { EmptyState, SegmentedControl, useValue } from '@hermes/plugin-sdk'
import { useMemo } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { PaidButton } from '../components/rows/PaidButton.js'
import { Chip, Panel, SectionTitle } from '../components/ui.js'
import { HORIZONS } from '../const.js'
import { currencyLine, daysLabel, formatMoney, monthLabel } from '../format.js'
import { $horizon } from '../state.js'

export function UpcomingView({ data, t, locale, busy, onTogglePaid }) {
  const horizon = useValue($horizon)
  const groups = useMemo(() => {
    const buckets = new Map()
    for (const entry of data.upcoming_all || []) {
      if (entry.days_left === null || entry.days_left === undefined || entry.days_left > horizon) {
        continue
      }
      const key = (entry.next_charge || '').slice(0, 7)
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(entry)
    }
    return [...buckets.entries()]
  }, [data.upcoming_all, horizon])

  const rows = groups.flatMap(([, items]) => items)
  const base = data.base_currency
  const total = rows.reduce((sum, entry) => sum + (entry.base_next || 0), 0)
  const totalPaid = rows
    .filter((entry) => entry.paid_this_month)
    .reduce((sum, entry) => sum + (entry.base_next || 0), 0)

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 16 },
    children: [
      jsxs('div', {
        style: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 12 },
        children: [
          jsx(SegmentedControl, {
            onChange: (value) => $horizon.set(Number(value)),
            options: HORIZONS.map((days) => ({ id: String(days), label: `${days} ${t('daysShort')}` })),
            value: String(horizon),
          }),
          jsxs('span', {
            className: 'hs-note',
            children: [
              jsx('span', {
                children: `${t('totalShort')}: ${formatMoney(total, base, locale)}`,
              }),
              totalPaid
                ? jsx('span', {
                    children: ` · ${t('paid')}: ${formatMoney(totalPaid, base, locale)}`,
                  })
                : null,
            ],
          }),
        ],
      }),
      groups.length
        ? groups.map(([key, items]) => {
            const byCurrency = items.reduce((acc, entry) => {
              if (entry.amount === null || entry.amount === undefined) return acc
              acc[entry.currency] = Math.round(((acc[entry.currency] || 0) + entry.amount) * 100) / 100
              return acc
            }, {})
            const monthBase = items.reduce((sum, entry) => sum + (entry.base_next || 0), 0)
            return jsxs(
              Panel,
              {
                children: [
                  jsx(SectionTitle, {
                    right: jsx('span', {
                      className: 'hs-note hs-num',
                      children: `${currencyLine(byCurrency, locale)} · ${formatMoney(monthBase, base, locale)}`,
                    }),
                    title: monthLabel(Number(key.slice(0, 4)), Number(key.slice(5, 7)), locale),
                  }),
                  jsx('div', {
                    style: { display: 'flex', flexDirection: 'column' },
                    children: items.map((entry) =>
                      jsxs(
                        'div',
                        {
                          className: 'hs-row',
                          children: [
                            jsx('span', {
                              className: 'hs-num hs-soft',
                              style: { flexShrink: 0, width: 88, fontSize: '0.6875rem' },
                              children: entry.next_charge,
                            }),
                            jsx('span', {
                              className: 'hs-note',
                              style: { flexShrink: 0, width: 96 },
                              children: daysLabel(entry.days_left, t, locale),
                            }),
                            jsx('span', {
                              className: 'truncate',
                              style: { flex: 1, minWidth: 0, fontSize: '0.75rem' },
                              children: entry.name,
                            }),
                            entry.paid_this_month
                              ? jsx(Chip, { tone: 'paid', children: t('paidBadge') })
                              : null,
                            jsx('span', {
                              className: 'hs-num',
                              style: {
                                flexShrink: 0,
                                textAlign: 'right',
                                width: 92,
                                fontSize: '0.75rem',
                                fontWeight: 500,
                              },
                              children: formatMoney(entry.amount, entry.currency, locale),
                            }),
                            jsx('span', {
                              className: 'hs-note hs-num',
                              style: { flexShrink: 0, textAlign: 'right', width: 76 },
                              children: entry.base_next
                                ? `≈ ${formatMoney(entry.base_next, base, locale)}`
                                : '—',
                            }),
                            entry.month_charge
                              ? jsx(PaidButton, {
                                  disabled: busy,
                                  onToggle: (next) =>
                                    onTogglePaid &&
                                    onTogglePaid(entry.id, entry.month_charge.slice(0, 7), next),
                                  paid: !!entry.paid_this_month,
                                  t,
                                })
                              : null,
                          ].filter(Boolean),
                        },
                        `${entry.id || entry.name}-${entry.next_charge}`
                      )
                    ),
                  }),
                ],
              },
              key
            )
          })
        : jsx(Panel, {
            children: jsx(EmptyState, { description: t('emptyHorizonHint'), title: t('empty') }),
          }),
    ],
  })
}
