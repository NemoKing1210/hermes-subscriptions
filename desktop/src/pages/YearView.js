import { icons } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { MonthBars } from '../components/charts/MonthBars.js'
import { Panel, SectionTitle, StatCard } from '../components/ui.js'
import { currencyLine, formatMoney, monthLabel } from '../format.js'
import { $month, $tab } from '../state.js'

export function YearView({ data, t, locale }) {
  const base = data.base_currency
  const yearly = data.yearly
  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 16 },
    children: [
      jsxs('div', {
        className: 'hs-grid',
        children: [
          jsx(StatCard, {
            icon: icons.RefreshCw,
            label: t('statYearRecurring'),
            sub: currencyLine(yearly.by_currency, locale),
            value: formatMoney(yearly.total.value, base, locale),
          }),
          jsx(StatCard, {
            icon: icons.Send,
            label: t('statOneOff'),
            sub: currencyLine(yearly.one_off_by_currency, locale),
            value: formatMoney(yearly.one_off_total.value, base, locale),
          }),
          jsx(StatCard, {
            icon: icons.CreditCard,
            label: t('statYearAll'),
            sub: t('yearAllHint'),
            value: formatMoney(yearly.total_all, base, locale),
          }),
        ],
      }),
      jsxs(Panel, {
        children: [
          jsx(SectionTitle, { hint: t('timelineHint'), title: t('timeline') }),
          jsx(MonthBars, {
            labels: { paid: t('paid'), planned: t('planned') },
            locale,
            onPick: (label) => {
              $month.set(label)
              $tab.set('month')
            },
            selected: null,
            timeline: data.timeline,
          }),
        ],
      }),
      jsxs(Panel, {
        children: [
          jsx(SectionTitle, { hint: t('monthTableHint'), title: t('monthTable') }),
          jsxs('div', {
            className: 'hs-table',
            role: 'table',
            children: [
              jsxs('div', {
                className: 'hs-note',
                role: 'row',
                style: {
                  borderBottom: '1px solid var(--ui-stroke-secondary)',
                  display: 'flex',
                  gap: 8,
                  padding: '4px 8px',
                },
                children: [
                  jsx('span', { style: { flex: 1 }, children: t('monthCol') }),
                  jsx('span', { style: { textAlign: 'right', width: 44 }, children: t('countCol') }),
                  jsx('span', { style: { textAlign: 'right', width: 96 }, children: t('totalCol') }),
                  jsx('span', { style: { textAlign: 'right', width: 96 }, children: t('paidCol') }),
                  jsx('span', { style: { textAlign: 'right', width: 96 }, children: t('plannedCol') }),
                ],
              }),
              ...data.timeline.map((month) =>
                jsxs(
                  'button',
                  {
                    'aria-label': `${monthLabel(month.year, month.month, locale)}: ${formatMoney(month.total.value, base, locale)}`,
                    onClick: () => {
                      $month.set(month.label)
                      $tab.set('month')
                    },
                    style: {
                      alignItems: 'center',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      color: 'inherit',
                      cursor: 'pointer',
                      display: 'flex',
                      gap: 8,
                      padding: '6px 8px',
                      textAlign: 'left',
                      width: '100%',
                    },
                    type: 'button',
                    children: [
                      jsx('span', {
                        className: month.is_current ? 'font-semibold' : '',
                        style: {
                          flex: 1,
                          fontSize: '0.6875rem',
                          color: month.is_current ? 'var(--ui-text-primary)' : 'var(--ui-text-secondary)',
                        },
                        children: monthLabel(month.year, month.month, locale),
                      }),
                      jsx('span', {
                        className: 'hs-note hs-num',
                        style: { textAlign: 'right', width: 44 },
                        children: month.charges.length,
                      }),
                      jsx('span', {
                        className: 'hs-num',
                        style: { fontSize: '0.6875rem', textAlign: 'right', width: 96 },
                        children: formatMoney(month.total.value, base, locale),
                      }),
                      jsx('span', {
                        className: 'hs-num',
                        style: {
                          color: 'var(--ui-green)',
                          fontSize: '0.6875rem',
                          textAlign: 'right',
                          width: 96,
                        },
                        children: month.paid_total.value
                          ? formatMoney(month.paid_total.value, base, locale)
                          : '—',
                      }),
                      jsx('span', {
                        className: 'hs-num hs-soft',
                        style: { fontSize: '0.6875rem', textAlign: 'right', width: 96 },
                        children: formatMoney(month.unpaid_total.value, base, locale),
                      }),
                    ],
                  },
                  month.label
                )
              ),
            ],
          }),
        ],
      }),
    ],
  })
}
