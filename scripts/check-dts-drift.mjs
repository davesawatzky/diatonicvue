#!/usr/bin/env node
/**
 * DTS drift check (dts-retirement phase 3, T3.1 / plan decision 5).
 *
 * Regenerates the checked-in declaration surface of every migrated package
 * and requires a zero diff: the checked-in `.d.ts` files are generated
 * artifacts whose source of truth is the sibling `.ts` types modules, so a
 * non-empty diff means someone edited a declaration by hand (or added a
 * types module without regenerating).
 *
 * Each package's `generate:dts` script carries its own safe dir list — the
 * runtime-`.ts` packages exclude their hand-maintained mirrors (core
 * `usebase*`, icons `usebaseicon`), so the exclusion contract lives in the
 * package scripts, not here. This script only orchestrates + diffs.
 *
 * Wired into `build:check`. On failure the drift is printed, the
 * regenerated output is LEFT IN THE TREE as visible evidence, and the
 * check exits 1 (no auto-restore — reverting WIP is the developer's
 * call, not the gate's).
 */
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// pnpm filter names of the migrated packages (all carry a generate:dts script)
const PACKAGES = [
  { name: 'diatonicvue', dir: 'packages/diatonicvue' },
  { name: '@diatonicvue/icons', dir: 'packages/icons' },
  { name: '@diatonicvue/forms', dir: 'packages/forms' },
  { name: '@diatonicvue/core', dir: 'packages/core' },
]

let failed = false

for (const { name, dir } of PACKAGES) {
  console.log(`\ndts-drift: ${dir}`)
  try {
    execFileSync('pnpm', ['--filter', name, 'generate:dts'], { cwd: repoRoot, stdio: 'inherit' })
  }
  catch {
    console.error(`generate:dts failed for ${name}`)
    failed = true
    continue
  }
  // porcelain catches modified AND untracked files under src (a new types
  // module without its generated d.ts is drift too).
  const status = execFileSync('git', [
    'status',
    '--porcelain',
    '--',
    `${dir}/src`,
  ], {
    cwd: repoRoot,
    encoding: 'utf8',
  })
  if (status.trim()) {
    failed = true
    console.error(`DRIFT in ${dir}:\n${status}`)
    execFileSync('git', ['diff', '--', `${dir}/src`], { cwd: repoRoot, stdio: 'inherit' })
  }
}

if (failed) {
  console.error('\nDTS drift: checked-in declarations do not match their .ts types modules.')
  console.error('The regenerated output is left in the tree for review:')
  console.error('  - genuine drift: commit the regenerated .d.ts files (and any')
  console.error('    new untracked types modules + their declarations).')
  console.error('  - not genuine: revert with git checkout -- <paths>.')
  console.error('Regenerate with the package generate:dts scripts if needed.')
  process.exit(1)
}

console.log('\nDTS drift check passed (4 packages, zero diff).')
