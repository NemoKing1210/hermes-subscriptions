import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createStaticEngine } from '@nemoking/hermes-plugin-preview'
import backend from '../../preview/static-backend.js'

const dataset = JSON.parse(readFileSync(new URL('../../preview/scenarios.json', import.meta.url), 'utf8'))
const SCENARIOS = Object.keys(dataset.scenarios)

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  }
}

const NOW = new Date(2026, 11, 15, 12, 0, 0)

function makeBackend(overrides = {}) {
  const storage = overrides.storage !== undefined ? overrides.storage : memoryStorage()
  const download = overrides.download || (() => {})
  return createStaticEngine({
    backend,
    config: {
      storageKey: 'preview-test',
      apiBase: '/api/plugins/hermes-subscriptions',
      ...(overrides.config || {}),
    },
    dataset,
    scenarios: SCENARIOS,
    storage,
    download,
    now: overrides.now || (() => new Date(NOW.getTime())),
  })
}

test('scenarios dataset declares the four preview scenarios', () => {
  assert.deepEqual(SCENARIOS, ['demo', 'frozen', 'calendar', 'empty'])
  assert.equal(dataset.scenarios.demo.label, 'Demo data')
  assert.equal(
    dataset.scenarios.demo.description,
    '11 subscriptions across periods, currencies and categories'
  )
  assert.equal(dataset.scenarios.frozen.label, 'Frozen & warnings')
  assert.equal(
    dataset.scenarios.frozen.description,
    'Frozen entries, missing amounts and an incomplete conversion'
  )
  assert.equal(dataset.scenarios.calendar.label, 'Calendar conflicts & import')
  assert.equal(
    dataset.scenarios.calendar.description,
    'Connected calendar with import review and open conflicts'
  )
  assert.equal(dataset.scenarios.empty.label, 'Empty / onboarding')
  assert.equal(dataset.scenarios.empty.description, 'No subscriptions or credentials — exercise the wizard')
  assert.equal(dataset.scenarios.demo.subscriptions.length, 11)
  assert.equal(dataset.scenarios.frozen.subscriptions.length, 7)
  assert.equal(dataset.scenarios.calendar.extends, 'demo')
  assert.equal(dataset.scenarios.calendar.google.conflicts.length, 2)
  assert.equal(dataset.scenarios.calendar.google.import_items.length, 3)
  assert.equal(dataset.scenarios.empty.subscriptions.length, 0)
})

test('static backend seeds the demo scenario with a full overview', async () => {
  const api = makeBackend()
  assert.deepEqual(await api.state(), { scenario: 'demo' })

  const health = await api.request('/health')
  assert.equal(health.version, '1.2.5')
  assert.equal(health.subscriptions, 11)
  assert.equal(health.frozen, 1)
  assert.equal(health.connected, true)
  assert.equal(health.conflicts, 0)

  const overview = await api.request('/overview?days=30&months=12')
  assert.equal(overview.today, '2026-12-15')
  assert.equal(overview.base_currency, 'USD')
  assert.equal(overview.entries.length, 11)
  assert.equal(overview.timeline.length, 12)
  assert.equal(overview.history.length, 12)
  assert.equal(overview.month.year, 2026)
  assert.equal(overview.month.month, 12)
  assert.ok(overview.month.charges.length > 0)
  assert.ok(overview.categories.length > 0)
  assert.deepEqual(overview.warnings, [])
  assert.equal(overview.rates.base, 'USD')
  assert.ok(overview.rates.rates.EUR > 0)
  assert.equal(overview.integration.connected, true)

  const list = await api.request('/subscriptions')
  assert.equal(list.items.length, 11)
})

test('static backend supports subscription, paid, freeze and config mutations', async () => {
  const api = makeBackend()

  const created = await api.request('/subscriptions', {
    method: 'POST',
    body: { name: 'Test Sub', amount: 5, currency: 'USD', period: 'monthly', day: 20 },
  })
  assert.equal(created.ok, true)
  assert.equal(created.entry.name, 'Test Sub')
  const id = created.entry.id

  await api.request(`/subscriptions/${id}/freeze`, {
    method: 'POST',
    body: { frozen: true, note: 'Paused' },
  })
  let item = (await api.request('/subscriptions')).items.find((entry) => entry.id === id)
  assert.equal(item.frozen, true)
  assert.equal(item.frozen_note, 'Paused')

  await api.request('/paid', { method: 'POST', body: { id, month: '2026-12', paid: true } })
  item = (await api.request('/subscriptions')).items.find((entry) => entry.id === id)
  assert.ok(item.paid_months.includes('2026-12'))

  const bulk = await api.request('/paid/bulk', {
    method: 'POST',
    body: { month: '2026-12', paid: true },
  })
  assert.ok(bulk.touched.includes(id))

  await api.request('/subscriptions/' + id + '?confirm=true', { method: 'DELETE' })
  const afterDelete = await api.request('/subscriptions')
  assert.equal(
    afterDelete.items.some((entry) => entry.id === id),
    false
  )

  await api.request('/config', { method: 'PUT', body: { patch: { general: { baseCurrency: 'EUR' } } } })
  const eurOverview = await api.request('/overview')
  assert.equal(eurOverview.base_currency, 'EUR')
  assert.equal(eurOverview.rates.base, 'EUR')

  await api.request('/config', { method: 'PUT', body: { patch: { general: { convert: false } } } })
  const rawOverview = await api.request('/overview')
  assert.equal(rawOverview.convert, false)
  assert.equal(rawOverview.month.total.value, null)

  await api.request('/config', {
    method: 'PUT',
    body: { patch: { general: { baseCurrency: 'auto', convert: true } } },
  })
  await api.request('/client-locale', { method: 'POST', body: { locale: 'ru' } })
  const rubOverview = await api.request('/overview')
  assert.equal(rubOverview.base_currency, 'RUB')

  const diagnostics = await api.request('/diagnostics')
  assert.equal(diagnostics.version, '1.2.5')
  assert.ok(diagnostics.paths.subscriptions.includes('subscriptions.json'))
})

test('static backend scenarios match the dev sandbox seeds', async () => {
  const api = makeBackend()

  await api.reset('frozen')
  const frozen = await api.request('/overview')
  assert.ok(frozen.warnings.some((warning) => warning.code === 'missing_amount'))
  assert.ok(frozen.month.total.missing.includes('JPY'))

  await api.reset('empty')
  const empty = await api.request('/overview')
  assert.equal(empty.entries.length, 0)
  const emptyGoogle = await api.request('/integrations/google')
  assert.equal(emptyGoogle.connected, false)
  assert.equal(emptyGoogle.state, 'not_configured')

  await api.reset('calendar')
  const google = await api.request('/integrations/google')
  assert.equal(google.connected, true)
  assert.equal(google.conflicts_count, 2)
  assert.equal(google.needs_import_review, true)

  const previewDefault = await api.request('/integrations/google/import/preview', {
    method: 'POST',
    body: {},
  })
  assert.equal(previewDefault.total, 2)
  const previewAll = await api.request('/integrations/google/import/preview', {
    method: 'POST',
    body: { includeUnmarked: true },
  })
  assert.equal(previewAll.total, 3)

  const conflicts = await api.request('/integrations/google/conflicts')
  assert.equal(conflicts.items.length, 2)
  await assert.rejects(
    api.request('/integrations/google/conflicts/conflict-amount-note/resolve', {
      method: 'POST',
      body: { version: 99, choices: { amount: 'local' } },
    }),
    (error) => error.code === 'conflict_stale'
  )
  await api.request('/integrations/google/conflicts/conflict-amount-note/resolve', {
    method: 'POST',
    body: { version: 1, choices: { amount: 'local', note: 'remote' } },
  })
  const remaining = await api.request('/integrations/google/conflicts')
  assert.equal(remaining.items.length, 1)
  const netflix = (await api.request('/subscriptions')).items.find((item) => item.id === 'sub-netflix')
  assert.equal(netflix.amount, 17.99)
  assert.equal(netflix.note, 'Family plan')
})

test('static backend simulates Google auth, sync and disconnect', async () => {
  const api = makeBackend()
  await api.reset('empty')

  await assert.rejects(
    api.request('/integrations/google/auth/start', { method: 'POST', body: {} }),
    (error) => error.code === 'google_no_client'
  )

  const client = await api.request('/integrations/google/client', {
    method: 'POST',
    body: { json: '{"installed":{"client_id":"demo-client"}}' },
  })
  assert.equal(client.auth.has_client, true)
  assert.equal(client.state, 'needs_auth')

  const started = await api.request('/integrations/google/auth/start', { method: 'POST', body: {} })
  assert.match(started.url, /accounts\.google\.com/)
  assert.equal((await api.request('/integrations/google/auth/status')).state, 'pending')

  const done = await api.request('/integrations/google/auth/code', {
    method: 'POST',
    body: { code: 'demo-code' },
  })
  assert.equal(done.state, 'done')
  assert.equal((await api.request('/integrations/google')).connected, true)

  const sync = await api.request('/integrations/google/sync', { method: 'POST', body: {} })
  assert.equal(sync.running, true)
  assert.equal(sync.phase, 'auth')
  await api.request('/integrations/google/sync/cancel', { method: 'POST', body: {} })
  const cancelled = await api.request('/integrations/google/sync/status')
  assert.equal(cancelled.cancel_requested, true)

  const disconnected = await api.request('/integrations/google/disconnect', { method: 'POST', body: {} })
  assert.equal(disconnected.disconnected, true)
  assert.equal((await api.request('/integrations/google')).connected, false)
})

test('static backend completes simulated Google auth and sync over time', async () => {
  let current = new Date(2026, 11, 15, 12, 0, 0)
  const api = makeBackend({ now: () => new Date(current.getTime()) })
  await api.reset('empty')
  await api.request('/integrations/google/client', {
    method: 'POST',
    body: { json: '{"installed":{"client_id":"demo-client"}}' },
  })
  await api.request('/integrations/google/auth/start', { method: 'POST', body: {} })
  assert.equal((await api.request('/integrations/google/auth/status')).state, 'pending')
  current = new Date(2026, 11, 15, 12, 0, 3)
  assert.equal((await api.request('/integrations/google/auth/status')).state, 'ready')
  assert.equal((await api.request('/integrations/google')).connected, true)

  await api.request('/integrations/google/sync', { method: 'POST', body: {} })
  current = new Date(2026, 11, 15, 12, 0, 10)
  const finished = await api.request('/integrations/google/sync/status')
  assert.equal(finished.running, false)
  assert.equal(finished.phase, 'done')
  assert.equal(finished.error, null)
})

test('static backend persists state and supports export', async () => {
  const storage = memoryStorage()
  const first = makeBackend({ storage })
  await first.request('/subscriptions', {
    method: 'POST',
    body: { id: 'sub-persist', name: 'Persisted', amount: 7, currency: 'USD', period: 'monthly', day: 3 },
  })

  const second = makeBackend({ storage })
  assert.equal(
    (await second.request('/subscriptions')).items.some((item) => item.id === 'sub-persist'),
    true
  )
  await second.reset('frozen')
  const third = makeBackend({ storage })
  assert.deepEqual(await third.state(), { scenario: 'frozen' })

  const downloads = []
  const exporter = makeBackend({ storage, download: (payload) => downloads.push(payload) })
  await exporter.reset('demo')
  const jsonResult = await exporter.request('/export?format=json')
  assert.equal(jsonResult, null)
  assert.equal(downloads.length, 1)
  assert.equal(downloads[0].contentType, 'application/json')
  const parsed = JSON.parse(downloads[0].content)
  assert.equal(parsed.subscriptions.length, 11)
  assert.match(downloads[0].filename, /^subscriptions-\d{4}-\d{2}-\d{2}\.json$/)

  await exporter.request('/export?format=csv')
  assert.equal(downloads.length, 2)
  assert.match(downloads[1].content, /^id,name,amount,currency/)
  assert.match(downloads[1].contentType, /^text\/csv/)
  assert.match(downloads[1].filename, /\.csv$/)

  await exporter.request('/export')
  assert.equal(downloads.length, 3)
  assert.match(downloads[2].filename, /\.json$/)
})

test('static backend reports structured errors', async () => {
  const api = makeBackend()
  await assert.rejects(
    api.request('/subscriptions/sub-missing?confirm=true', { method: 'DELETE' }),
    (error) => error.code === 'subscription_not_found' && error.status === 404
  )
  await assert.rejects(
    api.request('/subscriptions/sub-netflix', { method: 'DELETE' }),
    (error) => error.code === 'bad_request'
  )
  await assert.rejects(
    api.request('/does-not-exist'),
    (error) => error.code === 'not_found' && error.status === 404
  )
  await assert.rejects(
    api.request('/export?format=pdf'),
    (error) => error.code === 'bad_request' && error.status === 400 && error.params.field === 'format'
  )
  await assert.rejects(
    api.request('/config', { method: 'PUT', body: {} }),
    (error) => error.code === 'bad_request'
  )
})
