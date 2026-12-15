import { jsx, jsxs } from 'react/jsx-runtime'
import { formatNumber } from '../../format.js'

function LegendItem({ color, label }) {
  return jsxs('span', {
    style: { alignItems: 'center', display: 'flex', gap: 4 },
    children: [
      jsx('span', { style: { background: color, borderRadius: 2, height: 8, width: 8 } }),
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
    style: { display: 'flex', flexDirection: 'column', gap: 6 },
    children: [
      jsxs('div', {
        className: 'hs-note',
        style: { alignItems: 'center', display: 'flex', gap: 12 },
        children: [
          jsx(LegendItem, { color: 'var(--ui-green)', label: labels?.paid || 'Paid' }),
          jsx(LegendItem, { color: 'var(--ui-accent)', label: labels?.planned || 'Planned' }),
        ],
      }),
      jsx('div', {
        style: { alignItems: 'flex-end', display: 'flex', gap: 6, height: 176 },
        children: timeline.map((month) => {
          const total = Number(month.total?.value ?? month.rub?.value) || 0
          const paid = Number(month.paid_total?.value ?? month.paid_rub?.value) || 0
          const height = Math.max(4, Math.round((total / max) * 100))
          const paidShare = total ? Math.round((paid / total) * 100) : 0
          const active = selected === month.label
          const title = `${month.label}: ${formatNumber(total, locale, { maximumFractionDigits: 2 })}`
          return jsxs(
            'button',
            {
              'aria-label': title,
              'aria-pressed': active,
              onClick: () => onPick && onPick(month.label),
              style: {
                background: active ? 'var(--ui-control-active-background)' : 'transparent',
                border: 'none',
                borderRadius: 'var(--radius-xs)',
                cursor: onPick ? 'pointer' : 'default',
                display: 'flex',
                flex: 1,
                flexDirection: 'column',
                height: '100%',
                justifyContent: 'flex-end',
                minWidth: 0,
                padding: 2,
              },
              title,
              type: 'button',
              children: [
                jsx('span', {
                  className: 'hs-note hs-num',
                  style: { height: 12, fontSize: '0.5625rem' },
                  children: total ? formatNumber(total, locale, { maximumFractionDigits: 0 }) : '',
                }),
                jsxs('span', {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    height: `${height}%`,
                    justifyContent: 'flex-end',
                    width: '100%',
                  },
                  children: [
                    paidShare
                      ? jsx('span', {
                          style: { background: 'var(--ui-green)', height: `${paidShare}%` },
                        })
                      : null,
                    jsx('span', {
                      style: {
                        background: 'var(--ui-accent)',
                        height: `${100 - paidShare}%`,
                        opacity: month.is_current ? 1 : 0.6,
                      },
                    }),
                  ],
                }),
                jsx('span', {
                  className: month.is_current ? 'hs-num' : 'hs-note hs-num',
                  style: month.is_current
                    ? { fontSize: '0.5625rem', fontWeight: 600, color: 'var(--ui-text-primary)' }
                    : { fontSize: '0.5625rem' },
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
