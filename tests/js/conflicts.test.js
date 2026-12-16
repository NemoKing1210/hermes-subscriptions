import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildResolution,
  conflictActionLabel,
  conflictFieldRows,
  fieldConflictDraft,
} from '../../desktop/src/lib/conflicts.js'

const fieldConflict = {
  id: 'c1',
  kind: 'field_conflict',
  version: 3,
  fields: [
    { field: 'note', base: 'b', local: 'local note', remote: 'remote note' },
    { field: 'amount', base: 10, local: 20, remote: 10 },
  ],
  suggested: { name: 'Streaming', amount: 20, note: undefined },
}

test('buildResolution requires choices for every conflicting field', () => {
  assert.throws(() => buildResolution(fieldConflict, {}), /missing_choice/)
  assert.throws(() => buildResolution(fieldConflict, { note: 'local' }), /missing_choice/)
  assert.throws(() => buildResolution(fieldConflict, { note: 'local', amount: 'other' }), /missing_choice/)
})

test('buildResolution returns version and choices for field conflicts', () => {
  const resolution = buildResolution(fieldConflict, { note: 'local', amount: 'remote' })
  assert.deepEqual(resolution, {
    version: 3,
    choices: { note: 'local', amount: 'remote' },
  })
})

test('fieldConflictDraft defaults visually selected choices to local', () => {
  assert.deepEqual(fieldConflictDraft(fieldConflict, undefined), { note: 'local', amount: 'local' })
  assert.deepEqual(fieldConflictDraft(fieldConflict, { note: 'remote' }), {
    note: 'remote',
    amount: 'local',
  })
})

test('buildResolution handles whole-record actions per kind', () => {
  assert.deepEqual(buildResolution({ kind: 'remote_deleted', version: 2 }, 'recreate'), {
    version: 2,
    action: 'recreate',
  })
  assert.deepEqual(buildResolution({ kind: 'local_deleted_remote_changed', version: 1 }, 'restore'), {
    version: 1,
    action: 'restore',
  })
  assert.deepEqual(buildResolution({ kind: 'unparseable_event', version: 4 }, 'ignore'), {
    version: 4,
    action: 'ignore',
  })
  assert.deepEqual(buildResolution({ kind: 'orphan_event', version: 5 }, 'import'), {
    version: 5,
    action: 'import',
  })
  assert.throws(() => buildResolution({ kind: 'remote_deleted', version: 1 }, 'nope'), /invalid_action/)
})

test('conflictFieldRows formats labels and values', () => {
  const t = (key) => `[${key}]`
  const rows = conflictFieldRows(fieldConflict, t)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].field, 'note')
  assert.equal(rows[0].label, '[fields.note]')
  assert.equal(rows[0].local, 'local note')
  assert.equal(rows[0].remote, 'remote note')
  assert.equal(rows[1].local, '20')
  assert.equal(rows[1].remote, '10')
  const odd = conflictFieldRows(
    {
      kind: 'field_conflict',
      fields: [
        { field: 'remind_days', local: [1, 3], remote: null },
        { field: 'amount', local: true, remote: false },
      ],
    },
    t
  )
  assert.equal(odd[0].local, '1, 3')
  assert.equal(odd[0].remote, '—')
  assert.equal(odd[1].local, 'true')
  assert.equal(odd[1].remote, 'false')
})

test('conflictActionLabel maps actions to i18n keys', () => {
  const t = (key) => key
  assert.equal(conflictActionLabel('remote_deleted', 'recreate', t), 'conflict_action_recreate')
  assert.equal(conflictActionLabel('remote_deleted', 'delete_local', t), 'conflict_action_delete_local')
  assert.equal(
    conflictActionLabel('local_deleted_remote_changed', 'delete_remote', t),
    'conflict_action_delete_remote'
  )
  assert.equal(conflictActionLabel('local_deleted_remote_changed', 'restore', t), 'conflict_action_restore')
  assert.equal(conflictActionLabel('unparseable_event', 'rewrite', t), 'conflict_action_rewrite')
  assert.equal(conflictActionLabel('unparseable_event', 'ignore', t), 'conflict_action_ignore')
  assert.equal(conflictActionLabel('orphan_event', 'import', t), 'conflict_action_import')
  assert.equal(conflictActionLabel('orphan_event', 'delete_remote', t), 'conflict_action_delete_remote')
  assert.equal(conflictActionLabel('unknown', 'x', t), 'conflict_action_apply')
})
