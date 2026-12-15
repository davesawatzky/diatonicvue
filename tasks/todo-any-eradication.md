# Task List: `any` eradication — typing everything

Companion to `tasks/plan-any-eradication.md`. **Approved 2026-12-15**
("I approve. Let's start"). Baselines (2026-12-15, HEAD `1e723c514`):
ratchet primevue 4955 · core 439 · icons 5 · forms 142 · typecheck 11/11 ·
lint 0E/866W · unit 3F/435P of 438 · apidoc parity 133 keys / 479 paths /
0 REMOVED / 0 LOST (pristine-master baseline sha256 `9643d499c5a5a16e…`).

Recording convention (from strict-TS/dts-retirement): every batch appends
findings, counts, judgment calls, and commit hashes here; public-API
deviations go on the flag list below; counts are re-measured, never quoted
from memory.

## Flag list (public-surface `any` kept deliberately — the contract)

| component | site | reason | decision |
|---|---|---|---|
| _(none yet — populated from batch 0.x)_ | | | |

## Phase 0: spike — TreeSelect end-to-end

- [ ] T0.1 Baseline revalidation: apidoc baseline sha + ratchet + unit run
       on clean master; record.
- [ ] T0.2 Track 1 — `Treeselect.vue` internal `any`s (39): refs, listener
       handles, handlers, computed shapes → evidence-driven types.
- [ ] T0.3 Track 2 — `Treeselect.ts` published `any`s (17): props, emits,
       PT options, `DesignToken<any>`; real type or flag entry per site,
       every call recorded. Decision-5 probe: PT `instance` treatment.
- [ ] T0.4 Regenerate + drift: primevue `generate:dts`; review `TreeSelect.
       d.ts` diff; `dts:drift` green; dist parity vs pre-change build.
- [ ] T0.5 apidoc parity: intended type-string changes only; 0 REMOVED /
       0 LOST; flag list updated.
- [ ] T0.6 Lower ratchet baseline; full `build:check` green; commit.
- [ ] **Checkpoint**: user reviews TreeSelect diff + judgment calls.

## Phase 1: primevue — clusters

- [ ] 1.1 menu family — contextmenu, tieredmenu, menubar, megamenu,
      panelmenu, menu, tabmenu (+ shared MenuItem surface)
- [ ] 1.2 selection family — multiselect, autocomplete, select, listbox,
      cascadeselect, virtualscroller, picklist, orderlist, selectbutton,
      inputchips, splitbutton
- [ ] 1.3 datatable family — datatable, treetable
- [ ] 1.4 input/date family — datepicker, inputnumber, colorpicker,
      inputmask, password, inputotp, fileupload, editor, slider
- [ ] 1.5 data display — tree, galleria, carousel, paginator, timeline, …
- [ ] 1.6 long tail — remaining small components

## Phase 2: forms + icons

- [ ] 2.1 forms (142) + icons quick win (5)

## Phase 3: core (dedicated late phase)

- [ ] 3.1 PT `instance` riskiest-case probe
- [ ] 3.2 `UseBaseComponent.ts` (78) + `UseBaseEditableHolder.ts` (25)
- [ ] 3.3 `Api.ts` (19) + `BaseStyle.ts` (14) + remainder (439 total)

## Phase 4: close-out

- [ ] 4.1 Final `build:check` + ratchet record; todo closed; flag list
      finalized; eslint `no-explicit-any` option recorded for the user.

## Batch log

_(appended per batch — findings, counts, commit hashes)_