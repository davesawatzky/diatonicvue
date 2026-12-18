# Task List: JS→TS parity migration (diatonicvue)

Companion to `tasks/plan-js-to-ts-parity.md`. **Approved 2026-12-17**
(scope: user first picked "Directives + services", then revised same
session: "Do everything in DiatonicVue" — styles included). Baselines
(2026-12-17, at campaign base `b16916d5d`):
155 non-spec `.js` in diatonicvue/src (123 style runtimes · 7 directive
runtimes · 7 Base\* classes · 7 service dirs/100 lines · 4 event buses ·
4 composables · TreeDragDropService · 2 generated barrels) · 80 spec files
(out of scope) · typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) ·
lint 0E/866W · ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 ·
dts:drift zero-diff · apidoc committed index.json stale legacy (parity vs
fresh regenerated baselines only).

Recording convention (from dts-retirement / any-eradication): every batch
appends findings, counts, and commit hashes here; public-API deviations go
on the flag list below; counts are re-measured, never quoted from memory.

**Scope amended 2026-12-17 (after batch 1):** user at the checkpoint —
"Proceed to batch 2, but also go through the same process in core." →
`packages/core` joins (plan amendment section carries the inventory +
core batch plan A–E); forms/icons stay out (AD-6 amended for core only);
AD-5 option 3's explicit-approval precondition is now met (cast
retirement = decision point at core C close-out — resolved 2026-12-17:
retired, user decision; see the Core C batch log).

## Phase 1: pilot + infra

- [x] Batch 1 — keyfilter pilot + AD-4 infra chain (prebuild scanner ·
      rollup addFile/addPassThrough · generator runtime-module mode ·
      folder + root package.json) · full gate sweep + `build:packages`
      dist parity + preview smoke · checkpoint: user reviews KeyFilter
      d.ts diff + infra diff before volume.

## Phase 2: directives

- [x] Batch 2 — ripple (+ spec) · animateonscroll · badgedirective.
- [x] Batch 3 — focustrap · styleclass.
- [x] Batch 4 — tooltip (583-line runtime, own batch).

## Phase 3: services + tree

- [x] Batch 5 — Config · ConfirmationService · DialogService ·
      TerminalService · ToastService · Utils · passthrough/index ·
      TreeDragDropService (+ Tree.vue/TreeNode.vue consumer fix-forward).

## Phase 4: buses + composables

- [x] Batch 6 — 4 event buses (first-ever types; folder `types` fields) ·
      4 composables (shadow d.ts → generated; AD-3 surface parity).

## Phase 4.5: core (scope amendment 2026-12-17)

- [x] Core A — DiatonicVueService · UseAttrSelector · UseId (pilot + full
      core chain: folder pkg → exports map → diatonicvue alias → core rollup
      → generate:dts → drift).
- [x] Core B — utils full merge · api 4 simple siblings → .ts (Api.js
      barrel + FilterService deferred — rationale in the batch log),
      folder-level merges.
- [x] Core C — basedirective (342 lines; AD-5 enabler — d.ts gains the
      default export; additive flag row) + cast-retirement decision point
      (resolved: retired — 7 bridges → direct default import,
      `3ba72c9e1`; see the batch log).
- [x] Core D — config/DiatonicVue (357) + usestyle/UseStyle (113); addCore
      hardcoded paths follow; d.ts additive flag row + the consumed-declare
      AD-1 exception (see the batch log).
- [x] Core E — base/Base (new .ts, no d.ts) + BaseStyle +
      BaseComponentStyle (mechanical style pattern); import-rename
      precedent + phantom-enum deviation (see the batch log). index.js
      barrel: leave (AD-6 logic), revisit at close-out.

## Phase 5: styles

- [x] Batch 7 — 30 style runtimes accordion→dataview (782 lines; uniform
      merge shape; `ClassParams` callback design, zero `any`; pointer
      flips with zero rollup changes; checkbox-omission finding — typecheck
      structurally cannot see a missing style default, unit tests are the
      gate; see the batch log).
- [x] Batch 8 — 30 style runtimes datepicker→knob (825 lines; generator
      preflight encodes the checkbox lesson — bidirectional census check;
      datepicker if/for body verbatim; mixed inlineStyles maps →
      per-callback annotation; inputchips forces structural props;
      verbatim typo preservation; see the batch log).
- [x] Batch 9 — 30 style runtimes listbox→slider (867 lines; 'plain'
      inlineStyles mode for plain-object-only maps; block-level census
      check; megamenu if/for body with the `let columnClass: string`
      annotation; truncated-recon lesson — vue-tsc is the authoritative
      callback-surface check; see the batch log).
- [x] Batch 10 — 33 style runtimes speeddial→virtualscroller (902
      lines; nested class-map mode for tabview; toast computed-key
      ClassParams; full-file recon — first-run typecheck 0E with no
      corrections; phase closed: all 123 style runtimes are typed
      modules; see the batch log).

## Final

- [x] Close-out — full `build:check` · `build:packages` · unit · preview
      smoke · ledger complete · follow-ups recorded (forms runtimes,
      spec files, generated barrels retired — plan AD-6; core runtimes
      completed in-campaign via Core A-E). See the close-out log.

## Public-API flag list (AD-3)

| Module | Surface | Evidence | Decision |
|---|---|---|---|
| `diatonicvue/passthrough` | `usePassThrough` d.ts: `pt1: object, pt2: object` → `pt1?: object, pt2?: object`; third param `options?` → `ptOptions?`; JSDoc added | batch-5 `git diff src/passthrough/index.d.ts` — one hunk, the batch's only non-whitespace declaration diff | **Verbatim wins:** `= {}` defaults kept in the runtime body (dropping them is an observable runtime change; the emitted optionality mirrors them), `ptOptions` identifier kept (the AD-7 normalized check strips param types but preserves identifiers). TS calls are positional — the rename breaks nothing. Zero `usePassThrough` callers in src. |
| `@diatonicvue/core/service` | d.ts gains `declare const DiatonicVueServiceInstance: EventBusOptions` + `export default DiatonicVueServiceInstance` (the interface stays verbatim) | core A `git diff src/service/DiatonicVueService.d.ts` — +2 lines, additive-only | Merge artifact: the runtime's default export must be declared; the ambient stub never declared it. Additive — existing named-type consumers unaffected (`export *` doesn't carry defaults); the default-import consumers are untyped `.js`. Const named `…Instance`, not `DiatonicVueService`: ts/no-redeclare rejects the interface+const same-name pair (probe-verified). |
| `@diatonicvue/core/basedirective` | d.ts gains `declare const BaseDirective: BaseDirectiveApi` + `export default BaseDirective` + the 9 non-exported local interfaces/types they reference (7 interfaces + 2 type aliases); the types block stays verbatim; the only non-additive line is the widened vue import (`ObjectDirective` added) | core C `712e2726d` — BaseDirective.d.ts diff: +119/-1, additive-only | Merge artifact: the runtime's default export must be declared — the old types module had NO default export, which is exactly why the AD-5 bridges existed. Additive — `export *` consumers unaffected; the 7 diatonicvue bridge consumers move to the direct default import in the retirement follow-up (`3ba72c9e1`). |
| `@diatonicvue/core/config` | d.ts gains `setup` / `clearConfig` / `setupConfig` declarations (the 3 runtime functions the old types module never stubbed) + the widened vue import (`App` added); the stubbed `defaultOptions`/`useDiatonicVue`/`plugin` declarations regenerate identically (reordered to the runtime export order); `UseStyle.d.ts` zero-diff | core D `a36b58434` — DiatonicVue.d.ts diff: +14/−7, additive-only (the −7 are reorder moves that reappear as adds); apidoc semantic diff = 3 ADDED paths under `diatonicvue/src/config/Config.functions`, zero REMOVED | d.ts gap corrected: `setup`/`clearConfig`/`setupConfig` were always `export function` in the old DiatonicVue.js (L247/263/270) but the old types module never stubbed them, so the generated d.ts never declared them — `@diatonicvue/core/config` consumers had no types for the 3 functions. The merge pulls the runtime into the types module, closing the gap. Additive — no declaration removed, no signature change; hiding them from the d.ts would require not exporting them in the `.ts` (an AD-7 runtime violation). |
| 30 style modules `diatonicvue/<dir>/style` (accordion→dataview) | each d.ts gains `declare const <x>Style: BaseStyle` + `export default <x>Style` (the enums/interfaces stay verbatim); the enums with real members gain their first real runtime export | batch 7 `a9f682885` — 30 style d.ts diffs, each +2/−0 additive-only | Merge artifact: the runtime's default export must be declared — the checked-in d.ts declared NO default export at all (consumer default-imports resolved through the .js/.d.ts pairing under allowJs). Additive — `export *` consumers unaffected; the enum members (d.ts-declared but runtime-absent all along) now exist at runtime (Core E phantom-enum precedent, additive). Class-level row: one flag covers all 30, identical shape. |
| 30 style modules `diatonicvue/<dir>/style` (datepicker→knob) | same additive pair per module | batch 8 `5dcf9d2f4` — 30 style d.ts diffs, each +2/−0 additive-only | Same class as the accordion→dataview row — no new decision; recorded for per-batch auditability. |
| 30 style modules `diatonicvue/<dir>/style` (listbox→slider) | same additive pair per module | batch 9 `d705e407f` — 30 style d.ts diffs, each +2/−0 additive-only | Same class as the accordion→dataview row — no new decision; recorded for per-batch auditability. |
| 33 style modules `diatonicvue/<dir>/style` (speeddial→virtualscroller) | same additive pair per module | batch 10 `5b64c7d63` — 33 style d.ts diffs, each +2/−0 additive-only | Same class as the accordion→dataview row — no new decision; recorded for per-batch auditability. |

## Batch logs

### Batch 1 — keyfilter pilot + infra (implemented, gates green, checkpoint passed 2026-12-17)

Merged `KeyFilter.js` + `BaseKeyFilter.js` into `KeyFilter.ts` (types
block verbatim + typed runtime). **AD-1 refinement:** `Base*` machinery
merges into the sibling runtime module, not a new `<X>.ts` — avoids
generated internal d.ts files for implementation machinery that is not in
the public API; AD-1's new-file rule applies only to modules without a
sibling runtime types module (buses, composables, TreeDragDropService).
**AD-5 option 1 confirmed:** namespace-cast bridge
`(BaseDirectiveModule as unknown as { default: … }).default` on
`@diatonicvue/core/basedirective` — zero `any`, zero core churn; the core
types module is type-only (no default export), verified by probe.

Infra (AD-4):

- `generate-dts.mjs` runtime-module mode: wrapper synthesis skipped when
  the emit carries its own `export default`. Idempotence verified — the
  drift run regenerated all 4 packages' d.ts with zero collateral diff.
- `prebuild.mjs` scanner: stem-based priority resolution
  (`.vue > .js > .ts`, case-insensitive, `.d.ts` excluded by the stem
  rule) + **default-export gate on `.ts`** — without it, pure types
  modules (menuitem, treenode, confirmationoptions, dynamicdialogoptions)
  would gain `export { default as … }` barrel entries with no default
  export and break the UMD build. Style scan uses the same resolver (the
  `.js`-wins guard is now the priority order; phantom `.ts` companions
  can never hijack).
- `rollup.config.mjs` `addFile`: same default-export principle — a `.ts`
  match is a runtime entry iff it has a default export (keyfilter); pure
  types modules still skip (no empty dist entries).
- AD-4 item 1 note: the UMD template's hardcoded composable paths stay
  `.js` until those dirs convert (batches 5/6) — flipping them now would
  break resolution; they follow the files per-directory.
- Folder `package.json`: main/module → `./KeyFilter.ts`, types stays
  `./KeyFilter.d.ts`. Root exports map + UMD barrel regenerated — diff is
  keyfilter-lines only; ESM barrel byte-identical.

Declaration surface: `KeyFilter.d.ts` differs from the wrapper-synthesized
version by **two blank lines only** (the wrapper template's separators
before the banner and between `declare const`/`export default`; tsc emit
does not preserve source blank lines). Surface identical (AD-3); drift
check consistent (committed file = generator output).

Gates (re-measured 2026-12-17): typecheck 0E ×11 pkgs · unit 439P/0F ·
lint 0E/3687W · ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 ·
apidoc index.json byte-identical to pristine baseline · `build:package`
green — dist/keyfilter verified: index.mjs entry (same external set as
the old build), index.d.ts, folder pkg main `./index.mjs`, UMD exports
`KeyFilter`/`KeyFilterStyle` with style inlined, no `.ts` source leakage.

Findings:

- Lint baseline note: the plan's 866W predates the intentional
  `ts/no-explicit-any: warn` enablement; live baseline 0E/3687W, hard
  gate remains 0E.
- The any-ratchet counts the `any` token in comments — one comment-token
  regression found and reworded before commit (1721 → 1720).
- `dts:drift` is a post-commit gate by design: it flags any dirty src
  (porcelain over `packages/*/src`), so a mid-batch tree always fails.
  Re-run after the batch commit; zero-diff expected.
- Showcase resolves `diatonicvue/*` via nuxt alias → src (not the exports
  map); its folder resolver reads `pkg.module || pkg.main`
  extension-agnostically, so the `.ts` main flows through (core
  `usebase/` precedent). Keyfilter is the first `.ts` entry in the root
  exports map.
- `ns.default` vs default-import equivalence holds under every interop
  regime (Node CJS: both = `module.exports`; `__esModule` bundlers: both
  = `exports.default`) — the AD-5 bridge is runtime-safe.

Commits: `b940e203d` (code+infra) + docs backfill (this file).
Checkpoint passed 2026-12-17: user reviewed and approved volume —
"Proceed to batch 2, but also go through the same process in core"
(recorded in the scope-amendment note above; plan amendment `56c0b4b51`).

### Batch 2 — directives: ripple · animateonscroll · badgedirective (implemented, gates green, post-commit drift clean)

Merged each runtime `.js` + sibling `Base*.js` into the existing `<X>.ts`
types module (AD-1 refinement): `Ripple.ts` · `AnimateOnScroll.ts` ·
`BadgeDirective.ts`. The six `.js` runtimes + three `Base*.js` are
deleted; folder package.json main/module → `./<X>.ts`; root exports map
+ UMD barrel regenerated (prebuild) — diff is the three directive lines
only, style entries stay `.js`. No infra changes needed — the batch-1
resolver/generator chain (`.vue > .js > .ts` priority + default-export
gate) handled all three unchanged. Pattern replicated from batch 1:
types block verbatim + local Methods/Instance/Definition + element
interfaces + AD-5 namespace-cast bridge + `const <X>: ObjectDirective`;
each Instance interface declares only the BaseDirective-injected members
the directive actually uses.

Batch-specific decisions:

- Badge duck-typed `binding.value`: local `BadgeDirectiveRuntimeBinding`
  (value union `string | number | { value? } | null`); the public
  `BadgeDirectiveBinding` stays untouched (AD-3).
- AD-7 subtleties preserved: `(el.$_badgeValue as string).length` keeps
  the original single-digit-number → `undefined → false` behavior (a
  `String()` wrap would change it); `setAttribute(..., true)` still
  DOM-coerces; AnimateOnScroll's `unbindIntersectionObserver(this.$el)`
  extra-arg call kept (interface declares optional param, implementation
  ignores it).
- Ripple watcher `'config.ripple'` uses longform `function` (string
  literal key — eslint object-shorthand); the `this` annotation is
  preserved.

Declaration surface: all three `.d.ts` diffs are **whitespace-only** (two
blank lines each — generator runtime-module normalization, identical to
the keyfilter precedent). Types blocks verified verbatim against HEAD —
four deviations found and fixed before commit (see findings).

Gates (re-measured 2026-12-17, post-commit): typecheck 0E ×11 pkgs ·
unit 439P/0F of 439 (80 files) · lint 0E/3687W · ratchet diatonicvue 1720 /
core 351 / icons 5 / forms 131 · apidoc index.json byte-identical to
pristine baseline · dts:drift zero-diff post-commit.

Findings:

- **d.ts const-title convention:** the generator synthesizes the
  `**DiatonicVue - X**` title from the runtime filename base (PascalCase);
  the hand-written const JSDoc must match it or the d.ts surface shifts.
  First badge attempt said `Badge` — caught by the verbatim-diff pass,
  fixed to `BadgeDirective`.
- The mechanical verbatim types-block diff (merged file vs. the HEAD
  types module, ignoring the appended local-interface section) caught 4
  deviations — 2 aos comment wordings, badge `@defaultValue` spacing,
  badge const title. Keep this check in the loop for every batch.
- eslint `--fix` auto-fixed 5 style errors in the merged files (eol-last
  ×3, object-shorthand, member-delimiter-style); all type-only, `this`
  annotations verified intact, and the d.ts diffs were re-verified
  whitespace-only after the fixes (d.ts regenerated post-fix).
- Ratchet: the merged files' `any` tokens (ripple 2, badge 4) are all in
  verbatim types blocks already counted in the 1720 baseline; the
  runtime code introduces none (`unknown`/casts instead) — diatonicvue
  stays exactly at baseline.
- Specs import extensionless → resolve to `.ts` automatically (ripple +
  badge specs: 4 passed). animateonscroll has **no spec** — its AD-7
  evidence is the manual original-vs-merged review (every diff a
  type-only assertion/cast that compiles away).
- Ripple's blast radius is ~30 components importing `diatonicvue/ripple`;
  the full 439-test suite + vue-tsc cover it (zero delta).

Commits: `8b79020cb` (code + generated) + ledger backfill (this file).

### Batch 3 — directives: focustrap · styleclass (implemented, gates green, post-commit drift clean)

Merged each runtime `.js` + sibling `Base*.js` into the existing `<X>.ts`
types module (AD-1 refinement): `FocusTrap.ts` · `StyleClass.ts`. The four
`.js` runtimes are deleted; folder package.json main/module → `./<X>.ts`;
root exports map + UMD barrel regenerated (prebuild) — diff is the two
directive entries only (2 exports-map lines + 4 UMD lines), style entries
stay `.js`, ESM barrel byte-identical. No infra changes — the batch-1
resolver/generator chain handled both unchanged.

Batch-specific decisions:

- `FocusTrapRuntimeBinding { value?: FocusTrapOptions }`: the public
  `FocusTrapDirectiveBinding` inherits `instance`/`oldValue`/`dir` from
  Vue's `DirectiveBinding`, which rejects `autoFocus`'s partial binding
  construction (`{ value: { ...options, autoFocus: true } }` — as in the
  original JS). The local shape mirrors the runtime's
  `binding.value || {}` destructure at every access site; probe-verified
  the destructure infers `boolean|undefined` / `number|undefined` (not
  `any`), so no casts are needed at the access sites.
- `StyleClassRuntimeBinding { value: StyleClassOptions }` — required
  `value` mirrors the unguarded `binding.value.*` access (~30 sites; the
  original throws on undefined — no guards added; badge precedent).
- `getTargetElement(...) as StyleClassElement` keeps the runtime's
  Element assumption everywhere downstream (the null-target throw is
  preserved); `$el` is assigned-only (never read) — declared
  `StyleClassElement | undefined`.
- StyleClass bookkeeping namespaces preserved verbatim:
  `$_pstyleclass_*` (host click listener, enter/leave animating flags)
  vs `$p_styleclass_*` (animation/document/resize listeners + observer)
  — the single-underscore variants are original, not a typo to normalize.
- AD-7 preserves: unused `el` param in `bindResizeListener` kept as-is
  (noUnusedParameters off; eslint unused-imports is warn/after-used);
  braceless if/else kept; `setAttribute(..., true)` still DOM-coerces;
  `!` assertions — `defaultView` ×2, self-referencing animation
  listeners ×6 (closures run only after registration inside the
  active-class guards), `enterActiveClass` inside the enterlistener
  closure (TS narrowing does not cross closures; the original throws on
  undefined there), FocusTrap `parentElement!`/`this.$el!`.
- Const JSDoc titles: `**DiatonicVue - FocusTrap**` (capital T —
  filename-based, batch-2 convention) and `**DiatonicVue - StyleClass**`
  (keeping the original "declaratively to during" wording) — both
  reproduce the generator synthesis exactly.

Declaration surface: both `.d.ts` diffs are **whitespace-only** (two
blank lines each — generator runtime-module normalization, keyfilter /
batch-2 precedent). Types blocks verified verbatim against HEAD: each
file's diff is exactly two hunks — the import section + a pure EOF
append, zero removals outside imports.

Gates (re-measured 2026-12-17, post-commit): vue-tsc diatonicvue 0E ·
typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) — StyleClass spec
**2/2** passed (recon notes said 1 test; re-measured) · lint 0E/3687W ·
ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 · apidoc
index.json byte-identical to pristine baseline (2616968 bytes) · full
`build` green — merged runtimes present in `dist/focustrap/index.mjs` +
the UMD bundle, zero rollup warnings · dts:drift zero-diff post-commit.

Findings:

- focustrap has **no spec** — AD-7 evidence is the manual
  original-vs-merged review. The build source maps embed the complete
  original sources (all four deleted files); the review cross-checked
  them line-by-line — every delta is a type-only assertion/cast/
  annotation that compiles away.
- Property narrowing does not persist inside closures (TS semantics) —
  the only bite: `binding.value.enterActiveClass` inside the
  enterlistener closure; resolved with `!` (the runtime already assumes
  non-null at that point).
- Ratchet: the merged runtime code introduces zero `any` tokens — the
  `DesignToken<any>` in the types blocks is already counted in the 1720
  baseline; diatonicvue stays exactly at baseline.
- Blast radius (measured 2026-12-17): 8 styleclass + 13 focustrap
  component importers (non-spec); the full 439-test suite + vue-tsc
  cover them (zero delta).
- StyleClass.spec.js imports extensionless → resolves to the merged
  `.ts` automatically (same as the batch-2 ripple/badge specs).
- `prebuild.mjs` run standalone needs the build script's env
  (`INPUT_DIR=src/ OUTPUT_DIR=dist/` from packages/diatonicvue):
  `removeBuild` resolves `OUTPUT_DIR` against the CWD and throws on
  undefined; running it that way matches the `build:prebuild` flow
  (dist removal included — dist is untracked and regenerated by
  `pnpm run build`).

### Batch 4 — directives: tooltip (implemented, gates green, post-commit drift clean)

Merged the 583-line `Tooltip.js` runtime + sibling `BaseTooltip.js` into
the existing `Tooltip.ts` types module (AD-1 refinement): the `.js`
runtimes are deleted; folder package.json main/module → `./Tooltip.ts`;
root exports map + UMD barrel regenerated (prebuild) — diff is the two
tooltip entries only (1 exports-map line + 2 UMD lines), style entries
stay `.js`, ESM barrel byte-identical (path-based entries). No infra
changes — the batch-1 resolver/generator chain handled it unchanged.

Batch-specific decisions:

- `TooltipRuntimeBinding { value?: string | TooltipOptions, arg?,
  modifiers?, instance? }`: the runtime branches on `typeof options.value`
  (string vs object form) in both `beforeMount` and `updated`; `instance`
  is read unguarded (`options.instance!.$diatonicvue?.config?.zIndex?.tooltip`)
  — Vue's `DirectiveBinding.instance` carries an index signature, so
  `.$diatonicvue` resolves without the core module augmentation.
- `TooltipElement` interface: every `$_ptooltip*` bookkeeping field plus
  `$_pWindowResizeEvent` kept **verbatim** (the original's `$_p*` prefix
  quirk — not `$_ptooltip*`, not a typo to normalize); listener fields
  declared `?: ((event: E) => void) | null` (`unbindEvents` nulls rather
  than deletes; `!` at every removeEventListener site); timer fields
  `ReturnType<typeof setTimeout>` (Ripple precedent); `$_ptooltipId:
  string | null`.
- Instance interface **aligned to the Ripple shipped precedent** for the
  core-injected keys: `$attrSelector: string` required (the runtime uses
  it unguarded — doctrine: required-vs-optional per original access
  patterns), `isUnstyled: () => boolean | undefined`, `cx: (key?) =>
  string | undefined`, `ptm: (key?, params?) => Record<string, unknown>`.
  No new invented shapes.
- `TooltipDirectiveMethods`: `create`/`unbindEvents` keep their original
  single-`el` signatures; the runtime call sites pass an extra `options`
  argument the implementations ignore — declared optional on the interface
  only (emitted arity stays identical).
- AD-7 preserves: `options.value.value!.trim()` (`isEmpty(value: any)`
  does not narrow; the `!` mirrors the runtime's short-circuit order);
  `setAttribute('data-pd-tooltip', true as unknown as string)` (DOM
  coerces; batch-3 precedent); `style.right = null as unknown as string`
  ×8 (the arrow element is only ever used for `style.*` assignments; DOM
  removes the property on null); `getTarget` `as TooltipElement`;
  `createElement(...)!` ×3; `getElementById(el.$_ptooltipId!)` (`remove()`
  is the only null-guarded `getTooltipElement` consumer; the align paths
  assume non-null via `!`); `getAttribute(event.target as Element, …)` ×6
  (`EventTarget | null` → `Element`); legacy object-arg branch in
  `getModifiers`: `reduce<Record<string, boolean>>` + `acc[val as string]`
  (the object branch narrows to `never` under the string-arg binding
  type; the cast preserves the runtime's implicit string-key coercion).
- Const JSDoc title `**DiatonicVue - Tooltip**` reproduces the generator
  synthesis exactly (filename-based PascalCase, batch-2 convention).

Declaration surface: `.d.ts` diff is **whitespace-only** (two blank
lines — generator runtime-module normalization, keyfilter / batch-2 /
batch-3 precedent). Types block verified verbatim against HEAD: the diff
is exactly two hunks — the import section (line 13) + a pure EOF append
(+731 lines), zero removals outside imports.

Gates (re-measured 2026-12-17, post-code-commit): vue-tsc diatonicvue 0E ·
typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) · lint 0E/3687W ·
ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 (all at baseline)
· apidoc index.json byte-identical to pristine baseline (2616968 bytes) ·
full `build` green — merged runtime present in `dist/tooltip/index.mjs`
(7 marker hits) + the UMD bundle, zero rollup warnings, no stale
`Tooltip.js` references in dist or src · dts:drift zero-diff post-commit
(4 packages).

AD-7 evidence (no spec — focustrap path):

- Manual hunk review: every original-vs-merged delta is a type-only
  assertion/cast/annotation that compiles away.
- Machine check: both sides normalized (strip `this:` annotations, param
  types, `!` assertions, `as` casts, generics, redundant parens,
  comments) → 488/488 lines, **zero diff** (re-run after the instance
  interface alignment).

Findings:

- **First lint collision + first suppression in the package**:
  `ts/no-this-alias` (antfu strict preset; `.ts`-only scope, so the
  original `.js` never tripped it; default `allowedNames` is empty) fires
  on the verbatim `const $this = this` in `tooltipActions`. Resolved with
  a scoped `eslint-disable-next-line` + explanatory comment rather than
  restructuring (arrow function) or renaming — keeps the emitted JS
  byte-identical (AD-7 verbatim invariant) and stays inside the batch
  file list. The alternative (downgrading the rule in eslint.config.mjs)
  would shift the repo-wide lint baseline (3687W → 3688W) and widen the
  blast radius. Zero `eslint-disable` existed in diatonicvue src before this
  batch — flagged here for review; one-line revert if objected.
- Recon correction: batch-3 recon suggested tooltip would be the first
  directive using core-injected `cx`/`ptm`/`isUnstyled`/`$attrSelector` —
  re-measured: **Ripple (batch 2) already uses all four**; the instance
  declaration was aligned to Ripple's shipped shape instead of inventing
  a new one (the initial optional-`$attrSelector` + `as string` cast
  variant was dropped).
- Blast radius (measured 2026-12-17): 16 non-spec `diatonicvue/tooltip`
  importers; the full 439-test suite + vue-tsc cover them (zero delta).
- No tooltip spec (0 files under `src/tooltip`) — AD-7 evidence is the
  normalized-identical machine check + manual review above.

Commits: `7b651c844` (code + generated, 12 files) + ledger backfill (this file).

### Batch 5 — services · utils · passthrough · TreeDragDropService (implemented, gates green, post-commit drift clean)

Merged seven runtimes into their existing typed modules (AD-1):
ConfirmationService · DialogService · ToastService · TerminalService ·
Utils · passthrough/index. `Config.ts` was already line-identical to
`Config.js` (lines 132–133) — untouched. TreeDragDropService got the
AD-1 new-file rule (no sibling types module): new
`tree/TreeDragDropService.ts` — the campaign's first new runtime module.
The eight `.js` runtimes are deleted; folder package.json main/module ->
`.ts` (7 folders); root exports map + UMD barrel regenerated (prebuild)
— ESM barrel byte-identical (path-based entries).

Batch-specific decisions:

- TerminalService cast: `const TerminalService: TerminalServiceOptions =
  EventBus() as TerminalServiceOptions` — the interface's action union
  includes `undefined`, which breaks bivariance vs EventBusOptions
  (`type: string`) in both directions; standalone `tsc --strict` probe
  verified the direct `as` is accepted (comparability is looser than
  assignability) and compiles away — emit + runtime untouched (AD-7).
  Named-const shape required for d.ts parity (anonymous
  `export default EventBus()` would emit `_default`).
- passthrough/index.ts — the batch's one judgment diff (AD-3 flag row
  above): runtime body kept byte-faithful — `= {}` defaults kept
  (dropping them is an observable runtime change), the `ptOptions`
  identifier kept (the AD-7 normalized check preserves identifiers),
  annotations (`pt1: object = {}, pt2: object = {}, ptOptions?:
  PassThroughOptions): object`) + the runtime's JSDoc added only.
  Zero `usePassThrough` callers in src.
- TreeDragDropService d.ts exclusion: postbuild's `renameDTSFile(
  OUTPUT_DIR, 'index')` collapses every `dist/<folder>/*.d.ts` to
  index.d.ts — a second d.ts in `tree/` would overwrite Tree's public
  d.ts (readdir-order dependent). The service d.ts is unaddressable (no
  exports entry) and unreferenced by Tree.d.ts -> `INTERNAL_RUNTIME_
  HELPERS` exclusion in generate-dts `findTypesModules`.
- Tree.vue/TreeNode.vue fix-forward NOT needed (verified
  structurally): Tree.vue's local `TreeDragEvent` is structurally
  identical to the service's start event; TreeNode props are
  `any`-typed (`type: null`); stop payloads match the optional-fields
  stop interface. Extensionless imports resolve to `.ts` automatically.
- Mirror symbol exports (additive): the useconfirm/usedialog/usetoast
  hand-written `.d.ts` mirrors gained `export declare const
  DiatonicVue{Confirm,Dialog,Toast}Symbol: symbol` — the merged services
  import the symbols and the folder package.json `types` resolves to
  the mirrors. Mirrors are not drift-regenerated (only `.ts` files are
  walked), so the additions are hand-maintained.
- Gate extension: shared `isTsRuntimeModule(file)` in build-helper.mjs
  (regex accepts `export default`, `export { … default … }` re-exports,
  and `export function|const|let|var|class|enum`; excludes `export
  declare`/`export type`) — used by prebuild `resolveRuntimeFile` and
  rollup `addFile` `isRuntimeEntry`; Config.ts's
  `export { default } from '@diatonicvue/core/config'` re-export is the
  regex motivator. False-positive scan across pure-types modules: empty.
- tsPlugin resolveId hook (scripts/rollup-plugin-ts.mjs): rollup's
  built-in resolver extension-guesses `.js`/`.mjs` only — Tree.vue's
  value import of `./TreeDragDropService` was the first `.vue` ->
  sibling `.ts` value import and hard-failed resolution (minimal rollup
  probe confirmed). The hook fires only for relative extensionless
  imports with no `.js`/`.mjs` sibling — mid-migration pairs keep `.js`
  priority and no green build can depend on the new branch. Shared by
  all five runtime packages; strictly additive.
- UMD template `../utils/Utils.js` -> `.ts`; `addPassThrough()` input
  `index.js` -> `index.ts`.

Declaration surface: services/Utils/Terminal **zero-diff** (body-only
imports elided from emit: `App`, `markRaw`, event buses, symbols,
`EventBus`, `$dt`, `utils`); passthrough carries the one documented
judgment diff (AD-3 row); three mirrors additive-only (+2 lines each).
JSDoc placement mattered: moving the runtime's module JSDoc above the
imports in TerminalService.ts/Utils.ts brought their d.ts to true
zero-diff (tsc emit preserves comment position; the originals had the
comment first, import after).

Gates (re-measured 2026-12-17, post-code-commit): vue-tsc diatonicvue 0E ·
typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) — Tree.spec.js +
ConfirmDialog.spec.js green · lint 0E/3687W (zero new eslint-disable) ·
ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 (all at baseline)
· apidoc index.json byte-identical to pristine baseline (2616968 bytes)
· full `build` green — dist verified: config/4 services/utils/
passthrough ship index.mjs + index.d.ts + folder pkg main `./index.mjs`;
TreeDragDropService bundled into `dist/tree/index.mjs` (6 marker hits);
`dist/tree/index.d.ts` still Tree's (exclusion works); UMD exports
`ConfirmationService`/`DialogService`/`ToastService`/`TerminalService`/
`Config`/`useConfirm`; no `.ts` source leakage · dts:drift zero-diff
post-commit (4 packages).

AD-7 evidence (machine check, all 8 pairs): both sides transpiled with
`tsc --removeComments` (target es2022, module esnext) and diffed —
4/8 **byte-identical** (Config, Utils, TreeDragDropService, passthrough)
+ 4/8 differing **only** in the documented non-observable binding
conversions (`export default {…}` -> `const plugin = {…}; export default
plugin;` ×3 and the TerminalService version — the cast strips away).
Nothing else differs.

Findings:

- Three lint errors in build tooling (batch-introduced): import-sort in
  rollup.config.mjs + single-line ternary in generate-dts.mjs
  (antfu/reasonable-newline — the file's existing style uses line-broken
  ternaries); fixed pre-commit, lint back to 0E/3687W.
- UMD structural facts (verified; pre-existing, provably unchanged):
  `usePassThrough` was never in the UMD barrel (no passthrough section
  in src/umd/diatonicvue.js); `blockBodyScroll`/`unblockBodyScroll` are
  excluded by ES star-export ambiguity — the barrel `export *`s from
  both `@diatonicvue/core` (-> core Utils -> `@primeuix/utils`, which
  exports the same names) and `../utils/Utils.ts`. The Utils export set
  is byte-identical pre/post (AD-7) and the barrel structure unchanged
  apart from the extension, so the bundle export set is unchanged.
- Ratchet: the merged files introduce zero new `any` tokens (the
  passthrough `args: any` was already counted verbatim in the baseline)
  — diatonicvue stays exactly 1720.
- Spec deps: 24 specs import `diatonicvue/config` + 1 imports
  `diatonicvue/terminalservice` — both resolve via the prebuild-regenerated
  exports map; vite handles `.ts`. Full 439-test suite green.
- Stale-reference sweep: zero `.js` references to the eight converted
  modules remain; the only `Utils.js` hit is the rollup **core** utils
  alias (rollup.config.mjs:132) — intentionally `.js`, core B batch.
- Known-dirty generated artifacts left uncommitted per campaign
  convention: apps/showcase apidoc/llms files,
  packages/mcp/data/components.json.

Commits: `42614ef83` (code + generated, 33 files) + ledger backfill (this file).

### Batch 6 — event buses · composables (implemented, gates green, post-commit drift clean)

Converted eight diatonicvue runtimes (AD-1; no merges — every module kept its
own folder): four identical 2-line event bus runtimes (ConfirmationEventBus
· ToastEventBus · DynamicDialogEventBus · OverlayEventBus — first-ever
generated types, no mirror existed), the three inject-pattern composables
(UseConfirm · UseDialog · UseToast — shadow d.ts mirrors -> generated) and
UseStyle (pure `export * from '@diatonicvue/core/usestyle'`, byte-identical to
its mirror). The eight `.js` runtimes are deleted; folder package.json
main/module -> `.ts` (8 folders; the four bus folders gain the `types`
field); root exports map + UMD barrel regenerated (prebuild) — ESM barrel
byte-identical (folder-based entries).

Batch-specific decisions:

- Bus named-const pattern: `const <Name>EventBus: EventBusOptions =
  EventBus()` + `export default` — the anonymous `export default
  EventBus()` form emits `declare const _default` (probe-verified), which
  is unacceptable in a first-ever public d.ts; named-const matches the
  committed terminalservice/TerminalService shape (batch 5 precedent) and
  emits `import type { EventBusOptions }` + `declare const <Name>:
  EventBusOptions`. The annotation is redundant for inference (EventBus()
  returns EventBusOptions — probe without it emits an inline
  `import("…").EventBusOptions` reference instead) but keeps the emit a
  clean house-style reference. Compiles away (AD-7); the four conversions
  are the documented default→const category (batch 5's TerminalService).
- Composable typing: explicit `: symbol` on the injection symbols — plain
  `Symbol('x')` infers `unique symbol` (probe-verified) and the mirrors
  declare `symbol`. Inline return annotations reproduce the mirror surfaces
  verbatim (multi-line emit preserved — probe-verified). vue's `inject`
  overloads accept only `InjectionKey<T> | string`, so the key is cast at
  the call site (`as InjectionKey<Use{Confirm,Dialog,Toast}Instance>`)
  through a cast-only local interface — elided from the d.ts emit
  (probe-verified); the public surface keeps the mirror shape. The runtime's
  `if (!x) throw` guard narrows the first overload's `T | undefined` —
  bodies byte-preserved.
  Lint forced `interface` over object-literal `type` for the cast helpers
  (ts/consistent-type-definitions, 2 errors, fixed pre-commit).
- AD-3: the three composable mirrors regenerate **whitespace-only**
  (the hand-written blank line after the import block; the generated emit
  has none) — within the campaign allowance, no flag-list row. The bus d.ts
  files are first-ever (no parity target). UseStyle.d.ts regenerates
  identical.
- Gate regex extension: `TS_VALUE_EXPORT_RE` gains `\bexport\s+\*` —
  UseStyle.ts is a converted pure re-export runtime and would otherwise
  lose the `diatonicvue/usestyle` entry (the gate never matched `export *`).
  `export type *` stays type-only (the `type` keyword precedes the star).
  False-positive scan: within diatonicvue/src only Config.ts already carries
  `export *` (accepted via its default re-export); core's index.ts/utils
  and forms' index.ts are accepted the same way; `.d.ts` mirrors are never
  gated. Blast radius: diatonicvue prebuild + rollup only (the sole
  `isTsRuntimeModule` consumers).
- prebuild: UMD template's four hardcoded composable paths flip `.js` ->
  `.ts` (the batch-1 note "composable paths follow files per-directory");
  the generated bus UMD sections pick up `.ts` automatically from
  `resolveRuntimeFile` (`.vue > .js > .ts`, `.ts` arm gated).
- Import style: type import line + value import line from the same module
  (`@primeuix/utils/eventbus`) — no dual-import precedent existed in the
  repo; antfu import-sort accepted the pair unmodified.

Declaration surface: composables mirror-parity (whitespace-only); buses
carry clean first-ever types; generator run stable — 264 declarations,
batch 1–5 outputs zero-churn.

Gates (re-measured 2026-12-17, post-code-commit): vue-tsc diatonicvue 0E ·
typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) · lint 0E/3687W
(zero new; the two consistent-type-definitions errors fixed pre-commit) ·
ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 (all at baseline —
zero new `any` tokens) · apidoc index.json byte-identical to pristine
baseline (2616968 bytes) · full diatonicvue `build` green — dist verified:
the 8 folders ship index.mjs + index.d.ts + folder pkg (types ->
./index.d.ts); UMD bundles all four buses + three composables (the three
"No DiatonicVue … provided!" error strings intact, `@primeuix/utils/eventbus`
inlined, no `.ts` source leakage); `dist/tree/index.d.ts` still Tree's
(batch-5 exclusion intact) · dts:drift zero-diff post-commit (4 packages).

AD-7 evidence (machine check, all 8 pairs): both sides transpiled with
`tsc --removeComments` (target es2022, module esnext; harness needs
`--ignoreConfig` — a tsconfig in cwd blocks file args — and `--allowJs`
for the `.js` side) and diffed — 4/8 **byte-identical** (UseConfirm ·
UseDialog · UseToast · UseStyle: annotations + casts erase, UseStyle is a
pure rename) + 4/8 differing **only** in the documented non-observable
binding conversion (`export default EventBus();` -> `const <Name>EventBus
= EventBus(); export default <Name>EventBus;` ×4 — the batch-5 category).
Nothing else differs.

Findings:

- tsc emit probes (all informed the design): `const S = Symbol('x')` ->
  `unique symbol`; anonymous default export -> `declare const _default`;
  unannotated bus const -> inline `import("…").EventBusOptions` reference;
  local types used only in erased casts -> elided from emit.
- Stale-reference sweep: zero `.js` references to the eight converted
  modules; the only hits are the **core** usestyle folder package.json +
  core exports map (core D batch — intentionally `.js`).
- No specs touch the buses/composables (spec sweep empty); the ~20
  non-spec importers resolve via the prebuild-regenerated exports map.
- Known-dirty generated artifacts left uncommitted per campaign
  convention: apps/showcase apidoc/llms files,
  packages/mcp/data/components.json.

Commits: `848c20295` (code + generated, 34 files) + ledger backfill (this file).

### Core A — DiatonicVueService · UseAttrSelector · UseId (implemented, gates green, post-commit drift clean)

First core batch (scope amendment 2026-12-17) — opens the core chain:
folder pkg -> exports map -> diatonicvue alias -> core rollup ->
generate:dts -> drift. Core's pre-existing pattern differs from
diatonicvue's: each module had a `.js` runtime + an ambient
`export declare …` stub `.ts` + a line-identical `.d.ts` mirror. AD-1
merge replaces the stub with the runtime; the two composable mirrors
regenerate **byte-identical** (inference matches the stub signatures
exactly — UseAttrSelector needs zero annotations, UseId the single
`initialValue?: string`).

Batch-specific decisions:

- DiatonicVueService merge: ambient interface stub + bus runtime
  (`export default EventBus()` — the batch-6 bus shape) into one module.
  Named const (`const DiatonicVueServiceInstance: EventBusOptions =
  EventBus()`) per the bus precedent; the const is **not** named
  `DiatonicVueService` because ts/no-redeclare rejects the interface+const
  same-name pair — tsc allows the merge (probe-verified: emit is clean)
  but the antfu rule flags it, and the generator's eslint --fix step
  hard-fails on errors (first generate:dts run crashed exactly here).
  The interface stays verbatim as the published type contract; the
  generated d.ts gains the default declaration — additive, AD-3 flag
  row above.
- Core rollup entry discovery: `service` is NOT addFile-discoverable
  (stem `DiatonicVueService` != folder `service`) — addCore hardcodes it,
  and that line flips to `.ts`. useattrselector/useid ARE
  addFile-discoverable (case-insensitive stem match) and pass the
  `.ts`-runtime gate (folder pkg main/module ends `.ts` — the usebase*
  shape) via the folder pkg flip. addCore's `config/DiatonicVue.js` stays
  `.js` (core D).
- diatonicvue aliases: the three `@diatonicvue/core/{service,useattrselector,
  useid}` replacements flip to `.ts`, matching the existing usebase*
  `.ts` aliases — diatonicvue's tsPlugin already transforms core `.ts`
  (Badge.vue et al. import `@diatonicvue/core/usebase`; green builds prove
  the mechanism). `config`/`usestyle`/`utils` aliases stay `.js`
  (cores B/D).
- Core exports map is hand-carried (core prebuild only syncs metadata —
  no exports regeneration like diatonicvue's): three entries flipped by
  hand.
- generate:dts guard untouched: core still requires explicit dirs
  (`RUNTIME_TS_PACKAGES`); the package script's dir list already
  carried `service useattrselector useid`.

Declaration surface: UseAttrSelector.d.ts + UseId.d.ts regenerate
byte-identical (better than batch 6 — the one-line stubs have no import
blocks to drift); DiatonicVueService.d.ts +2 additive lines (flag row).
index.d.ts regenerates zero-churn (the star re-export carries named
exports only — the new default doesn't ripple).

Gates (re-measured 2026-12-17, post-code-commit): core tsc 0E ·
diatonicvue vue-tsc 0E · typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80
files) · lint 0E/3687W (zero new; the no-redeclare error fixed
pre-commit by the const rename) · ratchet diatonicvue 1720 / core 351 /
icons 5 / forms 131 (all at baseline — zero new `any` tokens) · apidoc
index.json byte-identical to pristine baseline (2616968 bytes) · core
build green — dist/service, dist/useattrselector, dist/useid ship
index.mjs + index.d.ts + folder pkg; annotations stripped in dist
(`function useId(initialValue)`) · diatonicvue build green — UMD bundles
the merged core runtimes (`pv_id` marker, `replaceAll(/v-|-/g` intact),
no `.ts` leakage, batch-6 entries intact · dts:drift zero-diff
post-commit (4 packages).

AD-7 evidence (machine check, all 3 pairs): both sides transpiled with
`tsc --removeComments` (target es2022, module esnext, `--ignoreConfig`
+ `--allowJs`) and diffed — 2/3 **byte-identical** (UseAttrSelector:
pure rename; UseId: the single param annotation erases) + 1/3 differing
**only** in the documented non-observable binding conversion
(`export default EventBus();` -> `const DiatonicVueServiceInstance =
EventBus(); export default DiatonicVueServiceInstance;` — the batch 5/6
category). Nothing else differs.

Findings:

- ts/no-redeclare vs tsc declaration merging: interface+const same-name
  is legal TS (probe) but flagged by the lint rule — the generator's
  eslint step turns it into a hard failure. Rule of thumb for later core
  batches: never name a runtime const after a sibling interface in the
  same module.
- Core's d.ts story differs from diatonicvue's: mirrors were hand-written
  line-identical copies of the ambient stubs; after the merge the
  generator owns them (drift-checked). The remaining core runtime-`.ts`
  folders (usebase*) keep their hand-maintained mirrors — the
  `RUNTIME_TS_PACKAGES` no-args guard stays until those convert.
- Stale-reference sweep: zero `.js` references to the three converted
  modules; the remaining core `.js` refs are config/usestyle/utils
  (cores B/D) + the core index barrels.

Commits: `94c57a8ab` (code + generated, 13 files) + ledger backfill (this file).

### Core B — api + utils (implemented, gates green, post-commit drift clean)

Second core batch: the utils folder merges fully into `Utils.ts` (4
runtime files: barrel + 3 siblings) and the 4 simple api constant
siblings convert to `.ts`; the Api.js barrel + FilterService defer
(rationale below). Core rollup picks Utils.ts via the existing
`.vue > .js > .ts` priority — no rollup config change; the api folder
keeps Api.js as its entry (`.js` priority, no folder-pkg flip).

Batch-specific decisions:

- Private-member hiding (the mechanism question this batch had to
  settle): `private` alone does NOT hide from declaration emit (the
  member is emitted as `private x;`). Probe-verified route:
  `/** @internal */ private` members + `stripInternal: true` in the
  core tsconfig — emit strips them, class + public members survive
  (minimal probe decisive; an earlier larger-probe anomaly turned out
  to be a `declare`-field artifact, unrelated). `declare` fields emit
  NOTHING in either pipeline (transpileModule + tsc), so COSHC's
  `element`/`listener`/`scrollableParents` use `private declare` (the
  old JS had no field declarations → byte-identical output), while
  HelperSet's `helpers`/`type` stay plain `@internal private` (the old
  JS had bare `helpers;`/`type;` fields → the native-field emit
  matches the old output). First repo use of stripInternal — scoped
  to the core tsconfig (diatonicvue untouched); no other core module
  carries `@internal` markers, so the emit effect is confined to
  Utils.ts.
- HelperSet ctor: the published d.ts pins `constructor(options:
  { init?: any, type?: string })` (the pre-merge hand declaration);
  the old runtime destructured `({ init, type })`. AD-3 (byte-identical
  surface) wins: keep the `options:` form. The emit then differs only
  in param-binding form (`new Set(options.init)` vs `new Set(init)`) —
  behavior identical for all valid inputs; a nullish arg throws
  TypeError either way (only the stack frame differs).
- Cast-only local interfaces for HelperSet's internals (component
  graph + slot views): zero `any` tokens, elided from emit (batch-6
  pattern). The 8 pre-existing `any` annotations are reused 1:1 —
  merged source holds exactly 8; ratchet core stays exactly 351.
- `getScrollableParents(element: Element)` is non-nullable in
  @primeuix/utils → `as Element` call-site cast (erases); two
  add/removeEventListener sites cast `as EventListener` (lib.dom
  rejects `| null` listeners). Both casts are source-only.
- api siblings: pure `.js → .ts` renames, zero content change (git
  rename 100%); ToastSeverity's internal const stays `ToastSeverities`
  (the barrel aliases `ToastSeverities as ToastSeverity` — verified in
  the dist bundle). All 4 join INTERNAL_RUNTIME_HELPERS: postbuild's
  `renameDTSFile(…, 'index')` collapses every folder d.ts to one
  index.d.ts (readdir order decides the survivor), so runtime constant
  modules without a standalone d.ts must be excluded — their published
  types live in Api.ts (`export declare const …`).
- Pointers: utils folder pkg main/module → `./Utils.ts`; core exports
  `./utils` → `./src/utils/Utils.ts`; diatonicvue rollup
  `@diatonicvue/core/utils` alias → Utils.ts (retiring the batch-5 note
  at rollup.config.mjs:132). The `./api` exports entry, the api folder
  pkg, and the diatonicvue api alias stay Api.js (barrel deferred).
- tsconfig key order: jsonc/sort-keys (antfu default) is not
  alphabetical — eslint --fix placed `stripInternal` after `noEmit`
  (before `esModuleInterop`).

Deferred: Api.js barrel + FilterService.js (documented rationale):

- Namespace/value collision: FilterService is a type-only namespace
  (Api.ts) + a runtime module attaching filter/filters/register;
  merging into one module = TS2395 ×2 / TS2484 (namespace + const
  same name).
- Body wall: the published `filters.*` signatures (`value: unknown`)
  are "lies" about the body (`value.toString()`, `.getTime()`,
  `.toDateString()` on unknown; `between` treats filter as an array);
  honest `any` annotations add ~16 tokens → ratchet fails (core
  baseline 351, decrease-only). The generics route was probed and is
  closed: unconstrained `T` fails the body (TS2339), constrained `T`
  rejects what the published `value: unknown` surface accepts (TS2345),
  the d.ts surface is AD-3-pinned, and the ratchet math doesn't move.
  Erasure-cast targets need non-`any` interfaces + ~30 invasive edits.
  The eradication campaign (plan decision 4) is the right venue.
- The Api.js barrel needs no change: tsPlugin resolveId maps
  extensionless relative imports to `.ts` when no `.js`/`.mjs` sibling
  exists — it picks up the converted siblings automatically.

Declaration surface: Utils.d.ts + Api.d.ts regenerate BYTE-IDENTICAL
(first full run, empty diff). No AD-3 flag rows. index.d.ts zero churn.

Gates (re-measured 2026-12-17, post-code-commit): core tsc 0E ·
typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) · lint
0E/3687W (the single jsonc/sort-keys error fixed pre-commit by
--fix) · ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 (all
at baseline — zero new `any` tokens) · core build green — dist/utils
ships the merged runtime (named exports + star re-export intact,
`pv_id_` marker present), dist/api keeps `ToastSeverities as
ToastSeverity`, no `.ts` leakage · diatonicvue build green (UMD + ESM) ·
dts:drift zero-diff post-commit (4 packages, 14 d.ts regenerated) ·
apidoc: semantic parity vs the HEAD build = 0 paths (see findings —
the fixed-baseline byte gate is stale vs HEAD).

AD-7 evidence (machine check): old 4 files vs merged Utils.ts, both
sides transpiled with `tsc --removeComments` (target es2022, module
esnext, `--ignoreConfig` + `--allowJs`) and diffed: getVNodeProp
**byte-identical**; 3 documented non-observable binding conversions
(COSHC/HelperSet/UniqueComponentId `export default` → named — the
batch 5/6 category); 1 documented param-binding form (HelperSet ctor,
above). The `@internal private declare` fields and the erasing
casts/interfaces leave no trace in the emit.

Findings:

- apidoc baseline staleness (measured this batch): the 2616968-byte
  pristine baseline (captured 10:58) is stale vs HEAD by exactly 6
  semantic paths — `diff-apidoc.mjs --semantic` reports the SAME 6 for
  HEAD and for Core B: usePassThrough param `options` → `ptOptions` +
  description ADDED (reflects the passthrough d.ts committed Dec 14)
  and the UseConfirm/UseDialog/UseStyle/UseToast module entries
  REMOVED (their 4 `.js` runtimes were deleted by batch 6 at 14:35,
  AFTER the baseline capture; a clean HEAD build does not reproduce
  the entries — TypeDoc module inclusion is tree-state-sensitive, the
  same class as the union-order noise documented in batch 1.3).
  Union-order noise re-observed: 21 paths in the HEAD build, 0 in the
  Core B build. Operational conclusion: the fixed-baseline byte
  comparison is no longer attainable at HEAD; the per-batch gate is
  `node apps/showcase/scripts/diff-apidoc.mjs --semantic <HEAD build>
  <batch build>` = 0 paths (Core B measured IDENTICAL). The batch
  4/5/6/Core A "byte-identical" records cannot be re-verified against
  the current HEAD build state (the trees they were measured on are
  gone); the semantic harness is the durable gate going forward.
- The generator's eslint pass over merged Utils.ts: 0 errors / 8
  warnings = exactly the 8 reused `any` tokens (ts/no-explicit-any is
  warn-only).
- Stale-reference sweep: zero references to the deleted utils `.js`
  files or the api sibling `.js` paths remain (the only hits are in
  apps .output build artifacts — untracked, regenerated by builds).

Commits: `7e6a8b1f4` (code, 14 files) + ledger backfill (this file).

### Core C — basedirective (implemented, gates green, post-commit drift clean)

Third core batch, the AD-5 enabler: the 342-line `BaseDirective.js`
runtime merges into the existing `BaseDirective.ts` types module (AD-1).
First core merge whose generated d.ts carries the runtime's own default
export — the enabler AD-5 always waited for — so the close-out decision
point (retire the 7 diatonicvue namespace-cast bridges?) went to the user:
**retire now**, landed as a follow-up fix-forward commit so the merge
stays pure core.

Batch-specific decisions:

- Typing design (zero new `any` tokens): the local `BaseDirectiveApi`
  interface (18 members) annotates the merged const — the
  self-referential runtime shapes force it (TS7022 without the
  annotation). Local record interfaces with all-optional members +
  `{} as X` defaults; the style `load`/`loadCSS`/`loadStyle` are
  REQUIRED members (probe-verified: required members survive the
  `...options?.style` spread, so the four `instance.$style?.load*` call
  sites compile without TS2722). The EventBus/watcher handler sites take
  `unknown` + targeted casts (strictFunctionTypes contravariance at the
  2 assignments + the on/off sites).
- AD-7 fidelity mechanics the byte-identical diff forced: erasing casts
  moved onto DECLARATION lines (`const selfHook =
  BaseDirective._usePT(...) as ... | undefined`) — a line-leading
  `(cast)?.(instance, options)` after a bare object-literal statement
  parses as a call on that literal (ASI hazard). The `_getMeta` cast
  sits at the single use site (`_extend(name as string, options)`) — a
  cast on a conditional expression forces preserved parens that differ
  from the JS source's line structure. `_usePT`'s callback is a
  const-level-annotated arrow (`const fn: BaseDirectiveOptionResolver =
  value => ...`) — the annotation supplies the contextual type, keeping
  `value =>` unparenthesized like the JS.
- The merged file's 13 lint warnings = the 12 types-block `any` tokens
  + the pre-existing unused-`instance`-arg warning (the `.js` emitted
  the identical warning — deleting it nets zero).
- nuxt-module tsconfig gains `allowJs: true`: the `.js` → `.ts` exports
  flip pulls the merged module into nuxt-module's typecheck program (the
  core `index.d.ts` barrel + the directive d.ts mirrors import
  `@diatonicvue/core/basedirective`), where its `@diatonicvue/core/base`
  import resolves to `Base.js` — no d.ts until core E. Matches the
  showcase/volt/mcp/diatonicvue/core precedent; nuxt-module was the only
  core-source-checking program without allowJs and passed before only
  because basedirective resolved to `.js` + adjacent `.d.ts`.
- Cast retirement (user decision at close-out): the 7 consumers (Tooltip
  · Ripple · BadgeDirective · AnimateOnScroll · FocusTrap · KeyFilter ·
  StyleClass) drop `import * as BaseDirectiveModule` + the
  `as unknown as {default:...}` bridge + the bridge-only
  `<X>DirectiveDefinition` interfaces for a direct `import BaseDirective
  from '@diatonicvue/core/basedirective'` (-194 lines net). Typing
  trade-off accepted and recorded: the core `extend: (...args: unknown[])`
  no longer contextualizes the definition literals (the
  `methods`-presence check is gone); every definition hook keeps its
  explicit `this:`/param annotations. Restore path if the loss ever
  bites: a typed `extend` overload design on core (separate decision,
  more d.ts surface). BadgeDirective's interface is named
  `BadgeDirectiveDefinition` (base name already carries "Directive") —
  the uniform retirement script's `${name}DirectiveDefinition` template
  doubled it; fixed with an explicit name, the script's per-file
  assertions caught it before any write.

Declaration surface: BaseDirective.d.ts regenerates with the types block
verbatim + the ADDITIVE default export (flag row above) + the 9
non-exported local interfaces/types they reference; the other 13 core
d.ts are byte-identical no-ops (zero drift confirmed). The retirement
changes NO diatonicvue mirrors — all 264 regenerate byte-identical (the
definition interfaces and the bridge const were module-local).

Gates (re-measured 2026-12-17). Merge state: core tsc 0E · typecheck 0E
×11 pkgs · unit 439P/0F of 439 (80 files) · lint 0E/3687W (exact
baseline) · ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 (all
at baseline — the merged file carries exactly the 12 types-block
tokens) · core build green (dist/basedirective ships the merged runtime;
the published d.ts carries the default export) · diatonicvue build green
(UMD inlines the runtime via the rollup alias; ESM kept the external
bridge import until the retirement). Retirement state: diatonicvue tsc 0E ·
typecheck 0E ×11 · unit 439P/0F · lint 0E/3687W · ratchet at baseline ·
diatonicvue build green (ESM chunks ship `import BaseDirective from
'@diatonicvue/core/basedirective'`; UMD still inlines) · apidoc semantic
parity = 0 paths (IDENTICAL) vs the Core A-era HEAD reference — one diff
covers the Core B + Core C slices; the Core B slice was already measured
0 against that same reference, and the surface excludes basedirective
entirely (0 mentions in the 2.6MB index.json) · dts:drift zero-diff
post-retirement-commit (4 packages, zero diff).

AD-7 evidence (machine check): merge — old `BaseDirective.js` vs merged
`BaseDirective.ts`, both transpiled with `tsc --removeComments` (target
es2022, module esnext, `--noResolve`; `--allowJs` for the .js side) and
diffed: **BYTE-IDENTICAL**. Retirement — old vs new Tooltip transpiles
differ in exactly two lines (the namespace→default import swap + the
erased `const BaseDirective = BaseDirectiveModule.default;` accessor);
every other byte identical. The `ns.default` vs default-import
equivalence under every interop regime is the batch-1 finding (above).

Findings:

- The ratchet counts `\bany\b` tokens in COMMENTS too — the initial
  provenance comment ("instead of `any`...") self-inflicted a +3 core
  regression (12 types-block + 3 prose tokens); reworded to zero before
  the commit. Prose about the ratchet must not contain the word.
- The generator mechanics confirmed on the first runtime module with a
  sibling types module that keeps its default export:
  `hasOwnDefaultExport` skips wrapper synthesis; the own-diagnostics
  gate runs pre-write; the emitted d.ts correctly omits the local
  interfaces not referenced by the public surface.
- Stale-reference sweep: zero `BaseDirectiveModule` references remain in
  sources. Doc-comment mentions of the old `BaseDirective.js` path are
  historical prose (tasks/todo.md, the dts-retirement ledger, two inline
  comments) — left as-is per the batch-6 convention.

Commits: `712e2726d` (merge, 7 files, +604/-348) + `3ba72c9e1`
(bridge retirement, 7 files, +7/-201) + ledger backfill (this file).

### Core D — config/DiatonicVue + usestyle/UseStyle (implemented, gates green, post-commit drift clean)

Fourth core batch: the 357-line `DiatonicVue.js` runtime merges into the
existing `DiatonicVue.ts` types module, and the 113-line `UseStyle.js` runtime
merges into the existing `UseStyle.ts` types module (AD-1). This is the
batch that flips both `@diatonicvue/core/config` and `@diatonicvue/core/usestyle`
entry points to their typed modules — the core exports map, both folder
package.json main/module, the core rollup addCore input, and the diatonicvue
rollup aliases — deleting both runtime `.js` files.

Batch-specific decisions:

- Consumed declares (AD-1's recorded exception): the old types modules were
  not interfaces-only — they carried `declare` stubs for the runtime's own
  exports (`DiatonicVue.ts`: `export declare const defaultOptions`,
  `export declare function useDiatonicVue`, `declare const plugin`;
  `UseStyle.ts`: `export declare function useStyle`). The merge consumed
  those stubs — the real runtime now supplies the values — so the stub lines
  are removed; the interfaces themselves stay verbatim. `export default
  plugin` moves to follow the new `const plugin: Plugin = {...}`.
- DiatonicVue typing design (zero new `any` tokens): `defaultOptions:
  DiatonicVueConfiguration = {...} as unknown as DiatonicVueConfiguration`;
  `useDiatonicVue(): { config: DiatonicVueConfiguration }` returns `DiatonicVue as
  { config: DiatonicVueConfiguration }`; the double call-site casts
  `mergeKeys(defaultOptions as unknown as Record<string, unknown>, options)`
  and `setup(app, configOptions as unknown as DiatonicVueConfiguration)` are
  required because the required `locale` member breaks direct comparability
  (TS2352 on a single cast); `newTheme as string` on the globalProperties
  assignment; `const plugin: Plugin` + `export default plugin`.
- UseStyle typing design (zero new `any` tokens): local
  `UseStyleRuntimeOptions` + `UseStyleInstanceLike` interfaces give the
  runtime a permissive view of the options bag / instance; destructure
  `} = options as UseStyleRuntimeOptions`; `ref<HTMLElement | null>(null)`;
  `load(_css?: string, _props: Record<string, unknown> = {})`; per-operand
  `as HTMLElement` casts on the querySelector chain (paren-survival probe:
  per-operand erasure is byte-identical); `styleRef.value!` at the two
  strict-null sites (house style per BadgeDirective/Tooltip/
  AnimateOnScroll); return `} as unknown as Style` — the object carries an
  extra `el` member and `readonly(isLoaded)` (a Readonly<Ref>, not boolean),
  neither of which survives a single cast.
- The plugin-const shape is the batch's only DiatonicVue transpile delta (2
  lines, below). The alternative — an inline `export default {...}` — would
  keep the diff at zero but degrade the generated d.ts to `declare const
  _default`, losing the named `Plugin` type on the public surface.
  Named-const wins for d.ts clarity.
- The merged files carry exactly the 4 existing types-block `any` tokens
  (DiatonicVue.ts:21-22, UseStyle.ts:18,26); the old runtime `.js` files had 0;
  zero new (core ratchet unchanged at 351 — the 4 tokens are the same ones
  the pre-merge types modules already carried).

Declaration surface: `UseStyle.d.ts` regenerates BYTE-IDENTICAL — the real
`useStyle(css, options: StyleOptions = {})` emits the same
`useStyle(css, options?: StyleOptions)` declaration the consumed stub
produced (TS normalizes a defaulted param to optional in d.ts emit).
`DiatonicVue.d.ts` is additive-only (flag row above): the stubbed
`defaultOptions`/`useDiatonicVue`/`plugin` declarations regenerate identically
(reordered to the runtime export order), and `setup`/`clearConfig`/
`setupConfig` are newly declared — the d.ts gap the runtime's exports always
had but the types module never stubbed. Every other regenerated declaration
is a byte-identical no-op — the post-commit dts:drift gate confirms zero diff
across all 4 packages.

Gates (re-measured 2026-12-17). core tsc 0E · typecheck 0E ×11 pkgs · unit
439P/0F of 439 (80 files) · lint 0E/3685W (net −2 vs the 3687 baseline: the
old `DiatonicVue.js` carried two `ts/no-use-before-define` warnings —
`clearConfig`/`setupConfig` referenced in `setup` before their declarations
— and the merged `.ts` does not; probe-verified the TS rule does not flag
the hoisted-function pattern in `.ts`, and function hoisting makes
declaration order runtime-non-observable) · ratchet diatonicvue 1720 / core 351
/ icons 5 / forms 131 (all at baseline) · core build green (dist/config +
dist/usestyle ship the merged runtime; the published config d.ts carries the
additive surface) · diatonicvue build green (UMD inlines the runtime via the
rollup alias) · apidoc semantic vs the baseline = 3 ADDED paths (setup /
clearConfig / setupConfig under `diatonicvue/src/config/Config.functions`),
zero REMOVED — the typedoc star re-export resolves into core's declarations
· dts:drift zero-diff post-commit (4 packages, zero diff; 14 declaration
files regenerated idempotently).

AD-7 evidence (machine check): merge — old vs merged, both transpiled with
`tsc --removeComments` (target es2022, module esnext, `--noResolve`;
`--allowJs` for the .js side) and diffed: `UseStyle` **BYTE-IDENTICAL**;
`DiatonicVue` differs in exactly the 2 documented lines — `export default {`
becomes `const plugin = {`, plus an appended `export default plugin;` (the
named-const shape above). No statement splits/merges, no added guards; every
annotation/assertion/cast erases.

Findings:

- Consumed declares: config/DiatonicVue + usestyle/UseStyle shipped `declare`
  stubs for their runtime exports in the old types modules; the merge
  consumes them (AD-1 exception). The public d.ts surface is unchanged for
  the stubbed members and additive for the 3 never-stubbed functions.
- d.ts emit normalization: a real function with a defaulted param
  (`options: StyleOptions = {}`) emits the same optional-param declaration
  (`options?`) the old `declare` stub carried — which is why UseStyle.d.ts
  is zero-diff despite the `.ts` stub→runtime swap.
- Stale-reference sweep: zero references to the deleted `config/DiatonicVue.js`
  or `usestyle/UseStyle.js` paths remain in sources (the only hits are
  provenance comments naming the old `.js` — intentional historical prose,
  per the batch-6 convention).

Commits: `a36b58434` (merge, 10 files, +547/-497) + ledger backfill (this file).

### Core E — base/Base + BaseStyle + BaseComponentStyle (implemented, gates green, post-commit drift clean)

Fifth core batch: the 18-line `Base.js` runtime becomes the new `Base.ts`
(no types module existed), and the 113-line `BaseStyle.js` / 5-line
`BaseComponentStyle.js` runtimes merge into their existing typed modules
(AD-1). This is the batch that flips the `@diatonicvue/core/base/style`,
`@diatonicvue/core/base`, and `@diatonicvue/core/basecomponent/style` entry
points to their typed modules — the core exports map, the three folder
package.json main/module, and the three diatonicvue rollup aliases — deleting
all three runtime `.js` files. It establishes the merge pattern phase 5
reuses for all 123 diatonicvue style modules.

Batch-specific decisions:

- `Base.ts` (new file, no d.ts): keeps the `export default { ... }` shape
  verbatim (byte-identical transpile); the loaded-style-name registry is
  typed `Set<unknown>` with `name: unknown` params, mirroring
  @primeuix/styled's own Theme internal (`_loadedStyleNames:
  Set<unknown>`). That accepts both strict callers with zero casts:
  BaseDirective.ts:304 passes `string | undefined` uncast, UseBaseComponent
  passes `any`. The `base` dir stays deliberately absent from the
  generate:dts module list — no d.ts before, none after (AD-3), and that
  holds end-to-end: dist/base/ ships no index.d.ts after postbuild.
- `BaseStyle.ts`: types block verbatim (header, two type imports, the
  phantom `BaseClasses` enum, the `BaseStyle` interface); the consumed
  `declare const baseStyle` becomes `const baseStyle: BaseStyleModule =
  {...}` (the annotation guarantees the d.ts emits `declare const
  baseStyle: BaseStyleModule` — AD-2/AD-3); a new local `BaseStyleModule`
  interface (extends the verbatim `BaseStyle`) types the runtime's
  permissive members; runtime value imports appended after the type
  imports in original .js order; provenance comment in `/* */` style — a
  `/** */` block would attach to the emitted declare (the core D
  UseStyle.ts precedent).
- The import-rename precedent: `BaseComponentStyle.ts` renames the
  runtime's default import `BaseStyle` → `BaseStyleRuntime` because the
  verbatim types block already binds the name `BaseStyle` to the
  *interface* imported from the same module — a hard duplicate-identifier
  collision otherwise. The rename is compile-time only (same binding, same
  module); it is the recorded precedent for every phase-5 style merge with
  the same collision (batch-5 `ptOptions` rename precedent).
- Phantom enums: `BaseClasses` / `BaseComponentClasses` have zero
  consumers — becoming real runtime enums is purely additive, and it
  closes a real gap: the checked-in d.ts had been declaring the enums all
  along while the runtime never provided them. The empty-enum IIFEs show
  in the AD-7 diffs as a documented deviation class.
- Erasure-only friction fixes in `BaseStyle.ts` (all compile-time):
  `css as unknown as string` (the member is a function at runtime while
  the verbatim interface types it `string`); `!` on `Css`/`minifyCSS`
  returns where @primeuix call sites take `string`; `[] as string[]` +
  `(acc.push(...) && acc) as string[]` on both reduce accumulators (strict
  inference types the `&&` as `0 | string[]`; the parens survive into the
  transpile — same paren-survival class as core D's per-operand casts);
  and `resolve(this.style as unknown, { dt })` — @primeuix's own `dt`
  signatures differ between the value import and the `StyleOptions` type,
  so the `StyleType` union's function branch fails to infer; the widening
  erases completely.
- The local `css({ dt })` param carries a structural annotation
  (`{ dt: (key: string) => unknown }`, zero new tokens) rather than a
  second type import: `import type { dt as dtType } from '@primeuix/styled'`
  trips `import/no-duplicates` against the locked verbatim line — and the
  first attempt, `{ dt: typeof dt }`, is circular (TS7022: the destructured
  param shadows the imported binding inside its own annotation).

Gates (re-measured 2026-12-17). core tsc 0E · typecheck 0E ×11 pkgs · unit
439P/0F of 439 (80 files) · lint 0E/3685W (identical to baseline, zero
delta) · ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 (all at
baseline — the merged files carry exactly the types-block `any` tokens;
the additions are casts/`!` only) · d.ts regen: `BaseStyle.d.ts` +
`BaseComponentStyle.d.ts` BYTE-IDENTICAL, 14 declarations regenerated, no
`Base.d.ts` emitted · dts:drift zero-diff post-commit (4 packages, zero
diff) · core build green (dist/base/style exports `BaseClasses` + default,
dist/base/ has no index.d.ts, both style d.ts copied unchanged) · diatonicvue
build green (the merged css is inlined into component bundles via the
flipped aliases — `p-hidden-accessible` present in dist).

AD-7 evidence (machine check): merge — old vs merged, both transpiled with
`tsc --removeComments` (target es2022, module esnext, `--noResolve`;
`--allowJs` for the .js side) and diffed: `Base` **BYTE-IDENTICAL**;
`BaseStyle` differs in exactly four documented classes — the phantom-enum
IIFE (additive), `export default {` → `const baseStyle = {` plus an
appended `export default baseStyle;` (the const-ify, core D precedent),
`css,` → `css: css,` (erasure of the member cast), and paren-survival on
the two reduce accumulators; `BaseComponentStyle` differs in the import
rename plus the same enum/const classes. No statement splits/merges, no
added guards; every annotation/assertion/cast erases.

Findings:

- dts:drift's porcelain spans ALL files under each package's `src`, not
  just declarations — the batch's own uncommitted source changes make the
  gate fail even when the regenerated .d.ts are zero-diff. It is only
  meaningful post-commit (the run recorded above is post-commit).
- `import/no-duplicates` passes type+value pairs from one module (the
  UseStyle.ts vue precedent) but rejects two TYPE imports from one module.
  Locked-verbatim import lines therefore constrain how the runtime section
  can reference types; structural annotations are the escape hatch.
- The phantom enums were d.ts-ahead-of-runtime all along — the merge makes
  declaration and runtime agree (an additive export, not a surface change).
- Stale-reference sweep: zero references to the three deleted `.js` paths
  remain in sources/configs (the only `.js` mentions are the provenance
  comments naming them — intentional historical prose, batch-6 convention).

Commits: `ce3f15731` (merge, 11 files, +189/-150) + ledger backfill (this file).

### Batch 7 — style modules: 30 runtimes accordion→dataview (implemented, gates green, 2026-12-17)

Merged the first 30 of 123 style runtimes (782 runtime lines, re-measured
from the HEAD blobs) into their `<X>Style.ts` types modules. Recon: all 123
share one shape — value imports + `const classes = {...}` (sometimes
`inlineStyles`) + a single `export default BaseStyle.extend({ name, style?,
classes })`; zero named value exports across all 123 — so the merge is
uniform and generator-driven.

Per-module shape (all 30 identical):

- types block verbatim; runtime section appended under the provenance
  comment: value imports (original order) + `import BaseStyleRuntime from
  '@diatonicvue/core/base/style'` (Core E rename precedent — the verbatim
  block binds the name `BaseStyle` to the same-module interface),
  `const <x>Style: BaseStyle = BaseStyleRuntime.extend({...})`,
  `export default <x>Style`. The annotation is load-bearing: unannotated,
  `extend`'s `any` return would widen into the d.ts emit (a `: any` token —
  ratchet fail).
- 13 callbacks-bearing files (accordionpanel, autocomplete, avatar, badge,
  breadcrumb, button, carousel, cascadeselect, checkbox, colorpicker,
  contextmenu, datatable, dataview): TS7031 on the unannotated destructured
  params under strict; `as` casts and `Record<string, unknown>` param
  annotations do NOT suppress it (probe-verified), only `any` context does
  (forbidden). Chosen design: a file-local structural `ClassParams`
  interface + ONE contextual annotation on the `classes` const —
  `Record<string, string | ((params: ClassParams) => unknown)>` — which
  contextually types every callback; zero `any` tokens across the batch.
  The interface is unreferenced from the public surface → excluded from the
  d.ts emit. Token-free operations the callbacks rely on, all verified:
  unknown truthiness reads, `unknown === 'literal'` comparisons, template
  interpolation of unknown, structural callable members
  (`columnProp: (...args: unknown[]) => unknown`), nested object literals,
  evolving string arrays. Per-file structural exceptions: carousel (numeric
  `d_page`/`d_numVisible`/`totalShiftedItems`/`index`, `firstIndex`/`lastIndex`
  → number — the callbacks do arithmetic and comparisons); datatable
  (nested `$parentInstance.$parentInstance.highlightOnSelect`,
  `matchMode: { value: unknown }`, `columnSelectionMode`, `index: number`);
  checkbox (`$pcCheckboxGroup?: { $invalid: unknown }`); cascadeselect
  (`label?: string` + the same annotation on its `inlineStyles` callbacks).
- Pointer flips: 30 root exports entries + 30 folder package.json
  main/module `.js` → `.ts` (types field unchanged); 30 `.js` deleted. Zero
  rollup changes — `resolveComponentFile`'s `.vue > .js > .ts` priority
  auto-switches and `addStyle()`'s `.js`-wins guard self-disables.

AD-7 evidence (machine check): transpile harness (tsc `--removeComments`,
target es2022, module esnext, `--noResolve`; `--allowJs` for the `.js`
side), per-file diff with an allow-list regex over diff lines: 30/30 within
the three documented classes — the import rename (`BaseStyle` →
`BaseStyleRuntime`), the enum-IIFE addition (the `.js` never carried the
enums; the d.ts always declared them — additive runtime export), and the
default→const conversion (`export default BaseStyle.extend({` →
`const <x>Style = BaseStyleRuntime.extend({` + appended
`export default <x>Style;`). No statement splits/merges, no added guards;
every annotation erases.

Process finding (checkbox omission — caught by unit tests, invisible to
typecheck):

- The callback generator's FILES map encoded 12 of the 13 surveyed
  callbacks-bearing files; checkbox's `.js` was deleted and its pointers
  flipped while its runtime never merged. Symptom: 4 unit failures
  (checkbox ×2, datatable checkbox-selection, multiselect) — the style
  default import was `undefined` at runtime.
- Typecheck ×11 could not catch it, and cannot catch this class: under the
  project's resolution (tsconfig paths → folder package.json `types` →
  `<X>Style.d.ts`), a default import of a module whose declaration lacks a
  default resolves to the SYNTHESIZED namespace type (`typeof import(...)`,
  no TS1192) — probe-verified both directions: a `.d.ts` target synthesizes
  (datepicker probe: `S: typeof import('.../DatePickerStyle')`, no error),
  a `.ts` target errors TS1192. `style: CheckboxStyle` is then absorbed by
  `useBaseComponent`'s `style?: any`. The type/runtime divergence is
  structural, not incidental.
- The d.ts regen + drift gates are also blind to the omission (regen is a
  no-op when the runtime never landed). Lesson for batches 8+: unit tests
  are the true gate for style default-export integrity — after every
  pointer flip, run the component specs that consume the flipped style.

Gates (re-measured): vue-tsc 0E · typecheck 0E ×11 · unit 439P/0F (80
files) · lint 0E/3685W (zero new vs baseline) · any:ratchet diatonicvue 1720
/ core 351 / icons 5 / forms 131 all at baseline (zero new tokens across
30 merges) · AD-7 harness 30/30 · 30 style d.ts each +2/−0 additive ·
dts:drift zero-diff (post-commit) · stale-reference sweep: zero references
to the 30 deleted `.js` paths.

Commits: `a9f682885` (merge, 121 files, +1463/−872) + ledger backfill (this file).

### Batch 8 — style modules: 30 runtimes datepicker→knob (implemented, gates green, 2026-12-17)

Merged the next 30 of 123 style runtimes (825 runtime lines, re-measured
from the HEAD blobs). Recon re-confirmed the uniform shape: 30/30 carry
exactly one `export default BaseStyle.extend({`, zero named value exports,
imports restricted to `@primeuix/styles/*` + BaseStyle (no
`@primeuix/utils/*` this batch). 18 callbacks-bearing files (datepicker,
dialog, divider, dock, drawer, editor, fieldset, fileupload, floatlabel,
galleria, image, inlinemessage, inplace, inputchips, inputmask,
inputnumber, inputtext, knob), 4 inlineStyles-bearing (datepicker, dialog,
divider, drawer), 1 if/for file (datepicker).

Generator preflight (checkbox lesson encoded):

- The batch-8 generator opens with a bidirectional census check — every
  `.js` containing `=>` must have a `ClassParams` entry and vice versa —
  plus inlineStyles-presence, classes-presence, import-hygiene and
  single-default-extend assertions. Any divergence aborts before a single
  byte is written. 30/30 passed. The 12-vs-13 omission class is now
  structurally impossible.

New merge decisions:

- Mixed inlineStyles maps (dialog, drawer: callback `mask` + plain-object
  `root`) cannot take the batch-7 const-level annotation: annotating all
  values as callbacks type-errors on the plain-object entries, and the
  loose alternative (`Record<string, unknown>`) strips the callback of
  contextual typing (TS7031). Chosen: per-callback inline parameter
  annotation (`mask: ({ position, modal }: ClassParams) => …`) — an
  explicit annotation is TS7031-clean by definition and erases to a
  byte-identical emitted line (AD-7 harness confirms: zero extra diff
  lines beyond the three documented classes). Uniform single-callback
  maps (datepicker, divider) keep the const-level annotation.
- datepicker (117 lines): `let selectedDayClass = ''` infers `string`
  (no annotation needed); `state.rawValue: unknown[]`; `parseValue`
  typed `(...args: unknown[]) => unknown[]` because the body does
  `parseValue(...)[0]` (element access needs an indexable return);
  structural `date`/`month`/`year` members; the `&&`-chain of unknown
  calls in the `if` condition compiles as-is (datatable precedent).
- inputchips: first file where `Record<string, unknown>` props cannot
  work — `props.modelValue.length` and `instance.inputValue.length`
  force a structural props/instance (`modelValue: { length: unknown } |
  null`, nested `$diatonicvue.config`). Structural props is the established
  escape (batch-7 carousel/cascadeselect precedents).
- Verbatim typo preservation: galleria's `firstItemAciveIndex` and
  inputnumber's `maxBoundry`/`minBoundry` are the upstream spellings; the
  structural interfaces mirror them exactly (renaming would be a runtime
  change — AD-7).
- dialog/drawer `positions.find(item => item === props.position)`: the
  inner callback needs no annotation — `positions` infers `string[]` and
  contextually types `item` (no TS7031).

AD-7 evidence (machine check): transpile harness, allow-list regex over
diff lines — 30/30 within the three documented classes (import rename,
enum-IIFE addition, default→const conversion). datepicker's if/for body,
dialog/drawer's per-callback annotations, and galleria's template
interpolations all erase cleanly.

Gates (re-measured): vue-tsc 0E · typecheck 0E ×11 · unit 439P/0F (80
files, run post-flip per the batch-7 protocol) · lint 0E/3685W (zero new
vs baseline) · any:ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131
all at baseline · 30 style d.ts each +2/−0 additive · dts:drift
zero-diff (post-commit) · stale-reference sweep: zero references to the
30 deleted `.js` paths.

Commits: `5dcf9d2f4` (merge, 121 files, +1612/−915) + ledger backfill (this file).

### Batch 9 — style modules: 30 runtimes listbox→slider (implemented, gates green, 2026-12-17)

Merged the next 30 of 123 style runtimes (867 runtime lines, re-measured
from the HEAD blobs). Recon re-confirmed the uniform shape: 30/30 carry
exactly one `export default BaseStyle.extend({`, zero named value exports,
imports restricted to `@primeuix/styles/*` + BaseStyle (portal/row import
BaseStyle only — name-only extends). 20 callbacks-bearing files (listbox,
megamenu, menu, menubar, message, metergroup, multiselect,
organizationchart, paginator, panel, panelmenu, password, progressbar,
radiobutton, rating, scrolltop, select, selectbutton, skeleton, slider),
6 inlineStyles-bearing (megamenu, menubar, multiselect, password — all
callback-only; skeleton, slider — plain-object-only), 1 if/for file
(megamenu).

Generator preflight (extends the batch-8 census):

- Bidirectional file-level arrow census (unchanged from batch 8), plus
  two new checks: DIRS↔FILES key set-equality, and a block-level
  inlineStyles mode check — the declared mode must match the inlineStyles
  block's actual arrow content ('const' requires `=>` in the block,
  'plain' forbids it), extracted with a column-anchored block regex.
  Any divergence aborts before a single byte is written. 30/30 passed.

New merge decisions:

- 'plain' inlineStyles mode (skeleton, slider): inlineStyles consts with
  plain-object entries only and zero callbacks — no annotation; the
  inferred object type flows into `extend()`'s permissive `any` param
  (the batch-8 mixed-map lesson does not apply: there is no callback to
  lose contextual typing). The block-level census check makes the mode
  machine-verified rather than eyeballed.
- megamenu (if/for file): `let columnClass` gets an explicit `: string`
  annotation — the if/else + switch-with-default assigns on every path,
  so definite-assignment analysis holds either way, but the annotation
  makes it trivial and erases (AD-7 harness confirms byte-identical
  output). `processedItem: { items: { length: number } }` for the
  group-length ternary (`isItemGroup(processedItem) ?
  processedItem.items.length : 0`); nested `$parentInstance.queryMatches`.
- Truncated-recon lesson (typecheck-caught): the first-run vue-tsc pass
  flagged exactly two files, both missed by `grep -A` recon dumps —
  menu's `instance.disabled()` is a method call (truthy-key typing gives
  TS18046 on the call), and radiobutton's root callback carries a nested
  `instance.$pcRadioButtonGroup ? …$invalid : instance.$invalid` ternary
  plus `$variant` beyond the grep window. Fix path: restore the 30 `.ts`
  from git, correct the generator's FILES map, regenerate — the generator
  stays the source of truth, no hand-edits to merged output.
- Structural ClassParams where `Record<string, unknown>` fails:
  paginator `pageLink: number` (`pageLink - 1` arithmetic);
  organizationchart `props: { node: { children: { length: number } } }`
  (`.length - 1`); rating `value: number` / `d_value: number` (the `<=`
  operator rejects unknown on either side); select `label?: string`
  (`?.length` on unknown errors) + `$slots: { value: unknown }`;
  password `meter: { strength: unknown }` (truthy-guarded deref);
  panelmenu `item: { items: unknown }` (`!!item.items` deref).
- Comparisons that stay permissive: `unknown === 'literal'` and
  `unknown !== 'window'` compile as-is (every type is assignable to
  unknown, so the comparability check passes) — message's severity
  template, metergroup/scrolltop/select size comparisons all need no
  structural typing.

AD-7 evidence (machine check): transpile harness, allow-list regex over
diff lines — 30/30 within the three documented classes (import rename,
enum-IIFE addition, default→const conversion). megamenu's if/for body
with the `let columnClass: string` annotation erases cleanly.

Gates (re-measured): vue-tsc 0E · typecheck 0E ×11 · unit 439P/0F (80
files, run post-flip per the batch-7 protocol) · lint 0E/3685W (zero new
vs baseline) · any:ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131
all at baseline · 30 style d.ts each +2/−0 additive · dts:drift
zero-diff (post-commit) · stale-reference sweep: zero references to the
30 deleted `.js` paths in hand-maintained sources. Generated barrels
excluded, with the state recorded: `src/umd/diatonicvue.js` is
auto-generated and rewritten by `scripts/prebuild.mjs` at build time
(`build:package` runs prebuild before rollup), so its checked-in copy —
last regenerated before batch 7 — still carries `.js` paths for every
style module merged in batches 1-9; prebuild resolves style files
dynamically and auto-switches to `.ts`, so regenerated output is correct
for all 90 merged dirs. Exception: prebuild's UMD template hardcodes
`editor`/`chart` style `.js` entries (both in `ignoredFolders`, so the
dynamic resolver never touches them) — pre-existing barrel debt from
batches 7/8, to fix at close-out with the other generated barrels
(plan AD-6).

Commits: `d705e407f` (merge, 121 files, +1675/−957) + ledger backfill (this file).

### Batch 10 — style modules: 33 runtimes speeddial→virtualscroller (implemented, gates green, 2026-12-17) — PHASE CLOSED

Merged the final 33 of 123 style runtimes (902 runtime lines, re-measured
from the HEAD blobs). Recon re-confirmed the uniform shape: 33/33 carry
exactly one `export default BaseStyle.extend({`, zero named value exports,
imports restricted to `@primeuix/styles/*` + BaseStyle (11 files extend
without the `{ style }` import — classes-only extends: splitterpanel,
step, stepitem, steplist, steppanel, steppanels, styleclass, tab, tablist,
tabpanel, tabpanels). 24 callbacks-bearing files, 9 callback-free
(steplist, steppanels, styleclass, tablist, tabpanels, terminal, toolbar,
tooltip, virtualscroller), 6 inlineStyles-bearing, no if/for files.

Recon protocol change (batch-9 lesson applied): every callback-bearing
file was dumped in full (`cat`), not via `grep -A` excerpts. Result:
first-run vue-tsc came back 0E with zero corrections — the nested-map
design below was the only pre-identified risk and it compiled first try.

Generator preflight (extends the batch-9 checks):

- All batch-9 checks carried over (bidirectional arrow census, DIRS↔FILES
  set-equality, block-level inlineStyles mode check, import hygiene,
  single-default-extend). One new check: a bidirectional nested-entry
  census — a 2-space-indented object entry inside the classes block
  (`^  [a-zA-Z]+: {$`) requires `classesAnn: 'nested'` and vice versa.
  33/33 passed.

New merge decisions:

- Nested class-map mode (tabview — the migration's first and only true
  nested classes entry: `tab: { header, headerAction, headerTitle,
  content }`, two of the four members are callbacks). The batch-7 flat
  union `Record<string, string | ((params: ClassParams) => unknown)>`
  rejects the plain-object entry, so the annotation widens to a one-level
  nested Record (`Record<string, string | ((params: ClassParams) =>
  unknown) | Record<string, string | ((params: ClassParams) =>
  unknown)>>`); the nested callbacks keep contextual typing (no TS7031).
  The batch-7 "NESTED" grep hits (carousel, cascadeselect, datatable)
  were false positives — the pattern was run against the merged `.ts`
  files and matched the ClassParams interface's own nested entries
  (`instance: {`); the anchored regex plus the preflight census make the
  mode machine-verified against the source `.js` only.
- toast: the inlineStyles root callback keys by computed property
  (`[props.infoIcon]`, `[props.warnIcon]`, `[props.errorIcon]`,
  `[props.successIcon]`). Probed against the repo tsc: TS2464 — a
  computed property name must be string|number|symbol|any, so
  `unknown`/`string | undefined` both reject. ClassParams.props is
  therefore structural: the four icon keys `: string`, plus
  `message: { severity?: string }` for the severity ternary (the
  possibly-undefined member reads cleanly; `position?: unknown` for the
  root callback's optional position).
- inlineStyles modes: 'const' — speeddial, tieredmenu, toast, treeselect
  (all-callback maps, const-level annotation); 'plain' — toggleswitch,
  treetable (plain-object-only maps, no annotation; the batch-9 mode).
- No if/for files this batch; no `let` definite-assignment cases; no
  structural overrides beyond the toast ClassParams (every other
  callback surface is truthy-key reads or permissive comparisons, which
  compile as-is per the batch-9 findings).

AD-7 evidence (machine check): transpile harness, allow-list regex over
diff lines — 33/33 within the three documented classes (import rename,
enum-IIFE addition, default→const conversion).

Gates (re-measured): vue-tsc 0E (first run) · typecheck 0E ×11 · unit
439P/0F (80 files, run post-flip per the batch-7 protocol) · lint
0E/3685W (zero new vs baseline) · any:ratchet diatonicvue 1720 / core 351 /
icons 5 / forms 131 all at baseline · 33 style d.ts each +2/−0 additive ·
dts:drift zero-diff (post-commit) · stale-reference sweep: zero
references to the 33 deleted `.js` paths in hand-maintained sources
(generated barrels excluded; the prebuild UMD-template editor/chart
hardcoded `.js` entries remain queued for close-out per AD-6).

Phase close-out evidence: `find packages/diatonicvue/src -name '*Style.js'
! -path '*/umd/*'` → 0 files; 123 style dirs / 123 tracked merged `.ts`
modules — every diatonicvue style runtime is now a typed module (batches
7-10: 30 + 30 + 30 + 33 = 123). Remaining phase work is the Final
section: close-out (build:check · build:packages dist parity · barrels
revisit per AD-6).

Commits: `5b64c7d63` (merge, 133 files, +1766/−1001) + ledger backfill (this file).

### Close-out — campaign complete (2026-12-17)

All in-scope runtimes are typed modules: diatonicvue batches 1-10 + Core
A-E; styles phase closed at batch 10 (123/123). Final evidence, all
re-measured on HEAD `260e0643d` + this ledger:

Gates:

- `build:check` exit 0: lint 0E/3685W (root `eslint .`; note — the
  dts:drift script runs its own informational eslint over the generated
  d.ts files and prints per-package warning summaries (845W diatonicvue /
  93W forms this run) — pre-existing, warnings-only, not the baseline
  number) · typecheck 0E ×11 · dts:drift zero-diff (4 packages) ·
  any:ratchet diatonicvue 1720 / core 351 / icons 5 / forms 131 all at
  baseline · security:check exit 0 (`pnpm audit --prod --audit-level
  high`: 4 vulns, 1 low + 3 moderate — under the high gate).
- `build:packages` exit 0 (all 10 steps: metadata · resolver · core ·
  lib · module · themes · icons · mcp · forms · apps). First full build
  since the migration: zero "Could not resolve" errors; the UMD build
  (`dist/umd/diatonicvue.min.js`) validates the barrel fix — the stale
  editor/chart `.js` template entries would have broken it.
- Unit re-run post-build: 439P/0F (80 files).
- Preview smoke: showcase preview HTTP 200, title "DiatonicVue - Vue UI
  Component Library".
- Tree integrity: the full build leaves zero tracked-file diff —
  prebuild inside `build:package` is idempotent against the checked-in
  state (package.json exports regenerate zero-diff vs the hand-flipped
  ones; src/index.js + src/index.d.ts zero-diff), and postbuild only
  touches untracked dist/.

Dist parity spot-check:

- 123/123 style dirs carry a bundled style module
  (`dist/<dir>/style/index.mjs` + index.d.ts + package.json).
- UMD bundle carries the editor/chart style exports (the fixed
  template) plus spot-check samples (ListboxStyle, VirtualScrollerStyle).
- Bundled style content shows the merged typed-module shape (enum IIFE
  + `BaseStyleRuntime` import) — the documented AD-7 conversion class.
- Core dist verified (base/style, config bundled).

Barrels (AD-6 revisit — done, `260e0643d`):

- prebuild UMD template: editor/chart style `.js` → `.ts` (4 lines; the
  debt batches 7/8 left when those two style runtimes merged).
- src/umd/diatonicvue.js regenerated (diff exactly 246/246 = 123 modules ×
  2 export lines); src/index.js + src/index.d.ts regenerate zero-diff.
- Core's barrel needs no change: hand-maintained, `@diatonicvue/core/*`
  package-style imports, core prebuild writes nothing.
- The barrels themselves stay generated artifacts (AD-6) — only their
  stale references were retired.

Follow-ups (recorded, not done):

1. Forms runtimes (9 `.js`, re-measured): 2 style runtimes
   (form/style/FormStyle.js, formfield/style/FormFieldStyle.js) +
   barrel (src/index.js) + 6 resolver/useform index files (joi, yup,
   zod, superstruct, valibot, useform). Out of scope per the AD-6
   amendment; forms d.ts are already drift-covered.
2. 80 `*.spec.js` files — out of scope per AD-6.
3. Icons — out of scope (5-any baseline held throughout).

Campaign ledger: batches 1-6 + Core A-E + batches 7-10 + close-out,
each with code commit + ledger backfill; AD-1/2/3/5/6/7 honored
throughout; the only public-API deltas are the recorded additive d.ts
classes (AD-3 flag list).

### Post-campaign review — apidoc/llms regression root-caused + generator fix

User ask: review the pending llms diff (81 files) for commit-worthiness
after the campaign. The pending diff carried a real regression on top of
improvements: every component lost its `styles` array / "CSS Classes"
section (llms `api.styles: null`), because regenerated apidoc lost 130
`*style` entries + all forms entries (285 keys -> 129).

Root cause — NOT the migration: `6fa1f1fde` (Dec 14, "fix(showcase):
include app sources in the IDE tsconfig project") replaced the IDE
tsconfig's package-`.d.ts` include globs with the `.nuxt` app-sources
default. typedoc documents only entry files that are members of the
tsconfig program (skipped otherwise with "not referenced by the 'files'
or 'include' option"), so everything not transitively imported by the
showcase app silently dropped out of regenerated runs. Timeline proof:
the first lossy apidoc was generated 18:11 the same day — BEFORE batches
7-10 (19:48-21:59) — and forms (untouched `.js` runtimes) lost its
entries too, so the loss is generator/program-side, not `.js` deletion.
The batch-9 "TypeDoc module inclusion is tree-state-sensitive" finding
was this mechanism observed from the other end.

Fix (generator-scoped, IDE tsconfig untouched):

- New `apps/showcase/tsconfig.apidoc.json` — verbatim pre-split config
  (`git show 6fa1f1fde^:apps/showcase/tsconfig.json`, package-`.d.ts`
  includes restored) + provenance comments.
- `build-apidoc.mjs` passes `tsconfig: ../tsconfig.apidoc.json` (typedoc
  option confirmed at node-utils.js `name: "tsconfig"`); showcase
  typecheck uses `tsconfig.typecheck.json` (explicit `-p`), so the new
  file is inert to every other gate.

Result (measured): apidoc 277 keys = 285 (Dec 11) - 12 (v4 alias
components removed Dec 12 by `89f74d0aa`: calendar/chips/dropdown/
inputswitch/overlaypanel/sidebar + their style keys) + 4 (campaign-era
EventBus modules: Confirmation/DynamicDialog/Overlay/Toast). 124 style
keys restored (130 - the 6 alias style keys). llms parity vs the Dec-11
baseline: identical no-styles set (13: animateonscroll, breadcrumb,
contextmenu, dock, focustrap, keyfilter, mcp, megamenu, menu, menubar,
panelmenu, styleclass, tieredmenu — pre-existing enum-name-casing
special case), deferredcontent/dynamicdialog empty-style arrays in both
baselines, total tokens 1880 = 1880, heading counts identical across all
79 changed md files, component set identical (93 = 93; the v4 aliases
were never in llms). Remaining llms delta is purely improvement:
ptOptions `any` -> `PassThroughOptions`, hooks `any` -> `ComponentHooks`,
refined prop types (`TreeNode[]` -> `TreeNode[] | null` etc.). The Dec-11
apidoc `.components` keys were degenerate reflection artifacts (empty
`default` entries, no methods/props); llms reads props from `.interfaces`
which is intact — their absence in the fixed output is correct.

`packages/mcp/data/components.json` is written by the same build:llmdocs
run (build-llm-docs.mjs MCP_DATA_DIR) — it belongs to the same fixed
generated set, not stale campaign dirt.

Gates (re-measured 2026-12-17, post-fix): full lint exit 0 · showcase
typecheck exit 0 (the new config is inert to it — explicit
`-p tsconfig.typecheck.json`; `.mjs` scripts are lint-covered, not
type-checked) · determinism: a second full `build:apidoc` +
`build:llmdocs` run reproduces all four generated artifacts (apidoc
index.json, llms components.json, llms-full.txt, mcp components.json)
byte-identical (`sha256sum -c` OK ×4).
