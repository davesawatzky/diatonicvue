#!/usr/bin/env node
/**
 * `any` ratchet (dts-retirement phase 3, T3.2 / plan decision 4).
 *
 * Coarse per-package count of the `any` token across the package source —
 * public declaration surface (`.d.ts`, included via the `.ts` extension) +
 * internal `.ts`/`.vue`/`.js` sources. Totals may only DECREASE: full
 * eradication (the ~2.6k internal `any`s) is the named follow-up campaign
 * (plan decision 4); this ratchet stops regressions in the meantime.
 *
 * The count is deliberately coarse (matches the token in comments/strings
 * too) — stability and a monotonic direction matter, not precision.
 *
 * Baselines live in scripts/any-ratchet.json (checked in; update only when
 * a count DECREASES, so the improvement is deliberate and reviewable).
 * Wired into `build:check`.
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptDir, '..')
const BASELINE_PATH = path.join(scriptDir, 'any-ratchet.json')

const PACKAGES = [
  'diatonicvue',
  'core',
  'icons',
  'forms',
]
const EXTS = new Set(['.ts', '.vue', '.js']) // `.d.ts` included via `.ts`
const ANY_RE = /\bany\b/g

function countPackage(pkgDir) {
  let total = 0
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== 'dist')
          walk(full)
      }
      else if (EXTS.has(path.extname(entry.name))) {
        const matches = fs.readFileSync(full, 'utf8').match(ANY_RE)
        if (matches)
          total += matches.length
      }
    }
  }
  walk(pkgDir)
  return total
}

if (!fs.existsSync(BASELINE_PATH)) {
  console.error(`Missing baseline: ${BASELINE_PATH}\nRecord the current counts there (reviewed) before enabling the ratchet.`)
  process.exit(1)
}

const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8')).packages

let failed = false
const rows = []
for (const pkg of PACKAGES) {
  const count = countPackage(path.join(repoRoot, 'packages', pkg, 'src'))
  const base = baseline[pkg] ?? 0
  const delta = count - base
  rows.push({ pkg, count, base, delta })
  if (delta > 0) {
    failed = true
    console.error(`${pkg}: any count ${count} exceeds baseline ${base} (+${delta})`)
  }
  else if (delta < 0) {
    console.log(`${pkg}: any count ${count} (baseline ${base}, ${delta}) — consider lowering the baseline in any-ratchet.json`)
  }
  else {
    console.log(`${pkg}: any count ${count} (at baseline)`)
  }
}

if (failed) {
  console.error('\n`any` count increased — plan decision 4: totals may only decrease.')
  console.error('Eradication is the follow-up campaign; regressions are not accepted.')
  process.exit(1)
}

console.log('\nAny-ratchet passed (no package exceeds its baseline).')
