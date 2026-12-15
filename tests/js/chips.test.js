import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chipText, parseChipAttrs } from '../../desktop/src/lib/chips.js'

test('parseChipAttrs validates whitelists and trims labels', () => {
  assert.deepEqual(parseChipAttrs(null), { label: '', view: null, filter: null })
  assert.deepEqual(parseChipAttrs({}), { label: '', view: null, filter: null })
  assert.deepEqual(parseChipAttrs({ view: 'bogus', filter: 'nope', extra: 1 }), {
    label: '',
    view: null,
    filter: null,
  })
  assert.deepEqual(parseChipAttrs({ label: '  Upcoming bills  ', view: 'month', filter: 'frozen' }), {
    label: 'Upcoming bills',
    view: 'month',
    filter: 'frozen',
  })
  const long = parseChipAttrs({ label: 'x'.repeat(120) })
  assert.equal(long.label.length, 80)
})

test('chipText prefers the label, then view, then filter, then fallback', () => {
  const t = (key) => `[${key}]`
  assert.equal(chipText({ label: 'My label', view: 'month', filter: 'paid' }, t), 'My label')
  assert.equal(chipText({ view: 'month', filter: 'paid' }, t), '[tabMonth]')
  assert.equal(chipText({ filter: 'frozen' }, t), '[filterFrozen]')
  assert.equal(chipText({}, t), '[openPage]')
})
