import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useValue,
} from '@hermes/plugin-sdk'
import { useEffect, useMemo, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { ChargeRow } from '../components/rows/ChargeRow.js'
import { Section } from '../components/ui.js'
import { formatCompactMoney, formatDate, formatMoney, monthLabel } from '../format.js'
import {
  buildMonthCells,
  chargesByDate,
  defaultSelectedDate,
  weekStartFor,
  weekdayLabels,
} from '../lib/calendar.js'
import { $month } from '../state.js'

export function CalendarView({ data, t, locale, busy, onTogglePaid, onMonthPaid, onEdit }) {
  const timeline = data.timeline || []
  const selected = useValue($month) || (timeline[0] && timeline[0].label)
  const month = timeline.find((item) => item.label === selected) || timeline[0]
  const base = data.base_currency

  const [selectedDate, setSelectedDate] = useState(() => defaultSelectedDate(month, data.today))
  useEffect(() => {
    setSelectedDate(defaultSelectedDate(month, data.today))
  }, [month && month.label, month && month.is_current, data.today])

  const weekStart = useMemo(() => weekStartFor(locale), [locale])
  const labels = useMemo(() => weekdayLabels(locale, weekStart), [locale, weekStart])
  const cells = useMemo(
    () => (month ? buildMonthCells(month.year, month.month, weekStart) : []),
    [month && month.year, month && month.month, weekStart]
  )
  const byDate = useMemo(() => chargesByDate(month ? month.charges : []), [month && month.charges])
  const entryById = useMemo(
    () => new Map((data.entries || []).map((entry) => [entry.id, entry])),
    [data.entries]
  )
  if (!month) return null
  const allPaid = month.charges.length > 0 && month.charges.every((charge) => charge.paid)
  const dayCharges = selectedDate ? byDate.get(selectedDate) || [] : []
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
                children: timeline.map((item) =>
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
          jsxs('span', {
            className: 'hs-toolbar__meta hs-note',
            children: [
              jsx('span', {
                children: `${t('totalShort')}: ${formatMoney(month.total.value, base, locale)}`,
              }),
              month.paid_total.value
                ? jsx('span', {
                    children: ` · ${t('paid')}: ${formatMoney(month.paid_total.value, base, locale)}`,
                  })
                : null,
            ].filter(Boolean),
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
          jsxs('div', {
            className: 'hs-calendar',
            children: [
              jsx('div', {
                className: 'hs-calendar__weekdays',
                children: labels.map((label, index) =>
                  jsx('span', { className: 'hs-calendar__weekday', children: label }, `${label}-${index}`)
                ),
              }),
              jsx('div', {
                className: 'hs-calendar__grid',
                role: 'grid',
                children: cells.map((cell, index) => {
                  if (!cell) {
                    return jsx(
                      'div',
                      { className: 'hs-calendar__cell hs-calendar__cell--blank', role: 'gridcell' },
                      `blank-${index}`
                    )
                  }
                  const dayCharges = byDate.get(cell.date) || []
                  const isSelected = selectedDate === cell.date
                  const isToday = cell.date === data.today
                  return jsxs(
                    'div',
                    {
                      className: `hs-calendar__cell${isSelected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}`,
                      role: 'gridcell',
                      children: [
                        jsx('button', {
                          'aria-label': formatDate(cell.date, locale),
                          'aria-pressed': isSelected,
                          className: 'hs-calendar__day',
                          onClick: () => setSelectedDate(cell.date),
                          type: 'button',
                          children: cell.day,
                        }),
                        jsx('div', {
                          className: 'hs-calendar__events',
                          children: dayCharges.map((charge) =>
                            jsxs(
                              'button',
                              {
                                'aria-label': `${charge.name}: ${formatMoney(charge.amount, charge.currency, locale)}`,
                                className: `hs-calendar__event${charge.paid ? ' hs-calendar__event--paid' : ''}${charge.passed && !charge.paid ? ' hs-calendar__event--passed' : ''}`,
                                onClick: () => setSelectedDate(cell.date),
                                type: 'button',
                                children: [
                                  jsx('span', {
                                    className: 'hs-calendar__event-name',
                                    children: charge.name,
                                  }),
                                  jsx('span', {
                                    className:
                                      'hs-calendar__event-amount hs-calendar__event-amount--full hs-num',
                                    children: formatMoney(charge.amount, charge.currency, locale),
                                  }),
                                  jsx('span', {
                                    'aria-hidden': 'true',
                                    className:
                                      'hs-calendar__event-amount hs-calendar__event-amount--compact hs-num',
                                    children: formatCompactMoney(charge.amount, charge.currency, locale),
                                  }),
                                ],
                              },
                              `${charge.id || charge.name}-${charge.date}`
                            )
                          ),
                        }),
                      ].filter(Boolean),
                    },
                    cell.date
                  )
                }),
              }),
            ],
          }),
          (month.charges || []).length === 0
            ? jsx('div', { className: 'hs-note', children: t('emptyMonthHint') })
            : null,
          selectedDate && dayCharges.length
            ? jsxs('div', {
                className: 'hs-calendar__detail',
                children: [
                  jsx('h3', {
                    className: 'hs-calendar__detail-title',
                    children: formatDate(selectedDate, locale, {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    }),
                  }),
                  jsx('div', {
                    className: 'hs-list',
                    children: dayCharges.map((charge) =>
                      jsx(
                        ChargeRow,
                        { busy, charge, locale, onEdit: editCharge, onTogglePaid, t },
                        `${charge.id || charge.name}-${charge.date}`
                      )
                    ),
                  }),
                ],
              })
            : null,
        ].filter(Boolean),
      }),
    ],
  })
}
