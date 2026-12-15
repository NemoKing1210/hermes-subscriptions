import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../../desktop/src/', import.meta.url))
const COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g

function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.(js|css)$/.test(name) ? [path] : []
  })
}

test('desktop sources use theme variables, never color literals', () => {
  const offenders = []
  for (const path of sources(SRC)) {
    for (const match of readFileSync(path, 'utf8').matchAll(COLOR)) {
      offenders.push(`${path.slice(SRC.length)}: ${match[0]}`)
    }
  }
  assert.deepEqual(offenders, [])
})
