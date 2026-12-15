import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { Donut } from '../../desktop/src/components/charts/Donut.js'
import { MonthBars } from '../../desktop/src/components/charts/MonthBars.js'
import { Panel, Progress, SectionTitle, StatCard } from '../../desktop/src/components/ui.js'

test('Donut renders slices and legend, and handles empty data', () => {
  const html = renderToStaticMarkup(
    createElement(Donut, {
      slices: [
        { label: 'Software', value: 100, title: 'Software: 100 USD' },
        { label: 'Fun', value: 50 },
      ],
      center: '150 USD',
      centerHint: 'per year',
    })
  )
  assert.match(html, /<svg/)
  assert.match(html, /Software/)
  assert.match(html, /Fun/)
  assert.match(html, /150 USD/)
  assert.match(html, /per year/)
  const empty = renderToStaticMarkup(
    createElement(Donut, { slices: [], center: '0', centerHint: 'year', emptyLabel: 'Nothing yet' })
  )
  assert.match(empty, /Nothing yet/)
  assert.doesNotMatch(empty, /<svg/)
})

test('MonthBars renders paid/planned bars and handles empty timeline', () => {
  const timeline = [
    {
      label: '12.2026',
      year: 2026,
      month: 12,
      is_current: true,
      rub: { value: 100 },
      paid_rub: { value: 40 },
      by_currency: { USD: 50 },
    },
    {
      label: '01.2027',
      year: 2027,
      month: 1,
      is_current: false,
      rub: { value: 50 },
      paid_rub: { value: 0 },
      by_currency: { USD: 25 },
    },
  ]
  const html = renderToStaticMarkup(
    createElement(MonthBars, {
      timeline,
      labels: { paid: 'Paid', planned: 'Planned' },
      locale: 'en',
      onPick: () => {},
      selected: '12.2026',
    })
  )
  assert.match(html, /Paid/)
  assert.match(html, /Planned/)
  assert.match(html, /aria-label|title=/)
  assert.match(html, /40%/)
  const empty = renderToStaticMarkup(
    createElement(MonthBars, { timeline: [], labels: { paid: 'Paid', planned: 'Planned' }, locale: 'en' })
  )
  assert.match(empty, /Paid/)
})

test('UI primitives render content with theme tokens', () => {
  const html = renderToStaticMarkup(
    createElement(
      Panel,
      null,
      createElement(SectionTitle, { title: 'Totals', hint: 'this month' }),
      createElement(StatCard, {
        label: 'Month',
        value: '100 USD',
        sub: '2 charges',
        extra: createElement(Progress, {
          paid: 50,
          total: 100,
          labels: { paid: 'Paid', planned: 'Planned' },
        }),
      })
    )
  )
  assert.match(html, /Totals/)
  assert.match(html, /this month/)
  assert.match(html, /100 USD/)
  assert.match(html, /2 charges/)
  assert.match(html, /50%/)
})
