export const ID = 'hermes-subscriptions'
export const PAGE_PATH = '/subscriptions'
export const BASE_URL = ''
export const EXPORT_BASE_URL = '/api/plugins/hermes-subscriptions'

export const TABS = [
  { id: 'overview', labelKey: 'tabOverview', icon: 'BarChart3' },
  { id: 'month', labelKey: 'tabMonth', icon: 'Clock' },
  { id: 'calendar', labelKey: 'tabCalendar', icon: 'Calendar' },
  { id: 'upcoming', labelKey: 'tabUpcoming', icon: 'Send' },
  { id: 'year', labelKey: 'tabYear', icon: 'CreditCard' },
  { id: 'all', labelKey: 'tabAll', icon: 'Layers3' },
]
export const TAB_IDS = TABS.map((tab) => tab.id)

export const FILTERS = ['all', 'recurring', 'oneoff', 'paid', 'frozen']
export const SORTS = ['date', 'year', 'amount', 'name']
export const PERIODS = ['monthly', 'quarterly', 'yearly', 'weekly', 'once']
export const HORIZONS = [14, 30, 60, 90, 180, 365]
export const CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'RUB',
  'UAH',
  'JPY',
  'CNY',
  'KRW',
  'TRY',
  'SAR',
  'CHF',
  'CAD',
  'AUD',
  'BRL',
  'INR',
  'PLN',
]

export const PALETTE = [
  'var(--ui-accent)',
  'var(--ui-blue)',
  'var(--ui-green)',
  'var(--ui-orange)',
  'var(--ui-purple)',
  'var(--ui-cyan)',
  'var(--ui-yellow)',
  'var(--ui-red)',
]
