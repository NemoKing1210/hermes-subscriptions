export function flatten(value, prefix = '', out = {}) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out)
    }
  } else {
    out[prefix] = value
  }
  return out
}

const PLACEHOLDER = /\{(\w+)\}/g

function placeholders(value) {
  if (typeof value !== 'string') return []
  return [...value.matchAll(PLACEHOLDER)].map((m) => m[1]).sort()
}

export function compareCatalog(base, other) {
  const left = flatten(base)
  const right = flatten(other)
  const missing = []
  const extra = []
  const placeholderMismatch = []
  for (const key of Object.keys(left)) {
    if (!(key in right)) {
      missing.push(key)
      continue
    }
    const a = placeholders(left[key])
    const b = placeholders(right[key])
    if (a.length !== b.length || a.some((name, i) => name !== b[i])) {
      placeholderMismatch.push(key)
    }
  }
  for (const key of Object.keys(right)) {
    if (!(key in left)) extra.push(key)
  }
  return { missing, extra, placeholderMismatch }
}
