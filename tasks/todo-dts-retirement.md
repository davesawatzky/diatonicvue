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

- [ ] T0.1 apidoc baseline: `pnpm build:apidoc` on master — record exit +
      `apps/showcase/doc/common/apidoc/index.json` state (tracked; parity
      harness for all later batches).
- [ ] T0.2 generator probe: a types module + type-based macros importing it.
      Record: `./Badge` resolution order when `<Component>.ts` sits beside
      `<Component>.vue` (or adopt collision-free `types.ts` — primevue has
      zero `.ts` in src today, no precedent); vue 3.5.47 imported-type macro
      support; `tsc --emitDeclarationOnly` output for the types module
      (filename/shape, JSDoc preservation, `EmitFn`/`PassThrough`/
      `HintedString`/`DesignToken` handling); an **exported data-shape
      interface** (MenuItem-style) end-to-end → generator architecture
      decision: (a) tsc emit + AST-assembled wrapper, or (b) vue-tsc SFC
      emit + template merge. Also decide the style-module pattern
      (`.js`→`.ts` vs generated pair).
- [ ] T0.3 types into the types module: Props/Slots/EmitsOptions + PT family
      out of `Badge.d.ts` into the sibling module (naming per T0.2);
      `Badge.vue` macros import them; runtime surface diff reviewed
      (behavior unchanged).
- [ ] T0.4 `scripts/generate-dts.mjs`: reproduce current `Badge.d.ts` shape
      from source (header/@module, PT template, GlobalComponents block,
      `DefineComponent` wrapper); replace hand-written file; diff reviewed.
      Lockstep: prebuild.mjs scanner if file shapes change.
- [ ] T0.5 verify: primevue + showcase typecheck · Badge unit specs ·
      apidoc `index.json` diff empty/intended-only · `build:lib` →
      `dist/badge/index.d.ts` parity.
- [ ] **Checkpoint**: user reviews Badge d.ts diff + apidoc parity +
      any-tightening calls before batching the remaining components.

## Phase 1: primevue components + styles

- [ ] Batch plan recorded (clusters — **menuitem + treenode first**:
      heaviest cross-component data-shape types, validate the shared-type
      path before volume; then DataTable family).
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
| — | — | — | — |

## Follow-ups recorded (not this plan)

- Internal `any` eradication campaign (2,652 + 160) — plan decision 4.
- `scripts/components/*.js` web-types/vetur metadata generation (third
  hand-written copy).
- forms `types.d.ts` duplicates primevue/passthrough's
  `PassThroughMergePropsType`/`PassThroughOptions` — future dedupe; Phase 2
  must not widen it.
- themes `types/**` + nuxt-module virtual stubs (declaration-first, out of
  scope).
- `instance: any` wave in PT method options.