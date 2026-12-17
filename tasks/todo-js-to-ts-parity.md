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

### Batch 1 — keyfilter pilot + infra (pending)