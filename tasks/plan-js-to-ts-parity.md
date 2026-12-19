# Implementation Plan: JS→TS parity migration (diatonicvue)

Date: 2026-12-17 · Branch: `master` · Status: **COMPLETE** (closed — batches 1–10 + Core A–E + close-out; ledger `tasks/todo-js-to-ts-parity.md`; approved user 2026-12-17,
scope question: "Directives + services (Recommended)" then revised in the
same session: "I would like to change my mind. Do everything in DiatonicVue" —
full diatonicvue scope, styles included. **Amended 2026-12-17 post batch 1:**
core joins — "Proceed to batch 2, but also go through the same process in
core"; see the Scope amendment section)
Task tracking: `tasks/todo-js-to-ts-parity.md` (new files per standing
convention; `tasks/todo.md` / `tasks/plan.md` untouched).

Ask from user 2026-12-17: migrate `keyfilter` — and every other diatonicvue
directory still not in TypeScript — to the same level of completion as the
converted components. Revised scope: **everything in diatonicvue**.

## Overview

The dts-retirement campaign (2026-12-14/15) moved types into source: every
component/style/directive/service declares its public shapes in a `<X>.ts`
types module, and the checked-in `.d.ts` files became generated artifacts
drift-checked by `pnpm dts:drift`. The any-eradication campaign then typed
the `.ts` surface down to the ratchet baselines. What neither campaign
touched: the **runtimes**. `packages/diatonicvue/src` still carries 155
non-spec `.js` files — the type modules are types-only companions of
untyped JS.

Goal: every hand-written diatonicvue runtime becomes TypeScript, merged into
its existing `<X>.ts` module (runtime + types in one source of truth), with
the `.d.ts` surface staying generated + drift-checked and the **public API
unchanged** (same declarations, same apidoc paths, zero runtime behavior
delta).

## Measured inventory (2026-12-17, at campaign base)

`find packages/diatonicvue/src -name '*.js' ! -name '*.spec.js'` → **155**:

| Category | Count | Files | Existing `.ts` types module |
|---|---|---|---|
| Style runtimes | 123 | `<dir>/style/<X>Style.js` | yes (`<X>Style.ts`: classes enum + interface) |
| Directive runtimes | 7 | keyfilter/ripple/styleclass/focustrap/animateonscroll/tooltip/badgedirective `<X>.js` | yes (`<X>.ts`: Binding + PT family) |
| Base\* directive classes | 7 | `<dir>/Base<X>.js` (8 lines each, internal-only — each imported solely by its sibling runtime) | no |
| Services | 6 | config/Config.js (2 lines), confirmationservice (18), dialogservice (28), terminalservice (3), toastservice (24), utils/Utils.js (10), passthrough/index.js (17) — 7 dirs, 100 lines | yes (all have `<X>.ts`) |
| Event buses | 4 | toast/overlay/confirmation/dynamicdialog eventbus (3-line `EventBus()` each) | no — and **no d.ts at all today** |
| Composables | 4 | useconfirm/useDialog/usetoast (13 lines each, `inject(Symbol)` + throw) + usestyle (1-line re-export of `@diatonicvue/core/usestyle`) | no — hand-written `.d.ts` shadows exist (legacy 342-era) |
| Tree service | 1 | tree/TreeDragDropService.js (48 lines; imported by Tree.vue + TreeNode.vue) | no |
| Generated barrels | 2 | index.js (778), umd/diatonicvue.js (800) — prebuild outputs | n/a — **out of scope** (AD-6) |

Plus 80 `*.spec.js` test files — **out of scope** (AD-6).
Core (20 `.js`) and forms (9 `.js`) runtimes: **out of scope** (user said
diatonicvue; recorded as follow-up candidates). *(Superseded 2026-12-17:
core joins the campaign — see Scope amendment; forms remain out.)*

## Architecture Decisions

- **AD-1 — Merge, don't parallel-file.** The runtime joins its existing
  `<X>.ts` types module (delete `<X>.js`). One file = one module = the
  source of truth for both runtime and types; the generator keeps working
  unchanged as the d.ts producer (`findTypesModules` already walks every
  non-`.d.ts` `.ts`). Modules with no types module (Base\*, buses,
  composables, TreeDragDropService) get a new `<X>.ts` carrying runtime +
  inline types. No second runtime file, no renaming — the folder
  `package.json` `main`/`module` and the exports map follow the file.
- **AD-2 — `.d.ts` stays a generated artifact.** After each merge,
  `generate:dts` re-emits the d.ts; `dts:drift` must stay green. The
  generator gains one capability — **runtime-module mode**: when the emit
  of a module contains its own `export default`, the wrapper synthesis
  (component `DefineComponent` / directive `ObjectDirective`) is skipped and
  the emit stands alone (plus house-style eslint pass). Pure types modules
  (menuitem/treenode/options) and all component/style modules keep their
  current behavior byte-for-byte.
- **AD-3 — Public surface parity is a hard gate.** The merged module's
  default export keeps its published shape: directives annotate
  `const <X>: ObjectDirective` (today's synthesized wrapper type) unless
  evidence justifies a precise type (then: flag-list row + apidoc budget);
  composables carry their hand-written shadow return types as explicit
  annotations (ConfirmationOptions/DynamicDialogOptions/ToastServiceMethods
  are already-published imports). Gate: apidoc parity **0 lost paths**
  (`diff-apidoc.mjs --semantic` vs a fresh pristine-HEAD baseline) + d.ts
  diff review per batch (additions allowed, changes flagged).
- **AD-4 — Infra chain (one-time, batch 1).** Four touch points, all
  validated end-to-end by the keyfilter pilot before any other module moves:
  1. `prebuild.mjs` scanner: match `.ts` runtime files (`.d.ts` is already
     excluded by construction — `X.d.ts` splits to name `x.d` ≠ folder);
     style scan gains `.ts` (the recorded dts-retirement follow-up);
     UMD template's hardcoded composable paths `.js` → `.ts`.
  2. `rollup.config.mjs` `addFile`: a `.ts`-only match is a runtime entry
     iff it carries a default export (pure types modules never do);
     `addStyle` needs no change (the `.js`-wins guard self-disables once the
     `.js` is gone); `addPassThrough`/`addLibrary` hardcoded paths follow
     the files.
  3. Folder `package.json` per converted dir: `main`/`module` → `./<X>.ts`
     (core `usebase/` precedent), `types` stays `./<X>.d.ts`; event-bus
     folders gain the `types` field they never had.
  4. Root `packages/diatonicvue/package.json` exports map: regenerated by
     prebuild — committed as an intended change (it is tracked + generated;
     the campaign's dirty-artifact rule covers apidoc/llms/mcp data, not
     this).
- **AD-5 — BaseDirective typing resolved in the pilot, in-scope.** The
  core `basedirective` types module declares the hook/instance interfaces
  but **no default export**, so `import BaseDirective from
  '@diatonicvue/core/basedirective'` gives a synthetic-default namespace with
  no `extend`. Pilot tries, in order: (1) diatonicvue-local structural
  interface + minimal cast (zero `any`, zero core churn — preferred);
  (2) module augmentation from a diatonicvue file; (3) core types-module
  enabler — **only with explicit user approval** (touches a second package
  + core d.ts surface). The directive-definition `this` (Options-API-style
  cross-method references: `this.DEFAULT_PATTERNS`, `this.getTarget(el)`)
  gets local self-referential interfaces per directive — no `any` (ratchet
  is a hard ceiling at 1720).
- **AD-6 — Out of scope (recorded, not silently dropped).** 80 spec files
  (test code, never converted by any prior campaign); generated barrels
  `index.js`/`index.d.ts`/`umd/diatonicvue.js` (prebuild outputs — content
  auto-follows converted modules via the AD-4 scanner; converting the
  barrels themselves would churn main/module/rollup entries for zero type
  gain, since types resolve through `index.d.ts`); core/forms/icons
  runtimes; themes.
- **AD-7 — Runtime behavior unchanged.** Zero runtime delta per module
  (merge = move + type annotations only; no logic edits). Ripple has a spec
  (runtime parity gate); directive behavior otherwise validated through
  showcase usage + preview smoke; `pnpm build:packages` dist parity at the
  pilot and after the style batches.

## Batch plan

- **Batch 1 — keyfilter pilot + infra chain.** BaseKeyFilter.js +
  KeyFilter.js merged into the existing KeyFilter.ts; AD-4 infra changes;
  generator runtime-module mode; regenerate + drift; exports map; full
  gate sweep (typecheck ×11 · unit 439P/0F · lint 0E/3687W solo · ratchet ·
  apidoc parity · `build:packages` + dist spot-check · preview :3000).
  Validates AD-1..AD-5 end-to-end. Checkpoint: user reviews the KeyFilter
  d.ts diff + infra diff before volume.
- **Batch 2 — directives, easy cluster:** ripple (+ spec) ·
  animateonscroll · badgedirective (81–115-line runtimes).
- **Batch 3 — directives, medium:** focustrap (132) · styleclass (242).
- **Batch 4 — tooltip** (583 lines — the hardest runtime; own batch).
- **Batch 5 — services + tree:** Config · ConfirmationService ·
  DialogService · TerminalService · ToastService · Utils · passthrough/index
  · TreeDragDropService (Tree.vue/TreeNode.vue consumers typecheck against
  the new shapes — fix-forward, evidence-driven).
- **Batch 6 — buses + composables:** 4 event buses (gain their first-ever
  types via the generator; folder `types` fields) + 4 composables (shadow
  `.d.ts` → generated; surface parity gate AD-3).
- **Batches 7+ — styles (123).** Mechanical merge (`BaseStyle.extend`
  default + existing enum/interface), split into alphabetical sub-batches
  (~30 each) at execution time. Style d.ts are outside the apidoc baseline
  (no `<x>style` keys — recorded pipeline gap), so gates = drift +
  typecheck + build; the post-merge default export also retires the
  TS2613 class of risk (batch 2.4 dts-retirement finding) for every style
  subpath.

Per-batch gate loop (established campaign discipline): diatonicvue typecheck ·
full root typecheck (11 pkgs incl. volt) · unit 439P/0F · lint 0E/3687W (solo
run) · `dts:drift` · ratchet recount (diatonicvue ≤ 1720 — expect decreases as
merged files drop no new `any`) · apidoc parity when the public surface
touched · explicit-file-list commits (`refactor(diatonicvue): batch <id> — …`)
+ docs backfill commits. Generated apidoc/llms/mcp artifacts stay dirty.

## Gate baselines (campaign base, 2026-12-17)

- typecheck: 0 errors across all 11 packages (`pnpm typecheck`)
- unit: 439P/0F of 439 (80 files) — re-verified at batch 1 start
- lint: 0E/866W (`pnpm lint`, solo) — *superseded 2026-12-17: the plan's
  866W predates the intentional `ts/no-explicit-any: warn` enablement
  (`23be45b86`); live measured baseline 0E/3687W, hard gate remains 0E*
- ratchet: diatonicvue 1720 · core 351 · icons 5 · forms 131
- apidoc: fresh pristine-HEAD baseline regenerated at batch 1 (the committed
  `index.json` is stale legacy — parity compares regenerated outputs)
- `build:packages` green; preview :3000 HTTP 200 + teardown

## Risks and mitigations

- **BaseDirective default-import typing** (AD-5) — pilot-resolved; worst
  case escalates to the user rather than reaching into core silently.
- **Directive `this` typing** — local self-referential interfaces; ripple
  spec + preview smoke catch behavior drift.
- **Infra chain regression** (prebuild/rollup/generator are shared with
  core/forms/icons builds) — pilot runs the FULL build chain; the generator
  change is additive (runtime detection only fires on modules that emit a
  default export — no current pure types module does).
- **Style-batch volume** (123) — mechanical + drift/typecheck gates per
  sub-batch; a single bad merge is a one-file revert.
- **Composable shadow → generated d.ts** — hand-written shapes preserved as
  source annotations; d.ts diff must be empty-or-explained per batch.
- **UMD barrel `.ts` paths** — rollup tsPlugin already transforms plain
  `.ts`; the pilot's UMD build proves it for keyfilter before volume.

## Scope amendment (2026-12-17, after batch 1)

User at the batch-1 checkpoint: *"Proceed to batch 2, but also go through
the same process in core."* — `packages/core` joins the campaign; the same
merge-into-typed-module process, the same AD gates, the same batch
discipline. **forms/icons remain out of scope** (AD-6 amended for core
only). This is also the explicit approval AD-5 option 3 required for core
touch — it opens the cast-retirement path (below).

Measured core inventory (2026-12-17, at `3388ad9fa`): **20 non-spec
`.js`** — api 6 (Api 7 · FilterMatchMode 20 · FilterOperator 6 ·
FilterService 275 · PrimeIcons 310 · ToastSeverity 8) · base 2 (Base 18 —
no types module, no d.ts, internal-only · BaseStyle 113) ·
basecomponent/style 1 (BaseComponentStyle 5) · basedirective 1
(BaseDirective 342) · config 1 (DiatonicVue 357) · service 1 (DiatonicVueService
3) · index.js 1 (31, hand-written barrel) · useattrselector 1 (7) · useid
1 (8) · usestyle 1 (113) · utils 4 (Utils 30 · ConnectedOverlayScrollHandler
· HelperSet · UniqueComponentId). No core specs.

Core mechanics that differ from diatonicvue (recon 2026-12-17):

- Core **reuses the diatonicvue generator** (`generate:dts --package core` +
  dir list); runtime-module mode already verified idempotent there (drift
  green at batch 1). `usebase*` are hand-maintained mirrors excluded from
  generation — untouched by this campaign (already `.ts`).
- Core `addFile` already implements the `.ts` runtime contract
  (folder-package main/module → `.ts`, the `usebase*` shape) — **no rollup
  guard change needed**; the hardcoded `addCore` paths (config/service) and
  diatonicvue's rollup alias replacements (`@diatonicvue/core/*` → `../core/src/
  *.js`) follow the files per conversion.
- Core prebuild generates no barrels; the root exports map is
  hand-maintained — each conversion edits folder `package.json` + exports
  map entries by hand.
- Core tsconfig: `strict: true`, `skipLibCheck: true` (diatonicvue has
  `false`) — merged runtimes must hold up under both.
- `base` has no d.ts today and stays out of the generate list — its merge
  adds a types module with **no surface change** (AD-3 trivially holds).

Core batch plan (after diatonicvue batches 2–6, before the styles phase):

- **Core A — pilot + chain:** DiatonicVueService (3) · UseAttrSelector (7) ·
  UseId (8) — three tiny merges validating the full core chain (folder pkg
  → exports map → diatonicvue alias → core rollup → generate:dts → drift).
- **Core B — api + utils:** the 6-file api dir (merge target + the
  no-d.ts siblings' fate is an evidence question — recon at batch time) +
  the 4-file utils dir (folder-level merge; mixed `.js` imports must not
  straddle).
- **Core C — basedirective (342, own batch):** the campaign's hardest
  typing task next to tooltip, and the AD-5 enabler — the merged emit
  carries `export default`, so the generated d.ts gains the default-export
  declaration (additive surface — flag-list row). Follow-up decision point:
  retire the diatonicvue structural cast (7 `Base<X>.js` + keyfilter) in a
  cross-package fix-forward, or keep the proven bridge. Default: propose
  retirement at close-out, user decides.
- **Core D — config + usestyle:** DiatonicVue (357) · UseStyle (113) — the
  two medium/big singletons; `addCore` hardcoded paths follow.
- **Core E — base + core styles:** Base.js (new `.ts`, AD-1 new-file rule,
  no d.ts) · BaseStyle (113) · BaseComponentStyle (5) — the style merges
  follow the mechanical pattern of the diatonicvue styles phase (phantom
  enums become real runtime enums — same documented deviation).
- `index.js` (31-line hand-written re-export barrel): **leave** — same
  AD-6 logic as the diatonicvue barrels (re-exports only, zero type gain);
  revisited at close-out.

Core gate loop (extends the diatonicvue one): typecheck ×11 · lint 0E/3687W
solo · `dts:drift` (4 packages — core included) · ratchet **core ≤ 351** ·
unit 439P/0F (diatonicvue suite exercises core consumers) · apidoc N/A (core
is outside apidoc) · `build:packages` at phase end.