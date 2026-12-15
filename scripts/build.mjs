import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'

const OUT = 'desktop/plugin.js'

const options = {
  entryPoints: ['desktop/src/index.js'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  charset: 'utf8',
  jsx: 'automatic',
  loader: { '.css': 'text', '.png': 'dataurl' },
  external: ['@hermes/plugin-sdk', 'react', 'react/jsx-runtime'],
  minify: false,
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'silent',
}

const result = await build(options)
const output = result.outputFiles[0].text

if (process.argv.includes('--check')) {
  let current = ''
  try {
    current = readFileSync(OUT, 'utf8')
  } catch {
    process.exit(1)
  }
  process.exit(current === output ? 0 : 1)
}

writeFileSync(OUT, output)
