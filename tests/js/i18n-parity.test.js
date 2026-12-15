import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { compareCatalog, flatten } from '../../scripts/lib/i18n-parity.mjs'
import { FALLBACK } from '../../desktop/src/lib/ui.js'

const LOCALES = ['ar', 'de', 'en', 'es', 'fr', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'uk', 'zh', 'zh-hant']
const readCatalog = (code) =>
  JSON.parse(readFileSync(new URL(`../../locales/${code}.json`, import.meta.url), 'utf8'))

test('exactly fourteen locale catalogs exist', () => {
  const files = readdirSync(new URL('../../locales/', import.meta.url))
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.slice(0, -5))
    .sort()
  assert.deepEqual(files, LOCALES)
})

test('all catalogs match English keys and placeholders', () => {
  const en = readCatalog('en')
  for (const code of LOCALES) {
    if (code === 'en') continue
    const diff = compareCatalog(en, readCatalog(code))
    assert.deepEqual(diff.missing, [], `${code} missing`)
    assert.deepEqual(diff.extra, [], `${code} extra`)
    assert.deepEqual(diff.placeholderMismatch, [], `${code} placeholders`)
  }
})

test('English fallback map mirrors the canonical catalog', () => {
  const en = flatten(readCatalog('en'))
  assert.deepEqual(FALLBACK, en)
  assert.equal(FALLBACK['meta.name'], 'Subscriptions')
})

test('plural keys carry all categories in every locale', () => {
  for (const code of LOCALES) {
    const flat = flatten(readCatalog(code))
    for (const base of ['labels.days_overdue', 'labels.days_in']) {
      for (const form of ['one', 'few', 'many', 'other']) {
        const key = `${base}.${form}`
        assert.equal(typeof flat[key], 'string', `${code}: ${key}`)
        assert.match(flat[key], /\{count\}/, `${code}: ${key} placeholder`)
      }
    }
  }
})

test('Slavic catalogs distinguish plural forms', () => {
  for (const code of ['ru', 'uk']) {
    const flat = flatten(readCatalog(code))
    assert.notEqual(flat['labels.days_in.one'], flat['labels.days_in.few'])
    assert.notEqual(flat['labels.days_in.few'], flat['labels.days_in.many'])
  }
})

test('Russian catalog has no untranslated English values beyond brand allowlist', () => {
  const en = flatten(readCatalog('en'))
  const ru = flatten(readCatalog('ru'))
  const allowed = new Set([
    'JSON',
    'CSV',
    'MIT',
    'Google',
    'Google Calendar',
    'Google Cloud',
    'OAuth',
    'Hermes',
    'Netflix',
  ])
  const offenders = []
  for (const [key, value] of Object.entries(en)) {
    if (typeof value !== 'string' || key.startsWith('years.')) continue
    if (value.length < 4) continue
    if (typeof ru[key] !== 'string') continue
    if (ru[key] !== value) continue
    const stripped = value
      .replace(/\{[^}]+\}/g, '')
      .replace(/[0-9.,;:!?()'"“”«»—–-]/g, '')
      .trim()
    if (!stripped || allowed.has(stripped)) continue
    if (allowed.has(value.trim())) continue
    if (key === 'meta.name' || /^[A-Z]{2,}$/.test(stripped)) continue
    offenders.push(`${key}: ${value}`)
  }
  assert.deepEqual(offenders, [])
})
