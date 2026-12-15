import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMonthCells,
  chargesByDate,
  defaultSelectedDate,
  weekStartFor,
  weekdayLabels,
} from '../../desktop/src/lib/calendar.js'

test('weekStartFor follows locale week info with Monday fallback', () => {
  assert.equal(weekStartFor('en-US'), 0)
  assert.equal(weekStartFor('ru'), 1)
  assert.equal(weekStartFor('en-GB'), 1)
  assert.equal(weekStartFor('not-a-locale'), 1)
})

test('weekdayLabels returns seven short names in display order', () => {
  const ru = weekdayLabels('ru', 1)
  assert.equal(ru.length, 7)
  assert.match(ru[0], /^пн/i)
  assert.match(ru[6], /^вс/i)
  const en = weekdayLabels('en-US', 0)
  assert.equal(en.length, 7)
  assert.match(en[0], /^sun/i)
  assert.match(en[6], /^sat/i)
})

test('buildMonthCells pads leading blanks and handles month lengths', () => {
  const feb2024 = buildMonthCells(2024, 2, 1)
  assert.equal(feb2024.filter(Boolean).length, 29)
  assert.equal(feb2024[0], null)
  assert.deepEqual(feb2024[3], { day: 1, date: '2024-02-01' })
  assert.deepEqual(feb2024.filter(Boolean).at(-1), { day: 29, date: '2024-02-29' })
  assert.equal(feb2024.length % 7, 0)

  const feb2025 = buildMonthCells(2025, 2, 1)
  assert.equal(feb2025.filter(Boolean).length, 28)

  const mar2026 = buildMonthCells(2026, 3, 1)
  assert.equal(mar2026.filter(Boolean).length, 31)
  assert.equal(mar2026.length % 7, 0)
  assert.deepEqual(mar2026.filter(Boolean).at(-1), { day: 31, date: '2026-03-31' })
})

test('buildMonthCells supports Sunday-first weeks', () => {
  const cells = buildMonthCells(2026, 3, 0)
  assert.equal(cells.length % 7, 0)
  assert.equal(cells.filter(Boolean).length, 31)
  assert.equal(cells[0].date, '2026-03-01')
  assert.equal(cells[0].day, 1)
})

test('chargesByDate groups charges by ISO date', () => {
  const map = chargesByDate([
    { id: 'a', date: '2026-12-05' },
    { id: 'b', date: '2026-12-05' },
    { id: 'c', date: '2026-12-10' },
  ])
  assert.equal(map.get('2026-12-05').length, 2)
  assert.equal(map.get('2026-12-10').length, 1)
  assert.equal(map.has('2026-12-11'), false)
})

test('defaultSelectedDate selects today only in the current month', () => {
  assert.equal(
    defaultSelectedDate({ is_current: true, year: 2026, month: 12 }, '2026-12-15'),
    '2026-12-15'
  )
  assert.equal(
    defaultSelectedDate({ is_current: false, year: 2027, month: 1 }, '2026-12-15'),
    null
  )
})
