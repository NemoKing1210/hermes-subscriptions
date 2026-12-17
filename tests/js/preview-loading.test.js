import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ID } from '../../desktop/src/const.js'
import {
  LOADING_CONTROL_ID,
  LOADING_CONTROLS,
  LOADING_STATES,
  LOADING_TARGETS,
  dialogForTarget,
  queryKeyForTarget,
  shouldHoldRequest,
} from '../../preview/loading.js'

test('loading control offers off and the four skeleton targets', () => {
  assert.equal(LOADING_CONTROL_ID, 'loading')
  assert.deepEqual(LOADING_TARGETS, ['none', 'app', 'settings', 'conflicts', 'import'])
  assert.equal(LOADING_CONTROLS.length, 1)
  const [control] = LOADING_CONTROLS
  assert.equal(control.id, 'loading')
  assert.equal(control.type, 'select')
  assert.equal(control.defaultValue, 'none')
  assert.match(control.description, /pending/i)
  assert.equal(typeof control.visibleWhen, 'function')
  assert.equal(control.visibleWhen({}, {}), false)
  assert.deepEqual(
    control.options.map((option) => option.value),
    LOADING_TARGETS
  )
})

test('loading states preset control values, route and scenario', () => {
  const byId = Object.fromEntries(LOADING_STATES.map((state) => [state.id, state]))
  assert.deepEqual(Object.keys(byId).sort(), [
    'loading-app',
    'loading-conflicts',
    'loading-import',
    'loading-settings',
  ])
  assert.deepEqual(byId['loading-app'].controls, { loading: 'app' })
  assert.equal(byId['loading-app'].route.view, 'page')
  assert.deepEqual(byId['loading-settings'].controls, { loading: 'settings' })
  assert.equal(byId['loading-settings'].route.view, 'settings')
  assert.equal(byId['loading-conflicts'].controls.loading, 'conflicts')
  assert.equal(byId['loading-conflicts'].scenario, 'calendar')
  assert.equal(byId['loading-import'].controls.loading, 'import')
  assert.equal(byId['loading-import'].scenario, 'calendar')
})

test('shouldHoldRequest holds only the request matching the selected target', () => {
  assert.equal(shouldHoldRequest('app', '/overview?days=30&months=12&history=12'), true)
  assert.equal(shouldHoldRequest('app', '/overview'), true)
  assert.equal(shouldHoldRequest('app', '/config'), false)
  assert.equal(shouldHoldRequest('settings', '/config'), true)
  assert.equal(shouldHoldRequest('conflicts', '/integrations/google/conflicts'), true)
  assert.equal(shouldHoldRequest('import', '/integrations/google/import/preview'), true)
  assert.equal(shouldHoldRequest('import', '/integrations/google/import/apply'), false)
  assert.equal(shouldHoldRequest('none', '/overview'), false)
  assert.equal(shouldHoldRequest('bogus', '/overview'), false)
  assert.equal(shouldHoldRequest(null, '/overview'), false)
})

test('queryKeyForTarget and dialogForTarget map skeleton targets', () => {
  assert.deepEqual(queryKeyForTarget('app'), [ID, 'overview'])
  assert.deepEqual(queryKeyForTarget('settings'), [ID, 'config'])
  assert.deepEqual(queryKeyForTarget('conflicts'), [ID, 'conflicts'])
  assert.deepEqual(queryKeyForTarget('import'), [ID, 'import'])
  assert.equal(queryKeyForTarget('none'), null)
  assert.equal(queryKeyForTarget('bogus'), null)
  assert.equal(dialogForTarget('conflicts'), 'conflicts')
  assert.equal(dialogForTarget('import'), 'import')
  assert.equal(dialogForTarget('app'), 'close')
  assert.equal(dialogForTarget('settings'), 'close')
  assert.equal(dialogForTarget('none'), null)
})
