const ACTIONS = {
  remote_deleted: ['recreate', 'delete_local'],
  local_deleted_remote_changed: ['delete_remote', 'restore'],
  unparseable_event: ['rewrite', 'ignore'],
  orphan_event: ['import', 'delete_remote'],
}

const ACTION_KEYS = {
  recreate: 'conflict_action_recreate',
  delete_local: 'conflict_action_delete_local',
  delete_remote: 'conflict_action_delete_remote',
  restore: 'conflict_action_restore',
  rewrite: 'conflict_action_rewrite',
  ignore: 'conflict_action_ignore',
  import: 'conflict_action_import',
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}

export function buildResolution(conflict, draft) {
  if (conflict.kind === 'field_conflict') {
    const choices = {}
    for (const item of conflict.fields || []) {
      const choice = draft ? draft[item.field] : undefined
      if (choice !== 'local' && choice !== 'remote') throw new Error('missing_choice')
      choices[item.field] = choice
    }
    return { version: conflict.version, choices }
  }
  const allowed = ACTIONS[conflict.kind] || []
  if (!allowed.includes(draft)) throw new Error('invalid_action')
  return { version: conflict.version, action: draft }
}

export function fieldConflictDraft(conflict, draft) {
  const choices = {}
  for (const item of conflict.fields || []) {
    const value = draft ? draft[item.field] : undefined
    choices[item.field] = value === 'remote' ? 'remote' : 'local'
  }
  return choices
}

export function conflictFieldRows(conflict, t) {
  return (conflict.fields || []).map((item) => ({
    field: item.field,
    label: t(`fields.${item.field}`),
    local: formatValue(item.local),
    remote: formatValue(item.remote),
    base: formatValue(item.base),
  }))
}

export function conflictActionLabel(kind, action, t) {
  const key = ACTION_KEYS[action] || 'conflict_action_apply'
  return t(key, { kind })
}

export function conflictActions(kind) {
  return ACTIONS[kind] || []
}
