import { FILTERS, TAB_IDS } from '../const.js'

const TAB_KEYS = {
  overview: 'tabOverview',
  month: 'tabMonth',
  calendar: 'tabCalendar',
  upcoming: 'tabUpcoming',
  year: 'tabYear',
  all: 'tabAll',
}

const FILTER_KEYS = {
  all: 'filterAll',
  recurring: 'filterRecurring',
  oneoff: 'filterOneOff',
  paid: 'filterPaid',
  frozen: 'filterFrozen',
}

export function parseChipAttrs(raw) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const label = typeof input.label === 'string' ? input.label.trim().slice(0, 80) : ''
  const view =
    typeof input.view === 'string' && TAB_IDS.includes(input.view.trim()) ? input.view.trim() : null
  const filter =
    typeof input.filter === 'string' && FILTERS.includes(input.filter.trim()) ? input.filter.trim() : null
  return { label, view, filter }
}

export function chipText(attrs, t) {
  const parsed = attrs && typeof attrs === 'object' ? attrs : parseChipAttrs({})
  if (parsed.label) return parsed.label
  if (parsed.view && TAB_KEYS[parsed.view]) return t(TAB_KEYS[parsed.view])
  if (parsed.filter && FILTER_KEYS[parsed.filter]) return t(FILTER_KEYS[parsed.filter])
  return t('openPage')
}
