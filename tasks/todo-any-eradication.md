# Task List: `any` eradication — typing everything

Companion to `tasks/plan-any-eradication.md`. **Approved 2026-12-15**
("I approve. Let's start"). Baselines (2026-12-15, HEAD `1e723c514`):
ratchet primevue 4955 · core 439 · icons 5 · forms 142 · typecheck 11/11 ·
lint 0E/866W · unit 3F/435P of 438. apidoc parity baseline:
**CORRECTED during spike T0.5** — the originally recorded file
(`9643d499c5a5a16e…`, claimed pristine @ `1e723c514`) was stale (predates
batch 1.4 `f26afd952`; its treetable props lack the `| null` truth-fixes).
Rebuilt pristine at `758a52f3c`: `/tmp/opencode/apidoc-master-baseline-
758a52f3c.json`, sha256 `e08daaf1a1a45259748ba5f6…`, 133 keys, self-diff
0. Use THIS file for all parity gates; the stale one is provenance-only.

Recording convention (from strict-TS/dts-retirement): every batch appends
findings, counts, judgment calls, and commit hashes here; public-API
deviations go on the flag list below; counts are re-measured, never quoted
from memory.

## Flag list (public-surface `any` kept deliberately — the contract)

| component | site | reason | decision |
|---|---|---|---|
| ALL (PT families) | `PassThroughMethodOptions.instance: any` | runtime value is the core host-facade Proxy (`UseBaseComponent.ts:264/284`); real type = core facade type | phase 3 (core) — spike probe confirmed single-component fix not viable |
| TreeSelect | PT `parent: any` | shape `{instance, props, state, attrs}` is all facade-typed; typing the shape adds 3 any-tokens (ratchet-worse) | phase 3 (core) |
| TreeSelect | `formControl?: Record<string, any>` | architectural form-integration bag | keep |
| TreeSelect (then 238 sites repo-wide) | `dt?: DesignToken<any>` | `DesignToken<T> = T \| object \| undefined` — `<any>` absorbs to `any`; cross-cutting | design-token/core phase; single-component change inconsistent |
| ALL (PT attrs) | `[key: string]: any` attribute bags | architectural | keep (plan known-blocker) |
| MenuItem (menu family) | `[key: string]: any` ×2 — `MenuItemCommandEvent` + `MenuItem` model | intentional extension points: custom command-event props; custom model fields (url/badge/…) | keep |
| 13 files, 15 sites (menu family first) | getter signatures `((...args: any) => T)` — label/disabled/visible etc. | repo-wide convention (Dock, Breadcrumb, TieredMenu, TabMenu, Steps, SplitButton, passthrough/index.ts …); runtime always invokes with zero args | dedicated cross-cutting pass — narrowing only menu would be inconsistent |
| 10 files (MenuItem first) | model `style?: any` / `class?: any` (Dock, VirtualScroller, Image, Button, SpeedDial, TreeNode, FileUpload, Column, Dialog …) | repo-wide convention; consumed via Vue style/class bindings | dedicated cross-cutting pass |
| Menu | `itemicon` slot scope `class: any` | mirrors `base.cx()` which core types `any` (`UseBaseComponent.ts:96`) — slot can't be tighter than its producer | phase 3 (core cx typing) |

## Phase 0: spike — TreeSelect end-to-end

- [x] T0.1 Baseline revalidation (2026-12-15, HEAD `758a52f3c` + plan/todo
       commit): ratchet 4955/439/5/142 all AT baseline · apidoc baseline sha
       `9643d499c5a5a16ef4f4…` matches plan record · unit 3F/435P of 438
       (OrderList ×1, PickList ×2 — unchanged) · worktree non-artifact dirty
       0. No TreeSelect spec file exists (unit coverage for the spike =
       typecheck + apidoc parity + showcase typecheck).
- [x] T0.2 Track 1 — `Treeselect.vue` internal `any`s (39): refs, listener
       handles, handlers, computed shapes → evidence-driven types.
- [x] T0.3 Track 2 — `Treeselect.ts` published `any`s (17): props, emits,
       PT options, `DesignToken<any>`; real type or flag entry per site,
       every call recorded. Decision-5 probe: PT `instance` treatment.

### T0.2/T0.3 judgment table (calibration evidence for all later batches)

Runtime-evidence sources: `UseBaseComponent.ts` `$params` (instance =
host-facade Proxy, attrs = `Record<string, any>` via `$trackedAttrs`,
parent = `{instance, props, state, attrs}` of the facade/Options instance) ·
`UseBaseEditableHolder.ts` `writeValue` (emits `update:modelValue` +
`value-change` with the raw selection-keys value; `d_value` init
`defaultValue ?? modelValue`) · `Tree.vue` `onNodeClick`/`onCheckboxChange`
(`update:selectionKeys` = keys map; `node-select`/`node-unselect` = TreeNode)
· `TreeNode.vue:900/872/877` (default/toggle slots pass `node`, boolean
`expanded`, `selected`) · showcase demos (`selectedValue = ref(null)`).

**TreeSelect.ts (published, 17 sites):**

| site | was | now | basis |
|---|---|---|---|
| PT `instance` | `any` | KEEP + flag | decision-5 probe RESULT: runtime value is the core host-facade Proxy (`UseBaseComponent.ts:264/284`); a real type requires the core facade type → phase 3. Cross-component (all 130+ PT families). |
| PT `attrs` | `any` | `Record<string, any>` | `$trackedAttrs()` returns exactly this (UseBaseComponent.ts:175). Shape-true; any-count neutral. |
| PT `parent` | `any` | KEEP + flag | runtime shape `{instance, props, state, attrs}` all facade-typed (any); typing the shape would ADD 3 any-tokens (ratchet-worse). Phase 3. |
| PT attrs bag `[key: string]: any` | — | KEEP + flag | architectural (plan known-blocker). |
| `modelValue` | `TreeNode \| any` (≡ any, absorbed) | `TreeSelectionKeys \| null` | d_value IS the selection-keys map (Object.keys + `keys[node.key]`/`.checked`; Tree emits keys maps; showcase `ref(null)`). `TreeNode \|` was dead weight. Flag: public narrowing w/ runtime proof. |
| `defaultValue` | `TreeNode \| any` | `TreeSelectionKeys \| null` | same (d_value init source). |
| `panelClass` | `any` | `string \| object \| undefined \| null` | runtime `[String, Object]` default null; IN-REPO PRECEDENT Select/CascadeSelect/Password identical. |
| `formControl` | `Record<string, any>` | KEEP + flag | architectural form-integration bag. |
| `dt` | `DesignToken<any>` (≡ any) | KEEP + flag | `DesignToken<T> = T \| object \| undefined` (core index.ts:37) — `<any>` absorbs; 238 occurrences repo-wide → cross-cutting design-token phase, single-component change would be inconsistent. |
| slot `value.value` | `TreeNode \| any` | `TreeNode[]` | template passes `:value="selectedNodes"` (TreeNode[]). |
| slot `option.node` | `TreeNode \| any` | `TreeNode` | TreeNode.vue:900 `:node="node"`. |
| slot `header.value` / `footer.value` | `TreeNode \| any` | `TreeSelectionKeys` | template passes `:value="d_value"` (keys map). |
| slot `itemtogglericon.node` / `itemtoggleicon.node` | `TreeNode \| any` | `TreeNode` | TreeNode.vue:872/877 `:node="node"`. |
| slot `itemtoggleicon.expanded` | `TreeNode[]` (WRONG) | `boolean` | TreeNode.vue:141 `expanded = expandedKeys[node.key] === true`. Truth-fix, flag. |
| emit `update:modelValue` | `(value: any)` | `(value: TreeSelectionKeys \| null)` | writeValue emits raw keys value; clear passes null. |
| emit `value-change` | `(value: any)` | `(value: TreeSelectionKeys \| null)` | same. |
| emit `change` | `(value: string[])` (WRONG) | `(value: TreeSelectionKeys \| null)` | `emit('change', keys)` — keys map, never string[]. Truth-fix, flag. |

**TreeSelect.vue (internal, 39 sites):** `d_expandedKeys` →
`ref<TreeExpandedKeys>` · listener handles → `((event: Event) => void) |
null` / `(() => void) | null` / `ConnectedOverlayScrollHandler | null` /
`HTMLElement | null` (overlay; ZIndex.set/clear + addStyle take HTMLElement,
verified in @primeuix/utils 0.6.4 d.mts) · `focusInput` →
`ref<HTMLInputElement | null>` (+ `focusInput.value!.focus()` in hide —
74 non-null-assertion precedents in Slider.vue, no eslint ban; ref is
always mounted when hide runs) · `tree` →
`ref<{ $el: HTMLElement } | null>` — **NOT** `InstanceType<typeof TSTree>`:
the published `primevue/tree` type is the core `DefineComponent` shim
(`{ $props, $slots, $emit }`, no `$el` — verified via typecheck probe with
a scratch file + `tsc`), so the ref is typed by its actual use surface;
vue-tsc does not police string template refs against component refs
(probe confirmed: no error on `ref="tree"` binding) · hidden focusable
refs → `ref<HTMLElement | null>` · `styleExposed` →
`Record<string, unknown>` (assignable to core's `exposed?: Record<string,
any>`; core typing is phase 3) · `nodeMap` → `Record<string, TreeNode>` ·
`selectedNodes` → `TreeNode[]` · `label` → `string | null` · handlers →
`FocusEvent`/`KeyboardEvent`/`MouseEvent` (+ one `event.target as HTMLElement`
narrowing in onClick, one in isOutsideClicked — template/event-guaranteed
elements, code already assumed them) · `overlayRef(el: HTMLElement | null)`
(div ref; true runtime shape) · `onSelectionChange(keys: TreeSelectionKeys |
null)` · node handlers → `TreeNode` · `onNodeToggle(keys: TreeExpandedKeys)`
· overlay enter/leave hooks → `Element` (Vue `BaseTransitionProps` default
`HostElement = RendererElement` = `Element`; internal `as HTMLElement`
casts for ZIndex/addStyle — existing precedent at the old line 541) ·
`fillNodeMap`/`isSelected` → TreeNode/TreeSelectionKeys ·
`updateTreeBranchState(node: TreeNode | null, path: string[] | null, keys:
TreeSelectionKeys)` + two `path!` (path non-null iff node non-null — call
structure proof in comment) · `expandPath(path: string[])`.
- [x] T0.4 Regenerate + drift (2026-12-15): primevue `generate:dts` → 256
       declarations, 0 errors (5 pre-existing warnings). `TreeSelect.d.ts`
       diff = exactly the intended source surface (attrs/modelValue/
       defaultValue/panelClass/slots/emits + TreeSelectionKeys import); no
       unintended regeneration noise anywhere else in the package.
       `dts:drift` fails pre-commit BY DESIGN (it diffs against HEAD —
       "genuine drift: commit the regenerated .d.ts"); expected green
       post-commit. "dist parity" in this repo = the checked-in d.ts IS the
       published surface (dts-retirement decision); `dts:drift` is the parity
       gate — no separate dist build in the loop.
- [x] T0.5 apidoc parity (2026-12-15): **baseline staleness found + fixed**
       (see header + plan correction). Against the rebuilt pristine
       `758a52f3c` baseline: **13 differing paths, ALL `.treeselect.*`, all
       intended type-string changes from the judgment table, 0 REMOVED /
       0 ADDED / 0 LOST**. Hard gate passed. Flag list unchanged (all
       kept-`any` sites — instance/parent/formControl/dt/attrs-bags —
       produced NO apidoc change, as expected for no-ops).
- [x] T0.6 Ratchet + commit (2026-12-15): primevue 4955 → **4890** (−65:
       .vue ≈42 tokens incl. one reworded comment · .ts 11 · .d.ts 12 —
       breakdown consistent with the judgment tables). Baseline lowered
       in the same commit. Commit: `types(any-eradication): batch 0.1 —
       TreeSelect spike` (source + regenerated d.ts + ratchet + plan/todo;
       mcp components.json + apidoc artifacts deliberately NOT committed).
- [x] **Checkpoint** (2026-12-15): user approved — "Approve — start batch
      1.1". Judgment calls + calibration accepted as-is.

## Phase 1: primevue — clusters

- [ ] 1.1 menu family — delivered as gated sub-batches (census: ~549
      internal `.vue` + 80 published `.ts` + 80 generated `.d.ts`; the
      ContextMenuSub/TieredMenuSub/MenubarSub/MegaMenuSub are structural
      clones, so patterns transfer after the first):
  - [x] 1.1a menu foundation — `menu/` (Menu.vue, Menuitem.vue, Menu.ts) +
        `menuitem/` (MenuItem.ts shared surface) — 2026-12-15
  - [ ] 1.1b contextmenu + tieredmenu (+ their Sub clones)
  - [ ] 1.1c menubar + megamenu (+ their Sub clones)
  - [ ] 1.1d panelmenu (+ List/Sub), tabmenu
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

### Batch 0.1 — TreeSelect spike (phase 0)

- Files: `TreeSelect.vue` (Track 1, 39 internal sites), `TreeSelect.ts`
  (Track 2, 17 published sites), regenerated `TreeSelect.d.ts`,
  `scripts/any-ratchet.json` (4955 → 4890), plan/todo records.
- Gates: primevue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  unchanged) · apidoc parity 13 intended paths / 0 REMOVED / 0 LOST vs
  rebuilt pristine baseline · ratchet −65.
- Calibration findings for ALL later batches:
  1. **PT `instance`/`parent` are phase-3 blocked** (core facade types) —
     every component's PT family will carry the same flag entries; do not
     re-derive per component.
  2. **`DesignToken<any>` absorbs to `any`** (core `DesignToken<T> = T |
     object | undefined`) — cross-cutting design-token phase; per-component
     changes would be inconsistent.
  3. **Published component types are the core `DefineComponent` shim** —
     `InstanceType<typeof X>` has no `$el`/lifecycle members; type child
     refs by actual use surface (probe pattern: scratch file + `tsc`).
     vue-tsc does not police string template refs.
  4. **Transition hooks receive `Element`** (`BaseTransitionProps` default
     `HostElement`), not `HTMLElement` — cast internally where ZIndex/
     addStyle need HTMLElement (precedent: the repo's own `as HTMLElement`).
  5. **Ratchet counts comment tokens** — reword comments that quote `any`.
  6. **The recorded apidoc baseline was stale** — rebuilt pristine; future
     batches diff against `apidoc-master-baseline-758a52f3c.json`.
- Commit: `8f77c0a96` `types(any-eradication): batch 0.1 — TreeSelect spike`

### Batch 1.1a — menu foundation (phase 1)

- Files: `Menu.vue` (Track 1, 34 internal sites → 0), `Menuitem.vue`
  (Track 1, 7 → 0), `Menu.ts` (Track 2, 10 sites: 4 retyped, 6 flagged),
  `MenuItem.ts` (Track 2, 7 sites: 0 retyped, all flagged — conventions/
  extension points), regenerated `Menu.d.ts` (exactly the 4 intended
  sites, zero churn elsewhere), `scripts/any-ratchet.json` (4890 → 4845).
- Judgment table:
  - `model` → `PropType<MenuItem[]>` — published model IS `MenuItem[]`;
    grouped items (`item.items`) ride MenuItem's index signature.
  - `focusedOptionIndex` → `ref<number | string>(-1)` — number = the -1
    sentinel/reset; every real assignment is a DOM id string (Menuitem's
    `:id` binding + `getAttribute('id')`). `getAttribute('id') as string`
    — the selector only matches item `<li>`s, all template-bound with `:id`.
  - `target`/`container`/`list` → `HTMLElement | null`; listener handles →
    typed null-union; `itemClick`/`itemMouseMove` → `MenuItemCommandEvent`
    (Menuitem's emit shape `{originalEvent, item, id}`); focus/blur →
    `FocusEvent`; all key handlers → `KeyboardEvent`; `onOverlayClick` →
    `MouseEvent`.
  - `toggle`/`show` → `(event: Event, targetEl?: HTMLElement)` — published
    target retyped likewise: every runtime use is an element op
    (`focus`, `absolutePosition`, `contains`, `ConnectedOverlayScrollHandler`)
    and the JSDoc says "Target element"; `event.currentTarget as HTMLElement`
    internal cast (only read when no explicit element passed).
  - `MenuContext.item` → `MenuItem` — Menuitem's `getPTOptions` passes
    `context: { item: props.item, … }`; the model item IS the context item.
  - PT `attrs` → `Record<string, any>` (spike precedent).
  - Non-null assertions (6): `focus(target!)` ×3 / `focus(list!)` /
    `find(container!)` ×4 / `findSingle(list!)` / `absolutePosition(container!,
    target!)` / `container!.style` — popup mode always has a target before
    show; refs mounted when these run. One `event.target as Node | null`
    narrowing in the outside-click closure (clicked targets are nodes).
- Gates: primevue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  same 3 known) · apidoc parity 17 paths (4 new `.menu.*` + 13 spike
  `.treeselect.*`), all intended type-string changes, 0 ADDED / 0 REMOVED /
  0 LOST · lint at baseline · ratchet −45.
- Calibration findings (apply to 1.1b–d and beyond):
  7. **Function refs bound via `:ref` ARE policed by vue-tsc** (strict
     contravariance): `(el: HTMLElement | null) => void` is NOT assignable
     to `VNodeRef` when the element's props object is typed. TreeSelect's
     `overlayRef` passes only as an artifact — its `v-bind` spread is
     `any`-tainted via `ptm(): any`. **Correct pattern**: parameter
     `Element | ComponentPublicInstance | null` + internal
     `el as HTMLElement | null` (tag-guaranteed). This is the pattern for
     every containerRef/listRef/menubarRef in the Sub clones. (Probe-verified
     with a scratch file; probe deleted.)
  8. **`ptm(): any` vs `ptmi(): Record<string, any>`** — a `v-bind` of
     `ptm()` output switches vue-tsc's element prop/ref checking OFF (any
     taint); `ptmi` keeps it on. Knows which sites are actually checked.
  9. Template `:key` over a `string | ((…)=>string) | undefined` label
     union → wrap in `String(…)` — identical stringification in all cases
     (incl. function-source and "undefined"), typechecks, zero runtime
     change. (`label(item) + i.toString()` elsewhere compiled clean —
     the compiler is the gate, don't "fix" what it accepts.)
  10. `MenuItemCommandEvent` doubles as the internal item-click/mousemove
      payload type — its index signature covers the extra `id` field.
- Commit: `bb5c61375` `types(any-eradication): batch 1.1a — menu foundation
      (menu, menuitem)`