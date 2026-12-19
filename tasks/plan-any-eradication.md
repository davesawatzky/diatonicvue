# Implementation Plan: `any` eradication — typing everything

Date: 2026-12-15 · Branch: `master` · Status: **COMPLETE** (approved user 2026-12-15:
"I approve. Let's start") — closed 2026-12-17 (Phase 4 close-out 4.1; final ratchet
diatonicvue 1720 · core 351 · icons 5 · forms 131; record in `tasks/todo-any-eradication.md`)
Task tracking: `tasks/todo-any-eradication.md` (new files per standing
convention; `tasks/todo.md` / `tasks/plan.md` untouched).

Ask from user 2026-12-15: "So with the final goal of typing everything and
removing the d.ts files, where should we go from here?" → chosen direction:
**`any` eradication** (the campaign the dts-retirement plan explicitly
deferred — its decision 4: "Full eradication (2,652 + 160) is a named
follow-up campaign").

Position in the campaign series:
1. **strict-TS** (`plan-strict-typescript.md`, COMPLETE) — made typechecking
   real and fixed typecheck *errors*. Tolerated explicit `any`.
2. **dts-retirement** (`plan-dts-retirement.md`, COMPLETE — 52 commits
   `9738d583c..1e723c514`, pushed) — types live in source `.ts`; `.d.ts` are
   generated checked-in artifacts; drift gate + `any` ratchet wired into
   `build:check`.
3. **This campaign** — replace the explicit `any` *annotations* with
   evidence-driven types. The ratchet + drift gates built by campaign 2 are
   the safety net and the measurement.

## Measured baseline (2026-12-15, HEAD `1e723c514`)

Ratchet baselines (`scripts/any-ratchet.json`, coarse `/\bany\b/` token count
over `packages/*/src`, `.ts` incl. `.d.ts` + `.vue` + `.js`):
**diatonicvue 4955 · core 439 · icons 5 · forms 142**.

diatonicvue breakdown (per-extension, verified): internal `.vue` **2,652** ·
internal `.ts` **1,150** · `.d.ts` **1,152** (generated — follows automatically
when the source `.ts` tightens + `generate:dts` reruns) · `.js` 1.
forms: `.ts` 65 + `.vue` 12 + `.d.ts` 65. core: `.ts` 439 (of which
`UseBaseComponent.ts` 78, `UseBaseEditableHolder.ts` 25, `Api.ts` 19,
`BaseStyle.ts` 14). icons: 5.

diatonicvue per-component concentration (`.vue` + `.ts` excl. `.d.ts`, top):
datatable 298 · multiselect 146 · autocomplete 123 · select 122 · listbox
114 · cascadeselect 112 · virtualscroller 110 · treetable 105 · contextmenu /
tieredmenu / menubar 103 each · megamenu 97 · panelmenu 93 · tree 87 ·
galleria 80 · datepicker 71 · treeselect 56 · picklist 54 · colorpicker 51 ·
menu 47 · dialog 45 · speeddial 44 · inputnumber 43 · … (128 component dirs).

Two distinct risk tracks (samples verified 2026-12-15):
- **Track 1 — internal `.vue`**: refs/locals/handlers — `ref<any>(props.x)`,
  `let anchorRowIndex: any`, `function onFocus(event: any)`,
  `PropType<any[]>`. No apidoc impact; needs each component's data shapes.
- **Track 2 — published `.ts`**: props, emit payloads, PT options, generics —
  `value: any`, `DataTableRowClickEvent<T = any>`, `(item: any) => string`,
  `instance: any`, `[key: string]: any`. **This is the public API** → flag
  list + apidoc parity discipline (campaign-2 machinery).

Gates today (all green at HEAD): `build:check` = lint (0E/866W) && typecheck
(11/11) && dts:drift (0) && any:ratchet (at baseline) && security:check ·
unit 3F/435P of 438 (OrderList ×1, PickList ×2 known) · apidoc parity
baseline: regenerated pristine-master output, 133 keys ·
**CORRECTED 2026-12-15 (spike T0.5)**: the previously recorded baseline
(`apidoc-master-baseline.json`, sha256 `9643d499c5a5a16e…`, claimed
"pristine-master @ `1e723c514`") was STALE — it predates campaign batch 1.4
(`f26afd952`): its treetable `sortField` lacks the `| null` truth-fix that
`1e723c514` carries, so it could only have been generated pre-`f26afd952`
(apidoc documents the generated `.d.ts`, and `TreeTable.d.ts` has carried
`| undefined | null` since `f26afd952`). Rebuilt during the spike from a
pristine tree at `758a52f3c` (spike files stashed → `build:apidoc` → saved
→ stash pop): **`/tmp/opencode/apidoc-master-baseline-758a52f3c.json`,
sha256 `e08daaf1a1a45259748ba5f6…`, 133 keys, self-diff 0** — this is the
parity baseline for all spike/batch gates. The stale file is kept for
provenance only; do NOT diff against it.

## Decisions (approved 2026-12-15)

1. **Evidence-driven calibration** (as dts-retirement): eradicate `any` only
   with clear runtime/type evidence — runtime prop defs, emit sites, actual
   data shapes, Vue's own types. Genuinely architectural ones stay `any`
   with a flag-list entry (chart.js/quill element+dataset types,
   cross-cutting PT `instance: any` until the core phase, `[key: string]:
   any` PT attribute bags). No quota-chasing.
2. **Concrete types preferred; `unknown` only as a flagged last resort**
   where a type is truly unknowable without an architectural decision. No
   mass `any→unknown` laundering.
3. **Public-surface discipline**: published `.ts` changes go through the flag
   list + apidoc parity gate — 0 removed keys / 0 lost paths is a hard gate;
   prop-type string changes in `index.json` must be intended and recorded.
4. **Ordering**: per-component, **both tracks in each batch**; diatonicvue by
   cluster, then forms + icons, then core (decision 5).
5. **Core base types: dedicated late phase** with extra scrutiny — they are
   load-bearing and propagate to all four packages. The spike may touch one
   (e.g. PT `instance`) to test the riskiest case early.
6. **Scope**: diatonicvue + core + forms + icons (the four ratcheted packages).
   Out: themes `types/**` (declaration-first), nuxt-module stubs, showcase /
   demo code, vendored `.js`.

## Mechanics (built by dts-retirement — reuse, don't reinvent)

- **Generated-d.ts propagation**: editing a published `.ts` requires
  rerunning that package's `generate:dts` in the same batch and committing
  the regenerated `.d.ts`; `pnpm dts:drift` enforces sync. Ratchet drops on
  `.ts` **and** its generated `.d.ts` together.
- **Ratchet hygiene**: `pnpm any:ratchet` prints the delta; on a decrease,
  lower the baseline in `scripts/any-ratchet.json` **in the same commit**
  (baselines update only on decrease — enforced by review).
- **Per-batch gate loop**:
  1. `pnpm --filter diatonicvue typecheck` + `pnpm --filter showcase typecheck`
     (full 11-package chain at checkpoints/commits that touch core/forms)
  2. `pnpm test:unit` — baseline 3F/435P; any new failure is a stop
  3. published-`.ts` batches: `pnpm build:apidoc` + parity diff vs the
     pristine baseline (intended type-string changes only; 0 REMOVED/LOST)
  4. `pnpm dts:drift` green after `generate:dts`
  5. lower ratchet baseline; full `pnpm build:check` at checkpoints
- **Commit convention**: `types(any-eradication): batch N.N — <scope>`
  (mirrors the dts-retirement batch commits).
- **Recording convention** (from strict-TS/dts): every batch appends
  findings, counts, judgment calls, and commit hashes to the todo; the flag
  list is the contract, not a quota; counts re-measured, never quoted from
  memory.

## Phases

### Phase 0: spike — TreeSelect end-to-end

Rationale: mid-size (**39 internal + 17 published**), both tracks present,
**no known unit-test failures** (PickList/OrderList carry the 3 baseline
failures — avoided), and it exercises the full pattern vocabulary: typed
props (`modelValue`/`defaultValue` as `TreeNode | any`), emit payloads
(`update:modelValue`, `value-change`), PT options (`instance`/`attrs`/
`parent`), a `DesignToken<any>` generic, and the shared `TreeNode` data
shape (validated in dts-retirement batch 1.x).

- T0.1 Baseline revalidation: apidoc baseline current (sha check); ratchet at
  baseline; unit 3F/435P; record.
- T0.2 **Track 1** — `Treeselect.vue`: refs, listener handles, event
  handlers, computed data shapes → evidence-driven types; typecheck + spec.
- T0.3 **Track 2** — `Treeselect.ts`: every `any` gets a real type or a
  flag-list entry; each call recorded (this is the calibration evidence for
  all later batches). Decide the `DesignToken<any>` and PT-`instance`
  treatments here (decision 5 probe).
- T0.4 Regenerate + drift: `generate:dts` (diatonicvue), review the `TreeSelect.
  d.ts` diff, `dts:drift` green, dist parity (`pnpm --filter diatonicvue build`
  → diff `dist/treeselect/` vs pre-change dist).
- T0.5 apidoc parity: expect **intended** prop-type string changes only;
  0 REMOVED / 0 LOST hard; flag list updated.
- T0.6 Lower ratchet baseline (diatonicvue), full `build:check` green, commit.
- **Checkpoint**: user reviews the TreeSelect diff + every judgment call
  before the remaining components are batched.

### Phase 1: diatonicvue — clusters (batches 1.1 … 1.N)

Cluster order groups shared type surfaces together (a MenuItem/TreeNode
tightening pays off across the family, mirroring dts-retirement's
shared-types-first sequencing):

1. **menu family** — contextmenu, tieredmenu, menubar, megamenu, panelmenu,
   menu, tabmenu (+ shared MenuItem surface)
2. **selection family** — multiselect, autocomplete, select, listbox,
   cascadeselect, virtualscroller, picklist*, orderlist*, selectbutton,
   inputchips, splitbutton (*baseline unit failures noted per batch)
3. **datatable family** — datatable (298, largest), treetable
4. **input/date family** — datepicker, inputnumber, colorpicker, inputmask,
   password, inputotp, fileupload, editor, slider, treeselect (done, spike)
5. **data display** — tree, galleria, carousel, paginator, timeline, …
6. **long tail** — remaining ~100 small components (batch several per commit
   where the gate loop allows)

Per batch: both tracks → gates (loop above) → flag list → ratchet lower →
commit. Checkpoints (user review) at cluster boundaries.

### Phase 2: forms + icons

- forms (142): `Form.vue` internal (12) + `Form.ts`/`FormField.ts`/resolvers
  (65) + generated d.ts (65, follows). zod resolver stays gate-excluded per
  the dts-retirement decision.
- icons (5): trivial quick win; fold into the first forms batch.

### Phase 3: core — dedicated late phase (decision 5)

core 439, dominated by the load-bearing bases: `UseBaseComponent.ts` (78),
`UseBaseEditableHolder.ts` (25), `Api.ts` (19), `BaseStyle.ts` (14). Changes
propagate to all four packages → extra scrutiny: full 11-package typecheck +
dist parity + apidoc parity every batch. First batch probes the riskiest
case: PT `instance: any` → real instance typing (vue `ComponentInternal-
Instance` / a core `BaseInstance` shape) — if it lands, it retires the
cross-cutting flag across every component at once; if not, the flag stays
documented.

### Phase 4: close-out

- Final full `build:check` + ratchet record (final counts vs 4955/439/5/142).
- Todo closed; remaining flag-list `any`s documented as deliberate
  architectural decisions.
- Optional (user's call, recorded not scheduled): eslint `no-explicit-any`
  warn-level rule to keep the count monotonic without the coarse script.

## Known blockers / flag candidates (recorded up front)

- `instance: any` in PT method options — cross-cutting; probe in the spike,
  resolve or flag per decision 5.
- chart.js / quill element+dataset types — upstream ships no usable types;
  flag unless a typed shim is clearly safe.
- `DesignToken<any>` — decide treatment in the spike (treeselect has one).
- `[key: string]: any` PT attribute bags — architectural; expected to flag.
- `Record<string, any>` style-class bags — case-by-case; style objects have
  real shapes in most components, verify per site.