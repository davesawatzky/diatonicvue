# Implementation Plan: .d.ts retirement — types into source

Date: 2026-12-14 · Branch: `master` · Status: **COMPLETE** (approved user 2026-12-14:
"I approve the plan. For #4, we'll ratchet here and work on the eradication
later.") — 52 commits; full record + commit hashes in `tasks/todo-dts-retirement.md`;
the deferred full-`any` eradication ran as `plan-any-eradication.md` (itself complete)
Task tracking: `tasks/todo-dts-retirement.md` (new files per standing
convention; `tasks/todo.md` / `tasks/plan.md` untouched).

Ask from user 2026-12-14: "Let's do that. Create a plan for .d.ts retirement.
I also notice that the components have a lot of 'any' types. This plan will
probably deal with that."

Prerequisite met: the strict-TS campaign (`plan-strict-typescript.md`,
COMPLETE) left all 11 typecheck gates green + `build:check` enforcing — the
safety net this campaign needs to convert 340+ components against.

## Overview

Every public component declares its types twice: once implicitly in the
runtime `defineProps({...})` / `.js` implementation, and once in a
hand-written `.d.ts` shadow that nothing ever imports. The two are kept in
sync by convention only — no gate can detect drift (TS resolves `.vue`/`.ts`
before sibling `.d.ts`, so the shadows are inert to the compiler but
load-bearing for `types` resolution, dist, Typedoc, and the IDE). One live
drift case already exists: core's 3 `.ts` composables ship stale shadow
`.d.ts` files to dist (see Phase 2).

Goal: **the source of truth for types becomes the source** — type-based
`defineProps<T>()` / `defineSlots` / `defineEmits` macros in SFCs, their
interfaces in a sibling `.ts` types module per component (decision 6) — and
the hand-written `.d.ts` files become **generated
artifacts**: regenerated from source, checked in (so gates, fresh clone,
Typedoc, and dist keep working unchanged), and drift-checked in CI.

Why not delete outright (measured, not assumed):
- Typedoc 0.28.20 — the apidoc pipeline — has **no `.vue` support** (zero
  `.vue` handling in its bundle) and reads packages through their declaration
  surface (`entryPointStrategy: 'expand'` over `packages/diatonicvue` +
  `packages/forms`).
- The dist pipeline (`copyDependencies` + `renameDTSFile`) and every
  per-directory `package.json` `types` field assume `.d.ts` files.
- A fresh clone must pass `pnpm typecheck` without a build first.
Generated-but-checked-in satisfies all four; deletion would require
re-plumbing all four for no upside.

## Measured baseline (2026-12-14)

Hand-written `.d.ts` (git-tracked, `src/` trees of the 4 library packages):
**342** — diatonicvue 262 · icons 51 · forms 12 · core 17.
Out of scope (verified different pattern): themes `types/**` design-token
declarations (~60, declaration-first, no impl shadow) + presets/src barrels;
nuxt-module virtual-module stubs.

| Package | d.ts | breakdown | impl | `any` in d.ts |
|---|---|---|---|---|
| diatonicvue | 262 | 138 component-level (≈116 SFC shadows + ≈21 JS-module + passthrough) + 123 style + 1 auto-gen barrel | 160 `.vue` (all `lang="ts"`) + 155 `.js` | 1,149 in 130 files (129/138 component-level contain `any`) |
| icons | 51 | 48 icon SFC shadows + baseicon + 1 auto-gen barrel + 1 | 48 `.vue` | 3 |
| forms | 12 | Form/FormField + 2 style + 5 resolver + index + types + useform | 2 `.vue` + `.js` resolvers | 65 in 4 files |
| core | 17 | 10 `.js` shadows + 3 type-only (no runtime: BaseComponent/BaseEditableHolder/BaseInput) + 3 `.ts` shadows (dead to compiler, **shipped to dist — drift live today**) + 1 hand-written barrel (`EmitFn`/`PublicProps` foundation) | 13 `.js` + 3 `.ts` | 183 in 12 files |

Component macros (diatonicvue src): 0/160 type-based `defineProps`, 160 runtime
`defineProps`, 0 type-based + 98 runtime `defineEmits`, 0 `defineSlots`
either form, 0 `defineModel`, exactly **1** runtime prop `validator`
(InputNumber.vue). No `.vue` file exports a `*Props` interface yet. 44
internal SFCs (DataTable `FooterCell`/`BodyRow`, paginator links, `TreeNode`,
`*Sub` menus…) have no d.ts shadow — untyped by design, nothing to retire.

`any` census — public surface: **1,400** occurrences (diatonicvue 1,149 + core
183 + forms 65 + icons 3); recurring patterns: `instance: any` in PT method
options, `[key: string]: any` PT attribute bags, `DesignToken<any>`,
`(...args: any)` in `PassThroughMergePropsType`. Internal: diatonicvue `.vue`
**2,652** occurrences in 128 files (mostly strict-campaign implicit-any
annotations: `ref<any>`, `(tab: any)`), core `.ts` 160 (3 files). eslint has
no `no-explicit-any` rule → nothing gates `any` today.

Shared types (measured 2026-12-14) — three layers:
1. **core foundation**: every component d.ts imports `BaseStyle` (123
   importers), `PassThrough` (121), `DesignToken` (119), `EmitFn` (116),
   `DefineComponent` (116), `ComponentHooks` (112), `HintedString` (57) from
   `@diatonicvue/core` — all hand-written core d.ts (Phase 2). Ordering is
   safe: generated diatonicvue d.ts keep their `@diatonicvue/core/...` imports
   until core is retired.
2. **shared modules / cross-component types**: `diatonicvue/passthrough` (120
   d.ts importers); cross-component PT families (`button` 19 importers,
   `inputtext` 13, `menuitem` 12, `virtualscroller` 9, `chip`/`inputicon`/
   `iconfield` 7 each, `paginator` 6 — parents type embedded children's PT
   options); **data-shape types with no props home**: `MenuItem`
   (`menuitem/MenuItem.d.ts` — 12 d.ts + `SplitButton.vue` + showcase),
   `TreeNode` (`treenode/TreeNode.d.ts` — tree d.ts + `TreeSelect.vue` + 15
   showcase type-imports), `PaginatorState`, `VirtualScrollerProps`/
   `ItemOptions`/`LoaderOptions` (9 d.ts + 5 `.vue`),
   `AutoCompleteCompleteEvent` (showcase).
3. **named-export surface**: 1,452 named type exports across diatonicvue d.ts;
   showcase imports prove named types are a hard public contract — the
   generator must preserve the full export surface, not just the default
   `DefineComponent`.

Resolution contract (what must keep working):
- Monorepo: tsconfig paths `diatonicvue/*` → `packages/diatonicvue/src/*` →
  directory `package.json` `types: ./X.d.ts` (verified: generated `.nuxt`
  tsconfig + `badge/package.json`).
- Published: `publishConfig.exports['./*'].types = ./*/index.d.ts`; dist
  copies are renames of source d.ts (postbuild `copyDependencies` copies
  `*.d.ts` + `*.vue`, then `renameDTSFile(dir, 'index')`).
- Typedoc: apidoc script extracts props via the d.ts **shape** —
  `DefineComponent<Props, Slots, Emits>` (`extendedTypes[0].typeArguments[0]
  ._target`), `@module`/`@group Component` JSDoc, per-member JSDoc. Output
  `apps/showcase/doc/common/apidoc/index.json` is **tracked** → ready-made
  parity harness.
- Each component d.ts also carries the `declare module 'vue'`
  `GlobalComponents` augmentation — the only mechanism typing unimported
  `<Badge>`-style templates. Must survive generation.

Build-pipeline coupling (lockstep edits required):
- `diatonicvue/scripts/prebuild.mjs` scanner matches `(.vue)$|(.js)$`
  (components) and `(.js)$` (styles) and generates the export barrels +
  `index.d.ts`; icons' prebuild likewise (and already skips `.d.ts` in its
  exports scan — precedent).
- `scripts/components/*.js` (build-api.js → web-types.json/vetur) is a
  **third** hand-written copy of prop metadata — same drift disease, out of
  scope, flagged below. **(Resolved 2026-12-18: retired entirely — the
  hand-written metadata + build-api pipeline + web-types/vetur manifest
  fields were deleted; see tasks/todo.md.)**

## Decisions (proposed)

1. **End state: generated checked-in d.ts, not file deletion.** Types live
   in source; d.ts are regenerated by a `generate-dts` script, committed,
   and drift-checked (`generate && git diff --exit-code`). Forced by the
   Typedoc/dist/fresh-clone facts above; the deletion variant (vue-tsc
   `.vue`-resolution everywhere + apidoc rewrite + build-order-coupled
   gates) is strictly more risk with no upside.
2. **Public API shape parity — full export surface.** Generated d.ts
   preserve the current shape: `DefineComponent<Props, Slots, Emits>`
   default export, `GlobalComponents` augmentation, PT type family
   (`<X>PassThroughOptions/MethodOptions/Attributes/OptionType`),
   `<X>Props/Slots/EmitsOptions` interfaces, JSDoc (`@module`,
   `@group Component`, per-member), **and every named export** (1,452 in
   diatonicvue — cross-component + showcase imports make named types part of
   the contract, e.g. `MenuItem`, `TreeNode`, `PaginatorState`,
   `VirtualScrollerProps`, `AutoCompleteCompleteEvent`). Verification:
   per-component review + tracked apidoc `index.json` diff (only intended
   changes) — mirrors strict-TS decision 2's flag-list discipline.
3. **Public-surface `any` is in scope, per component.** As each component's
   types move into source, its d.ts `any`s get real types or a flag-list
   entry. Not all are removable in one pass (`instance: any` → real instance
   typing is cross-cutting); the flag list is the contract, not a quota.
4. **Internal `any` is ratcheted, not eradicated, here.** A count script
   baselines per package; totals may only decrease. Full eradication (2,652
   + 160) is a named follow-up campaign, not a prerequisite. *(Confirmed by
   user 2026-12-14.)*
5. **Gate teeth.** Drift check wired into `build:check` once the generator
   stabilizes (Phase 3; placement user's call). The hand-written-count
   ratchet is transitional only — redundant once drift-check lands.
6. **Type home: sibling `.ts` types module per component** (not the SFC).
   `<X>Props`/`<X>Slots`/PT family + data-shape types (`MenuItem`,
   `TreeNode`, …) live in a `.ts` module beside the SFC; the SFC imports
   them into the type-based macros. Rationale: data-shape types have no
   props home and are consumed cross-component (parking them in an internal
   subcomponent's SFC would create `.vue`→`.vue` type imports); one uniform
   rule beats a hybrid; migration is mechanical (d.ts content moves
   near-verbatim, JSDoc included); pure-TS declaration emit is reliable
   (spike risk drops); avoids ~60–80 lines of PT boilerplate in 160
   daily-edit files. The SFC keeps template + `withDefaults` + logic +
   macros. Preconditions verified: Vue 3.5.47 supports imported types in
   `defineProps`/`defineSlots`/`defineEmits` (since 3.3). Spike must
   confirm: `./Badge` resolution order when `<Component>.ts` sits beside
   `<Component>.vue` (or adopt a collision-free name like `types.ts` —
   diatonicvue has zero `.ts` in src today, no precedent); the generator
   inlines declarations into the generated d.ts (re-exports break — dist
   ships neither the `.ts`); the types module stays pure-type (erasable) or
   prebuild-scanner lockstep applies.

## Phases

### Phase 0: generator spike — Badge end-to-end

- T0.1 apidoc baseline: run `pnpm build:apidoc` on master; record exit +
  `index.json` state (tracked file → parity harness for every later batch).
- T0.2 generator probe: a types module (`Badge.ts` or `types.ts` — naming
  decided here) + type-based macros importing it. Record: `./Badge`
  resolution order when `<Component>.ts` sits beside `<Component>.vue`
  (.ts vs .vue under vue-tsc) or adopt the collision-free name; vue 3.5.47
  imported-type support in `defineProps`/`defineSlots`/`defineEmits`;
  `tsc --emitDeclarationOnly` output for the types module (filename/shape,
  JSDoc preservation, `EmitFn`/`PassThrough`/`HintedString`/`DesignToken`
  handling); an **exported data-shape interface** (MenuItem-style) through
  the whole path. Decides generator architecture: (a) tsc emit of the types
  module + AST-assembled wrapper, or (b) vue-tsc SFC emit + template merge.
- T0.3 types into the types module: move `BadgeProps`/`BadgeSlots`/
  `BadgeEmitsOptions` + PT family from `Badge.d.ts` into the sibling types
  module (naming per T0.2); switch `Badge.vue` to type-based
  `defineProps<BadgeProps>()`, `defineSlots<BadgeSlots>()`,
  `defineEmits<...>()` importing them; runtime behavior unchanged (props
  surface diff reviewed).
- T0.4 generator: `scripts/generate-dts.mjs` reproduces the exact current
  `Badge.d.ts` shape from source (header/@module, PT template,
  GlobalComponents block, DefineComponent wrapper); hand-written Badge.d.ts
  replaced by its generated output; diff reviewed.
- T0.5 verify: diatonicvue + showcase typecheck green · Badge unit specs pass ·
  apidoc regenerate → `index.json` diff empty (or intended-only) ·
  `build:lib` → `dist/badge/index.d.ts` parity vs pre-change dist.
- **Checkpoint**: user reviews the Badge d.ts diff, apidoc parity, and the
  any-tightening calls before the remaining components are batched.

### Phase 1: diatonicvue — 137 component shadows + 123 styles

- Batches by component cluster — **`menuitem` + `treenode` first** (the
  heaviest cross-component data-shape types; they validate the shared-type
  path — source home for the interface + named-export preservation — before
  volume), then DataTable family (largest surface), mirroring the strict-TS
  batch pattern. Per batch: types into the types module → public-`any`
  tightening → regenerate → gates (diatonicvue + showcase typecheck, unit
  suite) → apidoc parity → flag list update.
- Styles (123): **RESOLVED at the Phase 0 emit probe (batch 1.31) — Option B
  (keep the pair, generate)**. The plan's premise failed the probe: ZERO
  runtime `.js` style files contain enums — `enum <X>Classes` exists only in
  the d.ts (phantom type-only export; 0 consumers import `*Classes`). Option
  A (`.js` → `.ts`, enum in the bundle) would change the runtime output;
  Option B adds a type-only `.ts` companion (`src/<dir>/style/<X>Style.ts`,
  verbatim derivation of the d.ts) as the generator source, generates the
  d.ts from it, and leaves the runtime `.js` untouched. Verified end-to-end
  on Button: rollup `addStyle` skips a `.ts` whose stem has a `.js` (dist
  byte-identical); prebuild `(.js)$` scanner needs no lockstep change;
  resolution unchanged (style-dir `package.json` `types` → d.ts; the `.ts`
  is a program member only); apidoc never indexed style modules (parity 0
  new paths); tsc emit cosmetics (`export declare enum`, multi-line empty
  interface) accepted — the generated d.ts is the new truth; eslint
  `no-unused-vars` exemption extended to style `.ts` (enum members = public
  style API). Evidence: todo batch 1.31.
- InputNumber (the 1 validator): type-based macros can't express validators —
  keep runtime `defineProps` with `PropType<...>` literal annotations
  (documented deviation) or attach the validator post-conversion; resolve in
  Phase 1, flag either way.
- The ≈21 JS-module d.ts (composables/services/passthrough): same
  treatment — types into `.ts` sources (or the module's JSDoc), generate.
- 44 internal SFCs + 13 untyped `.js`: no shadows to retire; their internal
  `any` falls under the decision-4 ratchet.

### Phase 2: icons (48) · forms (11) · core (16)

Status: infrastructure landed in batch 2.1 (generator `--package` flag,
per-package `generate:dts` scripts, priority resolver + same-stem skip in
all three packages' rollup/prebuild). Corrections found while verifying the
plan (2026-12-15, recorded in the todo):

- icons: 47 `XIcon.d.ts` are identical-shape (`declare class XIcon extends
  Icon {}` + GlobalComponents augmentation + default export) with NO header
  JSDoc — the generator's header-first wrapper derivation throws on them.
  Decision for 2.2: derive the `.ts` module verbatim (style-phase plain-copy
  mode) and let the d.ts stay byte-identical via `tsc` re-emit; headers are
  NOT invented (they'd become apidoc/typedoc truth). `BaseIcon.d.ts` is a
  `declare const Icon: DefineComponent<…>` triple (no `@module` header) —
  NOT a wrapper; stays hand-written. `BaseIconStyle.d.ts` = style pattern.
  Prebuild's auto-generated `index.d.ts` barrel = out of scope.
- forms: Form/FormField are wrapper-shaped (diatonicvue derivation applies);
  5 resolver stubs (`export * from '@primeuix/forms/resolvers/<x>'`, zod
  stays gate-excluded); `types.d.ts` → `.ts` directly. **Correction**:
  `useform/` HAS a runtime `index.js` (the `useForm` implementation) — it
  follows the `.js`-shadow companion pattern (`useFormOptions.ts` +
  generated d.ts), not "no runtime to shadow". Baseline apidoc has ZERO
  forms keys → parity gate = 0 new keys; forms changes gated by typecheck +
  build.
- core: convert the 8 `.js`-shadow modules to `.ts` using the d.ts as the
  spec; 3 type-only modules → `.ts`; hand-written `index.d.ts`
  (`EmitFn`/`PublicProps`/`UnionToIntersection`) → `index.ts`. **Correction**:
  the 3 dead `.ts` shadows in core (`UseBaseComponent`/`UseBaseEditableHolder`/
  `UseBaseInput` pairs; icons has its own `UseBaseIcon` pair) are NOT deleted — the plan's
  "let dist take declarations from tsc emit" premise is false
  (`scripts/rollup-plugin-ts.mjs` is transpile-only; dist types = the copied
  hand-written d.ts) and the mirrors are load-bearing hand-maintained shapes
  (looser `Record<string, any>` vs the `.ts` inferred types; "Keep in sync
  with the source" contract). Generating from `.ts` would change the public
  surface. KEPT as hand-written; deletion deferred to the follow-up
  campaign. Core has no apidoc coverage → gate = typecheck + build + the
  dist md5 sweep discipline.

### Phase 3: enforce + record

- T3.1 drift check: `generate-dts` all packages + `git diff --exit-code`;
  wire into `build:check` (placement per decision 5).
- T3.2 `any` ratchet script: per-package counts (public d.ts + internal
  source), baselines recorded, fails on increase.
- T3.3 full verification: `build:check` chain green · `build:packages` exit
  0 + dist type-surface parity review · apidoc `index.json` diff = intended
  only · unit suite baseline (3F/435P of 438) · lint 0E/302W.
- T3.4 final record in the todo file; flag list closed or handed to the
  follow-up campaign.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Declaration emit / JSDoc fidelity inadequate | High | types module is pure TS → `tsc` emit is the primary path (decision 6); vue-tsc SFC emit is fallback only; Badge parity proven before batching |
| Typedoc parity (grouping, prop tables, JSDoc) | High | tracked `index.json` diff per batch; only intended changes (decision 2) |
| prebuild scanner lockstep breaks build | Med | Phase 0 touches it first; `build:lib` exit-0 verified per batch |
| `GlobalComponents` augmentation lost → template type errors in docs | Med | generator template preserves the block; showcase+volt typecheck catch regressions per batch |
| generated d.ts drifts from source (new disease) | Med | drift check in `build:check` (T3.1) — the safeguard that makes checked-in generation safe |
| core `.js`→`.ts` is runtime code, not just types | Med | d.ts as spec + green unit suite per module; convert module-by-module |
| InputNumber validator vs type-based props | Low | single component; documented deviation or deferral (flag) |
| Scope creep (web-types, themes types) | Low | explicitly out of scope; flagged below |

## Out of scope / open items

- Internal `any` eradication (2,652 diatonicvue + 160 core) — follow-up
  campaign plan (decision 4); ratchet lands here.
- `scripts/components/*.js` (web-types/vetur metadata — third hand-written
  copy) → generate from the same source in a future campaign. **(Resolved
  2026-12-18: retired instead — deleted rather than regenerated; no
  in-repo consumers, Vetur is dead tooling, and the metadata had drifted
  (Button missing variant/fluid/badgeSeverity/as/asChild). See
  tasks/todo.md.)**
- forms `types.d.ts` duplicates diatonicvue/passthrough's
  `PassThroughMergePropsType`/`PassThroughOptions` (same drift disease) —
  flag for a future dedupe; forms Phase 2 migration must not widen it.
- themes `types/**` design-token declarations + nuxt-module virtual stubs —
  declaration-first modules with no impl shadow; different pattern, revisit
  only on request.
- `instance: any` in PT method options (candidate for a later `any` wave —
  cross-cutting component-instance typing).
- zod resolver types (forms gate exclusion) — upstream blocker, unchanged.
- Carried from strict-TS: playground gating, vue-tsc pin harmonization.

## Verification commands

- `pnpm --filter diatonicvue typecheck` · `pnpm --filter showcase typecheck` (per batch)
- `pnpm --filter diatonicvue test:unit` (baseline 3F/435P of 438)
- `pnpm build:apidoc` + `git diff apps/showcase/doc/common/apidoc/index.json` (parity)
- `pnpm run build:packages` (exit 0 + dist type-surface parity)
- `npx eslint <changed files>` from repo root (0 errors baseline)