import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../../desktop/src/', import.meta.url))

const UI = [
  'accent',
  'accent-secondary',
  'base',
  'bg-card',
  'bg-chrome',
  'bg-editor',
  'bg-elevated',
  'bg-input',
  'bg-primary',
  'bg-quaternary',
  'bg-quinary',
  'bg-secondary',
  'bg-sidebar',
  'bg-tertiary',
  'blue',
  'chat-bubble-background',
  'chat-bubble-opaque-background',
  'chat-surface-background',
  'control-active-background',
  'control-hover-background',
  'cyan',
  'diff-add-background',
  'diff-add-border',
  'diff-add-foreground',
  'diff-remove-background',
  'diff-remove-border',
  'diff-remove-foreground',
  'editor-surface-background',
  'green',
  'inline-code-background',
  'inline-code-foreground',
  'orange',
  'purple',
  'red',
  'row-active-background',
  'row-hover-background',
  'row-open-background',
  'sash-hover-background',
  'sash-hover-border',
  'selection-background',
  'sidebar-surface-background',
  'stroke-primary',
  'stroke-quaternary',
  'stroke-secondary',
  'stroke-tertiary',
  'surface-background',
  'tab-hover-darken',
  'terminal-surface-background',
  'text-primary',
  'text-quaternary',
  'text-secondary',
  'text-tertiary',
  'warm',
  'widget-surface-background',
  'yellow',
]

const ALLOWED = new Set([
  ...UI.map((name) => `--ui-${name}`),
  '--dt-destructive',
  '--dt-primary-foreground',
  '--chrome-action-hover',
  '--radius-xs',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--radius-xl',
  '--shadow-xs',
  '--shadow-sm',
  '--shadow-md',
  '--shadow-lg',
  '--font-sans',
  '--font-mono',
])

function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.(js|css)$/.test(name) ? [path] : []
  })
}

test('every theme variable exists in the current Hermes design system', () => {
  const offenders = []
  for (const path of sources(SRC)) {
    for (const match of readFileSync(path, 'utf8').matchAll(/var\(\s*(--[a-z0-9-]+)/g)) {
      const name = match[1]
      if (ALLOWED.has(name) || name.startsWith('--hs-')) continue
      offenders.push(`${path.slice(SRC.length)}: ${name}`)
    }
  }
  assert.deepEqual(offenders, [])
})
