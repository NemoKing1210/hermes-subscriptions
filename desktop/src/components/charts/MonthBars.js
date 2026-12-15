import { jsx, jsxs } from 'react/jsx-runtime'
import { formatNumber } from '../../format.js'

function LegendItem({ color, label }) {
  return jsxs('span', {
    className: 'hs-chart__legend-item',
    children: [
      jsx('span', { className: 'hs-chart__swatch', style: { background: color } }),
      jsx('span', { children: label }),
    ],
  })
}

function monthShort(year, month, locale) {
  try {
    return new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(year, month - 1, 1))
  } catch {
    return `${month}`
  }
}

export function MonthBars({ timeline = [], selected, labels, locale = 'en', onPick }) {
  const values = timeline.map((month) => Number(month.total?.value ?? month.rub?.value) || 0)
  const max = Math.max(1, ...values)
  return jsxs('div', {
    className: 'hs-chart',
    children: [
      jsxs('div', {
        className: 'hs-chart__legend hs-note',
        children: [
          jsx(LegendItem, { color: 'var(--ui-green)', label: labels?.paid || 'Paid' }),
          jsx(LegendItem, { color: 'var(--ui-accent)', label: labels?.planned || 'Planned' }),
        ],
      }),
      jsx('div', {
        className: 'hs-chart__plot',
        children: timeline.map((month) => {
          const total = Number(month.total?.value ?? month.rub?.value) || 0
          const paid = Number(month.paid_total?.value ?? month.paid_rub?.value) || 0
          const height = Math.max(4, Math.round((total / max) * 100))
          const paidShare = total ? Math.round((paid / total) * 100) : 0
          const active = selected === month.label
          const label = `${month.label}: ${formatNumber(total, locale, { maximumFractionDigits: 2 })}`
          const barClass = `hs-chart__bar${active ? ' hs-chart__bar--active' : ''}${onPick ? ' hs-chart__bar--pick' : ''}`
          return jsxs(
            'button',
            {
              'aria-label': label,
              'aria-pressed': active,
              className: barClass,
              onClick: () => onPick && onPick(month.label),
              type: 'button',
              children: [
                jsx('span', {
                  className: 'hs-chart__value hs-note hs-num',
                  children: total ? formatNumber(total, locale, { maximumFractionDigits: 0 }) : '',
                }),
                jsxs('span', {
                  className: 'hs-chart__stack',
                  style: { height: `${height}%` },
                  children: [
                    paidShare
                      ? jsx('span', {
                          className: 'hs-chart__paid',
                          style: { height: `${paidShare}%` },
                        })
                      : null,
                    jsx('span', {
                      className: `hs-chart__planned${month.is_current ? '' : ' hs-chart__planned--muted'}`,
                      style: { height: `${100 - paidShare}%` },
                    }),
                  ],
                }),
                jsx('span', {
                  className: month.is_current
                    ? 'hs-chart__label hs-chart__label--current hs-num'
                    : 'hs-chart__label hs-note hs-num',
                  children: monthShort(month.year, month.month, locale),
                }),
              ],
            },
            month.label
          )
        }),
      }),
    ],
  })
}
