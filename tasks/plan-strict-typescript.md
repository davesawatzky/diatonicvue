# Implementation Plan: Repo-wide TypeScript strict

Date: 2026-12-12 · Branch: `master` · Status: COMPLETE — all phases done;
full record + commit hashes in `tasks/todo-strict-typescript.md`

Approach approved by user 2026-12-12: "I approve your recommendation. Write
up the plan and start with phase 0." Task tracking:
`tasks/todo-strict-typescript.md` (new files per standing convention;
`tasks/todo.md` / `tasks/plan.md` untouched).

## Overview

Move the whole repo to `typescript: strict` with real, enforced typecheck
gates. Measurement before planning found that 7 of 13 tsconfigs still use
deprecated `baseUrl` + `moduleResolution: node10`, which TypeScript 6.0.3
reports as validation errors (TS5101/TS5107) that **abort the run before any
source is checked** — so most of the repo's "strict" configs were silently
type-checking nothing (proved: silencing the deprecations with
`--ignoreDeprecations 6.0` makes new errors appear that were invisible).
Phase 0 makes typechecking real (configs + gates); Phase 1 extends strict to
the loose packages; Phase 2 fixes the surfaced errors in dependency order;
Phase 3 enforces.

## Measured baseline (2026-12-12 · TS 6.0.3 · vue-tsc 3.4.1)

True counts required `--ignoreDeprecations 6.0` to get past the validation
abort. Scopes marked "ts-only" had NOT covered their `.vue` files.

| Scope | Errors | Character |
|---|---|---|
| core | 0 | genuinely clean (clean config, bundler resolution) |
| mcp | 0 | genuinely clean |
| themes | 1 | `@primeuix` subpath resolution artifact (node10) |
| icons | 10 | ts-only — 48 `.vue` files unchecked |
| forms | 14 | ts-only — 2 `.vue` files unchecked |
| diatonicvue | 1450 | 160 `.vue` files, 126 with errors; ~193 are TS2307/TS2305 resolution artifacts (`@primeuix/utils/dom` etc. — build resolves them, node10 configs can't see them); concentrated: DatePicker 285, DataTable 121, InputNumber 46, MultiSelect 43, PickList 42, Listbox 42 |
| showcase | 2678 | 1597 app/doc code + 1081 in pulled-in diatonicvue sources |
| volt | 186 | existing gate (`pnpm --filter volt typecheck`); strict via Nuxt default |
| metadata | 17 | non-strict config |
| auto-import-resolver | 179 | non-strict config |
| nuxt-module | 273 | non-strict config |

Error profile (all scopes): TS7006 implicit-any params (~900), TS2339
property-not-exist (~800), TS18046/18047/18048 unknown/possibly-null (~700),
TS2322/TS2345 assignability (~700), TS2554 argument-count, plus node10
resolution artifacts.

## Decisions (user-approved 2026-12-12)

1. **Scope**: all configs including the 3 loose packages. **Playgrounds
   excluded from the root chain**: their tsconfigs extend
   `./.nuxt/tsconfig.json`, which does not exist in a fresh clone (generated
   by `nuxt prepare`/dev) — a gate that fails on fresh clone is not a gate.
   Revisit only if playground gating is explicitly wanted.
2. **Public API type changes**: allowed case-by-case. Every change to
   published `.d.ts` surface (props/emits signatures, `any`→`unknown` in
   exported types) is recorded on the flag list in
   `tasks/todo-strict-typescript.md` for user review.
3. **Gate teeth**: `pnpm typecheck` (root) stays a separate script until the
   repo is green; then it is wired into `build:check`.
4. **`exactOptionalPropertyTypes`: NO** — invasive, marginal gain.

## Phases

### Phase 0: make typechecking real (this commit)

- T0.1 Modernize the 7 stale tsconfigs: drop `baseUrl`,
  `moduleResolution` → `bundler` (core + Nuxt-generated configs already
  prove the pattern); add `**/*.vue` to `include` for diatonicvue/icons/forms
  (plain tsc ignores `.vue`; vue-tsc checks it).
- T0.2 `vue-tsc@^3.4.1` into root devDeps (shared-build-deps pattern, cf.
  `e0ad81d27` catalog consolidation); `pnpm install` lockfile refresh.
- T0.3 Gates: per-package `typecheck` scripts (vue-tsc for diatonicvue/icons/
  forms + apps; tsc elsewhere), new `apps/showcase/tsconfig.typecheck.json`
  (showcase's main tsconfig intentionally overrides `include` to `.d.ts`-only
  for global types — the gate config extends `.nuxt/tsconfig.json` instead),
  root `typecheck` = fail-fast chain in dependency order, replacing the
  volt-only script.
- T0.4 Verify: per-package gate counts recorded; full `build:packages` exit
  0 (proves config changes are build-safe); side effects restored; lint
  baseline 0E/303W (post-`b739ceb39`).

### Checkpoint: Phase 0
- [x] every gate runs and reports (red is expected — backlog, decision 3)
- [x] per-package true counts recorded in the todo file
- [x] build:packages exit 0 · lint 0E/303W · tree contains only intended changes

### Phase 1: strict coverage for the loose packages

Flip `strict: true` on metadata / auto-import-resolver / nuxt-module
configs; fix their errors (17/179/273 baselines + strict delta; expect drops
after bundler resolution). One package per commit, gate green per package.

### Phase 2: fix the mountain, dependency order

diatonicvue (batches by component cluster; DatePicker+DataTable ≈ 28% of its
errors) → icons/forms `.vue` layers → volt (186) → showcase (library-side
count shrinks as diatonicvue lands; app-side ~1597 is doc-page implicit-any +
null-safety work). Per-error-class strategies: TS7006 → param types (slot
scopes, emit handlers); TS2339 → triage real API gap vs artifact;
TS18046/7/8 → narrowing. Public-API flag list maintained (decision 2).

### Phase 3: enforce

Wire `typecheck` into `build:check`; full-chain + unit suite (3F/434P
baseline) + lint gates green; final record.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| bundler-resolution change shifts module resolution | Med | core already runs it with 0 errors; full build chain verified in Phase 0; no build tooling reads these configs (grep-verified) |
| `skipLibCheck: false` (diatonicvue/themes/icons/forms) surfaces third-party `.d.ts` noise | Med | measure at gate time; if noise floods, revisit per-package and flag to user |
| Public API drift while fixing errors | High | flag list + user review (decision 2) |
| Gate red for a long time (large backlog) | Low | separate script until green (decision 3); counts recorded per phase |

## Open items

- Playground gating (excluded per decision 1; revisit on request).
- vue-tsc pin harmonization across volt (`^3.4.1`) / nuxt-module (`~3.4.1`) /
  root (new) — cosmetic, later.