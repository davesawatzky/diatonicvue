# Task List: .d.ts retirement — types into source

Companion to `tasks/plan-dts-retirement.md`. **Approved 2026-12-14**
(decision 4 confirmed: ratchet here, eradication later). Baselines
(2026-12-14):
hand-written d.ts 342 (primevue 262 · icons 51 · forms 12 · core 17) ·
public-surface `any` 1,400 · internal `.vue` `any` 2,652/128 files ·
typecheck chain 11/11 EXIT 0 · unit suite 3F/435P of 438 · lint 0E/302W ·
`pnpm build:check` = lint && typecheck && security:check.

Recording convention (from strict-TS): every batch appends findings,
counts, and commit hashes here; public-API deviations go on the flag list
below; counts are re-measured, never quoted from memory.

## Phase 0: generator spike — Badge end-to-end

- [x] T0.1 apidoc baseline: `pnpm build:apidoc` on master — EXIT 0.
      **Finding**: the committed `index.json` is stale legacy data (285
      modules, `forms/src/...` path-style names, forms + style modules) and
      is NOT reproducible from current source: the typedoc-0.28 pipeline
      regenerates 133 modules (primevue components incl. badge/dataview;
      **no forms, no style modules** despite `@module form`/`@module
      formfield` tags in the forms d.ts and `entryPoints` including
      `packages/forms` — pre-existing pipeline gap on master, not
      introduced here). Consequences: (a) parity harness baseline =
      regenerated pristine-master output (saved
      `/tmp/opencode/apidoc-master-baseline.json`, sha256 `9643d499c5a5a16e…`;
      pristine re-run reproduced the identical sha256 — **pipeline is
      deterministic**, run 1 confirmed unaffected by Badge.ts timing);
      (b) Phase 2 forms/style validation cannot
      rely on apidoc parity alone (typecheck gates + spot checks);
      (c) whether to commit regenerated apidoc data (docs content change,
      −10k lines) is a user decision at checkpoint — deferred. Tree
      restored to committed state after each run.
- [x] T0.2 generator probe. Findings: `./Badge` type imports resolve to the
      sibling `.ts` (TS ignores `.vue` unaided) → `<X>.ts` naming confirmed,
      no `types.ts` precedent needed. vue 3.5.47 imported-type macros work,
      but `compileScript` needs fs: the vite path gets it via
      `vue/compiler-sfc`'s side-effect `register-ts.js` (plugin-vue resolves
      `vue/compiler-sfc`; raw `@vue/compiler-sfc` has no registration —
      bit us in the rollup build, see T0.5). `tsc --emitDeclarationOnly`:
      clean single-file emit, `@module` header + per-member JSDoc preserved,
      normalizes `export declare type`→`export type`, 4-space + semicolons
      (eslint --fix renormalizes to house style). **Type-based
      `defineEmits<EmitFn<…>>` NOT viable** — compiler-sfc throws
      `Unresolvable type: TSConditionalType`; Phase 1 keeps runtime
      array-form `defineEmits` (98 SFCs already use it — zero runtime risk),
      d.ts `Emits` types stay generator-assembled from the types module.
      Wrapper generic arity varies (Button 3, Select 4 via optional
      `<X>Methods`) — generator detects the export. MenuItem-style data
      shapes + style-module pattern deferred to Phase 1 (menuitem/treenode
      batch first, per plan).
- [x] T0.3 types into module: `Badge.ts` = `Badge.d.ts` content lifted
      (+ `| null` on `value` — runtime default is null; published type was
      lying → flag list). `Badge.vue` → `withDefaults(defineProps<BadgeProps>(),
      { value: null, severity: null, size: null })` + `defineSlots<BadgeSlots>()`;
      `baseComponentProps` spread removed (types carry the 4 base props);
      TS2464 computed-key (`[props.severity]`) → spread guards,
      output-identical via `cn`'s falsy-skip (batch-pattern candidate for
      Phase 1). Runtime parity: spec 3/3 + apidoc diff (T0.5).
- [x] T0.4 `scripts/generate-dts.mjs` (+ `generate:dts` package script):
      TS API program (extends package tsconfig, `include: []` override so
      base `include` cannot leak, `emitDeclarationOnly`) → per-module emit →
      merge `DefineComponent` into the `@primevue/core` import → assemble
      wrapper (module JSDoc parsed from the emitted `@module` header:
      description + Live Demo URL; optional 4th generic when `<X>Methods`
      exported; `GlobalComponents` augmentation) → `eslint --fix` house
      style. Refuses to generate on type errors in types modules.
      Deterministic (byte-identical re-runs). Regenerated `Badge.d.ts` diff
      vs hand-written: only `declare type`→`type`, tsc's dense blank-line
      style (cosmetic), wrapper byte-identical; one transcription fix
      (JSDoc "elements", restored). prebuild.mjs scanner: unaffected
      (entry shapes unchanged).
- [x] T0.5 verify — gates: primevue typecheck EXIT 0 · showcase typecheck
      EXIT 0 · Badge spec 3/3 · full suite 3F/435P of 438 (exact baseline
      match) · eslint clean (Badge trio + generator + rollup config) ·
      apidoc: structural diff vs pristine baseline = **exactly 1 path** —
      `badge…BadgeProps.props.0.type: "string | number" → "string | number |
      null"` (the intended truth-fix; all 132 other modules identical) ·
      showcase build EXIT 0 (33s).
      **Two library-build blockers found + fixed** (`pnpm --filter primevue
      build` was broken by the migration — and would have been worse if
      silent):
      (1) rollup-plugin-vue@6 calls `compileScript()` without fs →
      type-based macros with imported types cannot resolve. Fixed:
      `registerTS(() => ts)` in `rollup.config.mjs` (canonical pattern,
      mirrors `vue/compiler-sfc/register-ts.js`).
      (2) `Badge.ts` types module collided as a runtime file: `addFile`'s
      split-regex emitted it as a rollup entry (empty module writing
      `dist/badge/index.mjs`, overwritten by Badge.vue only via directory
      order — luck), and the alias `customResolver` iterated files
      alphabetically → `primevue/badge` resolved to `Badge.ts`, so the
      barrel's `export * from 'primevue/badge'` (src/index.js:73) would
      have **silently dropped Badge from dist/index.mjs + UMD**. Fixed:
      shared `resolveComponentFile()` with `.vue > .js > .ts` priority used
      by both customResolver and addFile. Same latent pattern in core +
      forms rollup configs (no collision today — verified: no `.ts`
      siblings of forms' 2 `.vue`, no matching core pairs) → follow-up when
      those packages get types modules.
      dist parity: build EXIT 0 · `dist/badge/index.d.ts` byte-identical to
      generated src d.ts (postbuild copy + rename) · `dist/badge/index.mjs`
      2,319 B with props inlined (`severity` ×6) · barrel + UMD export
      Badge · no empty-module regressions (only pre-existing tiny usestyle
      util).
- [x] **Checkpoint**: user reviews Badge d.ts diff + apidoc parity +
      any-tightening calls before batching the remaining components.
      **APPROVED 2026-12-14** ("continue to phase 1" — Badge `value | null`,
      dense-emit cosmetics, array-form emits all accepted). Commits:
      `25d77020c` (rollup build fixes) + `2d1853c92` (Badge spike).

## Phase 1: primevue components + styles

- [x] Batch plan recorded (clusters — **menuitem + treenode first**:
      heaviest cross-component data-shape types, validate the shared-type
      path before volume; then DataTable family). Recorded batches:
      **1.1** menuitem + treenode (pure data-shape modules — no SFC, no
      runtime; generator pure-types mode) → **1.2** DataTable family
      (largest surface) → **1.3+** consumer clusters in dependency order
      (menu/tieredmenu/megamenu/contextmenu/panelmenu, tree/treetable,
      then standalone components) → styles (123) → InputNumber validator →
      ≈21 JS-module d.ts. Phase 0 checkpoint **approved 2026-12-14**
      ("continue to phase 1": Badge `value | null`, dense-emit cosmetics,
      array-form emits all accepted).
- [x] Batch 1.1 — menuitem + treenode: types into source → public-`any`
      tightening → regenerate → gates → apidoc parity → flag list.
      Findings:
      - **Generator pure-types mode**: modules without the
        `<X>Props/Slots/Emits` triple get standalone emit (no
        `DefineComponent` wrapper, no `GlobalComponents`). `isComponentModule`
        sniffs the emitted content. Deterministic; eslint-clean.
      - **d.ts diff**: blank lines only (dense-emit cosmetics, accepted at
        checkpoint). apidoc structural diff vs pristine baseline: **zero new
        paths** (sole diff remains the approved Badge `value | null`).
      - **Entry-scanner guard** (`rollup.config.mjs` `addFile`): a `.ts`-only
        match is a pure types module — skipped, so `dist/menuitem|treenode`
        keep shipping d.ts-only (no empty `index.mjs`, no spurious `main`).
        `customResolver` untouched: its `.ts` tier serves future style
        modules, and type-only dirs are never runtime-imported (all 5
        `primevue/menuitem|treenode` imports in src are `import type`,
        erased pre-resolution; barrel/UMD never mention them).
      - **prebuild.mjs**: top-level scan (`.vue|.js`) already skips the types
        modules (exports map + barrel unchanged). Style scan (line ~120) is
        `.js`-only — must gain `.ts` when styles migrate (rollup `addStyle`
        already accepts both) → recorded follow-up.
      - **Public-`any` audit — kept, flagged for the eradication campaign**:
        open bags are intentional extension points (`[key: string]: any` on
        MenuItem/MenuItemCommandEvent/TreeNode, `data?: any` user payload,
        `style/class?: any`); `(...args: any)` callbacks verified against
        runtime — `label()/visible()/disabled()` are invoked with zero args
        (Menu.vue, Menuitem.vue), so the type is permissive, not lying
        (contrast Badge `value`). No public change; no flag-list row.
      - Gates: primevue typecheck EXIT 0 · showcase typecheck EXIT 0 ·
        showcase build EXIT 0 · library build EXIT 0 (`dist/menuitem`,
        `dist/treenode` = `index.d.ts` byte-identical to generated src;
        barrel intact) · unit suite 3F/435P of 438 (baseline) · eslint 0E
        (2 warnings: pre-existing tab inside MenuItem JSDoc — kept verbatim,
        it is in the committed d.ts and apidoc parity requires identical
        text).
- [ ] Per batch (≈137 component shadows + 123 styles): types into source →
      public-`any` tightening → regenerate → gates → apidoc parity → flag
      list. Findings appended per batch.
- [ ] InputNumber validator special case resolved + flagged.
- [ ] ≈21 JS-module d.ts (composables/services/passthrough) treated.

## Phase 2: icons · forms · core

- [ ] icons (48 + baseicon): same pattern.
- [ ] forms (11 incl. 5 resolvers; zod stays gate-excluded): components,
      styles, pure-type modules → `.ts`.
- [ ] core: 10 `.js`→`.ts` (d.ts as spec) · 3 type-only → `.ts` ·
      `index.d.ts` → `index.ts` · delete 3 dead `.ts` shadow d.ts ·
      dist declarations from `tsc` emit.

## Phase 3: enforce + record

- [ ] T3.1 drift check (`generate && git diff --exit-code`) wired into
      `build:check` (placement per plan decision 5).
- [ ] T3.2 `any` ratchet script (per-package baselines; fails on increase).
- [ ] T3.3 full verification: build:check · build:packages + dist parity ·
      apidoc diff intended-only · suite 3F/435P · lint 0E/302W.
- [ ] T3.4 final record; flag list closed or handed to follow-up campaign.

## Public-API flag list (decision 2/3)

| Component | Change | Reason | Status |
|---|---|---|---|
| Badge | `value: string \| number` → `string \| number \| null` | runtime default is `null`; published type was lying | apidoc-verified (sole diff path); **approved 2026-12-14** |

## Follow-ups recorded (not this plan)

- core + forms rollup configs need the same two Phase-0 fixes when they get
  types modules: `registerTS` for rollup-plugin-vue's fs gap, and
  `resolveComponentFile`-style `.vue > .js > .ts` priority (both latent
  bugs there today — verified no collision).
- **Styles batch (Phase 1)**: `prebuild.mjs` style scan matches `.js` only
  — add `.ts` when `<X>Style.js` → `.ts` (rollup `addStyle` already
  accepts both; prebuild's exports map + barrel would silently drop the
  style entries otherwise).
- **Apidoc artifacts policy**: `build:apidoc` regenerates tracked artifacts
  (`apps/showcase/doc/common/apidoc/index.json`, ~90
  `server/assets/llms/**` files, `packages/mcp/data/components.json`) that
  are stale legacy at HEAD (committed index.json: 285 modules vs 133 from
  the current typedoc-0.28.20 pipeline — pre-existing gap, predates this
  campaign). They have been dirty since the Phase-0 baseline run and are
  deliberately NOT committed per batch (parity gates compare regenerated
  outputs, not the committed file). Decide at Phase 3: one
  "docs: regenerate apidoc artifacts" commit superseding the legacy, or
  leave the legacy. Do not `git add -A` over them.
- Internal `any` eradication campaign (2,652 + 160) — plan decision 4.
- `scripts/components/*.js` web-types/vetur metadata generation (third
  hand-written copy).
- forms `types.d.ts` duplicates primevue/passthrough's
  `PassThroughMergePropsType`/`PassThroughOptions` — future dedupe; Phase 2
  must not widen it.
- themes `types/**` + nuxt-module virtual stubs (declaration-first, out of
  scope).
- `instance: any` wave in PT method options.