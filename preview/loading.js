import { ID } from '../desktop/src/const.js'

export const LOADING_CONTROL_ID = 'loading'
export const LOADING_TARGETS = ['none', 'app', 'settings', 'conflicts', 'import']

const HOLD_PATHS = {
  app: '/overview',
  settings: '/config',
  conflicts: '/integrations/google/conflicts',
  import: '/integrations/google/import/preview',
}

const QUERY_KEYS = {
  app: [ID, 'overview'],
  settings: [ID, 'config'],
  conflicts: [ID, 'conflicts'],
  import: [ID, 'import'],
}

export const LOADING_CONTROLS = [
  {
    id: LOADING_CONTROL_ID,
    type: 'select',
    label: 'Loading target',
    description: 'Keeps the selected request pending to inspect its loading skeleton',
    group: 'Loading states',
    visibleWhen: () => false,
    defaultValue: 'none',
    options: [
      { value: 'none', label: 'Off' },
      { value: 'app', label: 'App screen' },
      { value: 'settings', label: 'Settings screen' },
      { value: 'conflicts', label: 'Conflicts dialog' },
      { value: 'import', label: 'Import dialog' },
    ],
  },
]

export const LOADING_STATES = [
  {
    id: 'loading-app',
    label: 'App skeleton',
    description: 'Overview request stays pending on the subscriptions page',
    controls: { loading: 'app' },
    route: { view: 'page', section: 'general' },
  },
  {
    id: 'loading-settings',
    label: 'Settings skeleton',
    description: 'Config request stays pending in Settings',
    controls: { loading: 'settings' },
    route: { view: 'settings', section: 'general' },
  },
  {
    id: 'loading-conflicts',
    label: 'Conflicts skeleton',
    description: 'Calendar scenario with the conflicts dialog pending',
    controls: { loading: 'conflicts' },
    route: { view: 'page', section: 'general' },
    scenario: 'calendar',
  },
  {
    id: 'loading-import',
    label: 'Import skeleton',
    description: 'Calendar scenario with the import dialog pending',
    controls: { loading: 'import' },
    route: { view: 'page', section: 'general' },
    scenario: 'calendar',
  },
]

export function shouldHoldRequest(target, requestPath) {
  const expected = HOLD_PATHS[target]
  if (!expected) return false
  const path = String(requestPath || '').split('?')[0]
  return path === expected
}

export function queryKeyForTarget(target) {
  return QUERY_KEYS[target] ? [...QUERY_KEYS[target]] : null
}

export function dialogForTarget(target) {
  if (target === 'conflicts') return 'conflicts'
  if (target === 'import') return 'import'
  if (target === 'app' || target === 'settings') return 'close'
  return null
}
