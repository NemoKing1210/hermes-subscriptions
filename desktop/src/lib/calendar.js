export function weekStartFor(locale) {
  try {
    const tag = String(locale || 'en')
    if (!Intl.DateTimeFormat.supportedLocalesOf([tag]).length) return 1
    const resolved = new Intl.Locale(tag)
    const info = typeof resolved.getWeekInfo === 'function' ? resolved.getWeekInfo() : resolved.weekInfo
    const firstDay = info && Number(info.firstDay)
    if (Number.isInteger(firstDay) && firstDay >= 1 && firstDay <= 7) {
      return firstDay === 7 ? 0 : firstDay
    }
  } catch {
    // invalid locale or unsupported week info -> Monday
  }
  return 1
}

export function weekdayLabels(locale, weekStart) {
  const start = Number.isInteger(weekStart) ? weekStart : 1
  const formatter = (() => {
    try {
      return new Intl.DateTimeFormat(locale || 'en', { weekday: 'short' })
    } catch {
      return new Intl.DateTimeFormat('en', { weekday: 'short' })
    }
  })()
  const labels = []
  // 2024-01-07 is a Sunday, so adding the JS day index lands on that weekday.
  for (let index = 0; index < 7; index += 1) {
    const day = (start + index) % 7
    labels.push(formatter.format(new Date(2024, 0, 7 + day)))
  }
  return labels
}

function isoDate(year, month, day) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function buildMonthCells(year, month, weekStart) {
  const firstDay = new Date(year, month - 1, 1).getDay()
  const start = Number.isInteger(weekStart) ? weekStart : 1
  const offset = (firstDay - start + 7) % 7
  const daysInMonth = new Date(year, month, 0).getDate()
  const cells = new Array(offset).fill(null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, date: isoDate(year, month, day) })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function chargesByDate(charges) {
  const map = new Map()
  for (const charge of charges || []) {
    const date = charge && charge.date
    if (!date) continue
    if (!map.has(date)) map.set(date, [])
    map.get(date).push(charge)
  }
  return map
}

export function defaultSelectedDate(month, today) {
  if (!month || !month.is_current) return null
  return typeof today === 'string' && today ? today : null
}
