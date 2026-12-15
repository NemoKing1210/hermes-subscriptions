import { icons } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { Donut } from '../components/charts/Donut.js'
import { MonthBars } from '../components/charts/MonthBars.js'
import { FreezeButton } from '../components/rows/FreezeButton.js'
import { Chip, Line, Panel, Progress, SectionTitle, StatCard } from '../components/ui.js'
import { currencyLine, daysLabel, formatMoney, formatNumber } from '../format.js'

export function OverviewView({ data, t, locale, busy, onOpenMonth, onToggleFrozen }) {
  const month = data.month
  const yearly = data.yearly
  const insights = data.insights || {}
  const base = data.base_currency
  const slices = (data.categories || [])
    .filter((category) => category.total && category.total.value > 0)
    .map((category) => ({
      label: category.category || t('other'),
      title: `${category.category || t('other')}: ${currencyLine(category.by_currency, locale)}`,
      value: category.total.value,
    }))

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 16 },
    children: [
      jsxs('div', {
        className: 'hs-grid',
        children: [
          jsx(StatCard, {
            extra: jsx(Progress, {
              labels: { paid: t('paid'), planned: t('planned') },
              locale,
              paid: month.paid.total.value,
              total: month.total.value,
            }),
            icon: icons.CreditCard,
            label: t('statMonth'),
            sub: `${month.charges.length} · ${currencyLine(month.by_currency, locale)}`,
            value: formatMoney(month.total.value, base, locale),
          }),
          jsx(StatCard, {
            icon: icons.CheckCircle2,
            label: t('statPaidAhead'),
            sub: currencyLine(month.paid.by_currency, locale),
            tone: 'var(--ui-green)',
            value: formatMoney(month.paid.total.value, base, locale),
          }),
          jsx(StatCard, {
            icon: icons.Clock,
            label: t('statRemaining'),
            sub: currencyLine(month.remaining.by_currency, locale),
            value: formatMoney(month.remaining.total.value, base, locale),
          }),
          jsx(StatCard, {
            icon: icons.BarChart3,
            label: t('statYear'),
            sub: `${t('perDay')}: ${formatMoney(insights.per_day, base, locale)} · ${t('perMonth')}: ${formatMoney(insights.per_month, base, locale)}`,
            value: formatMoney(yearly.total.value, base, locale),
          }),
          insights.frozen_count
            ? jsx(StatCard, {
                icon: icons.Archive,
                label: t('statFrozen'),
                sub: `${t('perMonth')}: ${formatMoney(insights.frozen_per_month, base, locale)}`,
                tone: 'var(--ui-text-tertiary)',
                value: formatMoney(insights.frozen_per_year, base, locale),
              })
            : null,
        ].filter(Boolean),
      }),
      jsxs('div', {
        className: 'hs-grid hs-grid--wide',
        children: [
          jsxs(Panel, {
            children: [
              jsx(SectionTitle, { hint: t('structureHint'), title: t('structure') }),
              jsx(Donut, {
                center: formatMoney(data.yearly.total.value, base, locale),
                centerHint: t('perYearTotal'),
                emptyLabel: t('emptyHint'),
                locale,
                slices,
              }),
            ],
          }),
          jsxs(Panel, {
            children: [
              jsx(SectionTitle, {
                hint: t('timelineHint'),
                right: jsx('span', { className: 'hs-note', children: t('clickMonth') }),
                title: t('timeline'),
              }),
              jsx(MonthBars, {
                labels: { paid: t('paid'), planned: t('planned') },
                locale,
                onPick: (label) => onOpenMonth && onOpenMonth(label),
                timeline: data.timeline,
              }),
            ],
          }),
        ],
      }),
      jsxs('div', {
        className: 'hs-grid hs-grid--wide',
        children: [
          jsxs(Panel, {
            children: [
              jsx(SectionTitle, { hint: t('topHint'), title: t('top') }),
              jsxs('div', {
                style: { display: 'flex', flexDirection: 'column' },
                children: (insights.top || []).map((item) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-row',
                      children: [
                        jsx('span', {
                          className: 'truncate',
                          style: { flex: 1, minWidth: 0, fontSize: '0.75rem' },
                          children: item.name,
                        }),
                        jsx('span', {
                          className: 'hs-note',
                          children: t(`periods.${item.period || 'monthly'}`),
                        }),
                        jsx('span', {
                          className: 'hs-num',
                          style: { flexShrink: 0, textAlign: 'right', width: 90, fontSize: '0.75rem' },
                          children: formatMoney(item.base_year, base, locale),
                        }),
                      ],
                    },
                    item.name
                  )
                ),
              }),
            ],
          }),
          jsxs(Panel, {
            children: [
              jsx(SectionTitle, { hint: t('insightsHint'), title: t('insights') }),
              jsxs('div', {
                style: { display: 'flex', flexDirection: 'column', gap: 6 },
                children: [
                  jsx(Line, { label: t('perDay'), value: formatMoney(insights.per_day, base, locale) }),
                  jsx(Line, { label: t('perMonth'), value: formatMoney(insights.per_month, base, locale) }),
                  jsx(Line, {
                    label: t('perYear'),
                    value: formatMoney(yearly.total.value + yearly.one_off_total.value, base, locale),
                  }),
                  jsx(Line, {
                    label: t('currencyShare'),
                    value:
                      Object.entries(insights.currency_share || {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([currency, share]) => `${currency} ${formatNumber(share, locale)}%`)
                        .join(' · ') || '—',
                  }),
                  jsx(Line, {
                    label: t('paid'),
                    value: `${formatMoney(insights.paid_ahead ? insights.paid_ahead.total.value : 0, base, locale)} · ${t('statPlanned')}: ${formatMoney(insights.unpaid ? insights.unpaid.total.value : 0, base, locale)}`,
                  }),
                ],
              }),
            ],
          }),
          data.frozen && data.frozen.count
            ? jsxs(Panel, {
                children: [
                  jsx(SectionTitle, {
                    hint: t('frozenHint'),
                    right: jsx('span', {
                      className: 'hs-note hs-num',
                      children: `${t('perMonth')}: ${formatMoney(data.frozen.yearly.per_month, base, locale)} · ${t('perYear')}: ${formatMoney(data.frozen.yearly.total.value, base, locale)}`,
                    }),
                    title: t('frozenPanel'),
                  }),
                  jsxs('div', {
                    style: { display: 'flex', flexDirection: 'column' },
                    children: data.frozen.entries.map((entry) =>
                      jsxs(
                        'div',
                        {
                          className: 'hs-row',
                          style: { opacity: 0.8 },
                          children: [
                            jsx('span', {
                              className: 'truncate',
                              style: { flex: 1, minWidth: 0, fontSize: '0.75rem' },
                              title: entry.frozen_note || entry.name,
                              children: entry.name,
                            }),
                            entry.frozen_since
                              ? jsx('span', {
                                  className: 'hs-note',
                                  children: `${t('frozenSince')} ${entry.frozen_since}`,
                                })
                              : null,
                            jsx('span', {
                              className: 'hs-note hs-num',
                              children: entry.per_year
                                ? formatMoney(entry.per_year, entry.currency, locale)
                                : '—',
                            }),
                            jsx('span', {
                              className: 'hs-num',
                              style: { flexShrink: 0, textAlign: 'right', width: 84, fontSize: '0.75rem' },
                              children: formatMoney(entry.base_year, base, locale),
                            }),
                            jsx(FreezeButton, {
                              disabled: busy,
                              frozen: true,
                              onToggle: (next) => onToggleFrozen && onToggleFrozen(entry, next),
                              t,
                            }),
                          ].filter(Boolean),
                        },
                        entry.id || entry.name
                      )
                    ),
                  }),
                ],
              })
            : null,
          jsxs(Panel, {
            children: [
              jsx(SectionTitle, {
                hint: data.horizon ? `${data.horizon.days} ${t('daysShort')}` : '',
                title: t('upcoming'),
              }),
              jsxs('div', {
                style: { display: 'flex', flexDirection: 'column' },
                children: (data.upcoming || []).slice(0, 5).map((entry) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-row',
                      children: [
                        jsx('span', {
                          className: 'hs-num hs-soft',
                          style: { flexShrink: 0, width: 84, fontSize: '0.6875rem' },
                          children: entry.next_charge,
                        }),
                        jsx('span', {
                          className: 'truncate',
                          style: { flex: 1, minWidth: 0, fontSize: '0.75rem' },
                          children: entry.name,
                        }),
                        entry.paid_this_month ? jsx(Chip, { tone: 'paid', children: t('paidBadge') }) : null,
                        jsx('span', {
                          className: 'hs-note',
                          children: daysLabel(entry.days_left, t, locale),
                        }),
                        jsx('span', {
                          className: 'hs-num',
                          style: { flexShrink: 0, textAlign: 'right', width: 84, fontSize: '0.75rem' },
                          children: formatMoney(entry.amount, entry.currency, locale),
                        }),
                      ].filter(Boolean),
                    },
                    `${entry.id || entry.name}-${entry.next_charge}`
                  )
                ),
              }),
            ],
          }),
        ],
      }),
    ].filter(Boolean),
  })
}
