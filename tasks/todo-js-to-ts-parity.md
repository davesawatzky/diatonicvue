# Task List: JS→TS parity migration (primevue)

Companion to `tasks/plan-js-to-ts-parity.md`. **Approved 2026-12-17**
(scope: user first picked "Directives + services", then revised same
session: "Do everything in PrimeVue" — styles included). Baselines
(2026-12-17, at campaign base `b16916d5d`):
155 non-spec `.js` in primevue/src (123 style runtimes · 7 directive
runtimes · 7 Base\* classes · 7 service dirs/100 lines · 4 event buses ·
4 composables · TreeDragDropService · 2 generated barrels) · 80 spec files
(out of scope) · typecheck 0E ×11 pkgs · unit 439P/0F of 439 (80 files) ·
lint 0E/866W · ratchet primevue 1720 / core 351 / icons 5 / forms 131 ·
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
retirement = decision point at core C close-out).

## Phase 1: pilot + infra

- [ ] Batch 1 — keyfilter pilot + AD-4 infra chain (prebuild scanner ·
      rollup addFile/addPassThrough · generator runtime-module mode ·
      folder + root package.json) · full gate sweep + `build:packages`
      dist parity + preview smoke · checkpoint: user reviews KeyFilter
      d.ts diff + infra diff before volume.

## Phase 2: directives

- [ ] Batch 2 — ripple (+ spec) · animateonscroll · badgedirective.
- [ ] Batch 3 — focustrap · styleclass.
- [ ] Batch 4 — tooltip (583-line runtime, own batch).

## Phase 3: services + tree

- [ ] Batch 5 — Config · ConfirmationService · DialogService ·
      TerminalService · ToastService · Utils · passthrough/index ·
      TreeDragDropService (+ Tree.vue/TreeNode.vue consumer fix-forward).

## Phase 4: buses + composables

- [ ] Batch 6 — 4 event buses (first-ever types; folder `types` fields) ·
      4 composables (shadow d.ts → generated; AD-3 surface parity).

## Phase 4.5: core (scope amendment 2026-12-17)

- [ ] Core A — PrimeVueService · UseAttrSelector · UseId (pilot + full
      core chain: folder pkg → exports map → primevue alias → core rollup
      → generate:dts → drift).
- [ ] Core B — api (6 files) + utils (4 files), folder-level merges.
- [ ] Core C — basedirective (342 lines; AD-5 enabler — d.ts gains the
      default export; additive flag row) + cast-retirement decision point.
- [ ] Core D — config/PrimeVue (357) + usestyle/UseStyle (113); addCore
      hardcoded paths follow.
- [ ] Core E — base/Base (new .ts, no d.ts) + BaseStyle +
      BaseComponentStyle (mechanical style pattern). index.js barrel:
      leave (AD-6 logic), revisit at close-out.

## Phase 5: styles

- [ ] Batches 7+ — 123 style runtimes merged into `<X>Style.ts`,
      alphabetical sub-batches (~30 each); gates = drift + typecheck +
      build (style d.ts are outside the apidoc baseline).

## Final

- [ ] Close-out — full `build:check` · `build:packages` · unit · preview
      smoke · ledger complete · follow-ups recorded (core/forms runtimes,
      spec files, generated barrels — plan AD-6).

## Public-API flag list (AD-3)

(none yet — deviations get a row here: module · surface · evidence · decision)

## Batch logs

### Batch 1 — keyfilter pilot + infra (implemented, gates green, checkpoint pending)

Merged `KeyFilter.js` + `BaseKeyFilter.js` into `KeyFilter.ts` (types
block verbatim + typed runtime). **AD-1 refinement:** `Base*` machinery
merges into the sibling runtime module, not a new `<X>.ts` — avoids
generated internal d.ts files for implementation machinery that is not in
the public API; AD-1's new-file rule applies only to modules without a
sibling runtime types module (buses, composables, TreeDragDropService).
**AD-5 option 1 confirmed:** namespace-cast bridge
`(BaseDirectiveModule as unknown as { default: … }).default` on
`@primevue/core/basedirective` — zero `any`, zero core churn; the core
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
lint 0E/3687W · ratchet primevue 1720 / core 351 / icons 5 / forms 131 ·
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
- Showcase resolves `primevue/*` via nuxt alias → src (not the exports
  map); its folder resolver reads `pkg.module || pkg.main`
  extension-agnostically, so the `.ts` main flows through (core
  `usebase/` precedent). Keyfilter is the first `.ts` entry in the root
  exports map.
- `ns.default` vs default-import equivalence holds under every interop
  regime (Node CJS: both = `module.exports`; `__esModule` bundlers: both
  = `exports.default`) — the AD-5 bridge is runtime-safe.

Commits: `b940e203d` (code+infra) + docs backfill (this file).
Checkpoint: user reviews KeyFilter d.ts diff + infra diff before volume.