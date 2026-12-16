import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { FALLBACK } from '../../desktop/src/lib/ui.js'

const read = (path) => readFileSync(new URL(`../../desktop/src/${path}`, import.meta.url), 'utf8')

test('API client exposes telegram notification endpoints', () => {
  const api = read('api.js')
  assert.match(api, /telegramStatus:\s*\(\)\s*=>\s*get\('\/integrations\/telegram'\)/)
  assert.match(api, /saveTelegram:\s*\(body\)\s*=>\s*post\('\/integrations\/telegram', body\)/)
  assert.match(api, /sendTelegramTest:\s*\(\)\s*=>\s*post\('\/integrations\/telegram\/test'\)/)
})

test('settings registers a notifications section', () => {
  const options = read('lib/options.js')
  assert.match(options, /SETTINGS_SECTIONS = \[[^\]]*'notifications'/)
  const page = read('pages/SettingsPage.js')
  assert.match(page, /NotificationsSection/)
  assert.match(page, /notifications:\s*'settings_notifications'/)
  const section = read('pages/settings/NotificationsSection.js')
  for (const token of [
    'telegramStatus',
    'saveTelegram',
    'sendTelegramTest',
    'ToggleRow',
    'telegram_enabled',
    'telegram_time',
    'telegram_target',
    'telegram_sendTest',
    'telegram_lastRun',
    'telegram_unavailableHint',
  ]) {
    assert.ok(section.includes(token), token)
  }
  assert.match(section, /type:\s*'time'/)
})

test('notification fallback strings include the new telegram keys', () => {
  for (const key of [
    'settings_notifications',
    'telegram_title',
    'telegram_enabled',
    'telegram_sendTest',
    'telegram_homeChannel',
    'errors.invalid_time',
    'errors.invalid_target',
    'errors.telegram_unavailable',
    'errors.telegram_failed',
    'notify_test_message',
  ]) {
    assert.ok(Object.hasOwn(FALLBACK, key), key)
  }
})
