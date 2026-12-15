import { jsx, jsxs } from 'react/jsx-runtime'
import { PALETTE } from '../../const.js'
import { formatNumber } from '../../format.js'

export function arcPath(cx, cy, outer, inner, start, end) {
  const point = (radius, angle) => [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
  const span = Math.min(end - start, Math.PI * 2 - 0.0001)
  const stop = start + span
  const [x1, y1] = point(outer, start)
  const [x2, y2] = point(outer, stop)
  const [x3, y3] = point(inner, stop)
  const [x4, y4] = point(inner, start)
  const large = span > Math.PI ? 1 : 0
  return [
    `M ${x1} ${y1}`,
    `A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ')
}

export function Donut({ slices = [], center, centerHint, emptyLabel, locale = 'en' }) {
  const total = slices.reduce((sum, slice) => sum + (Number(slice.value) || 0), 0)
  if (!total) {
    return jsx('div', {
      className: 'hs-note',
      style: { alignItems: 'center', display: 'flex', height: 160, justifyContent: 'center' },
      children: emptyLabel,
    })
  }
  let angle = -Math.PI / 2
  const size = 168
  const cx = size / 2
  const cy = size / 2
  const paths = slices.map((slice, index) => {
    const span = ((Number(slice.value) || 0) / total) * Math.PI * 2
    const path = jsx(
      'path',
      {
        d: arcPath(cx, cy, 76, 50, angle, angle + span),
        fill: PALETTE[index % PALETTE.length],
        opacity: 0.92,
      },
      `${slice.label}-${index}`
    )
    angle += span
    return path
  })
  return jsxs('div', {
    style: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 16 },
    children: [
      jsxs('svg', {
        'aria-hidden': true,
        height: size,
        viewBox: `0 0 ${size} ${size}`,
        width: size,
        children: [
          ...paths,
          jsx('text', {
            fill: 'var(--ui-text-secondary)',
            fontSize: 15,
            fontWeight: 600,
            textAnchor: 'middle',
            x: cx,
            y: cy - 2,
            children: center,
          }),
          jsx('text', {
            fill: 'var(--ui-text-tertiary)',
            fontSize: 9,
            textAnchor: 'middle',
            x: cx,
            y: cy + 13,
            children: centerHint,
          }),
        ],
      }),
      jsx('div', {
        style: { display: 'flex', flex: 1, flexDirection: 'column', gap: 6, minWidth: 200 },
        children: slices.map((slice, index) =>
          jsxs(
            'div',
            {
              className: 'hs-note',
              style: { alignItems: 'center', display: 'flex', gap: 8 },
              children: [
                jsx('span', {
                  style: {
                    background: PALETTE[index % PALETTE.length],
                    borderRadius: 999,
                    flexShrink: 0,
                    height: 8,
                    width: 8,
                  },
                }),
                jsx('span', {
                  className: 'truncate',
                  style: { flex: 1, minWidth: 0 },
                  title: slice.title || slice.label,
                  children: slice.label,
                }),
                jsx('span', {
                  className: 'hs-num',
                  children: formatNumber(slice.value, locale, { maximumFractionDigits: 2 }),
                }),
                jsx('span', {
                  className: 'hs-num',
                  style: { textAlign: 'right', width: 40 },
                  children: `${Math.round(((Number(slice.value) || 0) / total) * 100)}%`,
                }),
              ],
            },
            `${slice.label}-${index}`
          )
        ),
      }),
    ],
  })
}
