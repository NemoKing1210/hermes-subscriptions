import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BUNDLES, format, pluralForm, tp } from '../../desktop/src/i18n.js'

test('format replaces known placeholders and leaves unknown ones', () => {
  assert.equal(format('Hello, {name}!', { name: 'Ann' }), 'Hello, Ann!')
  assert.equal(format('{a} + {b}', { a: 1, b: 2 }), '1 + 2')
  assert.equal(format('Value {missing}', {}), 'Value {missing}')
  assert.equal(format(null), '')
  assert.equal(format('no params'), 'no params')
})

test('bundles include all fourteen locales', () => {
  assert.deepEqual(Object.keys(BUNDLES).sort(), [
    'ar',
    'de',
    'en',
    'es',
    'fr',
    'it',
    'ja',
    'ko',
    'pt',
    'ru',
    'tr',
    'uk',
    'zh',
    'zh-hant',
  ])
})

test('pluralForm follows locale rules', () => {
  assert.equal(pluralForm('en', 1), 'one')
  assert.equal(pluralForm('en', 2), 'other')
  assert.equal(pluralForm('ru', 1), 'one')
  assert.equal(pluralForm('ru', 2), 'few')
  assert.equal(pluralForm('ru', 5), 'many')
  assert.equal(pluralForm('ru', 11), 'many')
  assert.equal(pluralForm('ru', 21), 'one')
  assert.equal(pluralForm('ru', 22), 'few')
  assert.equal(pluralForm('ja', 1), 'other')
  assert.equal(pluralForm('en', Number.NaN), 'other')
})

test('tp selects plural category and formats params', () => {
  const en = {
    'items.one': '{count} item',
    'items.other': '{count} items',
  }
  const ru = {
    'items.one': '{count} предмет',
    'items.few': '{count} предмета',
    'items.many': '{count} предметов',
    'items.other': '{count} предмета',
  }
  const tFor = (map) => (key) => map[key] ?? key
  assert.equal(tp(tFor(en), 'items', 'en', 1), '1 item')
  assert.equal(tp(tFor(en), 'items', 'en', 3), '3 items')
  assert.equal(tp(tFor(ru), 'items', 'ru', 1), '1 предмет')
  assert.equal(tp(tFor(ru), 'items', 'ru', 3), '3 предмета')
  assert.equal(tp(tFor(ru), 'items', 'ru', 5), '5 предметов')
  assert.equal(tp(tFor({}), 'items', 'en', 2), 'items')
})

test('isRtlLocale detects Arabic and ignores other locales', async () => {
  const { isRtlLocale } = await import('../../desktop/src/i18n.js')
  assert.equal(isRtlLocale('ar'), true)
  assert.equal(isRtlLocale('ar-SA'), true)
  assert.equal(isRtlLocale('en'), false)
  assert.equal(isRtlLocale('ru'), false)
  assert.equal(isRtlLocale('zh-hant'), false)
  assert.equal(isRtlLocale(null), false)
})
