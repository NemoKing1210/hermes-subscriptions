import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { compareCatalog, flatten } from './lib/i18n-parity.mjs'

const DIR = 'locales'
const BASE = 'en'
const report = process.argv.includes('--report')

const files = readdirSync(DIR)
  .filter((name) => name.endsWith('.json'))
  .sort()
const catalogs = {}
for (const file of files) {
  catalogs[file.slice(0, -5)] = JSON.parse(readFileSync(join(DIR, file), 'utf8'))
}

if (!(BASE in catalogs)) {
  console.error(`i18n: missing canonical catalog ${BASE}.json`)
  process.exit(1)
}

let failed = false
const base = catalogs[BASE]
for (const [locale, catalog] of Object.entries(catalogs)) {
  if (locale === BASE) continue
  const diff = compareCatalog(base, catalog)
  const problems = diff.missing.length + diff.extra.length + diff.placeholderMismatch.length
  if (report) {
    const total = Object.keys(flatten(catalog)).length
    console.log(
      `${locale}: ${total} keys, missing ${diff.missing.length}, extra ${diff.extra.length}, placeholders ${diff.placeholderMismatch.length}`
    )
  }
  if (problems > 0) {
    failed = true
    console.error(`i18n: ${locale}.json differs from ${BASE}.json`)
    if (diff.missing.length) console.error(`  missing: ${diff.missing.join(', ')}`)
    if (diff.extra.length) console.error(`  extra: ${diff.extra.join(', ')}`)
    if (diff.placeholderMismatch.length) {
      console.error(`  placeholder mismatch: ${diff.placeholderMismatch.join(', ')}`)
    }
  }
}

if (failed) process.exit(1)
if (!report) console.log(`i18n: ${files.length} catalogs match ${BASE}`)
