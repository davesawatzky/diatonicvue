# Task List: icons style runtime JS→TS (BaseIconStyle)

Companion to `tasks/plan-icons-js-to-ts.md`. Baselines (2026-12-18, at
`982b9ca75` == origin/master, clean tree): ratchet diatonicvue 1720 / core
351 / icons 5 / forms 131 (all at baseline) · eslint icons 0E/5W (all 5:
ts/no-explicit-any in UseBaseIcon.ts ×2 + UseBaseIcon.d.ts ×3 — none in
BaseIconStyle) · icons typecheck 0E (incremental + non-incremental) ·
icons build exit 0, barrel-idempotent (git clean after build), dist
baseline 367016 B captured · originals in
/tmp/opencode/icons-style-baseline/.

Recording convention (from the parity / forms / core-api campaigns): every
batch appends findings, counts, and commit hashes here; counts are
re-measured, never quoted from memory.

## Phase 1 — Batch 1: the merge

- [x] **Batch 1 — merged `BaseIconStyle.ts`.** Value import joins the type
      import; css string + const-ified `BaseStyle.extend` default export
      join the types module; `.js` deleted; 4 pointer flips (folder pkg
      main/module, icons pkg exports, icons rollup alias, diatonicvue rollup
      alias); d.ts regenerated (+2 lines: the default-export declaration).
      All gates green (results + findings below).

### Checkpoint: after Batch 1

- [x] icons typecheck 0E · showcase typecheck 0E (NUIA) · eslint icons
      0E/5W (= baseline) · ratchet icons 5 (= baseline)
- [x] d.ts diff = +2 lines only; every other icons d.ts byte-identical
- [x] transpile parity · behavior smoke (name + css byte-equal) · dist
      diff = baseicon output only · barrel idempotent · diatonicvue build 0E

**Batch 1 findings:**

- d.ts regen: exactly +2 lines in `BaseIconStyle.d.ts`
  (`declare const baseIconStyle: BaseStyle` + `export default
  baseIconStyle`); every other icons d.ts byte-identical. The probe-
  predicted honest surface landed as designed (+2 lines = the forms
  FormStyle.d.ts delta shape).
- icons typecheck 0E · showcase typecheck 0E (NUIA) · eslint icons 0E/5W
  (= baseline — same 5 UseBaseIcon.ts/.d.ts warnings, none in the merged
  file) · tasks md eslint clean · ratchet icons 5 (flat) · eslint
  prebuild.mjs clean.
- Unplanned scope (root cause): icons `prebuild.mjs` style sub-scan split
  only on `.js`, so the flipped style folder silently dropped its exports
  entry + both barrel re-export lines on fresh prebuild. Fixed the scan to
  mirror the main-folder ownership rules. Post-fix: src barrels
  byte-identical, package.json exports diff = the `.js`→`.ts` flip only.
- icons build exit 0 ×2 (idempotent) · diatonicvue build exit 0 · dist diff
  = style chunk (`index.{d.ts,mjs,mjs.map}`) + `dist/package.json` only —
  root dist barrel byte-identical.
- Parity proof (`/tmp/opencode/icons-style-baseline/parity-smoke.mjs`):
  css template byte-identical (642 B) · extend call identical after the
  documented `BaseStyleRuntime` rename · default export deep-equal
  (name `baseicon`, stub-evaluated both sides) · enum IIFE delta confirmed
  (baseline runtime absent, merged present — documented forms-class
  delta; zero runtime consumers per grep).

## Phase 2 — close-out

- [x] `pnpm run build:check` · `pnpm run build:packages` · preview smoke
- [x] Ledger complete · review with user before push

**Close-out findings:** (2026-12-18, batch 1 = `5f85e309d`)

- `pnpm run build:check` exit 0: lint 0E/3685W (workspace warning
  baseline) · typecheck all packages 0E · **dts:drift passed (4 packages,
  zero diff — on the clean tree, per the gate's semantics)** ·
  any:ratchet passed · audit passed.
- `pnpm run build:packages` exit 0 with **zero tracked side-effects**
  (git status clean afterwards).
- Preview smoke (`npx nuxt preview` from apps/showcase): `/`, `/button`,
  `/autocomplete`, `/accordion`, `/datepicker` all HTTP 200 with `p-icon`
  markers in the SSR HTML (1/1/4/6/7 lines) — the merged baseicon runtime
  is wired end-to-end through the built packages. (`/calendar`,
  `/icondisplay` 404 — those routes do not exist; page-dir misread, not a
  regression.)
- Stash intact and untouched: `stash@{0}: On master: 1.2j-splitbutton`.
- Campaign state: **CLOSED — pushed** (`5f85e309d` + `9b813a08c` on
  `origin/master`, verified 2026-12-18; this line originally read
  "closed pending push" — superseded). This is
  the last hand-written runtime `.js` in the repo: the runtime sweep is
  complete. Remaining `.js` = AD-6 deferrals only (81 diatonicvue spec
  files, generated barrels, core root `src/index.js`).