import { jsx, jsxs } from 'react/jsx-runtime'
import { formatNumber } from '../format.js'

export function Section({ icon: Icon, title, hint, meta, aside, className, children }) {
  const hasHead = Icon || title || hint || meta || aside
  return jsxs('section', {
    className: `hs-section${className ? ` ${className}` : ''}`,
    children: [
      hasHead
        ? jsxs('div', {
            className: 'hs-section__head',
            children: [
              Icon ? jsx(Icon, { className: 'hs-section__icon', size: 13 }) : null,
              title ? jsx('h2', { className: 'hs-section__title', children: title }) : null,
              hint ? jsx('span', { className: 'hs-section__hint', children: hint }) : null,
              meta ? jsx('span', { className: 'hs-section__meta', children: meta }) : null,
              aside ? jsx('div', { className: 'hs-section__aside', children: aside }) : null,
            ].filter(Boolean),
          })
        : null,
      children,
    ].filter(Boolean),
  })
}

export function Metric({ label, value, sub, extra, icon: Icon, tone, emphasis }) {
  return jsxs('div', {
    className: `hs-metric${emphasis ? ' hs-metric--primary' : ''}`,
    children: [
      jsxs('div', {
        className: 'hs-metric__label',
        children: [Icon ? jsx(Icon, { size: 12 }) : null, jsx('span', { children: label })].filter(Boolean),
      }),
      jsx('div', {
        className: 'hs-metric__value hs-num',
        style: tone ? { color: tone } : undefined,
        children: value,
      }),
      extra || null,
      sub ? jsx('div', { className: 'hs-metric__sub hs-note', children: sub }) : null,
    ].filter(Boolean),
  })
}

export function Notice({ tone = 'info', icon: Icon, role, children }) {
  return jsxs('div', {
    className: `hs-notice hs-notice--${tone}`,
    role,
    children: [
      Icon ? jsx(Icon, { size: 12, className: 'hs-notice__icon' }) : null,
      jsx('span', { className: 'hs-notice__body', children }),
    ].filter(Boolean),
  })
}

export function Panel({ children, style, className }) {
  return jsx('div', {
    className: `hs-card${className ? ` ${className}` : ''}`,
    style,
    children,
  })
}

export function SectionTitle({ title, hint, right }) {
  return jsxs('div', {
    className: 'hs-card__head',
    children: [
      jsx('h2', { className: 'hs-card__title', children: title }),
      hint ? jsx('span', { className: 'hs-note', children: hint }) : null,
      right ? jsx('div', { style: { marginLeft: 'auto' }, children: right }) : null,
    ].filter(Boolean),
  })
}

export function StatCard({ label, value, sub, extra, icon: Icon, tone }) {
  return jsxs('div', {
    className: 'hs-card',
    style: { gap: 4 },
    children: [
      jsxs('div', {
        className: 'hs-note',
        style: { alignItems: 'center', display: 'flex', gap: 6 },
        children: [Icon ? jsx(Icon, { size: 12 }) : null, jsx('span', { children: label })].filter(Boolean),
      }),
      jsx('div', {
        className: 'hs-num',
        style: {
          color: tone || 'var(--ui-text-primary)',
          fontSize: '1rem',
          fontWeight: 600,
        },
        children: value,
      }),
      extra || null,
      sub ? jsx('div', { className: 'hs-note', children: sub }) : null,
    ].filter(Boolean),
  })
}

export function Chip({ children, tone, title }) {
  const className =
    tone === 'paid'
      ? 'hs-chip hs-chip--paid'
      : tone === 'frozen'
        ? 'hs-chip hs-chip--frozen'
        : tone === 'danger'
          ? 'hs-chip hs-chip--danger'
          : 'hs-chip'
  return jsx('span', { className, title, children })
}

export function Progress({ paid, total, labels, locale }) {
  const share = total ? Math.max(0, Math.min(100, Math.round((paid / total) * 100))) : 0
  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 4 },
    children: [
      jsx('div', {
        className: 'hs-progress',
        children: jsx('div', {
          className: 'hs-progress__bar',
          style: { width: `${share}%` },
        }),
      }),
      labels
        ? jsxs('div', {
            className: 'hs-note hs-progress__labels',
            children: [
              jsx('span', {
                children: `${labels.paid || 'Paid'}: ${formatNumber(paid, locale)} · ${share}%`,
              }),
              jsx('span', { children: ' · ' }),
              jsx('span', {
                children: `${labels.planned || 'Planned'}: ${formatNumber(Math.max(0, total - paid), locale)}`,
              }),
            ],
          })
        : null,
    ].filter(Boolean),
  })
}

export function Line({ label, value }) {
  return jsxs('div', {
    className: 'hs-note',
    style: { alignItems: 'baseline', display: 'flex', gap: 8 },
    children: [
      jsx('span', { style: { flex: 1, minWidth: 0 }, children: label }),
      jsx('span', { className: 'hs-num', children: value }),
    ],
  })
}
