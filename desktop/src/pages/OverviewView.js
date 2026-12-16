import { Badge, icons } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { Donut } from '../components/charts/Donut.js'
import { MonthBars } from '../components/charts/MonthBars.js'
import { FreezeButton } from '../components/rows/FreezeButton.js'
import { Line, Metric, Progress, Section } from '../components/ui.js'
import { currencyLine, daysLabel, formatDate, formatMoney, formatNumber } from '../format.js'

export function OverviewView({ data, t, locale, busy, onOpenMonth, onToggleFrozen }) {
  const month = data.month
  const yearly = data.yearly
  const insights = data.insights || {}
  const base = data.base_currency
  const budgets = data.budgets || {}
  const budgetRows = [
    budgets.monthly?.enabled
      ? { key: 'monthly', label: t('settings_monthlyBudget'), row: budgets.monthly }
      : null,
    budgets.yearly?.enabled
      ? { key: 'yearly', label: t('settings_yearlyBudget'), row: budgets.yearly }
      : null,
    ...(budgets.categories || []).map((row) => ({
      key: `category-${row.category}`,
      label: row.category || t('other'),
      row,
    })),
  ].filter(Boolean)
  const priceChanges = insights.price_changes || []
  const slices = (data.categories || [])
    .filter((category) => category.total && category.total.value > 0)
    .map((category) => ({
      label: category.category || t('other'),
      title: `${category.category || t('other')}: ${currencyLine(category.by_currency, locale)}`,
      value: category.total.value,
    }))

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 24 },
    children: [
      jsxs('div', {
        className: 'hs-summary',
        children: [
          jsx(Metric, {
            emphasis: true,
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
          jsx(Metric, {
            icon: icons.CheckCircle2,
            label: t('statPaidAhead'),
            sub: currencyLine(month.paid.by_currency, locale),
            tone: 'var(--ui-green)',
            value: formatMoney(month.paid.total.value, base, locale),
          }),
          jsx(Metric, {
            icon: icons.Clock,
            label: t('statRemaining'),
            sub: currencyLine(month.remaining.by_currency, locale),
            value: formatMoney(month.remaining.total.value, base, locale),
          }),
          jsx(Metric, {
            icon: icons.BarChart3,
            label: t('statYear'),
            sub: `${t('perDay')}: ${formatMoney(insights.per_day, base, locale)} · ${t('perMonth')}: ${formatMoney(insights.per_month, base, locale)}`,
            value: formatMoney(yearly.total.value, base, locale),
          }),
          insights.frozen_count
            ? jsx(Metric, {
                icon: icons.Archive,
                label: t('statFrozen'),
                sub: `${t('perMonth')}: ${formatMoney(insights.frozen_per_month, base, locale)}`,
                tone: 'var(--ui-text-tertiary)',
                value: formatMoney(insights.frozen_per_year, base, locale),
              })
            : null,
        ].filter(Boolean),
      }),
      budgetRows.length
        ? jsx(Section, {
            title: t('settings_budgets'),
            children: jsxs('div', {
              className: 'hs-list',
              children: budgetRows.map(({ key, label, row }) =>
                jsxs(
                  'div',
                  {
                    className: 'hs-stack hs-stack--sm',
                    children: [
                      jsxs('div', {
                        className: 'hs-row',
                        children: [
                          jsx('span', { className: 'hs-row__name', children: label }),
                          jsx('span', {
                            className: 'hs-row__meta hs-num',
                            children: `${formatMoney(row.spent, base, locale)} / ${formatMoney(row.limit, base, locale)}`,
                          }),
                        ],
                      }),
                      jsx(Progress, {
                        labels: { paid: t('paid'), planned: t('planned') },
                        locale,
                        paid: row.spent || 0,
                        total: row.limit || 1,
                      }),
                      jsx('span', {
                        className: `hs-note${row.exceeded ? ' hs-error' : ''}`,
                        children: row.exceeded
                          ? t('budgetExceeded', {
                              amount: formatMoney(Math.abs((row.spent || 0) - row.limit), base, locale),
                            })
                          : t('budgetRemaining', {
                              amount: formatMoney(row.remaining ?? row.limit, base, locale),
                            }),
                      }),
                    ],
                  },
                  key
                )
              ),
            }),
          })
        : null,
      jsxs('div', {
        className: 'hs-columns',
        children: [
          jsxs(Section, {
            hint: t('structureHint'),
            title: t('structure'),
            children: [
              jsx(Donut, {
                center: formatMoney(data.yearly.total.value, base, locale),
                centerHint: t('perYearTotal'),
                emptyLabel: t('emptyHint'),
                locale,
                slices,
              }),
            ],
          }),
          jsxs(Section, {
            aside: jsx('span', { className: 'hs-note', children: t('clickMonth') }),
            hint: t('timelineHint'),
            title: t('timeline'),
            children: [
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
        className: 'hs-columns',
        children: [
          jsxs(Section, {
            hint: t('topHint'),
            title: t('top'),
            children: [
              jsx('div', {
                className: 'hs-list',
                children: (insights.top || []).map((item) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-row',
                      children: [
                        jsx('span', { className: 'hs-row__name', children: item.name }),
                        jsx('span', {
                          className: 'hs-row__meta',
                          children: t(`periods.${item.period || 'monthly'}`),
                        }),
                        jsx('span', {
                          className: 'hs-row__amount',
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
          jsxs(Section, {
            hint: data.horizon ? `${data.horizon.days} ${t('daysShort')}` : '',
            title: t('upcoming'),
            children: [
              jsx('div', {
                className: 'hs-list',
                children: (data.upcoming || []).slice(0, 5).map((entry) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-row',
                      children: [
                        jsx('span', { className: 'hs-row__date', children: entry.next_charge }),
                        jsx('span', { className: 'hs-row__name', children: entry.name }),
                        entry.paid_this_month
                          ? jsx(Badge, { variant: 'success', size: 'xs', children: t('paidBadge') })
                          : null,
                        jsx('span', {
                          className: 'hs-row__meta',
                          children: daysLabel(entry.days_left, t, locale),
                        }),
                        jsx('span', {
                          className: 'hs-row__amount',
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
      jsxs('div', {
        className: 'hs-columns',
        children: [
          jsxs(Section, {
            hint: t('insightsHint'),
            title: t('insights'),
            children: [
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
            ? jsxs(Section, {
                aside: jsx('span', {
                  className: 'hs-note hs-num',
                  children: `${t('perMonth')}: ${formatMoney(data.frozen.yearly.per_month, base, locale)} · ${t('perYear')}: ${formatMoney(data.frozen.yearly.total.value, base, locale)}`,
                }),
                hint: t('frozenHint'),
                title: t('frozenPanel'),
                children: [
                  jsx('div', {
                    className: 'hs-list',
                    children: data.frozen.entries.map((entry) =>
                      jsxs(
                        'div',
                        {
                          className: 'hs-row',
                          children: [
                            jsx('span', { className: 'hs-row__name', children: entry.name }),
                            entry.frozen_since
                              ? jsx('span', {
                                  className: 'hs-row__meta',
                                  children: `${t('frozenSince')} ${entry.frozen_since}`,
                                })
                              : null,
                            jsx('span', {
                              className: 'hs-row__meta hs-num',
                              children: entry.per_year
                                ? formatMoney(entry.per_year, entry.currency, locale)
                                : '—',
                            }),
                            jsx('span', {
                              className: 'hs-row__amount',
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
        ].filter(Boolean),
      }),
      priceChanges.length
        ? jsx(Section, {
            hint: t('priceChangesHint'),
            title: t('priceChangesTitle'),
            children: jsx('div', {
              className: 'hs-list',
              children: priceChanges.slice(0, 8).map((item) =>
                jsxs(
                  'div',
                  {
                    className: 'hs-row',
                    children: [
                      jsx('span', { className: 'hs-row__name', children: item.name }),
                      jsx('span', {
                        className: 'hs-row__meta',
                        children: `${formatMoney(item.previous_amount, item.previous_currency, locale)} → ${formatMoney(item.amount, item.currency, locale)}`,
                      }),
                      jsx('span', {
                        className: 'hs-row__meta',
                        children: item.changed_at ? formatDate(item.changed_at, locale) : '—',
                      }),
                    ],
                  },
                  `${item.id}-${item.changed_at}`
                )
              ),
            }),
          })
        : null,
    ].filter(Boolean),
  })
}
