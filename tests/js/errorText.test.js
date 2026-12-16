import { test } from 'node:test'
import assert from 'node:assert/strict'
import { errorText, makeT } from '../../desktop/src/lib/ui.js'

const t = makeT(() => '')

test('errorText localizes codes with params', () => {
  assert.equal(
    errorText(t, { code: 'subscription_not_found', params: { query: 'Stream' } }),
    'No subscription matches “Stream”.'
  )
  assert.equal(
    errorText(t, { code: 'subscription_exists', params: { name: 'Netflix' } }),
    'Subscription “Netflix” already exists.'
  )
  assert.equal(
    errorText(t, { code: 'invalid_time', params: { value: '25:00' } }),
    'Time “25:00” is invalid. Use HH:MM between 00:00 and 23:59.'
  )
})

test('errorText translates field names for validation errors', () => {
  assert.equal(
    errorText(t, { code: 'validation_error', params: { field: 'name' } }),
    'Check the “Name” field.'
  )
  assert.equal(
    errorText(t, { code: 'bad_request', params: { field: 'amount' } }),
    'Check the “Amount” field.'
  )
  assert.equal(
    errorText(t, { code: 'validation_error', params: { field: 'unknown_field' } }),
    'Check the “unknown_field” field.'
  )
})

test('errorText appends backend reasons and parses JSON error messages', () => {
  assert.equal(
    errorText(t, { code: 'telegram_failed', params: { reason: 'missing cron' } }),
    'Could not send or schedule Telegram notifications. (missing cron)'
  )
  const parsed = errorText(
    t,
    'Error: 409: {"code":"conflict_stale","params":{"version":2},"detail":"Conflict changed"}'
  )
  assert.equal(parsed, 'The conflict changed since it was loaded. Review the updated values.')
})

test('errorText falls back to detail and raw messages', () => {
  assert.equal(
    errorText(t, { code: 'not_in_catalog', params: {}, detail: 'Raw backend detail' }),
    'Raw backend detail'
  )
  assert.equal(errorText(t, new Error('network down')), 'network down')
  assert.equal(errorText(t, null), 'Something went wrong.')
})
