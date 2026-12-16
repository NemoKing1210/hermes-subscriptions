import { RowButton, icons } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { MonthBars } from '../components/charts/MonthBars.js'
import { Metric, Section } from '../components/ui.js'
import { currencyLine, formatMoney, monthLabel } from '../format.js'
import { $month, $tab } from '../state.js'

export function YearView({ data, t, locale }) {
  const base = data.base_currency
  const yearly = data.yearly
  const history = data.history || []
  const forecast = data.forecast || null
  const openMonth = (label) => {
    $month.set(label)
    $tab.set('month')
  }
  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 24 },
    children: [
      jsxs('div', {
        className: 'hs-summary',
        children: [
          jsx(Metric, {
            icon: icons.RefreshCw,
            label: t('statYearRecurring'),
            sub: currencyLine(yearly.by_currency, locale),
            value: formatMoney(yearly.total.value, base, locale),
          }),
          jsx(Metric, {
            icon: icons.Send,
            label: t('statOneOff'),
            sub: currencyLine(yearly.one_off_by_currency, locale),
            value: formatMoney(yearly.one_off_total.value, base, locale),
          }),
          jsx(Metric, {
            emphasis: true,
            icon: icons.CreditCard,
            label: t('statYearAll'),
            sub: t('yearAllHint'),
            value: formatMoney(yearly.total_all, base, locale),
          }),
          forecast
            ? jsx(Metric, {
                icon: icons.BarChart3,
                label: t('forecastTitle'),
                sub: t('forecastAverage', {
                  amount: formatMoney(forecast.average_month, base, locale),
                }),
                value: formatMoney(forecast.total?.value, base, locale),
              })
            : null,
        ].filter(Boolean),
      }),
      jsx(Section, {
        hint: t('timelineHint'),
        title: t('timeline'),
        children: jsx(MonthBars, {
          labels: { paid: t('paid'), planned: t('planned') },
          locale,
          onPick: openMonth,
          selected: null,
          timeline: data.timeline,
        }),
      }),
      jsx(Section, {
        hint: t('monthTableHint'),
        title: t('monthTable'),
        children: jsx('div', {
          className: 'hs-table',
          children: [
            jsxs('div', {
              className: 'hs-table__head',
              role: 'row',
              children: [
                jsx('span', { className: 'hs-table__cell hs-col--grow', children: t('monthCol') }),
                jsx('span', { className: 'hs-table__cell hs-col--count', children: t('countCol') }),
                jsx('span', { className: 'hs-table__cell hs-col--money', children: t('totalCol') }),
                jsx('span', { className: 'hs-table__cell hs-col--money', children: t('paidCol') }),
                jsx('span', { className: 'hs-table__cell hs-col--money', children: t('plannedCol') }),
              ],
            }),
            ...data.timeline.map((month) =>
              jsxs(
                RowButton,
                {
                  'aria-label': `${monthLabel(month.year, month.month, locale)}: ${formatMoney(month.total.value, base, locale)}`,
                  className: 'hs-table__row',
                  onClick: () => openMonth(month.label),
                  children: [
                    jsx('span', {
                      className: `hs-table__cell hs-col--grow${month.is_current ? ' hs-table__cell--current' : ''}`,
                      children: monthLabel(month.year, month.month, locale),
                    }),
                    jsx('span', {
                      className: 'hs-table__cell hs-col--count hs-num',
                      children: month.charges.length,
                    }),
                    jsx('span', {
                      className: 'hs-table__cell hs-col--money hs-num',
                      children: formatMoney(month.total.value, base, locale),
                    }),
                    jsx('span', {
                      className: 'hs-table__cell hs-col--money hs-num hs-tone-success',
                      children: month.paid_total.value
                        ? formatMoney(month.paid_total.value, base, locale)
                        : '—',
                    }),
                    jsx('span', {
                      className: 'hs-table__cell hs-col--money hs-num hs-row__meta',
                      children: formatMoney(month.unpaid_total.value, base, locale),
                    }),
                  ],
                },
                month.label
              )
            ),
          ],
        }),
      }),
      history.length
        ? jsxs(Section, {
            hint: t('historyHint'),
            title: t('historyTitle'),
            children: [
              jsx(MonthBars, {
                labels: { paid: t('paid'), planned: t('planned') },
                locale,
                onPick: openMonth,
                selected: null,
                timeline: history,
              }),
              jsx('div', {
                className: 'hs-table',
                children: [
                  jsxs('div', {
                    className: 'hs-table__head',
                    role: 'row',
                    children: [
                      jsx('span', { className: 'hs-table__cell hs-col--grow', children: t('monthCol') }),
                      jsx('span', { className: 'hs-table__cell hs-col--count', children: t('countCol') }),
                      jsx('span', { className: 'hs-table__cell hs-col--money', children: t('totalCol') }),
                      jsx('span', { className: 'hs-table__cell hs-col--money', children: t('paidCol') }),
                      jsx('span', { className: 'hs-table__cell hs-col--money', children: t('plannedCol') }),
                    ],
                  }),
                  ...[...history].reverse().map((month) =>
                    jsxs(
                      RowButton,
                      {
                        'aria-label': `${monthLabel(month.year, month.month, locale)}: ${formatMoney(month.total.value, base, locale)}`,
                        className: 'hs-table__row',
                        onClick: () => openMonth(month.label),
                        children: [
                          jsx('span', {
                            className: 'hs-table__cell hs-col--grow',
                            children: monthLabel(month.year, month.month, locale),
                          }),
                          jsx('span', {
                            className: 'hs-table__cell hs-col--count hs-num',
                            children: month.charges.length,
                          }),
                          jsx('span', {
                            className: 'hs-table__cell hs-col--money hs-num',
                            children: formatMoney(month.total.value, base, locale),
                          }),
                          jsx('span', {
                            className: 'hs-table__cell hs-col--money hs-num hs-tone-success',
                            children: month.paid_total.value
                              ? formatMoney(month.paid_total.value, base, locale)
                              : '—',
                          }),
                          jsx('span', {
                            className: 'hs-table__cell hs-col--money hs-num hs-row__meta',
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
          })
        : null,
    ],
  })
}
