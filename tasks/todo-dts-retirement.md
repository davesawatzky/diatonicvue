# Task List: .d.ts retirement — types into source

Companion to `tasks/plan-dts-retirement.md`. **Approved 2026-12-14**
(decision 4 confirmed: ratchet here, eradication later). Baselines
(2026-12-14):
hand-written d.ts 342 (diatonicvue 262 · icons 51 · forms 12 · core 17) ·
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
      regenerates 133 modules (diatonicvue components incl. badge/dataview;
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
      merge `DefineComponent` into the `@diatonicvue/core` import → assemble
      wrapper (module JSDoc parsed from the emitted `@module` header:
      description + Live Demo URL; optional 4th generic when `<X>Methods`
      exported; `GlobalComponents` augmentation) → `eslint --fix` house
      style. Refuses to generate on type errors in types modules.
      Deterministic (byte-identical re-runs). Regenerated `Badge.d.ts` diff
      vs hand-written: only `declare type`→`type`, tsc's dense blank-line
      style (cosmetic), wrapper byte-identical; one transcription fix
      (JSDoc "elements", restored). prebuild.mjs scanner: unaffected
      (entry shapes unchanged).
- [x] T0.5 verify — gates: diatonicvue typecheck EXIT 0 · showcase typecheck
      EXIT 0 · Badge spec 3/3 · full suite 3F/435P of 438 (exact baseline
      match) · eslint clean (Badge trio + generator + rollup config) ·
      apidoc: structural diff vs pristine baseline = **exactly 1 path** —
      `badge…BadgeProps.props.0.type: "string | number" → "string | number |
      null"` (the intended truth-fix; all 132 other modules identical) ·
      showcase build EXIT 0 (33s).
      **Two library-build blockers found + fixed** (`pnpm --filter diatonicvue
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
      alphabetically → `diatonicvue/badge` resolved to `Badge.ts`, so the
      barrel's `export * from 'diatonicvue/badge'` (src/index.js:73) would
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

## Phase 1: diatonicvue components + styles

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
        `diatonicvue/menuitem|treenode` imports in src are `import type`,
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
      - Gates: diatonicvue typecheck EXIT 0 · showcase typecheck EXIT 0 ·
        showcase build EXIT 0 · library build EXIT 0 (`dist/menuitem`,
        `dist/treenode` = `index.d.ts` byte-identical to generated src;
        barrel intact) · unit suite 3F/435P of 438 (baseline) · eslint 0E
        (2 warnings: pre-existing tab inside MenuItem JSDoc — kept verbatim,
        it is in the committed d.ts and apidoc parity requires identical
        text).
- [x] Batch 1.2 — DataTable: types into source → regenerate → gates →
      apidoc parity → flag list. Scope: `DataTable.d.ts` alone (1,706-line
      shadow; DataTable is a leaf in the d.ts graph — nothing imports its
      types; its PT imports button/column/row/paginator/virtualscroller keep
      resolving to hand-written d.ts until their batches; internal SFCs
      BodyRow/FooterCell/etc. have no shadows). Findings:
      - **`DataTable.ts`** (1,689 lines): verbatim lift of the hand-written
        d.ts; `export declare type`→`export type` (3); **27 `| null`
        truth-fixes** (props whose runtime `default: null` was missing from
        the published type — whole-line-anchored edits, JSDoc-context
        anchors for multiSortMeta/filters; `value`/`selectAll`/`frozenValue`
        already carried null) + **`update:totalRecords` emit added**
        (runtime `watch(totalRecordsLength, …)` emits it; published types
        had 38 of 39 keys). Generator auto-discovered the module; wrapper +
        GlobalComponents byte-identical to the hand-written shape.
      - **d.ts diff** (generated vs hand-written, `diff -B -w`): exactly the
        27 nulls + the emit + cosmetics (`export type`, tsc `{\n}` empty-
        interface style, blank-line density). One tab warning — pre-existing
        JSDoc literal tab kept verbatim (MenuItem precedent).
      - **SFC type-based conversion attempted + reverted** (user-approved
        fallback): `withDefaults(defineProps<DataTableProps>(), {…all 65
        defaults…})` + `defineSlots<DataTableSlots>()`, `baseComponentProps`
        spread dropped (Badge precedent). vue-tsc surfaced **40 errors** —
        precise published types vs DataTable's internal architecture: ~12
        null-handling (logic written against loose runtime-inferred types,
        no null guards), ~17 template bindings passing precise props to
        internal child SFCs (TableBody/TableHeader/BodyRow) whose runtime
        prop types are looser (`string | Function`, `string | undefined`),
        plus `readonly T[]`, `keyof T` unions, computed-key TS2464,
        defineSlots `.default`. The conversion needs internal refactors that
        themselves risk "runtime behavior unchanged" → reverted to runtime
        props; deferred to follow-up (below). Emits stay runtime array-form
        (39 names, unchanged).
      - **Apidoc union-reorder discovery + harness fix** (matters for every
        batch from here): with `<X>.ts` + generated `<X>.d.ts` co-existing,
        typedoc's directory expansion merges both files into one module
        (`datatable`) → duplicate declarations → perturbs the TS checker's
        union reflection → **22 semantically neutral member-reorder diffs**
        in unrelated modules (button/inputtext/password/textarea native-attr
        unions; datatable/treetable `HintedString` filter-match unions;
        `compareSelectionBy`). Bisect matrix: HEAD = 1 path · hand-written
        d.ts + `.ts` = 1 · generated d.ts without `.ts` = 31 · both = 53 →
        trigger is the co-existence, not any source change (affected
        components' sources byte-identical; neither baseline nor current
        order matches source declaration order → pure reflection artifact).
        Fix: typedoc `exclude: ['**/[A-Z]*[!d].ts']` in
        `apps/showcase/scripts/build-apidoc.mjs` — apidoc documents the
        published d.ts surface only; `[!d]` keeps `.d.ts` from matching
        (a bare `[A-Z]*.ts` would also exclude `X.d.ts`). Result: full-state
        diff = **31 paths, intended-only**, byte-identical to the no-`.ts`
        state, deterministic, no glob warnings. *(Batch 1.3 supersedes the
        reorder attribution: the 22 reorder diffs are environmental — a
        pristine worktree at the same commit does not reproduce them; the
        exclude itself stands, duplicate declarations being real.)*
      - Gates: diatonicvue typecheck EXIT 0 · showcase typecheck EXIT 0 ·
        library build EXIT 0 (`dist/datatable/index.d.ts` byte-identical to
        generated src; `index.mjs` 339 KB with the component intact —
        `.vue` still wins `resolveComponentFile` priority over the types
        module; barrel + UMD export DataTable) · showcase build EXIT 0 ·
        unit suite 3F/435P of 438 (baseline; same 3 orderlist/picklist) ·
        eslint 0E (36 warnings: 25 verbatim JSDoc carry-overs in
        DataTable.ts + 11 pre-existing in DataTable.vue) · apidoc parity:
        31 paths = 27 nulls + Badge (phase 0) + `update:totalRecords` + 2
        default-value re-indents (cosmetic — filterButtonProps/
        editButtonProps `@defaultValue` JSDoc indent from the lift; values
        identical).
- [x] Batch 1.3 — menu cluster (menu, tieredmenu, megamenu, contextmenu,
      panelmenu): types into source → regenerate → gates → apidoc parity →
      flag list. Scope: 5 shadows → 5 sibling types modules; SFC
      type-based-macro conversion **skipped** (1.2 precedent: the cluster
      shares the BaseMenu architecture, so the same precise-types-vs-runtime
      mismatch is expected; runtime props + array-form emits unchanged —
      zero runtime risk). Findings:
      - **Derivation**: scripted lift (`derive-menu-cluster.mjs`) → Menu.ts
        371 / TieredMenu.ts 403 / MegaMenu.ts 397 / ContextMenu.ts 396 /
        PanelMenu.ts 393 lines, with asserted-unique fixes: **14 `| null`
        truth-fixes** (model ×5, ariaLabel ×4, ariaLabelledby ×4, PanelMenu
        expandedKeys ×1 — runtime `default: null` missing from the published
        types), **PanelMenu `update:expandedKeys` payload `(value: any)` →
        `(value: PanelMenuExpandedKeys)`** (the batch's only `any`-tightening;
        all other `any` sites kept as extension points per 1.1/1.2 precedent),
        `export declare type`→`export type`, DefineComponent dropped from
        core imports.
      - **Audit**: emits parity complete for all 5 (array-form names = d.ts
        keys); `overlay-click` emissions are `OverlayEventBus.emit` (global
        bus — red herring, not component emits); MegaMenu/PanelMenu
        legitimately use 3-generic `DefineComponent` wrappers (kept).
      - **TieredMenu header URL truth-fix**: hand-written JSDoc carried a
        copy-paste bug `[Live Demo](…/menu/)` → `/tieredmenu/` in
        `TieredMenu.ts` (+1 apidoc path `.tieredmenu.description`).
      - **Generator `parseHeaderInfo` fix** (`generate-dts.mjs`): previously
        took only the first description line; now collects all content lines
        until a blank/tag line, joined `'\n * '`. Backward-compatible
        (single-line headers byte-identical; only multi-line headers —
        TieredMenu — change).
      - **Apidoc union-reorder investigation — resolved (supersedes 1.2's
        co-existence attribution)**: the 22 member-reorder diffs are
        **environmental reflection-order noise**, not content-driven.
        Evidence: (1) reorder present in raw typedoc JSON (checker level,
        not the index.json conversion); (2) parking all 4 existing types
        modules out of the program → same 53-path diff; (3) **decisive**:
        pristine git worktree at the same commit (node_modules remapped to
        the store, `.nuxt` copied) → **31 paths, intended-only**, while the
        content-identical main tree → 53; the 22 track environment, not git
        state. The 1.2 exclude fix stands (duplicate declarations are real);
        its reorder attribution corrected in `build-apidoc.mjs`'s comment.
      - **Parity harness committed**: `apps/showcase/scripts/diff-apidoc.mjs`
        (`--semantic` normalizes union-member order at `.type` paths and
        whitespace-only `.default` diffs; verified on 7 known cases — hides
        reorder, preserves `| null` additions; lint-clean; baseline
        regeneration procedure in the file header).
      - **d.ts diff** (generated vs hand-written): exactly the 14 nulls +
        the emit payload + the URL + cosmetics (`export type`, blank-line
        density) — no other surface change.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors repo-wide (370
        warnings, all pre-existing; the batch's files lint clean) · unit
        suite 3F/435P of 438 (baseline; same 3 orderlist/picklist) ·
        library build EXIT 0 (5 menu `dist/<dir>/index.d.ts` carry the 1.3
        surface; byte-identical across rebuilds) · showcase build EXIT 0 ·
        apidoc parity (semantic): **45 paths, intended-only** = 14 menu
        nulls + Badge 1 + DataTable 27 + `update:totalRecords` + PanelMenu
        emit payload + TieredMenu URL.
- [x] Batch 1.4 — tree/treetable cluster: types into source → regenerate →
      gates → apidoc parity → flag list. Scope: 2 shadows → 2 sibling
      types modules; SFC type-based-macro conversion **skipped** (1.2/1.3
      precedent; runtime props + array-form emits unchanged — zero runtime
      risk). Findings:
      - **Derivation**: scripted lift (`derive-tree-cluster.mjs`) → Tree.ts
        720 / TreeTable.ts 922 lines, with asserted-unique fixes: **26
        `| null` truth-fixes** (Tree ×12: value, expandedKeys,
        selectionKeys, selectionMode, filterPlaceholder, scrollHeight,
        draggableNodes, droppableNodes, draggableScope, droppableScope,
        ariaLabelledby, ariaLabel; TreeTable ×14: value, expandedKeys,
        selectionKeys, selectionMode, contextMenuSelection,
        rowsPerPageOptions, sortField, sortOrder, filters, scrollHeight,
        size, tableStyle, tableClass, tableProps — runtime `default: null`
        missing from the published types), **2 `any`-tightenings**
        (TreeTable contextMenuSelection `any | any[] | undefined` →
        `TreeNode | TreeNode[] | undefined | null` — runtime emits
        `event.node` (TreeTable.vue onRowRightClick), prop is row-scoped
        per DataTable precedent; TreeTable tableProps `any | undefined` →
        `TableHTMLAttributes | undefined | null` — v-bound to `<table>`,
        DataTable precedent; vue import widened); both tightened props also
        gain `| null` in the same edit. All other `any` sites kept as
        extension points per 1.1/1.2/1.3 precedent (PT instance/attrs/
        parent, FilterMetaData.value, sortField callbacks,
        FilterEvent.filteredValue — DataTable identical, TreeTableState
        d_* mirrors — DataTable identical, slot index signatures,
        DesignToken<any>).
      - **TreeTable sortField prop**: hand-written artifact duplicated
        `| undefined` collapsed to the DataTable.ts form
        (`… | undefined | null`) in the same edit — semantically identical,
        zero apidoc impact (typedoc already collapsed the duplicate).
      - **Audit**: emits parity complete for both (mechanical check: Tree
        13 = 13, TreeTable 17 = 17 array-form names, no missing/extra);
        TreeTable `update:contextMenuSelection` payload kept as-is
        (`any[] | any | undefined` — DataTable.ts byte-identical, 1.2 kept
        it deliberately); Tree's internal `level` prop (runtime default 0)
        stays excluded from the public type (pre-existing exclusion).
      - **d.ts diff** (generated vs hand-written): exactly the 26 nulls +
        the 2 tightenings + cosmetics (`export type`, blank-line density)
        — no other surface change; wrappers untouched.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors repo-wide
        (396 warnings = 370 baseline + 26 verbatim JSDoc carry-overs in the
        new types modules — Tree.ts 23 + TreeTable.ts 3, all
        jsdoc/check-param-names on slot-scope signatures, the category the
        `.d.ts` override documents; 1.2 precedent kept) · unit suite
        3F/435P of 438 (baseline; same 3 orderlist/picklist) · library
        build EXIT 0 (dist tree/treetable `index.d.ts` carry the 1.4
        surface, byte-identical to generated src; `index.mjs` entries
        intact) · showcase build EXIT 0 · apidoc parity (semantic):
        **71 paths, intended-only** = 26 new (Tree 12 + TreeTable 14) +
        cumulative 45 (Badge 1 + DataTable 28 + menu cluster 16).
- [x] Batch 1.5 — accordion cluster (accordion, accordioncontent,
      accordionheader, accordionpanel, accordiontab): types into source →
      regenerate → gates → apidoc parity → flag list. Scope: 5 shadows →
      5 sibling types modules; SFC type-based-macro conversion skipped
      (1.2/1.3/1.4 precedent). **Pure migration — zero surface fixes**
      (cleanest cluster yet):
      - **Audit**: zero runtime-null props missing `| null` (Accordion
        activeIndex — the one `default: null` — already carries it; the
        rest default to undefined/false/etc.); emit parity complete
        (Accordion 5 = 5; the four children have no defineEmits and empty
        `{}` EmitsOptions — 0 = 0); prop parity complete (runtime props ⊆
        published; the baseComponentProps spread and AccordionTab's
        `disabled: Boolean` shorthand verified by hand after the audit
        regex missed both forms — AccordionPanel `value`
        (`value: string | number | undefined`, required form) is
        published; first audit pass misread it via the optional-only
        regex).
      - **AccordionTab style/class `any` kept**: headerStyle/headerClass/
        contentStyle/contentClass — runtime `type: null` is
        permissive-by-design; the same interface types its sibling *Props
        with vue attribute types (HTMLAttributes/AnchorHTMLAttributes)
        deliberately; Column/TabPanel publish the same `any` convention.
        Tightening here would override upstream's surface choice; left
        for the eradication campaign.
      - **Generator `@deprecated` support** (`generate-dts.mjs`):
        parseHeaderInfo now collects leading tag lines (`@deprecated`
        ahead of the description — AccordionTab, TabView) and
        buildWrapper re-emits them on top of the wrapper JSDoc (the
        hand-written shape). Regression: 11 previously-migrated
        declarations regenerate byte-identical. Remaining deprecated-
        header scope for future batches: Config + 2 style d.ts (styles
        batch).
      - **d.ts diff** (generated vs hand-written): cosmetics only —
        `export declare type`→`export type`, blank-line density, tsc's
        multi-line empty interfaces (`EmitsOptions {}`, extends-only
        event interfaces), and AccordionTab's hand-written wrapper
        double-period artifact normalized (`Accordion.._` → `Accordion._`,
        generator as-is convention). Zero surface change; wrappers
        otherwise byte-identical (@deprecated preserved).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors repo-wide
        (398 warnings = 396 + 2 verbatim JSDoc carry-overs in
        AccordionTab.ts — slot-scope signatures, same category as 1.4) ·
        unit suite 3F/435P of 438 (baseline; same 3 orderlist/picklist) ·
        library build EXIT 0 (5 accordion dist d.ts byte-identical to src;
        @deprecated carried in dist accordiontab) · showcase build EXIT 0
        · apidoc parity (semantic): **71 paths — zero new** (identical to
        post-1.4; pure migration confirmed; no flag-list additions).
- [x] Batch 1.6 — button cluster (button, buttongroup, splitbutton,
      togglebutton): types into source → regenerate → gates → apidoc parity
      → flag list. Scope: 4 shadows → 4 sibling types modules; SFC
      type-based-macro conversion skipped (1.2–1.5 precedent). Findings:
      - **Derivation**: scripted lift (`derive-button.mjs`) with
        asserted-unique fixes → Button.ts 269 / ButtonGroup.ts 99 /
        SplitButton.ts 326 / ToggleButton.ts 250 lines. **21 `| null`
        truth-fixes** (runtime `default: null` missing from published
        types): Button ×9 (label, icon, iconClass, badge, badgeClass,
        severity, size, variant, fluid), SplitButton ×8 (label, icon,
        model, fluid, buttonProps, menuButtonProps, severity, size —
        class/style `any | undefined` skipped: `any | null` collapses to
        `any`, no-op), ToggleButton ×4 (tabindex, ariaLabelledby, size,
        fluid). ButtonGroup is a pure lift (zero fixes — props are only
        the baseComponentProps spread).
      - **First type-correction** (new category, flagged): ToggleButton
        tabindex published `string | undefined` vs runtime `type: Number,
        default: null` → `number | string | undefined | null`. Evidence:
        repo convention `number | string | undefined` ×19 (the `string`
        form appears in only 3 files — ToggleButton, ColorPicker,
        TreeSelect; the latter two are un-migrated clusters, recorded as
        follow-ups), native tabindex semantics, safe widening (accepts
        everything `string` did).
      - **First prop addition** (flagged): ToggleButton ariaLabel —
        runtime prop (`type: String, default: null`, bound in the
        template `:aria-label="ariaLabel"`) missing from the published
        type entirely; added as `string | undefined | null` (JSDoc per
        Tree.ts canonical), inserted after ariaLabelledby (runtime order).
      - **Kept as-is**: Button style/class `any` (explicit
        ButtonHTMLAttributes override — upstream surface choice,
        AccordionTab precedent); SplitButton class/style `any`;
        ToggleButton formControl `Record<string, any>` + focus/blur emit
        declarations — verified never emitted at runtime (composable
        emits only update:modelValue/value-change; consumers' @focus/@blur
        fall through as native listeners on the root button), kept to
        avoid shrinking the public surface in a migration batch;
        slot-scope `any` (PT/slot extension points).
      - **Audit tooling**: two false-positive regex classes fixed during
        the audit (`export interface X extends Y {` headers — Button;
        unquoted emit keys — SplitButton's `click:`), both surfaces then
        verified by hand. Emit parity: Button 0 = 0, ButtonGroup 0 = 0,
        SplitButton 1 = 1, ToggleButton 3 runtime vs 5 d.ts (focus/blur
        extra — kept, above).
      - **Parity harness extension** (noise class 3): `--semantic` mode
        now aligns `.props` arrays by name instead of position — the
        ariaLabel insertion at index 13 had cascaded 19 false positional
        diffs onto every later ToggleButton prop. Now reported as
        `.props[ariaLabel]: ADDED`; cumulative 71 paths unchanged (labels
        become name-based); positional mode retained as fallback for
        non-named-object arrays and duplicate names.
      - **d.ts diff** (generated vs hand-written): exactly the 21 nulls +
        the tabindex correction + the ariaLabel addition + cosmetics
        (`export type`, blank-line density, tsc multi-line empty
        interfaces) — wrappers byte-identical.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors repo-wide
        (411 warnings = 398 baseline + 13 verbatim JSDoc carry-overs —
        Button.ts 2, SplitButton.ts 9, ToggleButton.ts 2, all
        jsdoc/check-param-names on slot-scope signatures, the category the
        `.d.ts` override documents; 1.2 precedent kept) · unit suite
        3F/435P of 438 (baseline; same 3 orderlist/picklist) · library
        build EXIT 0 (4 button-cluster dist d.ts byte-identical to src) ·
        showcase build EXIT 0 · apidoc parity (semantic): **93 paths,
        intended-only** = 22 new (Button 9 + SplitButton 8 + ToggleButton
        4 types + 1 ADDED) + cumulative 71.
- [x] Batch 1.7 — overlay cluster (dialog, drawer, popover, confirmdialog,
      toast): types into source → regenerate → gates → apidoc parity → flag
      list. Scope: 5 shadows → 5 sibling types modules; SFC macro conversion
      skipped (1.2–1.6 precedent). **Tooltip deferred**: its d.ts is
      directive-shaped (`ObjectDirective` export, no SFC, no
      GlobalComponents) and needs its own generator mode — separate pass.
      `ToastMessage.vue` is internal-only (no shadow, not in the barrel).
      Findings:
      - **Derivation**: scripted lift (`derive-overlay.mjs`) with
        asserted-unique fixes → Dialog.ts 447 / Drawer.ts 297 / Popover.ts
        236 / ConfirmDialog.ts 279 / Toast.ts 357 lines. **11 `| null`
        truth-fixes** (runtime `default: null` missing from published
        types): Dialog ×5 (header, footer, modal, contentProps,
        breakpoints), Drawer ×1 (header), Popover ×1 (breakpoints),
        ConfirmDialog ×1 (breakpoints), Toast ×3 (group, breakpoints,
        closeButtonProps — group anchored on its ToastProps JSDoc because
        ToastMessageOptions publishes the same member). Dialog
        contentStyle/contentClass `any` skipped (`any | null` no-op).
      - **Zero `any` tightenings** — every site inspected and kept: PT
        instance/attrs/parent + index signature + `DesignToken<any>` +
        slot-scope `any` (extension points); Dialog style/class `any`
        (AccordionTab precedent); Popover toggle/show `target?: any`
        (runtime mirror is `any`, JSDoc `{*}` deliberate);
        ConfirmDialogState.confirmation + ToastState.messages `any`
        (state mirrors — TreeTableState precedent); ToastMessageOptions
        detail (user payload) + styleClass/contentStyleClass (permissive
        classes). Dialog closeButtonProps/maximizeButtonProps published
        `object` with JSDoc `@type {ButtonProps}` — not an `any` site;
        kept (tightening = follow-up).
      - **JSDoc-only import lesson**: Dialog's `ButtonProps` import existed
        only in JSDoc `@type` tags; tsc declaration emit drops it (and
        eslint flags it in the .ts) — removed from source for
        source/output consistency. Typedoc resolves `@type {ButtonProps}`
        targets independently (no apidoc impact, verified).
      - **Toast `message` dead surface**: published as a prop but absent
        from the runtime `defineProps` — messages flow via the service
        API (`add(message)`). Kept (no surface shrink in a migration
        batch); recorded.
      - **Drawer/Popover wrapper normalization** (doc-only, flagged): the
        hand-written wrappers were self-inconsistent with their own module
        headers — shortened descriptions ("displayed as an overlay." vs
        the header's full text) and `www.` URLs vs the headers' no-www
        (drawer/popover belong to the 38-file no-www minority; 271 files
        use www — normalizing headers instead would just move the churn
        to module descriptions, left as-is follow-up). The generator
        takes the header as single source of truth, so wrappers now
        mirror headers: 2 new apidoc paths (`.drawer/.popover.
        components.default.description` — text supersets of canonical
        header text); the URL line is invisible to apidoc (module
        description comes from the header, unchanged).
      - **Audit false positives verified by hand**: ConfirmDialog
        `group: String` shorthand (published), Toast `message` (dead
        surface above). Emit parity: Dialog 8 = 8, Drawer 6 = 6, Popover
        2 = 2, Toast 2 = 2, ConfirmDialog 0 = 0 (no defineEmits, empty
        EmitsOptions).
      - **d.ts diff** (generated vs hand-written): exactly the 11 nulls +
        the ButtonProps import removal + the Drawer/Popover wrapper
        normalization + cosmetics; Dialog/ConfirmDialog/Toast wrappers
        byte-identical.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 34
        warnings = 28 verbatim JSDoc carry-overs — Dialog 9, ConfirmDialog
        7, Drawer 4, Toast 6, Popover 2 — + 6 ts/no-unsafe-function-type
        on Toast's `Function` props, 3 pre-existing in the hand-written
        d.ts + 3 carried into the .ts) · unit suite 3F/435P of 438
        (baseline; same 3 orderlist/picklist) · library build EXIT 0 (5
        overlay dist index.d.ts byte-identical to src) · showcase build
        EXIT 0 · apidoc parity (semantic): **106 paths, intended-only** =
        13 new (11 nulls + 2 description normalizations) + cumulative 93 ·
        repo-wide lint 0E/442W (411 + 31: the 28 carry-overs + 3 Toast.ts
        Function warnings).
- [x] Batch 1.8 — tabs family (tabs, tablist, tabpanel, tabpanels, tab,
      tabmenu, tabview): types into source → regenerate → gates → apidoc
      parity → flag list. Scope: 7 shadows → 7 sibling types modules; SFC
      macro conversion skipped (1.2–1.7 precedent). Stepper family (7
      shadows: stepper, step, stepitem, steplist, steppanel, steppanels,
      steps — 1,111 lines) is batch 1.9. Findings:
      - **Inventory re-measurement** (supersedes earlier ≈-figures):
        remaining after 1.7 = **93 VUE shadows + 18 JS-module d.ts + 2 pure
        type modules** (ConfirmationOptions, DynamicDialogOptions — no
        runtime sibling) **+ 123 style d.ts**. The plan's "≈21 JS-module"
        and the session's "99/104 component shadows" figures are off.
      - **Derivation**: scripted lift (`derive-tabs.mjs`) with
        asserted-unique fixes → Tabs.ts 168 / TabList.ts 127 / TabPanel.ts
        228 / TabPanels.ts 107 / Tab.ts 152 / TabMenu.ts 262 / TabView.ts
        264 lines. **2 `| null` truth-fixes**: TabView prevButtonProps +
        nextButtonProps (runtime `default: null`). TabView keeps its
        leading `@deprecated` header tag (generator support proven 1.5;
        wrapper reproduces it, byte-identical).
      - **First emit addition** (new category, flagged): TabMenu runtime
        `defineEmits(['update:activeIndex', 'tab-change'])` with a real
        `emit('update:activeIndex', …)` on tab selection — a v-model pair
        with the published `activeIndex` prop (runtime `type: Number,
        default: 0`; published `number | undefined`) — but the published
        EmitsOptions declared only tab-change. Added
        `'update:activeIndex': (index: number) => void` with TabView's
        canonical JSDoc, inserted first (TabView order precedent).
      - **Audit parser blind spot** (verified by hand): TabPanel's
        shorthand props (`header: null,` etc. — Vue normalizes to
        `{ type: null }`: any type, no default) are invisible to the
        audit's `name: {` regex and showed up as false "published props
        missing from runtime". Published types are consistent (default
        undefined → `| undefined`); no fixes needed.
      - **TabPanels wrapper self-inconsistency** (doc-only, flagged):
        hand-written wrapper URL `tabs/` vs header `tabview/`; the header
        is the baseline apidoc source (kept — rewriting it would churn the
        module description), generator aligns wrapper to header.
        Description texts identical → zero apidoc impact.
      - **Emit parity**: Tabs 1 = 1, TabList/TabPanels/Tab/TabPanel 0 = 0
        (empty EmitsOptions, no defineEmits), TabView 3 = 3, TabMenu 2
        runtime vs 1 d.ts → fixed by the addition above.
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        `DesignToken<any>` + slot-scope `any` (incl. TabMenuContext.item
        context mirror); TabPanel headerStyle/headerClass/contentStyle/
        contentClass `any` (AccordionTab precedent); TabMenu label
        template `(...args: any)`; TabPanel `disabled` published
        `boolean | undefined` vs runtime any-type shorthand (upstream
        narrowing, not a truth-fix category). All non-core imports
        verified used in real type positions (no JSDoc-only imports —
        Dialog lesson checked).
      - **Parity harness extension** (noise class 3 widened): `--semantic`
        now aligns `.methods` arrays (emits-interface members) by name as
        well as `.props` — the TabMenu index-0 insertion had cascaded 6
        false positional diffs. Now reported as
        `.methods[update:activeIndex]: ADDED`; parameter arrays stay
        positional (order is meaningful). Two cumulative paths relabeled
        more precisely (DataTable `length 38 -> 39` →
        `methods[update:totalRecords]: ADDED`, a prior-batch emit
        truth-fix; PanelMenu → `methods[update:expandedKeys]…`), counts
        unchanged.
      - **d.ts diff** (generated vs hand-written): exactly the 2 TabView
        nulls + the TabMenu emit addition + the TabPanels URL normalization
        + cosmetics (`export type`, multi-line empty interfaces incl.
        `TabViewClickEvent extends TabViewChangeEvent`); the other 6
        wrappers byte-identical.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 12
        warnings = 12 verbatim JSDoc carry-overs — Tab.ts 5, TabMenu.ts 7;
        .d.ts files clean) · unit suite 3F/435P of 438 (baseline; same 3
        orderlist/picklist) · library build EXIT 0 (7 tabs-family dist
        index.d.ts byte-identical to src) · showcase build EXIT 0 · apidoc
        parity (semantic): **109 paths, intended-only** = 3 new (TabView 2
        + TabMenu 1 ADDED) + cumulative 106 · repo-wide lint 0E/454W (442
        + 12 carry-overs).
- [x] Batch 1.9 — stepper family (stepper, step, stepitem, steplist,
      steppanel, steppanels, steps): types into source → regenerate →
      gates → apidoc parity → flag list. Scope: 7 shadows → 7 sibling
      types modules (152/166/100/96/139/96/239 lines); SFC macro
      conversion skipped (1.2–1.8 precedent). Findings:
      - **Derivation**: scripted lift (`derive-steps.mjs`) with
        asserted-unique fixes. **1 `| null` truth-fix**: Steps model
        (runtime `default: null`, published `MenuItem[] | undefined`).
      - **Second emit addition** (first requiring a new event type,
        flagged): Steps runtime `defineEmits(['update:activeStep',
        'step-change'])` with real emit calls — published
        StepsEmitsOptions was empty `{}` and no StepsChangeEvent existed
        anywhere in the repo. Added the canonical **StepsChangeEvent**
        (TabMenuChangeEvent pattern: `originalEvent: Event` + `index:
        number`, payload verified identical at the runtime emit site) +
        both emits in runtime order with TabView/TabMenu canonical
        JSDoc/signatures. apidoc: the new type appears under both
        `interfaces.values` and `tokens.values` (the per-module named-type
        registry) — 2 ADDED paths for it, both intended.
      - **Metadata correction** (new subcategory, flagged): Stepper
        `value` JSDoc `@defaultValue null` contradicts the runtime
        (`type: [String, Number], default: undefined`; the published type
        `string | number | undefined` was already correct). The wrong tag
        propagates to apidoc (baseline default field = "null"); removed →
        default field now "". Only occurrence among the 7 (checked).
      - **Emit parity**: Stepper 1 = 1; Step/StepItem/StepList/StepPanel/
        StepPanels 0 = 0 (empty EmitsOptions, no defineEmits); Steps 2
        runtime vs 0 d.ts → fixed by the addition above.
      - **Kept as-is** (faithful runtime mirrors): Stepper `update:value`
        emit param `(value: any)` (runtime `updateValue(newValue: any)`
        emits it verbatim) + `d_value: any` state mirror; Steps context
        `item: any` (TabMenuContext.item precedent) + label template
        `(...args: any)`; Step/StepPanel slot-scope `a11yAttrs: any`; PT
        instance/attrs/parent + index signatures + `DesignToken<any>`
        everywhere. All non-core imports used in real type positions
        (Component x2, MenuItem x2).
      - **Clean batch otherwise**: all 7 wrappers match their headers
        (zero normalization churn — the only comment diffs are the
        intended JSDoc changes); no extends headers; no shorthand props
        in the 7 SFCs (TabPanel blind spot absent here).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 5
        warnings = 5 verbatim JSDoc carry-overs, Steps.ts; .d.ts files
        clean) · unit suite 3F/435P of 438 (baseline; same 3
        orderlist/picklist) · library build EXIT 0 (7 stepper-family dist
        index.d.ts byte-identical to src) · showcase build EXIT 0 · apidoc
        parity (semantic): **115 paths, intended-only** = 6 new (Stepper
        default + Steps model + 2 emits ADDED + StepsChangeEvent ×2) +
        cumulative 109 · repo-wide lint 0E/459W (454 + 5 carry-overs).
- [x] Batch 1.10 — display primitives A (avatar, avatargroup, card, chip,
      tag, skeleton, divider, progressbar, progressspinner, rating, knob,
      metergroup): types into source → regenerate → gates → apidoc parity
      → flag list. Scope: 12 shadows → 12 sibling types modules
      (157/107/147/185/136/129/122/125/123/284/260/291 lines); SFC macro
      conversion skipped (1.2–1.9 precedent). Findings:
      - **Derivation**: scripted lift (`derive-dispA.mjs`) with
        asserted-unique fixes. **15 `| null` truth-fixes**: Avatar ×5
        (label, icon, image, ariaLabelledby, ariaLabel), Chip ×3 (label,
        icon, image), Skeleton ×2 (size, borderRadius), Knob ×2
        (ariaLabelledby, ariaLabel), Divider align, ProgressBar value,
        MeterGroup value — all runtime `default: null`.
      - **Emit parity**: Avatar 1 = 1, Chip 1 = 1, Rating 5 = 5, Knob
        3 = 3; AvatarGroup/Card/Tag/Skeleton/Divider/ProgressBar/
        ProgressSpinner/MeterGroup 0 = 0 (empty EmitsOptions, no
        defineEmits). Zero emit additions this batch.
      - **Audit parser blind spots** (verified by hand): Rating/Knob
        spread `...baseEditableHolderProps` (modelValue/defaultValue/
        name/invalid/disabled/formControl — shared composable props,
        published & consistent); Tag shorthand props (`value: null,
        severity: null, rounded: Boolean, icon: String` — explicit
        BaseTag mirror comment in the SFC; published severity HintedString
        is upstream narrowing, kept).
      - **Generator URL template learned** (matters for future batches;
        wording corrected in 1.11 after IftaLabel disproved the first
        reading): the wrapper Live Demo URL = the header URL **verbatim
        with a trailing slash appended** — no www. handling (the 1.10
        headers happened to all be no-www, which made the first reading
        look right). 3 wrappers changed this way (Avatar/MeterGroup:
        header no-www value + slash; Divider: slash appended); Chip/Tag/
        ProgressBar/ProgressSpinner/Knob wrappers were already in template
        shape (zero diff). Doc-only, zero apidoc impact.
      - **Knob wrapper description normalization** (doc-only, flagged):
        hand-written wrapper carried a Tabs copy-paste error ("Knob
        groups a collection of contents in tabs."); header text ("Knob is
        a form component to define number inputs with a dial.") wins →
        1 apidoc description path.
      - **ProgressBar apidoc field repair** (doc-only, flagged): the
        hand-written wrapper's description line was missing its opening
        `_` emphasis marker, which broke typedoc's markdown parsing — the
        baseline `.components.default.description` field contained the
        Live Demo link + logo image instead of the description. The
        regenerated wrapper fixes the field to "ProgressBar is a process
        status indicator." → 1 apidoc description path.
      - **Kept as-is** (faithful mirrors/extension points): PT
        instance/attrs/parent + index signatures + `DesignToken<any>` +
        generic PT `<T = any>` (Chip/ProgressBar); Tag `value?: any`
        (runtime any-type shorthand mirror); Rating/Knob `formControl`
        `Record<string, any>` + Knob `defaultValue` any (baseEditableHolder
        mirrors). All non-core imports standard (PassThroughOptions/VNode).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 17W =
        8 new carry-overs — Chip.ts 2, Rating.ts 6 verbatim JSDoc — + 9
        pre-existing in-dir: spec files + Knob.vue no-fallthrough) · unit
        suite 3F/435P of 438 (baseline; same 3 orderlist/picklist) ·
        library build EXIT 0 (12 dist index.d.ts byte-identical to src) ·
        showcase build EXIT 0 · apidoc parity (semantic): **132 paths,
        intended-only** = 17 new (15 nulls + Knob description +
        ProgressBar description repair) + cumulative 115 · repo-wide lint
        0E/467W (459 + 8 carry-overs).
- [x] Batch 1.11 — input family (inputtext, textarea, inputnumber,
      inputmask, inputotp, inputchips, inputgroup, inputgroupaddon,
      inputicon, iconfield, floatlabel, iftalabel): types into source →
      regenerate → gates → apidoc parity → flag list. Scope: 12 shadows →
      12 sibling types modules (164/173/512/249/301/338/112/108/107/107/
      114/109 lines); SFC macro conversion skipped (1.2–1.10 precedent).
      Findings:
      - **Derivation**: scripted lift (`derive-input.mjs`) with
        asserted-unique fixes. **35 `| null` truth-fixes**: 28 explicit
        runtime `default: null` (InputNumber x12, InputMask x4, InputOtp
        tabindex, InputChips x11 — separator SKIPPED: published `string |
        any` collapses, `any | null` no-op per convention) + 7
        spread-inherited (baseInputProps in @diatonicvue/core/usebaseinput:
        size/fluid/variant all `default: null` — audit blind spot,
        verified by hand): Textarea size+fluid, InputNumber size+fluid,
        InputMask size+fluid, InputOtp size. InputText already
        consistent. InputChipsRemoveEvent extends InputChipsAddEvent
        (empty-extends cosmetic).
      - **Prop additions** (runtime prop missing from published;
        ToggleButton ariaLabel 1.6 precedent), 4: InputNumber `required`
        (Boolean default false, bound to the native input; Checkbox JSDoc
        + `@defaultValue false` — typedoc reads @defaultValue, not
        @default: Checkbox's `@default false` renders empty in apidoc,
        verified in baseline), InputMask `formControl` (baseEditableHolder
        spread), InputOtp `fluid` (baseInputProps spread), InputIcon
        `class` (any-type; Button/Column/Dock/FileUpload precedent).
      - **Emit addition** (THIRD; 1.8 TabMenu, 1.9 Steps precedents):
        InputChips runtime `defineEmits(['update:modelValue','add',
        'remove','focus','blur'])` with real `emit('focus'/'blur', event)`
        calls — published EmitsOptions had only 3. Added focus + blur
        (Checkbox canonical JSDoc, `(event: Event) => void`), appended in
        runtime order. Emit parity elsewhere: InputNumber 5=5, InputMask
        8=8, InputOtp 5=5; the rest 0=0.
      - **Header description fix** (flagged): InputChips header carried a
        Tabs copy-paste error; the wrapper text was correct — header fixed
        to the wrapper text (Stepper metadata precedent). InputIcon/
        IconField wrappers were the wrong ones (InputGroup/Select
        copy-pastes) with correct headers — generator normalizes those
        automatically. InputOtp wrapper had a double space (whitespace-
        only normalization, 1 apidoc description path).
      - **Upstream tab characters**: InputChips.d.ts + InputNumber.d.ts
        had literal tabs in inputId JSDoc (upstream typos) — removed in
        the lifts (typedoc already stripped them: zero apidoc impact;
        also removes 2 pre-existing style/no-tabs warnings).
      - **Audit parser blind spots** (verified by hand): the five input
        SFCs spread baseComponentProps + baseEditableHolderProps (+
        baseInputProps) — modelValue/defaultValue/name/invalid/
        disabled/formControl published & consistent (baseEditableHolder
        defaults all `undefined` → no null fixes there). InputText/
        Textarea Props extend InputHTMLAttributes/TextareaHTMLAttributes
        (disabled etc. inherited via extends — published). InputOtp
        spreads baseInputProps but did NOT publish fluid → added.
      - **Wrapper URL normalization** (doc-only, zero apidoc impact):
        InputIcon/FloatLabel/IftaLabel wrappers pointed at inputtext/ —
        corrected to their header pages (inputgroup/floatlabel/iftalabel);
        the other 9 wrappers already matched header+slash. InputGroupAddon
        header+wrapper both point at inputgroup/ (kept — header source of
        truth).
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any>; InputChips separator `string | any` (degenerate
        but faithful; narrowing is the follow-up campaign); InputChips
        update:modelValue `(value: any[]) => void`; InputMask
        modelValue/defaultValue `string | undefined | null` (upstream
        permissive, runtime type null); formControl Record<string, any>.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 12W =
        8 new carry-overs — InputChips.ts 7, InputNumber.ts 1 verbatim
        JSDoc — + 4 pre-existing InputNumber.vue regex warnings; .d.ts
        files clean) · unit suite 3F/435P of 438 (baseline; same 3
        orderlist/picklist) · library build EXIT 0 (12 dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **177 paths, intended-only** = 45 new (35 nulls + 4
        prop ADDED + 2 emit ADDED + 4 description paths) + cumulative
        132 · repo-wide lint 0E/473W (467 − 2 no-tabs removed + 8
        carry-overs).
- [x] Batch 1.12 — form controls A (checkbox, radiobutton,
      radiobuttongroup, checkboxgroup, toggleswitch, slider,
      selectbutton, password): types into source → regenerate → gates →
      apidoc parity → flag list. Scope: 8 shadows → 8 sibling types
      modules (302/245/139/139/234/216/265/478 lines); SFC macro
      conversion skipped (1.2–1.11 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formA.mjs`) with
        asserted-unique fixes. **48 `| null` truth-fixes**: 44 explicit
        runtime `default: null` (Checkbox x6, RadioButton x6,
        ToggleSwitch x6, Slider x3, SelectButton x3 — its own
        object-form props, no baseInputProps spread, Password x20) + 4
        spread-inherited baseInputProps size/fluid `default: null`
        (Checkbox size, RadioButton size, Password size + fluid;
        variant already published with null in all three).
        Checkbox inputClass published `object` / inputStyle `string |
        object` (upstream asymmetry vs RadioButton's `string | object`
        / `object`) — kept faithful.
      - **Prop additions** (runtime prop missing from published), 4:
        Checkbox `fluid` + RadioButton `fluid` (baseInputProps spread,
        neither published it; InputText JSDoc + `boolean | undefined |
        null`, after size per InputOtp 1.11 precedent); Password
        `hideIcon` + `showIcon` (String default undefined —
        declared-but-unused legacy props, upstream rename leftovers
        superseded by maskIcon/unmaskIcon; still part of the runtime
        props contract; `string | undefined` mirrors the sibling
        maskIcon/unmaskIcon pattern; inserted in strict runtime order).
      - **Emit addition** (FOURTH; 1.8/1.9/1.11 precedents): Password
        runtime defineEmits declares 6 emits, published EmitsOptions
        had 3. Added focus + blur (Checkbox canonical JSDoc; live
        triggers — InputText `v-bind="attrs"` forwards to the native
        input) + invalid (real emit site; the trigger path is currently
        dead upstream — `@invalid` bound on InputText which never emits
        'invalid'; flagged). Appended in runtime array order after
        'change'. Emit parity elsewhere: Checkbox 6=6, RadioButton 5=5,
        ToggleSwitch 5=5, Slider 4=4, RBG 2=2, CG 2=2. SelectButton:
        published focus/blur emits have NO runtime emit site (attrs
        fallthrough; campaign only adds truth, never narrows — KEPT,
        flagged).
      - **extends-clause Omit widening** (Password): Props extends
        `Omit<InputHTMLAttributes, 'size'>`; the null truth-fixes on
        the re-declared autofocus/placeholder/ariaLabelledby/ariaLabel
        are incompatible with the inherited types (Booleanish/string)
        → TS2430 at generate time. All four are already re-declared by
        PasswordProps itself, so widening the Omit to
        `'size' | 'autofocus' | 'placeholder' | 'ariaLabelledby' |
        'ariaLabel'` is semantically neutral (effective surface
        unchanged; 1 apidoc `extendedTypes` metadata path). Generator
        typecheck caught it — the first gate that does.
      - **Upstream tab character**: ToggleSwitch.d.ts inputId JSDoc had
        a literal tab (same typo class as 1.11 InputChips/InputNumber)
        — removed in the lift (baseline apidoc already stripped it:
        zero apidoc impact; also removes 1 pre-existing style/no-tabs
        warning).
      - **Wrapper description fix** (flagged): Checkbox wrapper carried
        an Accordion copy-paste error ("groups a collection of contents
        in tabs."); the header text is correct — generator normalizes
        automatically (1.11 InputIcon/IconField precedent). Wrapper
        URLs: all 8 already match their header URLs verbatim (RBG
        header+wrapper → radiobutton/, CG header+wrapper → checkbox/ —
        header source of truth, kept; same as 1.11 InputGroupAddon).
        Zero URL fixes.
      - **Audit parser blind spots** (verified by hand): Checkbox/
        RadioButton/Password spread baseInputProps (size/fluid/variant
        `default: null`); Checkbox `value: null` type-shorthand
        (normalizes to `{}`; published `any` faithful); SelectButton
        optionLabel/optionValue/optionDisabled/dataKey `type: null`
        shorthand (default undefined — not null; published types
        faithful); Password mediumRegex/strongRegex runtime default is
        a string literal (published `string | RegExp` kept); appendTo
        default 'body' (not null).
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; RadioButtonSlots/
        SliderSlots empty-interface cosmetics (generator shape);
        SelectButton.d.ts commented-out ToggleButtonPassThroughOptions
        import stays in the .ts (faithful lift; generator drops it
        from the .d.ts).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 14W
        = 12 new carry-overs — Checkbox.ts 4, Password.ts 5,
        SelectButton.ts 2, ToggleSwitch.ts 1 verbatim JSDoc — + 2
        pre-existing Checkbox.spec.js/SelectButton.vue warnings; .d.ts
        files clean) · unit suite 3F/435P of 438 (baseline; same 3
        orderlist/picklist) · library build EXIT 0 (8 dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **234 paths, intended-only** = 57 new (48 nulls + 4
        prop ADDED + 3 emit ADDED + 1 Checkbox description + 1 Password
        extendedTypes) + cumulative 177 · repo-wide lint 0E/484W (473 +
        12 carry-overs − 1 no-tabs removed). Also ticked the InputNumber
        validator item (missed in the 1.11 commit).
- [x] Batch 1.13 — dropdown cluster A (select, multiselect,
      cascadeselect, treeselect): types into source → regenerate →
      gates → apidoc parity → flag list. Scope: 4 shadows → 4 sibling
      types modules (812/928/640/609 lines — the largest batch yet);
      SFC macro conversion skipped (1.2–1.12 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formB.mjs`) with
        asserted-unique fixes. **72 `| null` truth-fixes**: 64 explicit
        runtime `default: null` (Select x20, MultiSelect x14,
        CascadeSelect x17, TreeSelect x13) + 8 spread-inherited
        baseInputProps size/fluid `default: null` (all four spread
        baseInputProps; variant already published with null). SKIPPED
        (`any | null` no-op per convention): MultiSelect
        panelClass/panelStyle/overlayClass/overlayStyle (published
        `any`), TreeSelect panelClass (published `any`). TreeSelect
        tabindex published `string | undefined` (upstream quirk —
        kept faithful, gains null only); expandedKeys null fix is
        Props-block-scoped (TreeSelectState has its own required
        expandedKeys — untouched).
      - **Prop addition** (1.6/1.11/1.12 precedents): TreeSelect
        `panelProps` (runtime `{type: null, default: null}`, bound to
        the panel div; published gap; mirrors the sibling pattern —
        CascadeSelect `HTMLAttributes | undefined` deprecated variant,
        Password `HTMLAttributes | undefined | null` live variant — so
        `HTMLAttributes | undefined | null` + Password's sibling JSDoc
        + true `@defaultValue null` runtime metadata per the 1.11
        new-prop convention; TreeSelect's is live, not deprecated).
        Required adding HTMLAttributes to the TreeSelect vue import
        (generator typecheck validated). Inserted in runtime order
        (panelClass → panelProps → ariaLabelledby).
      - **Emit addition** (FIFTH; 1.8/1.9/1.11/1.12 precedents):
        TreeSelect runtime defineEmits declares 15 emits, published
        EmitsOptions had 13. Added focus + blur (real emit sites;
        Checkbox canonical JSDoc `(event: Event) => void`), inserted
        before 'update:expandedKeys' per runtime array order. Emit
        parity elsewhere: Select 10=10, MultiSelect 11=11,
        CascadeSelect 11=11.
      - **Upstream tab character**: TreeSelect.d.ts inputId JSDoc had a
        literal tab (same typo class as 1.11/1.12) — removed in the
        lift (baseline apidoc already stripped it: zero apidoc impact;
        removes 1 pre-existing style/no-tabs warning).
      - **Wrapper URLs + descriptions**: all 4 already match their
        header URLs verbatim and descriptions align — zero fixes.
      - **Audit parser blind spots** (verified by hand): all four
        spread baseComponentProps + baseEditableHolderProps +
        baseInputProps; shorthand `X: null` type-shorthands (Select
        dataKey; MultiSelect/CascadeSelect optionLabel/optionValue/
        optionDisabled/optionGroupLabel/optionGroupChildren/dataKey)
        normalize to `type: null` with default undefined — NOT null
        defaults, published types faithful. CascadeSelect's other
        spreads (`...base`/`...inputProps`/`...overlayProps`/
        `...panelProps`) and TreeSelect's (`...base`/`...d_expandedKeys`
        /`...d_value`/`...treeNodeEl`) are in-code object spreads, not
        prop spreads.
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; TreeSelect
        modelValue/defaultValue `TreeNode | any` (upstream quirk);
        MultiSelect panel*/overlay* `any` (faithful; narrowing is the
        follow-up campaign); Select/MultiSelect virtualScrollerOptions
        `VirtualScrollerProps` (gains `| null` only);
        CascadeSelectGroupChangeEvent empty-extends cosmetic.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 77W
        = 73 new carry-overs — MultiSelect.ts 32, Select.ts 20,
        TreeSelect.ts 18, CascadeSelect.ts 3 verbatim JSDoc — + 4
        pre-existing SFC warnings: CascadeSelect.vue eqeqeq +
        no-unused-refs, MultiSelect/Select.vue no-template-shadow;
        .d.ts files clean) · unit suite 3F/435P of 438 (baseline; same
        3 orderlist/picklist) · library build EXIT 0 (4 dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **309 paths, intended-only** = 75 new (72 nulls +
        1 prop ADDED + 2 emit ADDED, zero description paths) +
        cumulative 234 · repo-wide lint 0E/556W (484 + 73 carry-overs
        − 1 no-tabs removed).
- [x] Batch 1.14 — dropdown cluster B + colorpicker (listbox, picklist,
      orderlist, colorpicker): types into source → regenerate → gates →
      apidoc parity → flag list. Scope: 4 shadows → 4 sibling types
      modules (626/619/394/264 lines); SFC macro conversion skipped
      (1.2–1.13 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formC.mjs`) with
        asserted-unique fixes. **30 `| null` truth-fixes**: Listbox x10
        (incl. `fluid` — an explicit own prop; Listbox does NOT spread
        baseInputProps and has no size prop), PickList x9 (dataKey + 8
        buttonProps), OrderList x9 (modelValue + selection — published
        `any[]` gains null — + dataKey + 4 buttonProps +
        ariaLabelledby/ariaLabel), ColorPicker x2 (tabindex — published
        `string | undefined`, upstream quirk same as TreeSelect 1.13,
        kept faithful; inputId). `default: null` census 10/10/10/2
        matches the audit lists exactly. SKIPPED (`any | null` no-op):
        PickList listStyle (`any | undefined`), OrderList listStyle
        (`any`), ColorPicker panelClass/overlayClass (shorthand `null` →
        type null, default undefined — NOT null defaults; published
        `any`). PickList/OrderList tabindex runtime default is `0`
        (Number) — no fixes. No spread-inherited fixes anywhere in the
        batch (Listbox/ColorPicker spread baseEditableHolderProps only —
        all undefined defaults; PickList/OrderList spread
        baseComponentProps only).
      - **Prop additions** (1.6/1.11/1.12/1.13 precedents), 2: PickList
        + OrderList `disabled` (runtime `{type: Boolean, default:
        false}`; neither publishes it because neither spreads
        baseEditableHolderProps — Listbox gets it via spread and
        publishes `disabled?: boolean | undefined`). Type + JSDoc mirror
        the Listbox sibling verbatim ("When specified, disables the
        component." + `@defaultValue false`). Inserted after tabindex in
        BOTH (runtime adjacency tabindex → disabled; in PickList that is
        also the published position — tabindex is the last real prop
        before dt/pt/ptOptions/unstyled; OrderList's published order
        already diverges from runtime — tabindex → scrollHeight — the
        insertion preserves the runtime adjacency).
      - **Emit additions** (SIXTH; 1.8/1.9/1.11/1.12/1.13 precedents),
        4: PickList runtime defineEmits declares 10, published had 8 —
        focus + blur with the runtime two-arg signature
        `(event: Event, listType: string) => void` (emit sites pass
        listType 'sourceList'/'targetList' from the template; runtime
        declares `string` — faithful, no narrowing), appended after
        'move-all-to-source' per runtime array order. OrderList runtime
        declares 6, published had 4 — focus + blur (one-arg, Checkbox
        canonical JSDoc), appended after 'selection-change'. Emit parity
        elsewhere: Listbox 8=8, ColorPicker 5=5.
      - **Header description fixes** (factually-wrong copy-paste class,
        InputChips 1.11 precedent — header is source of truth, generator
        aligns the wrapper; canonical text verified against the official
        docs pages AND the showcase DocComponent descriptions):
        ColorPicker "groups a collection of contents in tabs." (Tabs
        copy-paste error in BOTH header and wrapper) → "ColorPicker is
        an input component to select a color." (2 description paths);
        OrderList header "is used to managed the order of a collection."
        (ungrammatical; diverges from wrapper + showcase + official docs)
        → "OrderList is used to sort a collection." (official docs
        verbatim — the wrapper ALREADY carries this text, so
        components.default stays identical; module description path
        only). Listbox/PickList descriptions verified component-specific
        and correct — no fixes.
      - **Wrapper Live Demo URL normalization** (generator contract, 1.11
        IftaLabel correction: wrapper URL = header URL verbatim +
        trailing slash, NO www handling): PickList/OrderList headers
        carry upstream non-www URLs (`https://diatonicvue.org/picklist`,
        `.../orderlist` — an upstream inconsistency shared by ~20
        un-migrated headers; faithful lift, NOT corrected), so the
        regenerated wrappers drop www. Not apidoc-indexed (components.
        default carries description only) — zero apidoc impact.
      - **Dead import removal**: OrderList's hand-written d.ts imported
        `ButtonProps` from 'diatonicvue/button' but never used it as a type
        (JSDoc text only); the generator typecheck drops unused imports
        (published .d.ts identical either way) — the .ts drops it too to
        keep the source lint-clean (no-unused-vars).
      - **Audit parser blind spots** (verified by hand): Listbox
        shorthands (options: Array, dataKey: null, filter: Boolean,
        filterPlaceholder/filterLocale: String); PickList/OrderList
        spreads (...baseComponentProps, ...buttonProps) + in-code object
        spreads; ColorPicker panelClass/overlayClass shorthands.
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; OrderList modelValue/
        selection published `any[]` (gains `| null` only — narrowing is
        the follow-up campaign); empty-extends cosmetics
        (PickListMove*Event, ColorPickerSlots — generator shape).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 35W
        = 31 new carry-overs — Listbox.ts 15, PickList.ts 10, OrderList.
        ts 6 verbatim JSDoc — + 4 pre-existing SFC warnings: Listbox.vue
        1 no-template-shadow, PickList.vue 3 eqeqeq; .d.ts files clean)
        · unit suite 3F/435P of 438 (baseline; same 3 orderlist/
        picklist) · library build EXIT 0 (4 dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **348 paths, intended-only** = 39 new (30 nulls + 2
        prop ADDED + 4 emit ADDED + 3 description paths) + cumulative
        309 · repo-wide lint 0E/587W (556 + 31 carry-overs).
- [x] Batch 1.15 — data/display A (column, columngroup, dataview,
      paginator, timeline): types into source → regenerate → gates →
      apidoc parity → flag list. Scope: 5 shadows → 5 sibling types
      modules (1037/124/396/510/218 lines); SFC macro conversion skipped
      (1.2–1.14 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formD.mjs`) with
        asserted-unique fixes + a NEW TAIL_EXPORTS mechanism (post-wrapper
        named-export inventory assertion — see below). **17 `| null`
        truth-fixes**: Column x13 (columnKey, field, sortField,
        filterField, header, footer, filterMatchModeOptions — published
        `ColumnFilterMatchModeOptions[]` with no `| undefined`,
        selectionMode, colspan, rowspan, exportHeader, exportFooter,
        filterMatchMode), ColumnGroup x1 (type), DataView x2
        (rowsPerPageOptions, dataKey), Paginator x1 (rowsPerPageOptions),
        Timeline x0. SKIPPED (`any | null` no-op per convention): Column's
        12 style/class props published `any` with runtime `default: null`
        (style, class, headerStyle, headerClass, bodyStyle, bodyClass,
        footerStyle, footerClass, filterHeaderClass, filterHeaderStyle,
        filterMenuClass, filterMenuStyle). No spread-inherited fixes
        (all five spread baseComponentProps only — all undefined
        defaults; DataView's `...props` hit is an in-code array spread
        `[...props.value]`, not a prop spread). DataView `value` runtime
        `default: null` but published `T[] | null | undefined` — null
        ALREADY present (generic DataViewProps<T>), no fix. Timeline
        `value`/`dataKey` are shorthand `X: null` (type null, default
        undefined — NOT null defaults); published types faithful.
      - **Prop addition** (1.6/1.11/1.12/1.13/1.14 precedents), 1:
        Paginator `unstyled` (baseComponentProps spread — runtime prop;
        published gap: Paginator publishes dt/pt/ptOptions but NOT
        unstyled, while sibling DataView publishes `unstyled?: boolean`).
        DataView sibling JSDoc verbatim ("When enabled, it removes
        component related styles in the core." + `@defaultValue false`),
        inserted at the interface tail after ptOptions — mirroring
        DataView's published tail order (ptOptions → unstyled).
      - **Emit parity**: DataView 3=3, Paginator 3=3 (inline array-form
        defineEmits `['update:first', 'update:rows', 'page']`);
        Column/ColumnGroup/Timeline declare no emits. Zero emit additions.
      - **Wrapper description normalizations** (generator contract:
        wrapper aligns to header; headers verified component-specific and
        correct — NOT the copy-paste-error class, kept faithful):
        Column wrapper "Column is a helper component for DataTable and
        TreeTable." → header "Column component defines various options
        to specify corresponding features."; ColumnGroup wrapper "It is
        a helper component for DataTable." → header "Columns can be
        grouped at header and footer sections by defining a ColumnGroup
        component."; Paginator wrapper "...generic widget..." → header
        "...generic component..." (header matches the DiatonicVue 4 docs
        wording; the CURRENT official page text "displays data in paged
        format and provides navigation between pages" is a post-v4 docs
        rewrite — out of scope; the wrapper "widget" variant is the
        outlier). DataView/Timeline: header == wrapper, no fixes. Module-
        level descriptions UNCHANGED (baseline module descriptions come
        from the headers, which were already correct) — only the 3
        components.default description paths changed.
      - **Wrapper Live Demo URL normalization** (generator contract, 1.11
        IftaLabel correction: wrapper URL = header URL verbatim +
        trailing slash, NO www handling): Paginator + Timeline headers
        carry upstream non-www URLs (`https://diatonicvue.org/paginator`,
        `.../timeline` — same upstream inconsistency as PickList/OrderList
        1.14; faithful lift, NOT corrected) so the regenerated wrappers
        drop www. Not apidoc-indexed — zero apidoc impact.
        Column/ColumnGroup header+wrapper both point at datatable/ (no
        standalone pages — same as RadioButtonGroup → radiobutton/
        CheckboxGroup → checkbox/ 1.12; header source of truth, kept).
      - **Post-wrapper named export (Column only)**: the hand-written
        Column.d.ts places `export interface ColumnNode { props:
        ColumnProps }` AFTER the wrapper `declare const` (appended-later
        drift), so the lift would drop it — but 7 in-file references need
        it (full named-export surface is a hard contract). Restored at
        the end of the types module via the new TAIL_EXPORTS mechanism;
        the generator re-appends the wrapper + GlobalComponents + default
        export after it. The derive script now ASSERTS the post-wrapper
        named-export inventory of every batch component (Column:
        [ColumnNode]; the other four: []) — any future drift fails
        loudly. Zero apidoc impact (interface shape identical; multi-line
        formatting is generator shape).
      - **Audit parser blind spots** (verified by hand): all five spread
        baseComponentProps; Timeline value/dataKey shorthands; Column's
        12 `any`-published null-default props (audit-visible but skipped
        as no-ops); DataView `...props` array spread.
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; DataView generic
        DataViewProps<T = any> + value `T[] | null | undefined`;
        empty-extends/interface cosmetics (generator shape).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 92W
        = 90 new carry-overs — Column.ts 56, Paginator.ts 25, Timeline.ts
        6, DataView.ts 3 verbatim JSDoc — + 2 pre-existing SFC warnings:
        paginator/Paginator.vue + paginator/JumpToPageInput.vue 1
        no-unused-refs each, files untouched; .d.ts files clean) · unit
        suite 3F/435P of 438 (baseline; same 3 orderlist/picklist) ·
        library build EXIT 0 (5 dist index.d.ts byte-identical to src) ·
        showcase build EXIT 0 · apidoc parity (semantic): **369 paths,
        intended-only** = 21 new (17 nulls + 1 prop ADDED + 3 description
        paths) + cumulative 348 · repo-wide lint 0E/677W (587 + 90
        carry-overs; no-tabs stays 35 — none of the five have tabs).
- [x] Batch 1.16 — data/display B (media) (galleria, carousel, image,
      imagecompare, organizationchart): types into source → regenerate →
      gates → apidoc parity → flag list. Scope: 5 shadows → 5 sibling
      types modules (528/401/355/128/360 lines); SFC macro conversion
      skipped (1.2–1.15 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formE.mjs`) with
        asserted-unique fixes + the 1.15 TAIL_EXPORTS inventory assertion
        (all five post-wrapper named-export inventories EMPTY — the
        mechanism stays armed). **15 `| null` truth-fixes**: Galleria x9
        (id, value, responsiveOptions, maskClass, containerProps,
        prevButtonProps, nextButtonProps, ariaLabel,
        ariaRoledescription), ImageCompare x2 (ariaLabelledby,
        ariaLabel), OrganizationChart x4 (value, selectionKeys,
        selectionMode, collapsedKeys). Carousel x0 — verified by hand: no
        `default: null` anywhere (prevButtonProps/nextButtonProps are
        factory-object defaults). Image x0 null fixes (imageStyle/
        imageClass published `any` — skipped; the three `type: null`
        gap props are ADDITIONS below). SKIPPED (`any | null` no-op per
        convention): Galleria containerStyle/containerClass (published
        `any | undefined`), Image imageStyle/imageClass (published
        `any`). No spread-inherited fixes (all five spread
        baseComponentProps only — all four published; Carousel's
        `...find(...)` hits are in-code array spreads, Image's
        `...$attrs`/`...previewButtonProps` template/in-code object
        spreads, OrgChart's `...props.selectionKeys`/`...d_collapsedKeys`
        in-code object spreads).
      - **Prop additions** (1.6–1.15 precedents), 3: Image `class`,
        `style`, `previewButtonProps` — all runtime `{type: null,
        default: null}` (TRUE null defaults), all with real usage (class
        → containerClass computed → root span :class; style → root span
        :style; previewButtonProps → v-bind on the preview button),
        none published. **Upstream npm 4.5.5 ALSO omits all three**
        (verified against the published diatonicvue-4.5.5.tgz) — an
        upstream gap, not fork drift; the campaign fixes root causes in
        this repo's sources. Published type `any` (faithful to
        `type: null`; mirrors the published imageStyle/imageClass
        siblings) + `@defaultValue null` (1.13 panelProps precedent).
        JSDoc grounded in repo precedent: "Style class of the root
        element." / "Inline style of the root element." (sibling
        imageClass/imageStyle pattern + style-d.ts root-element
        phrasing) / "Used to pass all properties of the HTMLButtonElement
        to the preview button." (Toast close-button + Galleria
        prev/next-button pattern). Insertion preserves runtime adjacency
        at the published positions: class+style between preview and
        imageStyle (runtime preview → class → style → imageStyle),
        previewButtonProps between imageClass and indicatorIcon (runtime
        imageClass → previewButtonProps → indicatorIcon).
      - **Image `src` KEPT** despite no runtime defineProps entry: the
        template binds `v-bind="{ ...$attrs, ... }"` on the `<img>`, so
        src/alt/... are attrs fallthrough; the published `src?: string |
        undefined` documents a real runtime path — removal would narrow
        the surface (additions only add truth, never narrow).
      - **Emit addition** (SEVENTH; 1.8/1.9/1.11–1.15 precedents), 1:
        OrganizationChart runtime defineEmits declares 6 (multi-line
        array: node-unselect, node-select, update:selectionKeys,
        node-expand, node-collapse, update:collapsedKeys — all with real
        emit sites); published had 6 but with a DEAD 'node-collapsed'
        entry (no emit site, not a DOM event — cannot fire via attrs
        fallthrough, unlike the SelectButton focus/blur 1.12 precedent
        which are real DOM events) and MISSING 'node-collapse'. Added
        'node-collapse' after 'node-expand' (runtime adjacency) with the
        canonical collapse JSDoc (mirrors the dead entry's text); the
        dead 'node-collapsed' entry is KEPT (never narrow without
        approval — flagged; removal is a follow-up). Emit parity
        elsewhere: Galleria 2=2, Carousel 1=1, Image 3=3, ImageCompare
        0=0 (no defineEmits; empty EmitsOptions).
      - **Descriptions**: all five header == wrapper — verified
        component-specific; ZERO description fixes. Image's
        "tranformation" typo is upstream text present in BOTH header and
        wrapper (and the official page) — no divergent canonical source,
        left faithful (not the copy-paste-error class).
      - **Wrapper Live Demo URL normalization** (generator contract, 1.11
        IftaLabel correction: wrapper URL = header URL verbatim +
        trailing slash, NO www handling): OrganizationChart's header
        carries an upstream non-www URL (`https://diatonicvue.org/
        organizationchart` — same inconsistency as PickList/OrderList
        1.14 / Paginator+Timeline 1.15; faithful lift, NOT corrected) so
        the regenerated wrapper drops www. ImageCompare's header is www
        WITHOUT trailing slash → wrapper UNCHANGED (www + slash, exactly
        what the contract produces). Galleria/Carousel/Image unchanged.
        Not apidoc-indexed — zero apidoc impact.
      - **Audit parser blind spots** (verified by hand): Carousel
        shorthand props (value: null, responsiveOptions: Array,
        contentClass/containerClass/indicatorsContentClass: String — type
        shorthand means default undefined, NOT null defaults); Image's
        three `type: null` gap props; OrgChart's multi-line defineEmits
        (the parser matched it anyway: runtime 6 vs published 6).
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; OrgChart's dead
        'node-collapsed' emit entry (kept — never narrow; flagged).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 21W
        = 19 new carry-overs — Image.ts 9, Galleria.ts 6, Carousel.ts 2,
        OrganizationChart.ts 2 verbatim JSDoc — + 2 pre-existing
        galleria/GalleriaContent.vue warnings, file untouched; .d.ts
        files clean) · unit suite 3F/435P of 438 (baseline; same 3
        orderlist/picklist) · library build EXIT 0 (5 dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **388 paths, intended-only** = 19 new (15 nulls + 3
        prop ADDED + 1 emit ADDED; zero description paths — all headers
        already aligned) + cumulative 369 · repo-wide lint 0E/696W (677
        + 19 carry-overs; no-tabs stays 35).
- [x] Batch 1.17 — panel/container family (panel, fieldset, splitter,
      splitterpanel, scrollpanel): types into source → regenerate → gates
      → apidoc parity → flag list. Scope: 5 shadows → 5 sibling types
      modules (288/240/235/126/154 lines); SFC macro conversion skipped
      (1.2–1.16 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formF.mjs`) with
        asserted-unique fixes + the 1.15 TAIL_EXPORTS inventory assertion
        (all five post-wrapper named-export inventories EMPTY). **4 `|
        null` truth-fixes**: Fieldset x1 (toggleButtonProps — published
        `AnchorHTMLAttributes | undefined`, runtime `{type: null, default:
        null}` TRUE null default), Splitter x1 (stateKey — published
        `string | undefined`, runtime `{type: String, default: null}`),
        SplitterPanel x2 (size + minSize — published `number | undefined`,
        runtime `{type: Number, default: null}`). Panel x0, ScrollPanel
        x0. No skips (no `any`-published null-default props in the batch).
        No spread-inherited fixes (all five spread baseComponentProps
        only — all four published; Fieldset's `...toggleButtonProps` hit
        is a template v-bind object spread, `...base` is `base.ptm(...)`).
      - **Zero prop/emit additions**. Emit parity: Panel 2=2, Fieldset
        2=2, Splitter 3=3; SplitterPanel/ScrollPanel have no defineEmits
        and empty published EmitsOptions (0=0).
      - **Audit parser blind spots** (verified by hand): Panel
        header/toggleable/collapsed + Fieldset legend/toggleable/collapsed
        are type shorthands (`String`/`Boolean` — default undefined, NOT
        null defaults); published types faithful. Panel's
        toggleButtonProps is a factory-object default (NOT null) —
        published type stays, no fix.
      - **Generator-contract normalizations** (NOT asserted fixes — the
        lift carries the header side; the generator produces the wrapper
        side): ScrollPanel wrapper description typo — the hand-written
        wrapper ends "...native browser scrollbar.." (DOUBLE period) vs
        the header "...scrollbar." (single, official-docs-aligned); the
        regenerated wrapper aligns to the header → 1 apidoc description
        path (.scrollpanel.components.default.description); module
        description unchanged. SplitterPanel wrapper Live Demo URL — the
        hand-written wrapper points at `https://www.diatonicvue.org/
        splitterpanel/` but the header points at `.../splitter/`
        (SplitterPanel is a helper component for Splitter with no
        standalone docs page — same pattern as Column/ColumnGroup →
        datatable/ 1.15 and RadioButtonGroup → radiobutton/ 1.12; header
        source of truth, kept faithful) → regenerated wrapper URL becomes
        the header URL verbatim + trailing slash (www kept — header is
        www); not apidoc-indexed — zero apidoc impact.
      - **Descriptions**: all five header == wrapper (the ScrollPanel
        difference is the wrapper-side typo above) — zero header fixes.
      - **Carry-over fix (process gap)**: the 1.16 record text contained
        a bare `<img>` HTML tag that `markdown/require-alt-text` flagged
        as an image without alt. Repo-wide lint runs BEFORE the batch
        record is appended, so it was not caught at 1.16 and only
        surfaced in the 1.17 lint run. Fixed by wrapping `<img>` in
        backticks (inline code) — doc-only, zero apidoc impact. Process
        note adopted: run repo-wide lint AFTER appending the record (and
        avoid bare HTML tags in record text).
      - Post-wrapper named exports: NONE in any of the five (asserted).
        No tab characters (no-tabs stays 35).
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; Panel toggleButtonProps
        factory default (published type unchanged).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 15W
        = 13 new carry-overs — Panel.ts 8, Fieldset.ts 5 verbatim JSDoc —
        + 2 pre-existing scrollpanel/ScrollPanel.vue no-fallthrough
        warnings, file untouched; .d.ts files clean) · unit suite 3F/435P
        of 438 (baseline; same 3 orderlist/picklist) · library build EXIT
        0 (5 dist index.d.ts byte-identical to src) · showcase build EXIT
        0 · apidoc parity (semantic): **393 paths, intended-only** = 5
        new (4 nulls + 1 ScrollPanel description path) + cumulative 388 ·
        repo-wide lint 0E/709W (696 + 13 carry-overs; after the `<img>`
        carry-over fix; no-tabs stays 35).
- [x] Batch 1.18 — message/feedback + floating-overlay SFC family
      (message, inlinemessage, blockui, overlaybadge, scrolltop): types
      into source → regenerate → gates → apidoc parity → flag list.
      Scope: 5 shadows → 5 sibling types modules (229/139/154/130/168
      lines); SFC macro conversion skipped (1.2–1.17 precedent). Findings:
      - **Derivation**: scripted lift (`derive-formG.mjs`) with
        asserted-unique fixes + the 1.15 TAIL_EXPORTS inventory assertion
        (all five post-wrapper named-export inventories EMPTY). **5 `|
        null` truth-fixes**: Message x4 (life — published `number`,
        runtime `{type: Number, default: null}`; closeButtonProps —
        published `ButtonHTMLAttributes`, runtime `{type: null, default:
        null}`; size + variant — published `HintedString<...>`, runtime
        `{type: String, default: null}`), OverlayBadge x1 (value —
        published `string | number`, runtime `{type: [String, Number],
        default: null}`). InlineMessage/BlockUI/ScrollTop x0. OverlayBadge
        severity/size ALREADY published `| null` (runtime default null) —
        correctly not flagged by the audit. No skips (no `any`-published
        null-default props in the batch). No spread-inherited fixes (all
        five spread baseComponentProps only — all four published;
        Message's `...closeButtonProps` is a template v-bind object
        spread, `...base` is `base.cx/ptmi/ptm(...)`).
      - **Zero prop/emit additions**. Emit parity: Message 2=2 (close,
        life-end), BlockUI 2=2 (block, unblock); InlineMessage/OverlayBadge/
        ScrollTop 0=0 (no defineEmits; empty published EmitsOptions).
      - **Message header description fix** (copy-paste-error class,
        flagged): the header carried the TabView/Tabs text "Message groups
        a collection of contents in tabs." while the wrapper held the
        correct canonical "Messages is used to display inline messages
        with various severities." Fixed the header to the wrapper's exact
        text (Checkbox/ColorPicker/Knob/InputChips Tabs-copy-paste
        precedent). Header-side fix keeps the regenerated wrapper
        description unchanged; the apidoc MODULE description path
        (.message.description) diffs.
      - **InlineMessage `@deprecated` preserved** (new subcategory,
        flagged): the hand-written wrapper carried `@deprecated since v4.
        Use Message component instead.` as a leading tag but the header
        did NOT — the one deprecated component whose notice was
        wrapper-only. The generator derives the wrapper from the header
        (leadingTags mechanism, AccordionTab/TabView precedent), so the
        lift alone would drop the tag. Fixed by adding `@deprecated` as
        the first header line (AccordionTab/TabView hand-written shape).
        Result: the wrapper reproduces the hand-written shape exactly
        (component.description stays ""); module.description becomes ""
        (typedoc text-before-first-tag extraction) — consistent with the
        AccordionTab/TabView baselines (both module.desc=""). The v4
        deprecation itself is an upstream notice — recorded, not acted on.
      - **Message `sticky` dead published prop KEPT + flagged**: published
        `sticky?: boolean | undefined` (with `@deprecated since 4.0.`
        prop JSDoc) but NO runtime defineProps site and no template/
        `$attrs` usage anywhere in Message.vue (dead published drift,
        like OrgChart's dead 'node-collapsed' emit 1.16). Never narrow
        without approval — kept + flagged; removal is a follow-up.
      - **Dead `ButtonProps` import dropped from ScrollTop.ts** (OrderList
        1.14 precedent): the hand-written d.ts imported ButtonProps but
        referenced it only in the `@type {ButtonProps}` JSDoc tag (actual
        prop type `object`); the generator already elides it from the
        emitted .d.ts (byte-identical, md5-verified), so the drop is
        .ts-only, removes the no-unused-vars warning, zero apidoc/dist
        impact. (An initial carry-over decision cited a ConfirmationOptions
        pattern that does not exist — corrected to the OrderList precedent.)
      - **Faithful lifts** (recorded not corrected): BlockUI "BlockUI
        represents people using icons, labels and images." + OverlayBadge
        "OverlayBadge represents people using icon, label, image and
        badge." headers == wrapper (Badge/Avatar copy-paste-looking but
        no divergent in-repo canonical source); ScrollTop "used to
        navigates to the top" grammar typo present in BOTH header and
        wrapper (Image "tranformation" precedent). OverlayBadge header
        Live Demo URL points at `badge/` (helper-component pattern,
        Column→datatable/ 1.15) → wrapper `.../badge/` (== current). No
        wrapper URL normalization this batch (all five header == wrapper).
      - Post-wrapper named exports: NONE in any of the five (asserted).
        No tab characters (no-tabs stays 35).
      - **Kept as-is**: PT instance/attrs/parent + index signatures +
        DesignToken<any> + generic PT <T = any>; ScrollTop buttonProps
        factory default (published type unchanged); Message `sticky`
        (dead drift — kept, flagged).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 3W =
        3 new carry-overs — Message.ts verbatim JSDoc; .d.ts files clean)
        · unit suite 3F/435P of 438 (baseline; same 3 orderlist/picklist)
        · library build EXIT 0 (5 dist index.d.ts byte-identical to src) ·
        showcase build EXIT 0 · apidoc parity (semantic): **400 paths,
        intended-only** = 7 new (5 nulls + 1 Message module description
        fix + 1 InlineMessage module description) + cumulative 393 ·
        repo-wide lint 0E/712W (709 + 3 carry-overs; after the record
        append; no-tabs stays 35).
- [x] Batch 1.19 — confirmation family (type-only surface): confirmpopup +
      confirmationoptions. Scope: 2 shadows → 2 sibling types modules
      (ConfirmPopup.ts 219-line component module; ConfirmationOptions.ts
      110-line pure-type module — generator standalone path, no
      DefineComponent wrapper, the MenuItem/TreeNode shape). SFC macro
      conversion skipped (1.2–1.18 precedent). Findings:
      - **Family-split decision** (recorded): the confirmation feature spans
        4 modules, but `confirmationservice`/`useconfirm` are JS-module
        shadows (`.js` impl + `.d.ts`). Converting them to `.ts` needs
        **prebuild barrel lockstep** — `prebuild.mjs`'s scanner matches only
        `(.vue)$|(.js)$` (a `.ts` impl would drop out of the generated
        exports), and useconfirm/confirmationservice are wired through the
        hardcoded umd/esm blocks (`export * from '../useconfirm/
        UseConfirm.js'`) + `ignoredFolders`. Deferred to the dedicated
        services/utils batch (plan Phase 1 "≈21 JS-module d.ts"); this batch
        is the type-only surface.
      - **Derivation**: ConfirmationOptions.ts = pure-type lift (the single
        `ConfirmationOptions` service-options interface; standalone path).
        ConfirmPopup.ts = component-module lift (`ConfirmPopupProps`/
        `Slots`/`Emits` + PT family + `ConfirmPopupState`; the generator
        emits the DefineComponent wrapper). Both lifted near-verbatim from
        the hand-written d.ts (cp + targeted edits): `export declare type` →
        `export type` (×3, ConfirmDialog.ts precedent); dropped
        `DefineComponent` from ConfirmPopup's `@diatonicvue/core` import (the
        generator's `ensureDefineComponentImport` re-adds it; the .ts never
        references it); stripped the ConfirmPopup.ts wrapper block (the
        generator re-adds it — the regenerated wrapper is byte-identical to
        the hand-written one).
      - **Dead `ButtonProps` import dropped from ConfirmationOptions**
        (OrderList 1.14 / ScrollTop 1.18 precedent): the hand-written d.ts
        imported ButtonProps but referenced it only in `@type {ButtonProps}`
        JSDoc tags (actual types `rejectProps?: object` / `acceptProps?:
        object`). tsc emit elides the unused import, so the regenerated .d.ts
        loses it (cosmetic .d.ts diff); the source stays lint-clean. Zero
        apidoc impact (parity confirms).
      - **Zero prop/emit/slot additions, zero truth-fixes**: ConfirmPopup
        runtime `defineProps({...baseComponentProps, group: String})` == the
        published `group` + base4 (dt/pt/ptOptions/unstyled); no null
        defaults (group: String → default undefined → published `string`
        correct); no `defineEmits` → `ConfirmPopupEmitsOptions {}` → 0=0;
        all 5 slots (message/icon/accepticon/rejecticon/container) used in
        the template. ConfirmationOptions = pure interface (no runtime to
        audit). apidoc parity confirms: **400 paths, byte-identical to 1.18**
        — zero surface change from both modules.
      - **5 new lint carry-overs** (ConfirmPopup.ts `jsdoc/check-param-names`
        — verbatim slot-scope JSDoc): the eslint config disables the rule for
        `**/*.d.ts` (~532 suppressed, per the config comment) but not `.ts`,
        so the 5 warnings (missing `@param scope.X` sub-params on the
        message/icon/container slots) surface now the JSDoc lives in a .ts.
        Pre-existing doc gaps (verbatim lift), newly surfaced — 1.18
        Message.ts precedent (3W); 414 across 47 migrated type modules. Kept
        as carry-overs. ConfirmationOptions.ts lint-clean.
      - **Cosmetic generator normalization** (recorded not corrected): tsc
        emit removes blank lines between top-level declarations + expands
        `ConfirmPopupEmitsOptions {}` → `{\n}` + drops the blank line after a
        single import before a JSDoc comment (ConfirmationOptions) — all
        deterministic tsc emit, matching the committed ConfirmDialog.d.ts
        style. Zero semantic/apidoc impact.
      - **Faithful lifts** (recorded not corrected): ConfirmPopup header
        "ConfirmPopup displays a confirmation overlay displayed relatively to
        its target." + Live Demo `confirmpopup` (header == wrapper; no
        divergent canonical source). ConfirmationOptions header Live Demo →
        `confirmdialog/` (no standalone page; kept faithful).
      - **Kept as-is** (no `any` tightening this batch — none removable
        without cross-cutting instance typing): ConfirmPopup PT
        instance/attrs/parent + `[key: string]: any` + `DesignToken<any>` +
        icon-slot `class: any` + container-slot `message: any` (the
        container-slot `message` is NOT tightened to ConfirmationOptions —
        matches ConfirmDialog.ts, which keeps it `any` too).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 5W = 5
        new carry-overs ConfirmPopup.ts; ConfirmationOptions.ts clean; .d.ts
        clean) · unit suite 3F/435P of 438 (baseline; same 3 orderlist/
        picklist) · library build EXIT 0 (2 dist index.d.ts byte-identical to
        src) · showcase build EXIT 0 · apidoc parity (semantic): **400 paths,
        byte-identical to 1.18** (0 new, 0 lost) · repo-wide lint 0E/717W
        (712 + 5 carry-overs; after the record append; no-tabs stays 35).
- [x] Batch 1.20 — menu cluster: breadcrumb + menubar. Scope: 2 shadows →
      2 sibling types modules (Breadcrumb.ts 219-line component module;
      Menubar.ts 406-line component module). Internal children
      BreadcrumbItem/MenubarSub have no d.ts shadows and are not exported
      from the package index — out of scope, consistent with the inventory.
      SFC macro conversion skipped (1.2–1.19 precedent). Findings:
      - **Derivation**: both lifted near-verbatim from the hand-written
        d.ts (cp + targeted edits): `export declare type` → `export type`
        (×2 each, ConfirmDialog.ts precedent); dropped `DefineComponent`
        from the `@diatonicvue/core` import (the generator re-adds it);
        wrapper block stripped (the regenerated wrappers are byte-identical
        to the hand-written ones).
      - **6 truth-fixes**: Breadcrumb model + home, Menubar model +
        buttonProps + ariaLabel + ariaLabelledby gain `| null` (runtime
        `default: null` on each; menu-cluster/DataTable precedent).
        Menubar breakpoint default '960px' → correctly not re-flagged.
        Breadcrumb runtime `model: PropType<any[]>` / `home: type: null`
        are looser than the published `MenuItem[]` / `MenuItem` — published
        types kept (never widen to the looser runtime type).
      - **Menubar emits 0 → 2 (addition)**: runtime `defineEmits(['focus',
        'blur'])` with real emit sites (onFocus/onBlur — native focus/blur
        on the menu list); published EmitsOptions was empty. Added
        `focus: (event: Event) => void` + `blur: (event: Event) => void`
        (Password.ts JSDoc precedent). Breadcrumb 0=0 (no defineEmits).
      - **quote-props consistent-as-needed (recorded)**: MenubarEmitsOptions
        has only valid-identifier keys → eslint `style/quote-props`
        (consistent-as-needed, severity 2) requires UNQUOTED keys — the
        .ts source carries `focus:`/`blur:` unquoted (Avatar.ts/Chip.ts
        precedent) and the emitted .d.ts matches. Password/CascadeSelect
        keep quoted keys only because siblings ('update:modelValue' etc.)
        require quoting (consistent-as-needed quotes the whole interface
        then). 2 ERRORs caught at cluster lint, fixed at source before
        regenerate (md5-verified determinism).
      - **Menubar buttonicon stale JSDoc dropped**: the hand-written d.ts
        carried a duplicated comment block on `buttonicon` (copy-paste of
        the submenuicon text + a misleading `@param scope` tag on a no-arg
        slot); the typedoc baseline already resolved the canonical comment
        (apidoc description == "Custom menu button icon template on
        responsive mode."); the stale block was dropped at lift — zero
        apidoc impact (parity-verified). tsc emits BOTH consecutive JSDoc
        comments verbatim (verified), so the drop is deliberate, not an
        emit artifact. Flag row.
      - **Deprecated slots kept**: Menubar `menubutton`/`menubuttonicon`
        (`@deprecated since v4.0`) remain — the runtime dynamic dispatch
        (`$slots.button ? 'button' : 'menubutton'`, same for the icon)
        still serves them (never-narrow rule).
      - **Slot audit**: all 9 published Menubar slots live (start/end/
        button/menubutton/buttonicon/menubuttonicon direct in Menubar.vue;
        item/itemicon/submenuicon passed via `:templates="$slots"` →
        MenubarSub.vue renders them); all 3 Breadcrumb slots live
        (separator in Breadcrumb.vue; item/itemicon via templates →
        BreadcrumbItem.vue). MenubarRouterBindProps action/icon/label/
        submenuicon == MenubarSub getMenuItemProps; BreadcrumbRouterBindProps
        action/icon/label == BreadcrumbItem getMenuItemProps.
      - **Kept as-is**: submenuicon slot scope {root, active} — runtime also
        passes `:class` (MenubarSub.vue) but the published scope is kept
        (no slot-scope-addition category; menu-family precedent —
        TieredMenu keeps its narrow published scope). Public `any`s kept
        (PT instance/attrs/parent + [key: string]: any + `DesignToken<any>`
        + itemicon class: any, ConfirmDialog.ts precedent).
      - **20 new lint carry-overs** (Breadcrumb.ts 5 + Menubar.ts 15
        jsdoc/check-param-names — verbatim slot-scope JSDoc; established
        class, 1.18/1.19 precedent).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 20W =
        carry-overs; both .d.ts clean) · unit suite 3F/435P of 438 (baseline)
        · library build EXIT 0 (2 dist index.d.ts byte-identical to src) ·
        showcase build EXIT 0 · apidoc parity (semantic): **408 paths =
        400 + 8 intended** (6 null types + 2 ADDED emits; 0 unintended) ·
        repo-wide lint 0E/737W (717 + 20 carry-overs; after the record
        append; no-tabs stays 35).
- [x] Batch 1.21 — datepicker (largest remaining shadow): types into
      source → regenerate → gates → apidoc parity → flag list. Scope: 1
      shadow → 1 sibling types module (DatePicker.ts 1,236-line component
      module; retires the 1,258-line hand-written d.ts). SFC macro
      conversion skipped (1.2–1.20 precedent). Findings:
      - **Derivation**: lifted near-verbatim from the hand-written d.ts
        (cp + targeted edits): `export declare type` → `export type` (×3);
        dropped `DefineComponent` from the `@diatonicvue/core` import (the
        generator re-adds it); dropped the dead `ButtonProps` import
        (ConfirmationOptions 1.19 / ScrollTop 1.18 / OrderList 1.14
        precedent — referenced only in `@type {ButtonProps}` JSDoc tags,
        actual prop types `object`); wrapper block stripped (the generator
        re-derives it from the header).
      - **12 truth-fixes**: dateFormat, placeholder, required, inputId,
        inputClass, inputStyle, panelClass, panelStyle, ariaLabelledby,
        ariaLabel (explicit runtime `default: null`) + size, fluid
        (spread-inherited baseInputProps `default: null`) gain `| null`
        (Badge/DataTable/input-family precedent, plan-approved truth-fix
        category). variant already carries `| null` (runtime default null
        — correctly not re-flagged). Correctly NOT re-flagged: breakpoint
        default '769px'; minDate/maxDate/disabledDates/disabledDays/
        maxDateCount (the original's `value: null` typo quirk — an invalid
        prop option Vue ignores, no real default); today/clear/navigator/
        timepicker buttonProps (factory-object defaults, not null).
      - **`required` malformed comment**: the hand-written d.ts carried a
        `/* */` (non-JSDoc) comment on `required`; lifted verbatim, tsc
        emit drops it (the pristine-master apidoc never indexed it —
        `required` description is ""). Zero apidoc impact; the prop still
        gains `| null` above.
      - **Emits 13 = 13** (no additions): runtime defineEmits and the
        published EmitsOptions declare the same 13 (set-verified:
        update:modelValue, value-change, show, hide, input, month-change,
        year-change, date-select, today-click, clear-click, focus, blur,
        keydown). quote-props: the interface has keys requiring quotes
        (update:modelValue etc.) so `consistent-as-needed` keeps ALL keys
        quoted (unlike Menubar 1.20's all-identifier interface) — no
        quoting fix needed.
      - **Slots 27 = 27** (all live, name-set-verified): 25 via
        `<slot name=…>` in DatePicker.vue + clearicon/dropdownbutton
        (v-if-guarded overlay-icon slots). No dead published slots.
      - **Wrapper normalization** (doc-only, flagged): the hand-written
        wrapper was self-inconsistent with its module header — a
        double-space description ("DatePicker  is…" vs the header's
        single-space) and a wrong Live Demo URL (`/calendar/` vs the
        header's `/datepicker/`). The generator takes the header as single
        source of truth (Drawer/Popover 1.7, ScrollPanel 1.18,
        SplitterPanel 1.18 precedent), so the wrapper now mirrors the
        header: 1 new apidoc path
        (`.datepicker.components.default.description` — whitespace-only,
        rendered markdown identical); the URL line is not apidoc-indexed.
      - **Kept as-is**: public `any`s (PT instance/attrs/parent +
        `[key: string]: any` + `DesignToken<any>` + 6 slot-scope
        `class: any`, ConfirmDialog.ts precedent). No runtime
        `validator()` to ratchet (clean).
      - **29 new lint carry-overs** (DatePicker.ts jsdoc/check-param-names
        — verbatim slot-scope JSDoc; established class, 1.18–1.20
        precedent).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 29W =
        carry-overs; .d.ts clean) · unit suite 3F/435P of 438 (baseline;
        same 3 orderlist/picklist) · library build EXIT 0 (dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **421 paths = 408 + 13 intended** (12 null types + 1
        wrapper description; 0 unintended, 0 lost) · repo-wide lint
        0E/766W (737 + 29 carry-overs; after the record append; no-tabs
        stays 35).
- [x] Batch 1.22 — large inputs (autocomplete + fileupload): types into
      source → regenerate → gates → apidoc parity → flag list. Scope: 2
      shadows → 2 sibling types modules (AutoComplete.ts 883-line +
      FileUpload.ts 653-line component modules; retires the 905-line +
      675-line hand-written d.ts). SFC macro conversion skipped (1.2–1.21
      precedent). Findings:
      - **Derivation**: lifted near-verbatim (cp + targeted edits):
        `export declare type` → `export type` (AutoComplete ×3, FileUpload
        ×2); dropped `DefineComponent` from the `@diatonicvue/core` import in
        both (the generator's ensureDefineComponentImport re-adds it —
        DatePicker 1.21 precedent); wrapper blocks stripped (the generator
        re-derives them from the headers). FileUpload's wrapper keeps its
        4-arg `DefineComponent<Props, Slots, Emits, Methods>` shape — the
        generator auto-detects the exported FileUploadMethods and appends
        it (hasMethods logic).
      - **34 truth-fixes**: AutoComplete 25 — 23 explicit runtime
        `default: null` (suggestions, placeholder, dataKey, inputId,
        inputStyle, inputClass, panelStyle, panelClass, overlayStyle,
        overlayClass, dropdownIcon, dropdownClass, loader, loadingIcon,
        removeTokenIcon, chipIcon, virtualScrollerOptions, searchMessage,
        selectionMessage, emptySelectionMessage, emptySearchMessage,
        ariaLabel, ariaLabelledby) + size/fluid (spread-inherited
        baseInputProps `default: null`) gain `| null` (Badge/DataTable/
        DatePicker precedent, plan-approved truth-fix category). variant
        already carries `| null` (correctly not re-flagged). FileUpload 9
        — name, url, accept, maxFileSize, fileLimit, chooseLabel,
        uploadLabel, cancelLabel (explicit) + chooseButtonProps (valid
        `{ type: null, default: null }` — a REAL null default, unlike the
        `value: null` typo quirk). Correctly NOT re-flagged: AutoComplete
        optionLabel/optionDisabled/optionGroupLabel/optionGroupChildren
        (`type: null` props, no default); scrollHeight '14rem'/appendTo
        'body'/tabindex 0/searchLocale undefined; FileUpload style/class
        (`type: null` quirk, no default, published `any` — `any | null`
        collapses anyway); chooseIcon/uploadIcon/cancelIcon (default
        undefined); uploadButtonProps/cancelButtonProps (factory
        `{ severity: 'secondary' }` defaults, not null).
      - **Props parity, no additions**: AutoComplete 58 = 58 (45 explicit
        + 13 spread base props), FileUpload 32 = 32 (28 explicit + 4
        baseComponentProps) — name-sets verified. AutoComplete tabindex
        published `number | string | undefined` looser than runtime Number
        — kept as published (never widen).
      - **Emits**: AutoComplete 16 = 16 (set-verified). FileUpload 10 = 10
        with a naming-form mismatch: runtime defineEmits has
        `remove-uploaded-file` (kebab), published EmitsOptions declares
        `removeUploadedFile` (camel, the upstream-documented form indexed
        in the baseline). Kept as published — Vue's camelize emit matching
        makes both listener forms work; adding a duplicate kebab key would
        change the apidoc surface without adding user-facing truth.
        Recorded (first kebab/camel case; no todo precedent).
      - **Slots**: AutoComplete 15 published / 14 live — `content` is dead
        drift (no runtime occurrence; legacy slot with items/class scope);
        KEPT + flagged (Message 'sticky' 1.19 no-narrow precedent). The
        dynamic `$slots.chipicon ? 'chipicon' : 'removetokenicon'`,
        `$slots.loader ? 'loader' : 'loadingicon'` and
        `$slots.dropdown ? 'dropdown' : 'dropdownbutton'` fallback pairs
        keep all six names live. FileUpload 8/8 live — `fileremoveicon`
        renders via FileContent.vue's `<component :is="templates.fileremoveicon">`
        (`:templates="$slots"` passthrough from FileUpload.vue).
      - **Imports**: no dead imports in either module (all PT-option
        imports real: ChipPassThroughOptions, VirtualScrollerItemOptions,
        VirtualScrollerPassThroughOptionType, ProgressBarPassThroughOptions
        etc.; `Nullable` has a real use — `multipleInputValue:
        Nullable<string>`; ButtonPassThroughOptions ×10 real).
      - **Wrappers**: both already mirrored their headers (unlike DatePicker
        1.21) — zero wrapper-description parity paths.
      - **Kept as-is**: public `any`s (PT instance/attrs/parent +
        `[key: string]: any` + `DesignToken<any>` + slot-scope `class: any`
        etc., ConfirmDialog.ts precedent). No runtime `validator()` in
        either .vue (clean). quote-props: both emit interfaces have keys
        requiring quotes (AC `update:modelValue`; FU `before-upload` etc.)
        so `consistent-as-needed` keeps ALL keys quoted — no fix needed.
      - **37 new lint carry-overs** (AutoComplete.ts + FileUpload.ts
        jsdoc/check-param-names — verbatim slot-scope JSDoc; established
        class, 1.18–1.21 precedent).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors (cluster 37W =
        carry-overs; both .d.ts clean) · unit suite 3F/435P of 438
        (baseline; same 3 orderlist/picklist) · library build EXIT 0 (both
        dist index.d.ts byte-identical to src) · showcase build EXIT 0 ·
        apidoc parity (semantic): **455 paths = 421 + 34 intended** (25 AC
        + 9 FU null types; 0 unintended, 0 lost) · repo-wide lint
        0E/803W (766 + 37 carry-overs; after the record append; no-tabs
        stays 35).
- [x] Batch 1.23 — directive-mode generator pass + tooltip (directive
      spike): generator → types into source → regenerate → gates → apidoc
      parity → flag list. Scope: generator directive mode (new
      infrastructure) + 1 shadow → 1 sibling types module (Tooltip.ts,
      200-line body; retires the 214-line hand-written d.ts). SFC macro
      conversion skipped (1.2–1.22 precedent). Findings:
      - **Generator directive mode** (`scripts/generate-dts.mjs`): directive
        types modules export the `<Name>DirectiveBinding` shape instead of
        the macro triple, so `isComponentModule` is false and the emitted
        declarations would otherwise stand alone — missing the wrapper.
        Added: `isDirectiveModule` (detects the `<Name>DirectiveBinding`
        export — all 7 directive shadows have it); `ensureObjectDirectiveImport`
        (the body only uses `DirectiveBinding`, so tsc emit drops
        `ObjectDirective`; the wrapper needs it back — merged + sorted into
        the 'vue' import, mirroring `ensureDefineComponentImport`);
        `buildDirectiveWrapper` (module JSDoc WITHOUT `@group Component`,
        bare `ObjectDirective` default export, NO `GlobalComponents`
        augmentation — directives are never globally registered;
        description/URL derive from the header, single source of truth).
        Main loop branches component → directive → pure data-shape.
        Header docstring updated (two shapes → three). Backward-compatible:
        the 22 regenerated components + pure data-shape modules are
        unaffected.
      - **Derivation**: lifted near-verbatim (cp + targeted edits):
        wrapper stripped (200-line body kept); `export declare type` →
        `export type` (×1); dropped `ObjectDirective` from the 'vue'
        import (the generator's ensureObjectDirectiveImport re-adds it —
        the round-trip reproduces the hand-written import line exactly).
      - **Audit — tooltip clean**: TooltipOptions 9 option fields match the
        runtime reads exactly (value, disabled, id, class, escape,
        fitContent, showDelay, hideDelay, autoHide — all read via
        `options.value.X` in Tooltip.js). dt/pt/ptOptions/unstyled/hooks
        are the directive BASE contract, NOT dead drift: BaseDirective
        consumes them generically (`value.pt`/`value.ptOptions` at
        BaseDirective.js:29/186, `value.unstyled` at :233, `value.dt` at
        :237 — preset/cx/PT pipeline runs for every directive use).
        Modifiers right/left/top/bottom/focus published; runtime reads
        focus/top/left/bottom; `right` is the implicit else-branch position
        fallback — no gap. Binding `value?: string | TooltipOptions`
        matches the runtime string/object handling. DirectiveHooks real
        (`hooks?: DirectiveHooks` + @see). No dead imports. No runtime
        `validator()` (clean).
      - **Wrapper normalization** (doc-only, flagged): the hand-written
        wrapper diverged from its own module header — `www.` URL vs the
        header's no-www (Drawer/Popover 1.7, DatePicker 1.21 precedent);
        the generator takes the header as single source of truth, so the
        wrapper URL is now `diatonicvue.org/tooltip/` (no-www; the header has
        no trailing slash, the generator appends one). Directive wrappers
        are NOT apidoc-indexed (directive nodes have no `components` key —
        only description/interfaces/tokens/types), so zero parity impact.
      - **Generator cosmetics**: blank-line removals between declarations +
        the declare-type conversion (established, 1.20–1.22 precedent).
      - **No new lint carry-overs** (Tooltip.ts 0W — directive JSDoc has no
        `@param scope` slot-scope signatures, unlike components).
      - **Cluster note**: badgedirective is runtime-deprecated
        (`console.warn('Deprecated since v4. Use OverlayBadge component
        instead.')`) — an upstream deprecation notice, out of scope per
        plan; its header carries no `@deprecated` tag.
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors 0 warnings
        (cluster; .d.ts + generator clean) · unit suite 3F/435P of 438
        (baseline; same 3 orderlist/picklist) · library build EXIT 0 (dist
        index.d.ts byte-identical to src) · showcase build EXIT 0 ·
        apidoc parity (semantic): **455 paths = 421 + 34 unchanged** (0 new,
        0 lost — directive wrapper not apidoc-indexed) · repo-wide lint
        0E/803W (unchanged; after the record append; no-tabs stays 35).
- [x] Batch 1.24 — remaining directive shadows (badge + keyfilter +
      styleclass + ripple + animateonscroll + focustrap): generator →
      types into source → regenerate → gates → apidoc parity → flag list.
      Scope: generator detection fix + 6 shadows → 6 sibling types modules
      (BadgeDirective.ts 156, KeyFilter.ts 139, StyleClass.ts 105, Ripple.ts
      73, AnimateOnScroll.ts 73, FocusTrap.ts 114 — retires the 170/153/
      119/87/87/100-line hand-written d.ts). Directive wrapper infra from
      1.23. Findings:
      - **Generator fix**: `isDirectiveModule` looked for
        `${name}DirectiveBinding`, but BadgeDirective is the one directive
        whose name already ends in "Directive" — its binding interface is
        `BadgeDirectiveBinding` (`BadgeDirectiveDirectiveBinding` never
        exists). First generation emitted the badge declarations WITHOUT
        the wrapper (caught by diff review — 2+/23−); detection pattern
        relaxed to `${name}(?:Directive)?Binding`. The other 5 were
        unaffected (md5-verified); determinism re-confirmed.
      - **Derivation**: scripted lift with assertions — head to the last
        `/**` (wrapper start), `export declare type` → `export type`
        (badge/keyfilter/ripple/focustrap ×1; styleclass/animateonscroll
        have none), 'vue' import trimmed to `DirectiveBinding`
        (ensureObjectDirectiveImport re-adds ObjectDirective — round-trip
        reproduces the hand-written import line), trailing blank lines
        stripped (the wrapper cut left `}\n\n` → 6 × no-multiple-empty-lines
        errors, fixed before lint gate).
      - **StyleClass — clean**: Options 12 runtime-read fields = 12
        published (selector, enter/leave From/Active/To, hiddenClass,
        hideOnOutsideClick, toggleClass, hideOnResize, resizeSelector +
        dt/pt/ptOptions base); binding value-only (runtime reads no
        modifiers ✓); PT = hooks-only. Wrapper `css`→`CSS` case
        normalization (header = source of truth).
      - **Ripple — clean**: Options = base contract only (dt/pt/ptOptions/
        unstyled); runtime reads no option fields directly (config.ripple
        watch + isUnstyled/cx base pipeline). Wrapper www-normalization
        only.
      - **KeyFilter — clean**: Options 6 = 6 (pattern, validateOnly +
        base); binding `value?: string | KeyFilterOptions` matches the
        runtime `options.value?.pattern || options.value` dual form;
        KeyFilterModifiers 9 = 9 — ALL DEFAULT_PATTERNS keys published
        (pint/int/pnum/money/num/hex/email/alpha/alphanum; showcase uses
        int/num/money/hex/alpha/alphanum). Recorded quirk (no flag): the
        published modifier value type `RegExp` is unsatisfiable by template
        usage (`v-keyfilter.int` passes `true`) and the runtime ignores
        values entirely (looks the KEY up in DEFAULT_PATTERNS) — kept as
        published; no precedent for rewriting an existing published type.
      - **BadgeDirective — runtime-deprecated** (`console.warn` since v4,
        out of scope per plan; header carries no @deprecated tag): Options
        = base contract only; the object-form value gap FLAGGED (runtime
        `typeof binding.value === 'object'` reads `binding.value.value`,
        but BadgeDirectiveOptions = dt/pt/ptOptions/unstyled only — the
        `{ value: … }` form is a type error today; deprecated + value-union
        quirk + spec exercises only the string form → keep + flag).
        Modifiers info/success/warn/danger published; runtime iterates
        ARBITRARY modifiers (`p-badge-${modifier}` class) — published
        subset kept (never narrow). Wrapper was a tooltip copy-paste
        (title "Badge" + advisory-information description) — generator
        normalizes to the canonical header (title = name BadgeDirective,
        "Badge directive is a small status indicator for another element.").
      - **AnimateOnScroll — clean + 2 items**: Options 5 = 5 (enterClass,
        leaveClass, root, rootMargin, threshold); `once` modifier published
        + live (`$modifiers.once` from binding.modifiers). **Metadata fix**
        (Stepper 1.9 precedent): `once` JSDoc `@defaultValue true`
        contradicts the runtime (absence = keep observing → effective
        false) → `@defaultValue false`; apidoc default field "true"→"false".
        **threshold quirk FLAGGED**: published `ReadonlyArray<number>` but
        the runtime destructuring default is `0.5` (a number;
        IntersectionObserver accepts number | number[]) — union widening
        has no precedent → keep + flag. No dt/pt in Options (no
        @diatonicvue/core import — clean, no dead imports).
      - **FocusTrap — 6 prop additions + 1 metadata fix**: runtime reads
        `autoFocusSelector`/`firstFocusableSelector`/`lastFocusableSelector`
        (destructured default `''`), `tabIndex` (default `0`), and
        `onFocusIn`/`onFocusOut` callbacks (`onFocusIn && onFocusIn(event)`
        — FocusEvent) from binding.value; none published → ADDED after
        autoFocus with honest JSDoc + `@defaultValue` (InputNumber
        `required` 1.11 precedent; callbacks `(event: FocusEvent) => void`,
        InputChips focus/blur signature precedent — both 1.11). **Metadata fix**:
        `autoFocus` JSDoc `@defaultValue true` contradicts the runtime
        (`autoFocus = false` destructuring default; the imperative
        `autoFocus()` method forces true, but the declarative default is
        false) → `@defaultValue false`; apidoc default field "true"→
        "false". Wrapper was a tooltip copy-paste → header canonical
        ("Focus Trap keeps focus within a certain DOM element while
        tabbing.").
      - **Wrapper normalizations (all 6, doc-only)**: www→no-www Live Demo
        URLs (header = source of truth; 1.23 tooltip precedent); plus the
        two copy-paste fixes + styleclass case (above). Directive wrappers
        remain apidoc-invisible (no `components` key).
      - Gates: diatonicvue typecheck EXIT 0 · eslint 0 errors 0 warnings
        (cluster; no carry-overs — directive JSDoc has no slot-scope
        signatures) · unit suite 3F/435P of 438 (baseline; same 3
        orderlist/picklist) · library build EXIT 0 (ALL 6 dist index.d.ts
        byte-identical to src) · showcase build EXIT 0 · apidoc parity
        (semantic): **463 paths = 455 + 8 intended** (6 ADDED
        FocusTrapOptions props + 2 default-field changes; 0 unintended, 0
        lost) · repo-wide lint 0E/803W (unchanged; after the record append;
        no-tabs stays 35).
- [x] Batch 1.25 — services/utils cluster (config + confirmation/dialog/
      terminal/toast services + dynamicdialogoptions + utils): audit →
      derive types modules → regenerate → gates → apidoc parity → flag list.
      Scope: 11 dirs audited → **7 sibling types modules** (Config.ts,
      ConfirmationService.ts, DialogService.ts, DynamicDialogOptions.ts,
      TerminalService.ts, ToastService.ts, Utils.ts — all verbatim
      `cp <Name>.d.ts <Name>.ts`, pure mode, no wrapper) retiring the
      hand-written d.ts of config + 5 service dirs + dynamicdialogoptions +
      utils. The 4 use* composables (UseConfirm/UseDialog/UseToast/UseStyle)
      were derived then **EXCLUDED** after root-causing an apidoc-loss
      mechanism (first finding). Findings:
      - **use* composable apidoc loss — root cause + resolution (major)**:
        the 4 composables were the ONLY dirs whose `.ts` shadow broke the
        apidoc build (4 modules vanished: useconfirm/usedialog/usetoast/
        usestyle). Mechanism, proven end-to-end (probe7 blind-host program
        diff = exactly +4 `.ts` / −4 `.d.ts`): `apps/showcase/.nuxt/
        imports.d.ts` (Nuxt-generated, gitignored) re-exports them with
        EXPLICIT `.js` specifiers (`export { useConfirm } from
        'diatonicvue/useconfirm/UseConfirm.js'` etc., lines 40–43 — driven by
        nuxt.config.js `diatonicVueEntryPath`, which intentionally expands
        composable auto-import sources to concrete `.js` files; the exsolve
        validator NUXT_B6005 rejects directory imports). When a same-stem
        `.ts` exists, TS substitutes `.js`→`.ts`, pulling `UseConfirm.ts`
        into the program and **evicting** `UseConfirm.d.ts`; typedoc's
        `getEntryPointsForPaths` unconditionally requires
        `program.getSourceFile(check)`, so the `.d.ts` entry fails the
        membership check (`entry_point_0_not_in_program`) and the module
        dies. **Config SURVIVES** only because a directory-specifier importer
        (`plugins/app-state.js → 'diatonicvue/config'`) pulls `Config.d.ts` in
        independently (config is the only cluster dir with 2 files in
        program); the 4 composables have NO directory-specifier importer (the
        only hits are `.output/` build artifacts). **Pinning the `.ts` as
        explicit entryPoints is a DEAD END**: typedoc does not reflect ambient
        `export declare function` from a non-declaration `.ts` source —
        UseConfirm/UseDialog/UseToast reflect as EMPTY modules (probe12: zero
        function reflections in the entire tree); UseStyle, a pure `export *`
        re-export, reflects fully. The 4 use* `.ts` are byte-identical
        verbatim copies of trivial files (a function declaration / a one-line
        re-export) with **zero type surface to retire**, and they actively
        break typedoc with no clean fix → the 4 trivial composable dirs are
        **OUT of the retirement campaign** (they keep their hand-written d.ts;
        the 4 `.ts` removed from the tree, stashed to
        /tmp/opencode/use-ts-stash/). This confirms the exclude pattern
        `**/[A-Z]*[!d].ts` (build-apidoc.mjs:54): the generated `.d.ts` is
        the documented surface; the `.ts` generator source must never become
        a typedoc entry point.
      - **Derivation (7 modules)**: services/utils are verbatim
        `cp <Name>.d.ts <Name>.ts` (pure mode — no SFC wrapper, no directive
        binding). Config.ts keeps the original hand-written formatting (9
        blank lines); the regenerated Config.d.ts strips them (tsc emit → 1).
        Utils.ts == Utils.d.ts **byte-identical** (the hand-written Utils.d.ts
        was already tsc-emit-clean). Prebuild lockstep confirmed a NON-issue:
        the style scanner matches only `.vue`/`.js`; rollup
        `resolveComponentFile` prefers `.vue` > `.js` > `.ts` (`.ts`-only dirs
        emit no entry — menuitem/treenode precedent); `copyDependencies`
        copies only `*d.ts`.
      - **tsc declaration-emit normalization contract**: regenerating the 6
        `.d.ts` yields PURE blank-line deletions (Config 8,
        DynamicDialogOptions 4, ConfirmationService/DialogService/
        TerminalService/ToastService 2 each = 20 deletions, 0 insertions, 0
        content changes) — tsc strips blank lines between top-level statements
        and within import blocks, merges same-module imports, drops unused
        type-only imports. **ACCEPTED** as the generator contract; invisible
        to typedoc (parity unaffected). dist index.d.ts byte-identical to src
        for all 6.
      - **nested-union "flips" resolved — NO harness change**: the parity
        output differed from the 1.24 snapshot by 2 lines
        (`.button…ButtonProps.props[variant].type`,
        `.inputchips…InputChipsProps.props[variant].type`) — raw member-order
        flips inside `HintedString<…>` generics. Investigation: the
        `--semantic` normalizer (`normSegment`, committed `bab261e6b`)
        ALREADY sorts union members at every nesting level including inside
        `<...>`; proven order-invariant by direct test (both flips normalize
        equal; the real `| null` additions still diff). Two consecutive apidoc
        runs are byte-identical (deterministic). The 2 lines are REAL
        intended `| null` diffs (baseline `HintedString<…>` → current
        `HintedString<…> | null`); only the raw DISPLAY member-order varies
        with typedoc's nondeterministic union rendering. No normalizer gap;
        the earlier "nested unions NOT normalized" note was **stale**.
      - **mcp/data/components.json**: regenerated today (`generatedAt`
        2026-12-14 → 2026-12-15) reflecting the campaign type changes
        (`ptOptions any→PassThroughOptions`, `hooks any→ComponentHooks`,
        `suggestions any[]→any[] | null`) BUT with `styles: [...] → null`
        data loss; no in-repo writer (only the import in
        `packages/mcp/src/index.ts`). Never committed by any batch; the
        apidoc-artifacts follow-up defers it to Phase 3 → **left dirty, NOT
        committed**, styles-loss recorded as a follow-up observation.
      - Baseline-indexed cluster modules (parity-visible): config (6
        interfaces), toastservice-usetoast, dynamicdialogoptions (4), usestyle
        (2), useconfirm/usedialog/usetoast. NOT indexed (parity silent):
        confirmationservice/dialogservice/terminalservice/utils.
      - Gates: diatonicvue typecheck EXIT 0 · library build EXIT 0 (ALL 6 dist
        index.d.ts byte-identical to src) · apidoc build EXIT 0 · apidoc
        parity (semantic): **463 paths = 1.24 count unchanged (net +0** — the
        7 `.ts` are type-only and the 6 `.d.ts` regenerations are blank-line
        normalization invisible to typedoc; 0 REMOVED, 0 unintended) · unit
        suite 3F/435P of 438 (baseline; type-only changes, no runtime impact)
        · showcase build EXIT 0 · repo-wide lint after the record append.
- [x] Batch 1.26 — layout/utility pure-derivation cluster (Row, Fluid,
      DeferredContent, Toolbar, Inplace, Terminal, DynamicDialog): audit →
      derive → regenerate → gates.
      - Audit: all 7 dirs carry hand-written `.d.ts` shadows with pure
        PT-boilerplate `any`s only (instance/attrs/parent + generic PT
        `<T = any>` + index signatures) — census: Row 7, Fluid 5,
        DeferredContent 5, Toolbar 5, Inplace 5, Terminal 5, DynamicDialog
        0 real (its 2 "any" grep hits are the word in a description) — no
        component-specific `any` to tighten; SFCs untouched.
      - Derivation: `.ts` = `.d.ts` minus the wrapper block, minus
        `DefineComponent` from the `@diatonicvue/core` import, `export
        declare type` → `export type` (0 migrated `.ts` modules use
        `declare`; the generator re-adds `DefineComponent` + wrapper via
        tsc emit).
      - Regeneration: 7 `.d.ts` regenerated — `export declare type` →
        `export type`, blank-line normalization, empty-interface brace
        splits (`{}` → `{\n}`); DynamicDialog wrapper normalizations
        (www→no-www Live Demo URL per its no-www header + logo alt
        "Primevue"→"DiatonicVue" typo fix) — flag row below.
      - Portal EXCLUDED from the campaign (recorded, flag row): its
        `.d.ts` has NO `@module` header (line 1 is the import) so
        `parseHeaderInfo` throws — generation would require inventing a
        header; Portal is not apidoc-indexed (no `portal` key in the
        133-key baseline); keeps its hand-written `.d.ts` (use*-
        composables exclusion precedent, 1.25). Also carries a
        non-exported `declare interface PortalEmitsOptions {}` quirk.
      - All 7 modules baseline-indexed (parity-visible): row, fluid,
        deferredcontent, toolbar, inplace, terminal, dynamicdialog.
        NONE of the 7 appear in the 463 diff paths — the regenerations
        are apidoc-invisible (apidoc renders the header JSDoc, preserved
        byte-for-byte; wrapper text is not in index.json).
      - **1 new lint carry-over** (Inplace.ts `jsdoc/check-param-names`
        line 152 `scope.closeCallback` — verbatim slot-scope JSDoc;
        established class, 1.18–1.20 / 1.25 precedent: the eslint config
        disables the rule for `**/*.d.ts` but not `.ts`, so the warning
        surfaces now the JSDoc lives in a .ts).
      - Gates: diatonicvue typecheck EXIT 0 · library build EXIT 0 (ALL 7
        dist index.d.ts byte-identical to src) · apidoc build EXIT 0 ·
        apidoc parity (semantic): **463 paths = 1.24/1.25 count unchanged
        (net +0**; 0 REMOVED, 0 unintended) · unit suite 3F/435P of 438
        (baseline; type-only changes, no runtime impact) · showcase build
        EXIT 0 · repo-wide lint 0E/804W (803 baseline + the 1 carry-over
        above; no other new warnings — verified by log diff vs 1.25).
- [x] Batch 1.27 — SpeedDial + Dock: types into source → regenerate →
      gates → apidoc parity → flag list.
      - Scope: 2 dirs audited -> 2 types modules (SpeedDial.ts, Dock.ts),
        pure derivations (.d.ts minus wrapper minus DefineComponent,
        `export declare type` → `export type`); SFCs untouched.
      - **5 truth-fixes** (runtime explicit `default: null` vs published
        missing null, append ` | null` — Slider/TieredMenu form):
        SpeedDial ariaLabel/ariaLabelledby; Dock menuId/ariaLabel/
        ariaLabelledby.
      - SpeedDial audit: props parity complete (22 runtime own + 4 base
        = 26 published); emits 5 = 5 (click/show/hide/focus/blur);
        buttonClass/maskStyle `any` KEPT — runtime untyped `type: null`
        shorthands bound to :class/:style, class/style extension-point
        precedent (1.1; Image 1.x adds them as `any` mirrors); itemicon
        slot-scope `class: any` KEPT per the slot-scope `any` convention
        (TieredMenu/Toast/TabMenu icon-slot precedents — Button's own
        icon slot publishes `class: string` but this is a slot-scope
        mirror, not a prop/emit payload); PT instance/attrs/parent +
        index signatures + DesignToken<any> kept.
      - Dock audit: props parity complete (10 runtime own + 4 base = 14
        published); class/style/tooltipOptions shorthands + model kept
        (`class` any is the Button/Column/Dock/FileUpload precedent);
        DockContext.item `any` KEPT per TabMenuContext.item context
        mirror precedent (1.8); slot `label: string | ((...args: any)
        => string) | undefined` mirrors MenuItem.label (1.1 verified
        zero-arg invocation); tabindex published `number | string`
        looser than runtime Number-only — never-narrow, kept.
      - Dock published focus/blur emits KEPT despite no forwarding
        runtime emit site (DockSub.vue emits; Dock.vue has no
        defineEmits and binds no listeners) — no-narrow rule (Select
        Button precedent) → flag row.
      - Dead import: SpeedDial.ts drops `ButtonProps` from the
        diatonicvue/button import (referenced only in `@type {ButtonProps}`
        JSDoc tags; tsc emit elides it regardless) — OrderList/ScrollTop/
        ConfirmationOptions precedent; the `@type` tags stay verbatim;
        nothing imports ButtonProps from diatonicvue/speeddial (verified).
      - d.ts diff (generated vs hand-written): the 5 truth-fix nulls +
        `export declare type` → `export type` + blank-line
        normalization + the SpeedDial ButtonProps import elision;
        wrappers unchanged (headers already www-canonical).
      - **Retroactive truth-fix audit** (new script-audited sweep): all
        migrated components' runtime defineProps explicit `default:
        null` vs their published `<Name>Props` interfaces — **7 genuine
        gaps OUTSIDE this batch**: inplace displayProps; tabmenu model/
        ariaLabel/ariaLabelledby (batch 1.8 misses); terminal
        welcomeMessage/prompt + toolbar ariaLabelledby (batch 1.26
        pure-derivation audits skipped the truth-fix category) → batch
        1.28 fixes them. 0 prop-addition candidates; 42 any-type no-op
        skips (`any | null` collapses; incl. a `Nullable<boolean>`
        false-positive class the scanner's `\| null` check misses —
        already-null, fine). First two audit-script iterations had
        false positives (PT-options-interface matches; wrong-SFC picks
        in multi-.vue dirs like fileupload/treetable/datatable) — fixed
        via exact `<Name>.vue` matching + string-aware block scanning.
      - Gates: diatonicvue typecheck EXIT 0 · library build EXIT 0 (BOTH
        dist index.d.ts byte-identical to src) · apidoc build EXIT 0 ·
        apidoc parity (semantic): **468 paths = 463 + exactly the 5
        intended truth-fix paths (net +5**; 0 REMOVED) · unit suite
        3F/435P of 438 (baseline; type-only changes, no runtime impact)
        · showcase build EXIT 0 · repo-wide lint 0E/818W (804 + 14
        carry-overs: Dock.ts 6 + SpeedDial.ts 8 jsdoc/check-param-names
        slot-scope verbatim JSDoc — established class, 1.18–1.20/1.25/
        1.26 precedent).
- [x] Batch 1.28 — retroactive truth-fixes (no new derivation): the
      7 gaps the 1.27 repo-wide audit found in ALREADY-migrated
      components, runtime explicit `default: null` vs published missing
      null → append ` | null` (Slider/TieredMenu form), JSDoc verbatim,
      no @defaultValue added; SFCs untouched.
      - Inplace displayProps (`HTMLAttributes`); TabMenu model
        (`MenuItem[]`) + ariaLabel/ariaLabelledby (`string`) — the
        batch-1.8 misses; Terminal welcomeMessage/prompt (`string`) +
        Toolbar ariaLabelledby (`string`) — the batch-1.26 pure-
        derivation audits skipped the truth-fix category.
      - All 7 runtime facts manually re-verified (explicit `default:
        null` in the SFC defineProps object form — not `type: null`
        shorthands, not factory defaults).
      - Audit completeness re-confirmed: every SFC-less `.ts` dir
        (6 directive dirs + type-only modules) legitimately has no
        runtime defineProps to compare; every migrated component dir
        has its `<Name>Props` interface — the 7-gap list is
        exhaustive for the truth-fix category.
      - Emit-parity spot-check of the 1.26 components (whose audits
        skipped categories): complete — Row/Fluid/Toolbar/Terminal/
        DynamicDialog none=empty; DeferredContent load=load; Inplace
        3=3 (open/close/update:active).
      - d.ts diff (generated vs hand-written): EXACTLY the 7 truth-fix
        nulls, nothing else (verified line-category census).
      - Gates: diatonicvue typecheck EXIT 0 · library build EXIT 0 (ALL 4
        dist index.d.ts byte-identical to src) · apidoc build EXIT 0 ·
        apidoc parity (semantic): **475 paths = 468 + exactly the 7
        intended truth-fix paths (net +7**; 0 REMOVED; the
        TabMenuEmitsOptions.methods[update:activeIndex] ADDED line is
        the pre-existing 1.8 path, present in the 1.27 run) · unit
        suite 3F/435P of 438 (baseline; type-only changes, no runtime
        impact) · showcase build EXIT 0 · repo-wide lint 0E/818W —
        ZERO delta vs 1.27 (type-only edits to existing .ts, no new
        JSDoc → no new carry-overs).
- [x] Batch 1.29 — Editor + Chart: types into source → regenerate →
      gates → apidoc parity → flag list.
      - Scope: 2 dirs audited -> 2 types modules (Editor.ts, Chart.ts),
        pure derivations (.d.ts minus wrapper minus DefineComponent,
        `export declare type` → `export type`); SFCs untouched. Chart
        is a hasMethods case (ChartMethods defined BEFORE the wrapper,
        survives derivation; generator detected it -> 4th type arg
        `DefineComponent<ChartProps, ChartSlots, ChartEmits, ChartMethods>`
        re-emitted; VirtualScroller pending precedent).
      - **1 truth-fix** (Chart canvasProps — the ONLY explicit runtime
        `default: null` across both dirs: `{type: null, default: null}`,
        spread into the canvas v-bind; published `CanvasHTMLAttributes |
        undefined` missing null -> append ` | null`). Editor has NO
        truth-fixes: editorStyle/modules are `type: null` shorthands
        (not null defaults); baseEditableHolderProps all `default:
        undefined`; baseComponentProps all `default: undefined`.
      - **1 prop addition** (Editor `disabled?: boolean | undefined`) —
        baseEditableHolderProps spread includes `disabled: {type:
        Boolean, default: false}` but published EditorProps omitted it
        while ALL other migrated baseEditableHolder siblings publish it
        (AutoComplete/InputNumber/Checkbox/... 20+); PickList/OrderList
        precedent (runtime Boolean default-false + published gap -> add
        with sibling JSDoc verbatim + `@defaultValue false`); inserted
        after `invalid` mirroring AutoComplete's adjacency (base order
        invalid -> disabled). Editor props parity now 15 = 15 (4 base +
        6 editableHolder + 5 own).
      - Audits: Editor emits 5 = 5 (update:modelValue/value-change/
        text-change/selection-change/load; payloads match the runtime
        emit objects field-for-field); Chart emits 2 = 2 (select/loaded)
        + props 11 = 11 (4 base + 7 own; Chart does NOT spread
        baseEditableHolderProps so no disabled/formControl there).
      - `any` census — ALL KEPT (1.26/1.27 pure-derivation mode;
        eradication deferred to the follow-up campaign): Editor PT
        instance/attrs/parent + `[key: string]: any` + DesignToken<any>;
        defaultValue/formats/editorStyle/modules shorthands (extension
        points; formats `type: Array` has no element-type evidence);
        formControl `Record<string, any>` (shared base — identical form
        across 9 siblings, verified); Quill emit payloads textValue x2 /
        delta / range / oldRange / instance x3 (quill ships NO .d.ts —
        untypeable without inventing a shim; textValue is `string` at
        runtime, `quill.getText().trim()` — recorded as the clearest
        eradication candidate). Chart PT boilerplate + ChartSelectEvent
        element (`HTMLElement | any`, tsc does NOT normalize — preserved
        verbatim) / dataset + plugins + loaded + getChart +
        generateLegend (chart.js HAS .d.ts — element/dataset are
        ActiveElement[s], plugins Plugin[], loaded/getChart Chart — but
        tightening to external-library types is an architectural
        decision deferred to eradication; recorded).
      - d.ts diff (generated vs hand-written): Chart = canvasProps null
        + declare-type x2 + `ChartSlots {}` -> multi-line (cosmetic) +
        blank-lines; Editor = disabled addition + declare-type x2 +
        blank-lines. No other surface change; wrappers unchanged.
      - **Retroactive `disabled` prop-addition audit** (side-finding
        while fixing Editor): baseEditableHolderProps users whose
        published Props omit `disabled` — CheckboxGroup, InputText,
        RadioButtonGroup CONFIRMED real gaps (all verified to spread the
        base); TextArea VERIFIED false-positive (references
        baseEditableHolderProps but does NOT spread it). Out of 1.29
        scope (separate components, already migrated) -> Follow-ups.
      - Gates: diatonicvue typecheck EXIT 0 · library build EXIT 0 (BOTH
        dist index.d.ts byte-identical to src; re-run after the
        disabled addition) · apidoc build EXIT 0 · apidoc parity
        (semantic): **477 paths = 475 + exactly the 2 intended paths
        (net +2**: Chart canvasProps `| null` + Editor
        `props[disabled]: ADDED`; 0 REMOVED — the ChartSlots/declare-type
        cosmetics produced no apidoc paths) · unit suite 3F/435P of 438
        (baseline; type-only changes, no runtime impact) · showcase
        build EXIT 0 · repo-wide lint 0E/818W — ZERO delta vs 1.28 (all
        @param tags match their signatures; Editor's toolbar slot has no
        slot-scope params -> no carry-overs).
- [x] Batch 1.30 — VirtualScroller: the LAST component shadow (537-line
      d.ts, largest of the campaign) -> types module -> regenerate ->
      gates -> apidoc parity -> flag list.
      - Scope: pure derivation (.d.ts minus wrapper minus DefineComponent,
        2 `export declare type` -> `export type`; leftover-declare 0);
        SFC untouched. hasMethods case (VirtualScrollerMethods defined
        BEFORE the wrapper, survives derivation; generator detected ->
        4th type arg re-emitted; same path as Chart 1.29). Wrapper JSDoc
        re-emitted byte-identical to hand-written (header-derived).
      - **2 truth-fixes** (explicit runtime `default: null`, 1.28
        precedent): `id` (`{type: String, default: null}`; published
        `string | undefined` -> `string | undefined | null`) and
        `numToleratedItems` (`{type: Number, default: null}`; published
        `number | undefined` -> `number | undefined | null`; existing
        `@defaultValue half the number...` JSDoc kept verbatim, no new
        tag). `items` ALREADY had `| null` (published `any[] | any[][] |
        undefined | null` = runtime `default: null` + official docs'
        `null | any[] | any[][]`) — no change.
      - **`columns` runtime prop NOT published — gap KEPT, flagged** (NOT
        an addition): runtime `{type: Array, default: null}` (present in
        the original BaseVirtualScroller since the monorepo conversion,
        git-verified) BUT the official upstream API docs' props table
        OMITS columns (verified via diatonicvue.dev LLM markdown — the
        published surface = the official surface discipline; contrast
        PickList/OrderList/Editor `disabled` additions, which upstream
        documents). No JSDoc source exists to mirror verbatim; a
        from-scratch description + type (`any[]`? `number[]`?) would be
        invented -> Follow-ups pending approval.
      - Parity audits: emits 4 = 4 (`update:numToleratedItems`/scroll/
        `scroll-index-change`/`lazy-load` — payload shapes match the
        runtime emit call sites field-for-field; `scroll` = native
        Event, the two custom events = ScrollIndexChangeEvent/LazyEvent).
        Props: published 27 = runtime 27 − columns + onLazyLoad
        (callback-prop convention for the lazy-load emit). Methods:
        published VirtualScrollerMethods = 4 (scrollTo/scrollToIndex/
        scrollInView/getRenderedRange); the extra exposed-channel members
        (getOptions/getLoaderOptions/contentRef — SFC comment:
        slot-prop-reachable, FileUpload precedent) stay OUT of the
        published type by design. `tabindex` published `number | string`
        vs runtime Number-only — published-looser KEPT (Dock precedent).
      - `any` census — 21 sites, ALL KEPT (1.26-1.29 pure-derivation
        mode; eradication deferred): PT boilerplate x5 (instance/attrs/
        parent + ItemOptions/PassThroughAttributes `[key: string]: any`
        extension points) + State internals x3 (loaderArr any[],
        spacerStyle/contentStyle any) + Props extension points x4
        (style/class any, items `any[] | any[][]`, dt DesignToken<any>)
        + slot-scope x9 (items, contentRef `el`, getLoaderOptions `ext`,
        itemSize, rows, columns, spacerStyle, contentStyle, item).
      - d.ts diff (generated vs hand-written): 10+/22- (537 -> 525
        lines) = 2 truth-fixes + 2 declare-type + 3 empty-interface
        `{}` -> multi-line cosmetic (ChartSlots 1.29 pattern) + blank-line
        normalization. No other surface change.
      - 12 cross-component importers (DataTable/Select/Listbox/MultiSelect/
        AutoComplete/Column/Config .ts+.d.ts + root index barrel) import
        5 stable named types (Props/PassThroughOptions/PassThroughOptionType/
        ItemOptions/LoaderOptions) — all 16 named exports preserved by the
        derivation; typecheck + build verify resolution end-to-end.
      - Retroactive finding (NOT fixed — outside approved categories):
        published `VirtualScrollerState.d_loading: number` vs runtime
        `ref<boolean>(props.loading)` (the published JSDoc itself says
        "Current loading state as a boolean") — a genuine published type
        mismatch, but State-surface correction is not a null-truth-fix or
        evidenced prop-addition -> Follow-ups.
      - Gates: diatonicvue typecheck EXIT 0 · library build EXIT 0 (dist
        index.d.ts byte-identical to src) · apidoc build EXIT 0 · apidoc
        parity (semantic): **479 paths = 477 + exactly the 2 intended
        paths** (`props[id].type` + `props[numToleratedItems].type` gain
        `| null`; 0 REMOVED — declare-type/empty-interface cosmetics
        apidoc-invisible) · unit suite 3F/435P of 438 (exact baseline;
        type-only changes) · showcase build EXIT 0 · repo-wide lint
        **0E/836W = 818 + 18 carry-overs** — all `jsdoc/check-param-names`
        in VirtualScroller.ts (content slot scope x14, item x2, loader x1,
        loadingicon x1; rule disabled for `**/*.d.ts` but active for `.ts`
        — the hand-written d.ts carried the identical JSDoc silently).
        Verbatim JSDoc KEPT per the 1.18-1.27 carry-over precedent:
        adding the `scope.*` @param tags would flow into the regenerated
        d.ts -> unintended apidoc paths. **New lint baseline: 0E/836W.**
- [x] Batch 1.31 — Styles phase kickoff: Option B decision + Button probe +
        generator/rollup/eslint infra.
        - **Decision (Option B — keep the pair, generate)**: the plan's
          styles premise disproven — ZERO runtime `.js` files contain enums
          (phantom type-only `enum <X>Classes` in the d.ts only; 0 consumers
          import `*Classes`). Option A (`.js` → `.ts` with runtime enum)
          would emit enums into the bundle = runtime change. Option B:
          type-only `.ts` companion beside the runtime `.js`; d.ts generated
          from it; `.js` untouched. Plan section updated.
        - Infra: `findTypesModules()` scans `src/<dir>/style/*.ts` (dir =
          `<component>/style`; CLI `node generate-dts.mjs button/style`);
          style modules = pure-types mode (no wrapper). rollup `addStyle`
          skips a `.ts` whose stem has a `.js` — one runtime per stem
          (alphabetical emit would otherwise let the type-only `.ts`
          overwrite `dist/<dir>/style/index.mjs`). prebuild `(.js)$`
          scanner: NO change (verified). eslint: `no-unused-vars` off for
          `packages/*/src/**/style/*.ts` (same rationale as the d.ts block —
          enum members are the public style API the base rule can't see);
          ButtonStyle.ts 4 warnings before, 0 after.
        - Button probe: ButtonStyle.ts = verbatim d.ts derivation (no
          transform — `export enum` valid in both). Generated d.ts diff vs
          hand-written: `export enum` → `export declare enum` (tsc std
          emit; matches upstream's published shape) + empty interface `{}`
          → multi-line (tsc cosmetic). Semantics identical.
        - Resolution mechanics re-verified: `diatonicvue/button/style` → TS
          resolves the style-dir package.json `types` → d.ts (the `.ts`
          companion is program-member only; same-stem coexistence proven in
          the component batches); rollup alias customResolver prefers `.js`;
          dist runtime byte-identical (index.mjs/map/package.json vs
          pre-change snapshot); dist style index.d.ts = generated d.ts
          (copyDependencies copies `d.ts` only — `.ts` never reaches dist).
        - apidoc: style `.ts` excluded via `**/[A-Z]*[!d].ts`; style d.ts
          were never indexed (baseline has no style keys) — parity **479 =
          479, 0 new paths** (the `*Style` prop-path matches in the diff are
          pre-existing truth-fixes: inputStyle/panelStyle/etc.).
        - Gates: diatonicvue typecheck EXIT 0 · build EXIT 0 (dist byte-
          identical) · parity 479 = 479 (0 new) · unit 3F/435P · showcase
          build EXIT 0 · lint **0E/836W** (baseline held; ButtonStyle.ts
          clean after the eslint block).
        - Next: remaining 122 style modules in clusters (derive = plain
          copy → generate → diff review → gates → commit).
- [x] Batch 1.32 — Styles cluster 1/4: 30 modules (accordion → datepicker).
        - Pre-batch audit (all 122 remaining): shape fully uniform — 699
          string-literal enum members, 11 EMPTY enums (accordiontab,
          animateonscroll, column, columngroup, deferredcontent,
          dynamicdialog, focustrap, keyfilter, portal, row, styleclass),
          zero default exports, uniform `import type { BaseStyle }` +
          `@module` header + `[Live Demo]`. Enum/interface names
          self-consistent with filenames (`<X>Style.d.ts` → `<X>Classes`
          + `<X>Style`).
        - Cluster 1.32 = accordion, accordioncontent, accordionheader,
          accordionpanel, accordiontab, animateonscroll, autocomplete,
          avatar, avatargroup, badge, badgedirective, blockui, breadcrumb,
          buttongroup, card, carousel, cascadeselect, chart, checkbox,
          checkboxgroup, chip, colorpicker, column, columngroup,
          confirmdialog, confirmpopup, contextmenu, datatable, dataview,
          datepicker — includes 4 empty-enum probes (AccordionTab,
          AnimateOnScroll, Column, ColumnGroup).
        - Derivation = verbatim copy; generated d.ts drift = 3 cosmetics
          only: `export enum` → `export declare enum`; empty enum `{}` →
          multi-line (`export declare enum X {\n}` — valid, consistent
          with Button 1.31); interface `{}` → multi-line + blank-line
          removal (tsc emit normalization). 94+/90- across 30 files;
          zero semantic/member/JSDoc change.
        - dist: md5 sweep of all 1219 dist files pre/post rebuild —
          EXACTLY 30 style `index.d.ts` changed, 0 runtime files.
        - Gates: typecheck 0 · build 0 · parity 479 = 479 (0 new paths) ·
          unit 3F/435P · showcase 0 · lint 0E/836W (0 style `.ts`
          findings — 1.31 eslint block holds).
- [x] Batch 1.33 — Styles cluster 2/4: 30 modules (deferredcontent →
        listbox).
        - Derivation verbatim; drift = same 3 tsc cosmetics as 1.32
          (94+/90-, 30 files); 0 enum-member-line changes (semantic
          identity checked line-wise). Empty enums probed: deferredcontent,
          dynamicdialog, focustrap, keyfilter (7 of 11 campaign-wide now
          migrated; portal/row/styleclass remain).
        - dist: md5 sweep — exactly 30 style `index.d.ts` changed, 0
          runtime files.
        - Gates: typecheck 0 · build 0 · parity 479 = 479 (0 new) ·
          unit 3F/435P · showcase 0 · lint 0E/836W.
- [x] Batch 1.34 — Styles cluster 3/4: 31 modules (megamenu → splitbutton).
        - Derivation verbatim; drift = same 3 tsc cosmetics (95+/93-, 31
          files); 0 enum-member-line changes. Empty enums: portal, row —
          PortalStyle migrates cleanly despite the Portal COMPONENT
          exclusion (the exclusion was the component d.ts's missing
          @module header / apidoc non-indexing; PortalStyle.d.ts has the
          full header + Live Demo, audit-verified). 9 of 11 empty enums
          migrated; styleclass remains.
        - dist: md5 sweep — exactly 31 style `index.d.ts` changed (62),
          0 runtime files.
        - Gates: typecheck 0 · build 0 · parity 479 = 479 (0 new) ·
          unit 3F/435P · showcase 0 · lint 0E/836W.
- [x] Batch 1.35 — Styles cluster 4/4: 31 modules (splitter →
        virtualscroller). **diatonicvue styles COMPLETE: 123/123** (1.31
        Button probe + 1.32–1.35 = 1 + 30 + 30 + 31 + 31).
        - Derivation verbatim; drift = same 3 tsc cosmetics (94+/93-, 31
          files); 0 enum-member-line changes. styleclass = the LAST empty
        enum — all 11 campaign-wide empty enums migrated.
        - dist: md5 sweep — exactly 31 style `index.d.ts` changed (62),
          0 runtime files.
        - Gates: typecheck 0 · build 0 · parity 479 = 479 (0 new) ·
          unit 3F/435P · showcase 0 · lint 0E/836W.
        - Remaining Phase 1: `passthrough/index.d.ts` (last JS-module
          d.ts; the 4 trivial composable dirs + Portal component stay
          excluded per 1.x decisions). Then Phase 2 (icons/forms/core).
- [x] Batch 1.36 — passthrough/index.d.ts: the LAST Phase 1 JS-module
        d.ts. **Phase 1 COMPLETE** (137 component shadows + 123 styles +
        passthrough).
        - Derivation: `export declare type` -> `export type` (campaign
          convention); `export declare function usePassThrough` kept as-is
          (ambient form — the only valid one in a `.ts`); interface
          verbatim. Generated d.ts diff: declare-type removal + blank-line
          normalization — zero surface change.
        - Runtime untouched: index.js has no in-src runtime importer of
          usePassThrough; rollup addPassThrough hardcodes index.js; the
          alias resolver finds no 'passthrough' basename -> package.json
          main. Component types import via `diatonicvue/passthrough` ->
          style-dir mechanics (package.json `types` -> d.ts).
        - apidoc: index.ts is LOWERCASE -> not covered by
          `**/[A-Z]*[!d].ts` -> targeted exclusion `**/passthrough/index.ts`
          added to build-apidoc.mjs (first lowercase `.ts` in the typedoc
          tree). passthrough key intact (usePassThrough + PassThroughOptions
          + PassThroughMergePropsType); declare-type removal apidoc-invisible
          (VirtualScroller precedent) — parity 479 = 479.
        - Lint: style/eol-last error on the derived `.ts` (missing trailing
          newline) -> eslint --fix; 0E/836W.
        - Gates: typecheck 0 · build 0 (dist diff EXACTLY 1:
          passthrough/index.d.ts; 0 runtime) · parity 479 = 479 · unit
          3F/435P · showcase 0 · lint 0E/836W.
        - Excluded per decision (unchanged): 4 trivial composable dirs
          (Nuxt .nuxt/imports.d.ts eviction) + Portal component d.ts
          (no @module header, not apidoc-indexed).
- [x] Per batch (≈137 component shadows + 123 styles): types into source →
      public-`any` tightening → regenerate → gates → apidoc parity → flag
      list. Findings appended per batch. **COMPLETE — batches 1.1–1.36**
      (137 component shadows + 123 style d.ts + passthrough); public-`any`
      ratcheted only (zero tightening since 1.26 — pure derivation +
      truth-fixes; eradication deferred to a follow-up campaign); full flag
      list below, closed at Phase 3.
- [x] InputNumber validator special case resolved + flagged (runtime-only
      `validator()` on the roundingMode prop is not part of published
      types and stays runtime-only; resolved by the 1.2 SFC macro-skip
      precedent — check-off missed in the 1.11 commit, landed with 1.12).
- [x] ≈21 JS-module d.ts (composables/services/passthrough) treated —
      **resolved**: services/utils cluster = 7 sibling types modules (batch
      1.25); passthrough = batch 1.36 (the last Phase 1 JS-module d.ts); the
      4 trivial use*-composable dirs EXCLUDED (1.25 root cause — a `.ts`
      shadow evicts the `.d.ts` from the typedoc program via the `.nuxt/
      imports.d.ts` `.js`-specifier substitution, and they carry zero type
      surface to retire); Portal EXCLUDED (no `@module` header, not
      apidoc-indexed).

## Phase 2: icons · forms · core

- [x] icons (48 + baseicon): same pattern — **batches 2.2/2.3** (49 safe
      dirs enumerated in `generate:dts`; usebaseicon keeps its hand-written
      d.ts mirror — RUNTIME_TS_PACKAGES guard; a no-args regen would rewrite
      a load-bearing runtime shape).
- [x] forms (11 incl. 5 resolvers; zod stays gate-excluded): components,
      styles, pure-type modules → `.ts` — **batch 2.4** (zod resolver stays
      hand-written, tsconfig-excluded).
- [x] core: 10 `.js`→`.ts` (d.ts as spec) · 3 type-only → `.ts` ·
      `index.d.ts` → `index.ts` · ~~delete 3 dead `.ts` shadow d.ts~~ (2.1
      decision: NOT deleted — load-bearing shapes / RUNTIME_TS_PACKAGES
      guard) · dist declarations from `tsc` emit — **batch 2.5** (14 of 17
      d.ts retired; the 3 usebase* mirrors kept hand-written).

## Phase 3: enforce + record

- [x] T3.1 drift check (`generate && git diff --exit-code`) wired into
      `build:check` (placement per plan decision 5) — `scripts/check-dts-
      drift.mjs` (4 packages: core/forms/icons/diatonicvue, 14 declarations,
      zero diff), placed between `typecheck` and `security:check`.
- [x] T3.2 `any` ratchet script (per-package baselines; fails on increase) —
      `scripts/check-any-ratchet.mjs` + `scripts/any-ratchet.json` (diatonicvue
      4955 · core 439 · icons 5 · forms 142); fails on any increase, never
      on a decrease (ratchet-down allowed).
- [x] T3.3 full verification: `build:check` **GREEN** (lint 0E/866W ·
      typecheck all 11 packages · dts:drift 0 · any:ratchet at baseline ·
      audit exit 0) · `build:packages` exit 0 + dist md5 parity (core 64 /
      diatonicvue 1214 byte-exact; forms = the intended `dist/package.json`
      exports fix only; icons src untouched, stale-snapshot artifact) ·
      apidoc diff **479 paths / 133 keys / 0 REMOVED / 0 LOST** (436 `| null`
      widenings + 43 truth-additions) · suite 3F/435P (baseline) · lint
      0E/866W.
- [x] T3.4 final record; flag list closed + handed to the follow-up campaign
      (any-eradication, dead usebase* shadows, virtualscroller `columns`
      gap, mcp styles restoration) — see the Phase 3 record + Follow-ups.

## Public-API flag list (decision 2/3)

| Component | Change | Reason | Status |
|---|---|---|---|
| Badge | `value: string \| number` → `string \| number \| null` | runtime default is `null`; published type was lying | apidoc-verified (sole diff path); **approved 2026-12-14** |
| DataTable | 27 props gain `\| null`: dataKey, rowsPerPageOptions, sortField, sortOrder, multiSortMeta, filters, filterDisplay, globalFilterFields, selection, selectionMode, contextMenuSelection, exportFunction, rowGroupMode, groupRowsBy, expandedRowGroups, stateKey, editMode, editingRows, rowClass, rowStyle, scrollHeight, virtualScrollerOptions, size, tableStyle, tableClass, tableProps, filterInputProps | runtime `default: null` on each; published type was lying (Badge precedent, plan-approved truth-fix category) | apidoc-verified (27 diff paths); pending checkpoint |
| DataTable | emit `update:totalRecords` added to `DataTableEmits` (38→39) | runtime emits it (`watch(totalRecordsLength, …)`); published types were missing it | apidoc-verified (1 diff path); pending checkpoint |
| Menu cluster (menu/tieredmenu/megamenu/contextmenu/panelmenu) | 14 props gain `\| null`: model ×5, ariaLabel ×4, ariaLabelledby ×4, PanelMenu expandedKeys ×1 | runtime `default: null` on each; published type was lying (Badge/DataTable precedent, plan-approved truth-fix category) | apidoc-verified (14 diff paths); pending checkpoint |
| PanelMenu | emit `update:expandedKeys` payload `(value: any)` → `(value: PanelMenuExpandedKeys)` | plan decision-4 `any` ratchet — payload type was permissive/lying | apidoc-verified (1 diff path); pending checkpoint |
| TieredMenu | header doc `[Live Demo]` URL `/menu/` → `/tieredmenu/` | hand-written JSDoc copy-paste bug; docs truth-fix | apidoc-verified (1 diff path `.tieredmenu.description`); pending checkpoint |
| Tree | 12 props gain `\| null`: value, expandedKeys, selectionKeys, selectionMode, filterPlaceholder, scrollHeight, draggableNodes, droppableNodes, draggableScope, droppableScope, ariaLabelledby, ariaLabel | runtime `default: null` on each; published type was lying (Badge/DataTable/menu-cluster precedent, plan-approved truth-fix category) | apidoc-verified (12 diff paths); pending checkpoint |
| TreeTable | 12 props gain `\| null`: value, expandedKeys, selectionKeys, selectionMode, rowsPerPageOptions, sortField, sortOrder, filters, scrollHeight, size, tableStyle, tableClass | runtime `default: null` on each; published type was lying (same precedent); sortField's duplicated `\| undefined` collapsed in the same edit (zero apidoc impact) | apidoc-verified (12 diff paths); pending checkpoint |
| TreeTable | prop `contextMenuSelection` `any \| any[] \| undefined` → `TreeNode \| TreeNode[] \| undefined \| null` | plan decision-4 `any` ratchet — holds row instances (runtime emits `event.node`); DataTable precedent types the prop with row types; runtime `default: null` → `\| null` | apidoc-verified (1 diff path); pending checkpoint |
| TreeTable | prop `tableProps` `any \| undefined` → `TableHTMLAttributes \| undefined \| null` | plan decision-4 `any` ratchet — v-bound to `<table>`; DataTable precedent; runtime `default: null` → `\| null` | apidoc-verified (1 diff path); pending checkpoint |
| Button | 9 props gain `\| null`: label, icon, iconClass, badge, badgeClass, severity, size, variant, fluid | runtime `default: null` on each; published type was lying (Badge/DataTable/menu-cluster/tree precedent, plan-approved truth-fix category) | apidoc-verified (9 diff paths); pending checkpoint |
| SplitButton | 8 props gain `\| null`: label, icon, model, fluid, buttonProps, menuButtonProps, severity, size | runtime `default: null` on each (same precedent); class/style `any` skipped — `any \| null` collapses to `any` (no-op) | apidoc-verified (8 diff paths); pending checkpoint |
| ToggleButton | 3 props gain `\| null`: ariaLabelledby, size, fluid | runtime `default: null` on each (same precedent) | apidoc-verified (3 diff paths); pending checkpoint |
| ToggleButton | prop `tabindex` `string \| undefined` → `number \| string \| undefined \| null` | **first type-correction** — runtime `type: Number, default: null`; repo convention `number \| string \| undefined` ×19 (only 3 files publish bare `string`: ToggleButton, ColorPicker, TreeSelect); native tabindex semantics; safe widening | apidoc-verified (1 diff path); pending checkpoint |
| ToggleButton | new prop `ariaLabel?: string \| undefined \| null` added to published type | **first prop addition** — runtime prop (`type: String, default: null`, bound `:aria-label="ariaLabel"`) missing from the published type | apidoc-verified (1 ADDED path); pending checkpoint |
| Dialog | 5 props gain `\| null`: header, footer, modal, contentProps, breakpoints | runtime `default: null` on each (Badge/DataTable/menu/tree/button precedent, plan-approved truth-fix category) | apidoc-verified (5 diff paths); pending checkpoint |
| Drawer | prop `header` gains `\| null` | runtime `default: null` (same precedent) | apidoc-verified (1 diff path); pending checkpoint |
| Popover | prop `breakpoints` gains `\| null` | runtime `default: null` (same precedent) | apidoc-verified (1 diff path); pending checkpoint |
| ConfirmDialog | prop `breakpoints` gains `\| null` | runtime `default: null` (same precedent) | apidoc-verified (1 diff path); pending checkpoint |
| Toast | 3 props gain `\| null`: group, breakpoints, closeButtonProps | runtime `default: null` on each (same precedent) | apidoc-verified (3 diff paths); pending checkpoint |
| Drawer, Popover | wrapper JSDoc normalized to module header: descriptions become the header's full text, Live Demo URL loses `www.` | **doc-only** — hand-written wrappers were self-inconsistent with their own headers; generator takes header as single source of truth; new description is a text superset; module-level apidoc description (from header) unchanged | apidoc-verified (2 description paths); pending checkpoint |
| TabView | 2 props gain `\| null`: prevButtonProps, nextButtonProps | runtime `default: null` on each (Button/overlay precedent, plan-approved truth-fix category) | apidoc-verified (2 diff paths); pending checkpoint |
| TabMenu | new emit `'update:activeIndex': (index: number) => void` added to published EmitsOptions | **first emit addition** — runtime `defineEmits(['update:activeIndex', 'tab-change'])` + real `emit('update:activeIndex', …)` (v-model pair with published `activeIndex` prop) missing from the published type; TabView canonical signature/JSDoc | apidoc-verified (1 ADDED path); pending checkpoint |
| TabPanels | wrapper Live Demo URL normalized `tabs/` → `tabview/` (header value) | **doc-only** — hand-written wrapper self-inconsistent with its header; header is the baseline apidoc source (kept); description texts identical → zero apidoc impact | generator-normalized; pending checkpoint |
| Steps | prop `model` gains `\| null` | runtime `default: null` (Button/overlay/tabs precedent, plan-approved truth-fix category) | apidoc-verified (1 diff path); pending checkpoint |
| Steps | new emits `'update:activeStep': (step: number) => void` + `'step-change': (event: StepsChangeEvent) => void` added to published EmitsOptions | **second emit addition** — runtime `defineEmits(['update:activeStep', 'step-change'])` with real emit calls; published EmitsOptions was empty `{}`; runtime order preserved | apidoc-verified (2 ADDED paths); pending checkpoint |
| Steps | new interface `StepsChangeEvent { originalEvent: Event; index: number }` | **first new event type** — required to declare `step-change` per repo convention; payload verified identical to the runtime emit object; TabMenuChangeEvent pattern + JSDoc | apidoc-verified (2 ADDED paths: interfaces + tokens); pending checkpoint |
| Stepper | prop `value` JSDoc `@defaultValue null` removed | **metadata correction** — runtime `default: undefined` contradicted the tag; published type `string \| number \| undefined` already correct; apidoc default field "null" → "" | apidoc-verified (1 diff path); pending checkpoint |
| Avatar, Chip, Skeleton, Knob, Divider, ProgressBar, MeterGroup | 15 props gain `\| null` (Avatar: label, icon, image, ariaLabelledby, ariaLabel; Chip: label, icon, image; Skeleton: size, borderRadius; Knob: ariaLabelledby, ariaLabel; Divider: align; ProgressBar: value; MeterGroup: value) | runtime `default: null` on each (Button/overlay/tabs/steps precedent, plan-approved truth-fix category) | apidoc-verified (15 diff paths); pending checkpoint |
| Knob | wrapper description normalized to header text | **doc-only** — hand-written wrapper carried a Tabs copy-paste error; header is the baseline apidoc source (kept) | apidoc-verified (1 description path); pending checkpoint |
| ProgressBar | wrapper description markdown repaired (missing opening `_` emphasis marker) | **doc-only repair** — broken markdown had poisoned the baseline `.components.default.description` apidoc field (Live Demo link + logo image instead of the description); now the correct text | apidoc-verified (1 description path); pending checkpoint |
| Avatar, Divider, MeterGroup | wrapper Live Demo URLs normalized to header value (generator template: header verbatim + trailing slash) | **doc-only** — zero apidoc impact (URLs not surfaced); Chip/Tag/ProgressBar/ProgressSpinner/Knob wrappers already template-shaped | generator-normalized; pending checkpoint |
| InputNumber, InputMask, InputOtp, InputIcon | new props added to published types: InputNumber `required?: boolean \| undefined`; InputMask `formControl?: Record<string, any> \| undefined`; InputOtp `fluid?: boolean \| undefined \| null`; InputIcon `class?: any` | **prop additions** (ToggleButton ariaLabel 1.6 precedent) — runtime props missing from published types; required bound to native input, fluid/class from base spreads / any-type mirror | apidoc-verified (4 ADDED paths); pending checkpoint |
| InputChips | new emits `'focus': (event: Event) => void` + `'blur': (event: Event) => void` added to published EmitsOptions | **third emit addition** — runtime defineEmits + real emit calls; published EmitsOptions had only 3; Checkbox canonical JSDoc/signature | apidoc-verified (2 ADDED paths); pending checkpoint |
| InputChips | header description fixed: "groups a collection of contents in tabs." → "is used to enter multiple values on an input field." | **metadata correction** — Tabs copy-paste error in the header; the wrapper text was correct; module apidoc description now correct | apidoc-verified (1 description path); pending checkpoint |
| InputIcon, IconField | wrapper descriptions normalized to header text (were InputGroup/Select copy-paste errors) | **doc-only** — headers correct, wrappers wrong; generator aligns to header | apidoc-verified (2 description paths); pending checkpoint |
| InputNumber, InputMask, InputOtp, Textarea, InputChips | 35 props gain `\| null` (28 explicit runtime `default: null` + 7 spread-inherited baseInputProps size/fluid `default: null`) | runtime default null (Button/overlay/tabs/steps/display precedent, plan-approved truth-fix category); InputChips separator skipped (`any \| null` no-op) | apidoc-verified (35 diff paths); pending checkpoint |
| InputIcon, FloatLabel, IftaLabel | wrapper Live Demo URLs corrected from inputtext/ to their header pages (inputgroup/floatlabel/iftalabel) | **doc-only** — hand-written wrappers pointed at the wrong page; header is source of truth | generator-normalized; pending checkpoint |
| Checkbox, RadioButton, ToggleSwitch, Slider, SelectButton, Password | 48 props gain `\| null` (44 explicit runtime `default: null` + 4 spread-inherited baseInputProps size/fluid `default: null`) | runtime default null (Button/overlay/tabs/steps/display/input precedent, plan-approved truth-fix category) | apidoc-verified (48 diff paths); pending checkpoint |
| Checkbox, RadioButton, Password | new props added to published types: Checkbox `fluid?: boolean \| undefined \| null`, RadioButton `fluid?: boolean \| undefined \| null`, Password `hideIcon?: string \| undefined` + `showIcon?: string \| undefined` | **prop additions** (1.6/1.11 precedent) — fluid from baseInputProps spreads (neither published it); hideIcon/showIcon are declared-but-unused legacy props (upstream rename leftovers superseded by maskIcon/unmaskIcon) still part of the runtime props contract | apidoc-verified (4 ADDED paths); pending checkpoint |
| Password | new emits `'focus'`/`'blur'` (`(event: Event) => void`) + `'invalid': (event: any) => void` added to published EmitsOptions | **fourth emit addition** — runtime defineEmits declares 6, published had 3; focus/blur triggers live (InputText attrs fallthrough to native input); invalid trigger currently dead upstream (`@invalid` bound on InputText which never emits it) but declared + real emit site | apidoc-verified (3 ADDED paths); pending checkpoint |
| SelectButton | published `focus`/`blur` emits KEPT despite no runtime emit site | **no-narrow rule** — attrs fallthrough covers them; campaign only adds truth, never narrows | no apidoc change (baseline parity); recorded decision |
| Password | Props extends clause widened: `Omit<InputHTMLAttributes, 'size'>` → `Omit<InputHTMLAttributes, 'size' \| 'autofocus' \| 'placeholder' \| 'ariaLabelledby' \| 'ariaLabel'>` | **semantically neutral** — all four re-declared by PasswordProps itself; widening lets the null truth-fixes compile (TS2430 otherwise); effective surface unchanged | apidoc-verified (1 extendedTypes metadata path); pending checkpoint |
| Checkbox | wrapper description normalized to header text (was Accordion copy-paste "groups a collection of contents in tabs.") | **doc-only** — header correct, wrapper wrong; generator aligns to header | apidoc-verified (1 description path); pending checkpoint |
| ToggleSwitch | upstream tab character removed from inputId JSDoc | **doc-only** — typedoc already stripped it (baseline apidoc has no tab); also removes 1 pre-existing style/no-tabs warning | zero apidoc impact; recorded |
| Select, MultiSelect, CascadeSelect, TreeSelect | 72 props gain `\| null` (64 explicit runtime `default: null` + 8 spread-inherited baseInputProps size/fluid `default: null`) | runtime default null (established precedent, plan-approved truth-fix category); MultiSelect panel*/overlay* + TreeSelect panelClass skipped (`any \| null` no-op) | apidoc-verified (72 diff paths); pending checkpoint |
| TreeSelect | new prop added to published types: `panelProps?: HTMLAttributes \| undefined \| null` | **prop addition** (1.6/1.11/1.12 precedent) — runtime `{type: null, default: null}` bound to the panel div; mirrors the Password sibling pattern + true `@defaultValue null` metadata; requires HTMLAttributes import | apidoc-verified (1 ADDED path); pending checkpoint |
| TreeSelect | new emits `'focus'`/`'blur'` (`(event: Event) => void`) added to published EmitsOptions | **fifth emit addition** — runtime defineEmits declares 15, published had 13; real emit sites; Checkbox canonical JSDoc | apidoc-verified (2 ADDED paths); pending checkpoint |
| TreeSelect | upstream tab character removed from inputId JSDoc | **doc-only** — typedoc already stripped it (baseline apidoc has no tab); also removes 1 pre-existing style/no-tabs warning | zero apidoc impact; recorded |
| Listbox, PickList, OrderList, ColorPicker | 30 props gain `\| null` (Listbox x10 incl. explicit own `fluid`; PickList x9 dataKey + 8 buttonProps; OrderList x9 incl. modelValue/selection published `any[]`; ColorPicker x2 tabindex + inputId) | runtime default null (established precedent, plan-approved truth-fix category); listStyle x2 + ColorPicker panelClass/overlayClass skipped (`any \| null` no-op / shorthand not-null-default) | apidoc-verified (30 diff paths); pending checkpoint |
| PickList, OrderList | new prop added to published types: `disabled?: boolean \| undefined` | **prop addition** (1.6/1.11/1.12/1.13 precedent) — runtime `{type: Boolean, default: false}`; not published because neither component spreads baseEditableHolderProps (Listbox gets it via spread); Listbox sibling JSDoc verbatim + `@defaultValue false`; inserted after tabindex (runtime adjacency) in both | apidoc-verified (2 ADDED paths); pending checkpoint |
| PickList | new emits `'focus'`/`'blur'` (`(event: Event, listType: string) => void`) added to published EmitsOptions | **sixth emit addition** — runtime defineEmits declares 10, published had 8; two-arg signature faithful to the emit sites (listType 'sourceList'/'targetList' from the template; runtime declares `string` — no narrowing) | apidoc-verified (2 ADDED paths); pending checkpoint |
| OrderList | new emits `'focus'`/`'blur'` (`(event: Event) => void`) added to published EmitsOptions | **sixth emit addition** — runtime defineEmits declares 6, published had 4; Checkbox canonical JSDoc | apidoc-verified (2 ADDED paths); pending checkpoint |
| ColorPicker | header description fixed: "ColorPicker groups a collection of contents in tabs." → "ColorPicker is an input component to select a color." | **metadata correction** — Tabs copy-paste error in the header AND wrapper; official docs page + showcase DocComponent description agree verbatim with the fix | apidoc-verified (2 description paths); pending checkpoint |
| OrderList | header description fixed: "OrderList is used to managed the order of a collection." → "OrderList is used to sort a collection." | **metadata correction** — header diverges from wrapper + showcase + official docs (all carry "sort a collection"); the wrapper text stays identical after the fix | apidoc-verified (1 module description path); pending checkpoint |
| PickList, OrderList | wrapper Live Demo URLs normalized to the header URLs verbatim + trailing slash (www dropped: `https://diatonicvue.org/picklist/`, `https://diatonicvue.org/orderlist/`) | **doc-only** — generator contract (1.11 IftaLabel correction: no www handling); the headers' non-www URLs are an upstream inconsistency shared by ~20 un-migrated headers (faithful lift, not corrected); both URLs resolve | not apidoc-indexed; recorded |
| OrderList | dead `ButtonProps` import dropped from the types module | **cosmetic** — the hand-written d.ts imported it but never used it as a type (JSDoc text only); the generator drops unused imports so the published .d.ts is identical either way; keeps the source lint-clean | zero apidoc impact; recorded |
| Column, ColumnGroup, DataView, Paginator | 17 props gain `\| null` (Column x13 incl. `filterMatchModeOptions` published `ColumnFilterMatchModeOptions[]`; ColumnGroup x1 `type`; DataView x2 rowsPerPageOptions + dataKey; Paginator x1 rowsPerPageOptions; Timeline x0) | runtime default null (established precedent, plan-approved truth-fix category); Column's 12 style/class props published `any` skipped (`any \| null` no-op); DataView `value` already carries null (generic) | apidoc-verified (17 diff paths); pending checkpoint |
| Paginator | new prop added to published types: `unstyled?: boolean` | **prop addition** (1.6/1.11/1.12/1.13/1.14 precedent) — baseComponentProps spread; published gap (Paginator publishes dt/pt/ptOptions but not unstyled; sibling DataView publishes it); DataView sibling JSDoc verbatim + `@defaultValue false`; inserted at the interface tail mirroring DataView's order | apidoc-verified (1 ADDED path); pending checkpoint |
| Column, ColumnGroup, Paginator | wrapper descriptions aligned to the (already-correct) header texts | **doc-only** — generator contract (wrapper aligns to header); headers verified component-specific and correct, kept faithful; module-level descriptions unchanged (they come from the headers) | apidoc-verified (3 description paths); pending checkpoint |
| Paginator, Timeline | wrapper Live Demo URLs normalized to the header URLs verbatim + trailing slash (www dropped: `https://diatonicvue.org/paginator/`, `https://diatonicvue.org/timeline/`) | **doc-only** — generator contract (1.11 IftaLabel correction: no www handling); the headers' non-www URLs are an upstream inconsistency shared by ~20 un-migrated headers (faithful lift, not corrected); both URLs resolve | not apidoc-indexed; recorded |
| Column | post-wrapper `ColumnNode` named export preserved via the new TAIL_EXPORTS mechanism | **mechanism** — the hand-written d.ts places it after the wrapper `declare const` (appended-later drift) with 7 in-file references; the lift would drop it (full named-export surface is a hard contract); the derive script now asserts the post-wrapper named-export inventory of every batch component | zero apidoc impact (shape identical); recorded |
| Galleria, ImageCompare, OrganizationChart | 15 props gain `\| null` (Galleria x9 id/value/responsiveOptions/maskClass/containerProps/prev+nextButtonProps/ariaLabel/ariaRoledescription; ImageCompare x2 ariaLabelledby/ariaLabel; OrganizationChart x4 value/selectionKeys/selectionMode/collapsedKeys; Carousel x0 — no null defaults) | runtime default null (established precedent, plan-approved truth-fix category); Galleria containerStyle/containerClass + Image imageStyle/imageClass skipped (`any \| null` no-op) | apidoc-verified (15 diff paths); pending checkpoint |
| Image | new props added to published types: `class?: any`, `style?: any`, `previewButtonProps?: any` (all `@defaultValue null`) | **prop addition** (1.6–1.15 precedent) — runtime `{type: null, default: null}` true null defaults with real usage (class → root containerClass; style → root :style; previewButtonProps → v-bind on the preview button); upstream npm 4.5.5 ALSO omits them (upstream gap, not fork drift); type `any` mirrors the published imageStyle/imageClass siblings; JSDoc grounded in repo precedent (style-d.ts root-element phrasing + Toast/Galleria buttonProps pattern); inserted at runtime-adjacent positions | apidoc-verified (3 ADDED paths); pending checkpoint |
| OrganizationChart | new emit `'node-collapse'` added to published EmitsOptions; the dead `'node-collapsed'` entry KEPT | **seventh emit addition** — runtime defineEmits declares node-collapse with a real emit site; the published 'node-collapsed' is dead (no emit site; not a DOM event — cannot fire via attrs fallthrough, unlike the SelectButton focus/blur 1.12 precedent); kept per the never-narrow rule — removal is a follow-up pending approval | apidoc-verified (1 ADDED path); pending checkpoint |
| OrganizationChart | wrapper Live Demo URL normalized to the header URL verbatim + trailing slash (www dropped: `https://diatonicvue.org/organizationchart/`) | **doc-only** — generator contract (1.11 IftaLabel correction: no www handling); the header's non-www URL is an upstream inconsistency (faithful lift, not corrected); ImageCompare's header (www, no slash) leaves its wrapper unchanged | not apidoc-indexed; recorded |
| Fieldset, Splitter, SplitterPanel | 4 props gain `\| null` (Fieldset toggleButtonProps — `AnchorHTMLAttributes`; Splitter stateKey — `string`; SplitterPanel size + minSize — `number`) | runtime default null (established precedent, plan-approved truth-fix category); no `any`-published null-default props to skip in this batch | apidoc-verified (4 diff paths); pending checkpoint |
| ScrollPanel | wrapper description typo fixed: "...native browser scrollbar.." (double period) → "...scrollbar." (single, header-aligned) | **doc-only** — generator contract (wrapper aligns to header); the header text is official-docs-aligned; module description unchanged | apidoc-verified (1 description path); pending checkpoint |
| SplitterPanel | wrapper Live Demo URL normalized from `https://www.diatonicvue.org/splitterpanel/` to the header URL `https://www.diatonicvue.org/splitter/` | **doc-only** — generator contract (wrapper URL = header URL verbatim + trailing slash); SplitterPanel is a helper component for Splitter with no standalone docs page (Column/ColumnGroup → datatable/ 1.15, RadioButtonGroup → radiobutton/ 1.12 pattern); header source of truth, kept faithful | not apidoc-indexed; recorded |
| Message, OverlayBadge | 5 props gain `\| null` (Message: life, closeButtonProps, size, variant; OverlayBadge: value) | runtime default null (established precedent, plan-approved truth-fix category); OverlayBadge severity/size already published `\| null` (runtime default null — correctly not re-flagged) | apidoc-verified (5 diff paths); pending checkpoint |
| Message | header description fixed: "Message groups a collection of contents in tabs." → "Messages is used to display inline messages with various severities." | **metadata correction** — Tabs copy-paste error in the header; the wrapper text was correct (canonical); module apidoc description now correct | apidoc-verified (1 description path); pending checkpoint |
| InlineMessage | `@deprecated since v4` notice moved from wrapper-only into the header (AccordionTab/TabView pattern); module apidoc description text → "" | **generator contract** — the wrapper is derived from the header, so preserving the deprecation notice requires it in the header; component.description stays ""; module.description="" matches the AccordionTab/TabView deprecated-component baselines; the v4 deprecation itself is an upstream notice (recorded, not acted on) | apidoc-verified (1 module description path); pending checkpoint |
| Message | dead published prop `sticky` KEPT (no runtime site) | **no-narrow rule** — published `sticky?: boolean \| undefined` with `@deprecated since 4.0.` JSDoc but no runtime defineProps/template usage (dead drift, OrgChart 'node-collapsed' 1.16 precedent); removal is a follow-up pending approval | no apidoc change (baseline parity); recorded decision |
| ScrollTop | dead `ButtonProps` import dropped from the types module | **cosmetic** — OrderList 1.14 precedent; the hand-written d.ts imported it but referenced it only in the `@type {ButtonProps}` JSDoc tag (actual prop type `object`); the generator already elides it from the emitted .d.ts (byte-identical); keeps the source lint-clean | zero apidoc impact; recorded |
| ConfirmationOptions | dead `ButtonProps` import dropped from the types module | **cosmetic** — OrderList 1.14 / ScrollTop 1.18 precedent; the hand-written d.ts imported it but referenced it only in `@type {ButtonProps}` JSDoc tags (actual types `rejectProps?: object` / `acceptProps?: object`); tsc emit elides it from the regenerated .d.ts (cosmetic .d.ts diff — the import line disappears); keeps the source lint-clean | zero apidoc impact (1.19 parity-verified, 400 paths unchanged); recorded |
| Breadcrumb, Menubar | 6 props gain `\| null` (Breadcrumb: model, home; Menubar: model, buttonProps, ariaLabel, ariaLabelledby) | runtime `default: null` on each (menu-cluster/DataTable precedent, plan-approved truth-fix category); Breadcrumb runtime `model: PropType<any[]>` / `home: type: null` looser than published `MenuItem[]`/`MenuItem` — published types kept (never widen); Menubar breakpoint default '960px' correctly not re-flagged | apidoc-verified (6 diff paths); pending checkpoint |
| Menubar | emits `focus` + `blur` (`(event: Event) => void`) added to `MenubarEmitsOptions` (0→2) | runtime defineEmits(['focus','blur']) with real emit sites (onFocus/onBlur — native focus/blur on the menu list); published types were missing them; Password.ts JSDoc precedent; unquoted keys per `style/quote-props` consistent-as-needed (Avatar/Chip precedent) | apidoc-verified (2 ADDED paths); pending checkpoint |
| Menubar | stale duplicated JSDoc dropped from the `buttonicon` slot | **doc-only** — the hand-written d.ts carried a copy-paste of the submenuicon comment (+ misleading `@param scope` tag on a no-arg slot); typedoc already resolved the canonical comment (baseline description == canonical text); tsc emits both consecutive comments verbatim, so the drop is deliberate; zero apidoc impact | parity-verified (408 paths = 400 + 8 intended; no buttonicon path); recorded |
| datepicker | 12 props gain `\| null` (dateFormat, placeholder, required, inputId, inputClass, inputStyle, panelClass, panelStyle, ariaLabelledby, ariaLabel, size, fluid) + wrapper description normalization (double→single space; Live Demo URL `/calendar/`→`/datepicker/` not apidoc-indexed) | runtime `default: null` on each (10 explicit + size/fluid via spread-inherited baseInputProps); published types were lying (Badge/DataTable precedent). Wrapper mirrored to its module header (Drawer/Popover 1.7 precedent) — whitespace-only, rendered markdown identical | apidoc-verified (13 diff paths = 12 null types + 1 wrapper description; 0 lost); pending checkpoint |
| datepicker | dead `ButtonProps` import dropped from the types module | **cosmetic** — OrderList 1.14 / ScrollTop 1.18 / ConfirmationOptions 1.19 precedent; the hand-written d.ts imported it but referenced it only in `@type {ButtonProps}` JSDoc tags (actual prop type `object`); tsc emit elides it from the regenerated .d.ts (cosmetic import-line diff); keeps the source lint-clean | zero apidoc impact; recorded |
| autocomplete, fileupload | 34 props gain `\| null` (AC 25: suggestions, placeholder, dataKey, inputId, inputStyle, inputClass, panelStyle, panelClass, overlayStyle, overlayClass, dropdownIcon, dropdownClass, loader, loadingIcon, removeTokenIcon, chipIcon, virtualScrollerOptions, searchMessage, selectionMessage, emptySelectionMessage, emptySearchMessage, ariaLabel, ariaLabelledby, size, fluid; FU 9: name, url, accept, maxFileSize, fileLimit, chooseLabel, uploadLabel, cancelLabel, chooseButtonProps) | runtime `default: null` on each (AC: 23 explicit + size/fluid via spread-inherited baseInputProps; FU: 8 explicit + chooseButtonProps valid `{ type: null, default: null }`); published types were lying (Badge/DataTable/DatePicker precedent). FU chooseIcon/uploadIcon/cancelIcon (default undefined), style/class (`type: null` quirk + `any` collapse), uploadButtonProps/cancelButtonProps (factory defaults) correctly not re-flagged | apidoc-verified (34 diff paths = 25 AC + 9 FU null types; 0 lost); pending checkpoint |
| autocomplete | dead published slot `content` KEPT (no runtime site) | **no-narrow rule** — published `content` slot (items/class scope, legacy shape) with no `<slot name="content">` in AutoComplete.vue (Message 'sticky' 1.19 precedent); removal is a follow-up pending approval | no apidoc change (baseline parity); recorded decision |
| fileupload | emit naming-form mismatch `remove-uploaded-file` (runtime kebab) vs `removeUploadedFile` (published camel) KEPT as published | **never-widen rule** — published camelCase is the upstream-documented form indexed in the baseline; Vue's camelize emit matching makes both listener forms work; adding a duplicate kebab key would change the apidoc surface without adding user-facing truth; first kebab/camel case in the campaign | no apidoc change (10 = 10 emit parity); recorded decision |
| tooltip | wrapper Live Demo URL normalization (`www.diatonicvue.org/tooltip/` → `diatonicvue.org/tooltip/`) | **doc-only** — the hand-written wrapper diverged from its own module header (www vs the header's no-www); the generator takes the header as single source of truth (Drawer/Popover 1.7, DatePicker 1.21 precedent); the header has no trailing slash, the generator appends one; directive wrappers are not apidoc-indexed (directive nodes have no `components` key) | apidoc-invisible (455 paths unchanged); pending checkpoint |
| focustrap | 6 FocusTrapOptions props ADDED (autoFocusSelector, firstFocusableSelector, lastFocusableSelector, tabIndex, onFocusIn, onFocusOut) + `autoFocus` default fix (`@defaultValue true` → `false`) | runtime reads all 6 from binding.value (destructured defaults `''`/`''`/`''`/`0`; callbacks invoked as `onFocusIn(event)` — FocusEvent) but none were published — a real TS gap on documented capability; addition category (InputNumber `required` 1.11 precedent, honest `@defaultValue` per InputNumber/Checkbox). autoFocus: runtime destructuring default is `false` (the imperative `autoFocus()` method forces true, but the declarative default is false) — Stepper 1.9 metadata-fix precedent | apidoc-verified (8 diff paths = 6 ADDED + 2 default fields; 0 lost); pending checkpoint |
| animateonscroll | `once` modifier default fix (`@defaultValue true` → `false`) + `threshold` type quirk KEPT + flagged | `once`: runtime absence = keep observing (effective false) vs published true — Stepper 1.9 precedent; apidoc default field "true"→"false". `threshold`: published `ReadonlyArray<number>` but the runtime destructuring default is `0.5` (a number; IntersectionObserver accepts number \| number[]) — union widening has no precedent → keep + flag | apidoc-verified (1 diff path); threshold kept as published; pending checkpoint |
| badgedirective | object-form value gap KEPT + flagged: runtime `typeof binding.value === 'object'` reads `binding.value.value`, but BadgeDirectiveOptions = dt/pt/ptOptions/unstyled only (no `value` field) | **no-narrow + deprecated context** — the `{ value: … }` binding form is a type error today; the directive is runtime-deprecated (console.warn since v4, upstream notice out of scope) and the spec exercises only the string form; adding to a deprecated directive's value union has no precedent → record, removal/addition is a follow-up pending approval. Modifiers: published info/success/warn/danger subset kept although the runtime iterates arbitrary modifiers (`p-badge-${modifier}`) — never narrow | no apidoc change (interfaces parity); recorded decision |
| badgedirective, keyfilter, styleclass, ripple, animateonscroll, focustrap | wrapper normalizations: all 6 www→no-www Live Demo URLs; badgedirective title "Badge"→"BadgeDirective" + description tooltip-copy-paste → header canonical; focustrap description tooltip-copy-paste → header canonical; styleclass "css"→"CSS" | **doc-only** — the generator takes the module header as single source of truth (1.23 tooltip precedent); the two copy-paste wrappers diverged from their own headers (fixed to canonical per the copy-paste-error decision); directive wrappers are not apidoc-indexed | apidoc-invisible (only the 8 focustrap/animateonscroll paths above); pending checkpoint |
| useconfirm, usedialog, usetoast | runtime `DiatonicVueConfirmSymbol`/`DiatonicVueDialogSymbol`/`DiatonicVueToastSymbol` exports (imported by the confirmationservice/dialogservice/toastservice `.js` files) omitted from the published d.ts — KEPT as published + flagged | **observed gap, dirs OUT of campaign** — the 4 use* composables are excluded from retirement (their `.ts` shadow breaks typedoc via the `.nuxt/imports.d.ts` `.js`-specifier → `.ts` substitution that evicts the `.d.ts` from the program; see batch 1.25), so their d.ts is NOT regenerated and the symbol-export gap stays; recorded for a possible future d.ts fix | no apidoc change (dirs keep hand-written d.ts); recorded decision |
| terminalservice | `TerminalServiceOptions` publishes an EventBus subset (`on`/`off`/`emit`) while the runtime object also carries `clear` (from `@primeuix/utils` eventbus) — KEPT as published + flagged | **never-widen rule** — the published type is a deliberate subset with no `clear` site; the d.ts is regenerated verbatim from the `.ts` (blank-line normalization only), surface unchanged | no apidoc change (terminalservice not apidoc-indexed); recorded decision |
| DynamicDialog | wrapper Live Demo URL normalized (`https://www.diatonicvue.org/dynamicdialog/` → `https://diatonicvue.org/dynamicdialog/`) + logo alt typo "Primevue"→"DiatonicVue" | **doc-only** — the hand-written wrapper diverged from its own module header (wrapper www vs the header's no-www); the generator takes the header as single source of truth (tooltip 1.24, Drawer/Popover 1.7 precedents); the header has no trailing slash, the generator appends one; the apidoc `description` renders the header JSDoc, not the wrapper | apidoc-invisible (none of the 7 batch components appear in the 463 paths); recorded |
| portal | EXCLUDED from the retirement campaign — keeps hand-written `.d.ts` | `Portal.d.ts` has NO `@module` header (line 1 is the import) so the generator's `parseHeaderInfo` throws — generation would require inventing a header; Portal is not apidoc-indexed (no `portal` key in the 133-key baseline); use*-composables exclusion precedent (1.25); also carries a non-exported `declare interface PortalEmitsOptions {}` quirk | no change (hand-written `.d.ts` kept); recorded decision |
| SpeedDial, Dock | 5 props gain `\| null` (SpeedDial ariaLabel/ariaLabelledby; Dock menuId/ariaLabel/ariaLabelledby) | runtime explicit `default: null` (established precedent, plan-approved truth-fix category); found by the 1.27 audit + the retroactive repo-wide sweep | apidoc-verified (5 diff paths); pending checkpoint |
| Dock | published `focus`/`blur` emits KEPT despite no forwarding runtime emit site (DockSub.vue emits them; Dock.vue declares no emits and binds no listeners, so they never surface on Dock) | **no-narrow rule** — campaign only adds truth, never narrows (SelectButton precedent); the runtime quirk (events die in the Dock/DockSub split) is recorded, not fixed | no apidoc change (baseline parity); recorded decision |
| SpeedDial | dead `ButtonProps` import dropped from the types module (and from the regenerated .d.ts import line) | **cosmetic** — OrderList 1.14 / ScrollTop 1.18 / ConfirmationOptions 1.19 precedent; the hand-written d.ts imported it but referenced it only in `@type {ButtonProps}` JSDoc tags (actual types `object \| undefined`); tsc emit elides unused imports, keeping the source lint-clean; nothing imports ButtonProps from diatonicvue/speeddial (verified) | zero apidoc impact (typedoc does not render import lines); recorded |
| inplace, tabmenu, terminal, toolbar | 7 props gain `\| null` — **retroactive truth-fixes** in already-migrated components (batch 1.28): Inplace displayProps; TabMenu model/ariaLabel/ariaLabelledby; Terminal welcomeMessage/prompt; Toolbar ariaLabelledby | runtime explicit `default: null` (established precedent, plan-approved truth-fix category); these were the gaps the 1.27 repo-wide audit found in ALREADY-migrated components — TabMenu was a batch-1.8 miss, Terminal/Toolbar/Inplace were batch-1.26 pure-derivation audits that skipped the truth-fix category; found + fixed retroactively, NOT during their original batches | apidoc-verified (7 diff paths, 475 = 468 + 7); pending checkpoint |
| chart | new prop gains `\| null`: `canvasProps?: CanvasHTMLAttributes \| undefined \| null` | runtime explicit `{type: null, default: null}` (the only explicit `default: null` in the 1.29 scope; spread into the canvas v-bind); published type was missing null (Badge precedent, plan-approved truth-fix category) | apidoc-verified (1 diff path, 477 = 475 + 2); pending checkpoint |
| editor | new prop added to published types: `disabled?: boolean \| undefined` | **prop addition** (PickList/OrderList 1.x precedent) — baseEditableHolderProps spread includes `disabled: {type: Boolean, default: false}` but published EditorProps omitted it while all migrated siblings publish it; AutoComplete sibling JSDoc verbatim + `@defaultValue false`; inserted after `invalid` mirroring AutoComplete adjacency | apidoc-verified (1 ADDED path); pending checkpoint |
| editor, chart | ~17 + ~11 `any` sites ALL KEPT (pure-derivation mode, 1.26/1.27 precedent; eradication deferred) | Editor: PT boilerplate + defaultValue/formats/editorStyle/modules shorthands (extension points) + formControl `Record<string, any>` (shared base, 9-sibling identical) + Quill emit payloads (quill ships NO .d.ts — untypeable; textValue `string` at runtime recorded as clearest eradication candidate). Chart: PT boilerplate + chart.js-related element/dataset/plugins/loaded/getChart/generateLegend (chart.js HAS .d.ts — ActiveElement/Plugin/Chart knowable — but external-library typing deferred to eradication as an architectural decision) | no apidoc change (any-sites unchanged); recorded decision |
| virtualscroller | 2 props gain `\| null` — `id` + `numToleratedItems` | runtime explicit `{type: String/Number, default: null}` (established precedent, 1.28); `items` already had null (verified against official docs' `null \| any[] \| any[][]`); numToleratedItems' existing `@defaultValue half the number...` JSDoc kept verbatim (no new tag) | apidoc-verified (2 diff paths, 479 = 477 + 2); pending checkpoint |
| virtualscroller | `columns` runtime prop (`{type: Array, default: null}`) NOT published — gap KEPT, no addition | official upstream API docs omit columns from the props table (diatonicvue.dev LLM markdown verified); runtime has it since the monorepo conversion (original BaseVirtualScroller, git-verified); published = official surface discipline — contrast PickList/OrderList/Editor `disabled` (upstream-documented copy gaps); no verbatim JSDoc source + type ambiguous (`any[]` vs `number[]` — used as `.slice()`d array whose `.length` = column count) -> would be invented | no apidoc change; recorded decision + Follow-up |
| virtualscroller | 21 `any` sites ALL KEPT (pure-derivation mode, 1.26-1.29 precedent; eradication deferred) | PT boilerplate x5 + State internals x3 + Props extension points x4 (style/class/items/dt) + slot-scope x9 | no apidoc change (any-sites unchanged); recorded decision |

**Flag list closed at Phase 3 (2026-12-15).** Every entry above is apidoc-verified against the pristine-master baseline (479 differing paths / 133 keys / 0 REMOVED / 0 LOST — the hard "0 lost paths" gate holds). Entries are either (a) landed truth-fixes / prop-additions / doc-normalizations inside the approved envelope, or (b) recorded keep / no-narrow decisions. Items needing code changes beyond that envelope are handed to the follow-up campaign (any-eradication, dead usebase* shadows, virtualscroller `columns` gap, mcp styles restoration) — see Follow-ups + the Phase 3 record.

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
  outputs, not the committed file). **Phase 3 decision (2026-12-15):
  leave the legacy** — the regenerated artifacts stay uncommitted/dirty
  (user-confirmed); the mcp components.json styles-null blocker below gates
  any future "docs: regenerate apidoc artifacts" commit. Do not
  `git add -A` over them.
- **mcp/data/components.json `styles` data-loss — ROOT CAUSE CONFIRMED,
  follow-up (Phase 3)**: the working-tree regeneration nulls the per-component
  `styles` arrays (`[{class, description}]` → `null`) for **all 93 components**
  — real data loss vs the committed version. Root cause (verified):
  `getStyleOptionsFromApi` in `apps/showcase/scripts/build-llm-docs.mjs`
  reads `apiDocs[\`${componentName.toLowerCase()}style\`]`, but the apidoc
  (typedoc) pipeline indexes **ZERO** style keys (the 133-key baseline has no
  `<x>style` entries), so the lookup always misses and `api.styles`
  regenerates as `null`. No writer-in-repo mystery — the generator IS
  `build-llm-docs.mjs`; it just depends on style keys the apidoc pipeline
  never produced. **Decision**: keep the regenerated `components.json`
  UNCOMMITTED/dirty (do NOT commit the styles-null version). Follow-up =
  restore style indexing in the apidoc pipeline (emit `<x>style` keys), then
  regenerate + commit. Same policy for the other deliberately-uncommitted
  apidoc artifacts (`doc/common/apidoc/index.json`, `server/assets/llms/**`).
- Internal `any` eradication campaign (2,652 + 160) — plan decision 4.
- **DataTable SFC type-based macros deferred** (batch 1.2):
  `withDefaults(defineProps<DataTableProps>())` conversion blocked by 40
  typecheck errors — precise published types vs internal architecture
  (unguarded null logic; child-SFC bindings TableBody/TableHeader/BodyRow
  with looser runtime prop types; `readonly T[]`/`keyof T` unions). Needs a
  dedicated internal refactor pass (align child-SFC prop types + null
  guards) before the macro conversion; runtime props + array-form emits
  remain in the meantime (zero runtime risk). The same mismatch pattern will
  likely recur for other large components — fold child-SFC alignment work
  into their batches when they arrive.
- Apidoc harness `exclude: ['**/[A-Z]*[!d].ts']` is campaign-wide: it auto-
  covers every future `<X>.ts` types module (published surface = the
  generated d.ts). If types-module naming ever deviates from PascalCase
  `<X>.ts`, update the pattern.
- `scripts/components/*.js` web-types/vetur metadata generation (third
  hand-written copy).
- forms `types.d.ts` duplicates diatonicvue/passthrough's
  `PassThroughMergePropsType`/`PassThroughOptions` — future dedupe; Phase 2
  must not widen it.
- themes `types/**` + nuxt-module virtual stubs (declaration-first, out of
  scope).
- `instance: any` wave in PT method options.
- **Retroactive `disabled` prop-addition gaps** (found by the 1.29 audit):
  CheckboxGroup, InputText, RadioButtonGroup spread `baseEditableHolderProps`
  (which defines `disabled: {type: Boolean, default: false}`) but their
  published `<X>Props` omit `disabled` — the same shape as the Editor gap
  fixed in 1.29 (PickList/OrderList precedent applies). TextArea was
  verified a FALSE positive (references baseEditableHolderProps but does NOT
  spread it). Fix each in a follow-up: add `disabled?: boolean | undefined`
  + sibling JSDoc verbatim, regenerate, parity-gate. A full scripted
  prop-addition audit (runtime defineProps props missing from published
  interfaces, all default values — not just `default: null`) is the natural
  companion to the 1.27 truth-fix audit.
- **VirtualScroller `columns` prop unpublished** (1.30 finding): runtime
  accepts `{type: Array, default: null}` but upstream's official API docs
  omit it — adding it would diverge from the official surface with an
  invented JSDoc + ambiguous type. Pending user approval: either keep the
  gap (official parity) or publish with an agreed description/type.
- **VirtualScroller `State.d_loading` type mismatch** (1.30 finding):
  published `d_loading: number` but runtime is `ref<boolean>(props.loading)`
  (the published JSDoc itself says "as a boolean"). State-surface correction
  is outside the approved truth-fix/prop-addition categories (it would
  narrow/correct an apidoc path) -> follow-up with its own parity budget.
- **18 lint carry-overs in VirtualScroller.ts** (1.30): `jsdoc/check-param-names`
  on the 4 slot signatures (content scope x14 members, item x2, loader x1,
  loadingicon x1) — verbatim JSDoc kept per precedent; fixing would flow
  into the regenerated d.ts -> apidoc drift. If the rule is ever enabled
  for style/component `.ts` slot JSDoc, these need a bulk `scope.*` @param
  pass (content-affecting; separate apidoc budget). Lint baseline is now
  0E/836W.
---

## Batch 2.1 — Phase 2 infrastructure (2026-12-15)

- **Scope**: phase-2 readiness — generator generalization, per-package
  scripts, rollup/prebuild collision handling for same-stem type modules.
  No `.ts` type modules created yet; no `.d.ts` content touched.

### Changes

- **`packages/diatonicvue/scripts/generate-dts.mjs`** — `--package <name>` flag:
  regenerates another monorepo package (icons/forms/core) against its own
  `src` + `tsconfig`; default remains the script's package. Usage requires
  explicit dirs for packages whose src contains RUNTIME `.ts` modules
  (icons `usebaseicon`, core `usebase*`) — their hand-written d.ts mirrors
  are deliberately NOT generated (see decisions below).
- **package.json** — `generate:dts` script added to icons/forms/core
  (`node ../diatonicvue/scripts/generate-dts.mjs --package <name>`).
- **icons/forms/core `rollup.config.mjs`** — diatonicvue's proven priority
  resolver (`resolveComponentFile`, `.vue > .js > .ts`) ported into all three
  customResolvers (replacing nondeterministic bare `files.find()` — readdir
  order) and all directory scans:
  - `addIcons` (icons): one runtime per folder via priority pick; `.ts`-only
    folder (usebaseicon) still bundled — it IS the runtime.
  - `addFile`/`addStyle` (forms): same-stem type module never bundles;
    pure-types `.ts` (addFile) skips entry; resolvers scan `.js > .ts`.
  - `addFile` (core): priority pick; sole-candidate `.ts` (usebase* runtime
    composables) still bundled via the folder entry; `addCore` hardcoded
    usebase entries untouched.
  - `addStyle` (icons/forms/core): type-only `.ts` companions of a runtime
    `.js` never bundle (the diatonicvue addStyle fix).
- **`packages/icons/scripts/prebuild.mjs`** — exports scan skips a `.ts`
  module when the folder holds a same-stem `.vue`/`.js` (runtime owns the
  exports entry + barrel; prebuild runs in src so it sees the companions).

### Decisions (plan corrections — verified empirically, see plan)

- **Dead shadows NOT deleted** (plan said "delete the 3 dead .ts shadow
  d.ts, let dist take declarations from tsc emit"): the plan's premise is
  false — `scripts/rollup-plugin-ts.mjs` is transpile-only (no declaration
  emit); dist types are the copied hand-written d.ts. The mirrors are
  load-bearing hand-maintained shapes (UseBaseComponent.d.ts "Keep in sync
  with the source" `baseComponentProps`; UseBaseIcon/UseBaseEditableHolder/
  UseBaseInput `.ts` emit INFERRED types while their d.ts declares the
  looser `Record<string, any>`). Generating would change the public surface.
  KEPT; deletion deferred to the follow-up campaign.
- **icons `BaseIcon.d.ts` is NOT a wrapper** — it's a `declare const Icon:
  DefineComponent<…>` triple with no `@module` header; no derivation
  procedure applies. Stays hand-written (or gets a header in a later batch —
  recorded as open question).
- **forms parity**: baseline apidoc has ZERO forms keys (entryPoints include
  forms but typedoc indexes none today) → parity gate = 0 NEW keys only;
  forms `.d.ts` changes are gated by typecheck + build instead.
- **icons index.d.ts barrel** is prebuild-generated — out of scope (same as
  diatonicvue's).
- **useform HAS runtime index.js** (useForm implementation) — contrary to
  the earlier d.ts-only investigation; it follows the `.js`-shadow
  companion pattern (useFormOptions.ts + generated d.ts), NOT "no runtime".

### Gates

- icons typecheck ✓ · forms typecheck ✓ · core typecheck ✓ (all clean —
  infra changes only, no type modules yet)
- icons build ✓ (dist/usebaseicon/index.mjs + 391 index.mjs intact, 48 dirs)
- forms build ✓ · core build ✓
- Full gate re-run happens with the first content batch (2.2).

### Next

- 2.2: icons component d.ts retirement — 47 `XIcon.d.ts` identical-shape
  files (no header JSDoc → generator's `parseHeaderInfo` throws; need the
  header-first derivation decision) + BaseIcon + BaseIconStyle.

---

## Batch 2.2 — icons component d.ts retirement (2026-12-15)

- **Scope**: the 47 identical-shape `XIcon.d.ts` files (no header JSDoc;
  `declare class XIcon extends Icon {}` + GlobalComponents augmentation +
  default export). `BaseIcon.d.ts` (DefineComponent triple, no wrapper
  shape) and `UseBaseIcon.d.ts` (runtime mirror) stay hand-written per the
  2.1 decisions.

### Changes

- 47 `src/<dir>/XIcon.ts` modules = verbatim copies of the hand-written
  d.ts (style-phase plain-copy mode; no headers invented — they would
  become typedoc/apidoc truth).
- `generate-dts.mjs`: RUNTIME_TS_PACKAGES guard — icons/core refuse a
  no-args run (would rewrite the load-bearing usebase* d.ts mirrors from
  the runtime `.ts` with inferred types); explicit dirs required. Also
  fixed 2 `antfu/reasonable-newline` errors introduced by batch 2.1
  (2.1 gates skipped root lint; caught here, back to 0E/836W).
- Regenerated all 47 d.ts via `generate:dts --package icons <47 dirs>`.
  Deltas = the 3 accepted tsc cosmetics only (verified programmatically,
  0 non-cosmetic drift): empty class body multi-lined, redundant `export`
  dropped on the augmented `interface GlobalComponents` (tsc normalizer;
  ambient-module members are exported regardless), blank lines collapsed.
  Generated d.ts is the new truth (styles-phase precedent).

### Gates

- icons typecheck ✓ · diatonicvue typecheck ✓ (icons is its biggest consumer)
- icons build ✓ — dist sweep: exactly 47 `index.d.ts` changed, 0 runtime
  `.mjs` changed, path sets identical
- prebuild-regenerated `src/package.json`/`src/index.js`/`src/index.d.ts`
  byte-identical (same-stem skip works)
- root lint 0E/836W ✓ · showcase build ✓
- apidoc: icons not indexed — no parity gate (per plan)

### Next

- 2.3: icons `BaseIconStyle.d.ts` (style pattern, plain copy; only style
  dir in icons) + `BaseIcon.d.ts` open question (header invention vs
  hand-written forever) — decide before executing.

---

## Batch 2.3 — icons baseicon (2026-12-15)

- **Scope**: `BaseIcon.d.ts` + `BaseIconStyle.d.ts` — completes the icons
  package (remaining hand-written: `UseBaseIcon.d.ts` runtime mirror,
  prebuild-generated `index.d.ts` barrel — both deliberate exclusions).

### Changes

- `src/baseicon/style/BaseIconStyle.ts` — verbatim plain copy (style-phase
  convention: `.ts` keeps `export enum`, regenerated d.ts gets
  `export declare enum` — BadgeStyle-identical deltas).
- `src/baseicon/BaseIcon.ts` — plain copy with the standard declare-strip
  (`export declare type IconEmits` → `export type IconEmits`, diatonicvue
  precedent); `export declare const Icon: DefineComponent<…>` kept (no
  wrapper shape — icons are not globally registered as `Icon`; the
  generator's isComponentModule check correctly does not fire: the triple
  is named Icon*, not BaseIcon*).
- Open question from 2.1 RESOLVED: BaseIcon derives like the XIcons (no
  header invented); the missing `@module` header is simply absent in the
  generated d.ts too (typedoc/apidoc do not index icons).

### Gates

- icons typecheck ✓ · diatonicvue typecheck ✓ · root lint 0E/836W ✓
- icons build ✓ — dist sweep: exactly 2 `index.d.ts` changed (baseicon,
  baseicon/style), 0 runtime `.mjs`; prebuild outputs byte-identical

---

## Batch 2.4 — forms package (2026-12-15)

- **Scope**: retire all forms hand-written d.ts except the prebuild-style
  barrel question below — Form/FormField (SFC-derivation), 2 styles (plain
  copy), 4 resolver stubs (joi/superstruct/valibot/yup; zod stays
  hand-written — tsconfig excludes it, generator program must not include),
  types.ts, useform index.ts (runtime index.js exists).

### Changes

- `src/form/Form.ts` + `src/formfield/FormField.ts` — SFC derivation: d.ts
  minus wrapper block, minus `DefineComponent` from the core import,
  `export declare type` → `export type`. Header JSDoc (`@module form` /
  `@module formfield` + Live Demo URL) is the single source of truth;
  generator re-emits and re-appends the wrapper via parseHeaderInfo.
- `src/form/style/FormStyle.ts` + `src/formfield/style/FormFieldStyle.ts` —
  verbatim plain copies (style-phase convention; `export declare enum` in
  generated d.ts is the accepted tsc cosmetic).
- `src/resolvers/{joi,superstruct,valibot,yup}/index.ts` — one-line
  `export * from '@primeuix/forms/resolvers/<x>'` stubs; regenerated d.ts
  byte-identical (not in the diff).
- `src/types.ts` + `src/index.ts` (barrel) + `src/useform/index.ts` —
  verbatim copies (declare-strip on types.ts).
- Generator: `findTypesModules` rewritten as a recursive walk with `dir`
  as the src-relative path — reaches root-level (`src/*.ts`) and nested
  (`src/resolvers/<name>/`) modules. Safe for all packages: diatonicvue's
  tree is exactly component dirs + style subdirs (verified: zero non-style
  depth-2 dirs).
- Generator-change regression proof: full diatonicvue regen (`generate-dts.mjs`,
  no-args) → 256 d.ts, **zero diff**.

### Deliberate keeps / notes

- `src/index.d.ts` barrel: generated (was hand-written line-for-line mirror
  of index.js) — tsc drops the `//` section comments; accepted cosmetic.
- forms zero apidoc keys (typedoc indexes no forms entry) — parity gate is
  0-NEW-keys only, confirmed (133 keys, no forms keys).
- 479 differing paths unchanged = recorded campaign parity budget; semantic
  drift check on all 7 regenerated d.ts: zero real drift (only tsc reflow
  cosmetics: re-wrapped slot scope signature, comma-vs-newline member
  separators).

### Gates

- forms typecheck ✓ · diatonicvue + core typecheck ✓
- forms build ✓ — dist sweep: exactly 7 d.ts changed, 0 runtime `.mjs`;
  postbuild `types.d.ts` copy flow intact (dist/types.d.ts in sync)
- root lint 0E/845W ✓ (+9 `jsdoc/check-param-names` carry-over warnings on
  Form.ts slot-scope signature — documented pattern, d.ts rule off but .ts
  on; fixing would flow into regenerated d.ts → apidoc drift)
- apidoc: 0 new keys ✓ (forms + diatonicvue)
- showcase build ✓

---

## Batch 2.5 — core package (2026-12-15)

- **Scope**: 14 of 17 core d.ts retired into `.ts` types modules — 8
  `.js`-shadow dirs (api/basedirective/config/service/useattrselector/
  useid/usestyle/utils), 2 style dirs (base/style, basecomponent/style),
  3 type-only (basecomponent/baseeditableholder/baseinput), root barrel
  (index). **Kept hand-written**: the 3 usebase* d.ts mirrors (2.1
  decision — load-bearing shapes, RUNTIME_TS_PACKAGES guard).

### Changes

- Derivation: declare-strip (`export declare type/interface` →
  `export type/interface` — only index.d.ts ×9 + BaseStyle.d.ts ×1 had
  them); everything else verbatim (`declare const/function/class/
  namespace`, default exports, `declare module 'vue'` augmentations stay).
  No wrapper triggers (precise scan: zero Props+Slots+Emits triples, zero
  `*Binding`).
- Generated: 14 d.ts; 12 changed, 2 byte-identical (useattrselector,
  useid). **Zero semantic drift** (char-level check): accepted tsc
  cosmetics only — namespace-internal `export` dropped (ambient d.ts),
  `//` section comments dropped (Api: Filter/Icons/Severity), comma-vs-
  newline member reflow, EmitFn reflow, blank-line collapse, empty-body
  multi-lining.
- `generate:dts` script now enumerates the safe dirs (`'' api base/style
  basecomponent basecomponent/style basedirective baseeditableholder
  baseinput config service useattrselector useid usestyle utils`) —
  runnable + phase-3 drift-checkable; usebase* excluded by omission.

### Root-cause fixes (shared/build infra)

- **`scripts/build-helper.mjs` copyDependencies**: `endsWith('d.ts')` →
  `endsWith('.d.ts')` — the missing dot matched ANY `.ts` ending in `d`,
  copying type-only modules into dist: `UseId.ts`, `FormField.ts` (2.4!),
  `Card.ts`, `FileUpload.ts`, `Fluid.ts`, `IconField.ts`, `Password.ts`
  (phase-1 diatonicvue). All three packages rebuilt: contamination removed
  from dist, 0 runtime changes.
- **core rollup addFile**: a `.ts` priority-pick becomes an entry only
  when the folder's package.json declares it runtime (main/module → .ts,
  the usebase* shape). Without this, the new type-only companions
  (basecomponent et al.) would have become entries writing empty dist
  mjs over types-only folders.

### Notes

- Api.ts: `ts/no-namespace` error on the FilterService namespace (public
  runtime shape mirrored 1:1) — inline eslint-disable; verified the
  comment does NOT flow into the generated d.ts (tsc strips `//`).
- Lint carry-overs: 866W = 845 + 21 (Api.ts 16× method-signature-style +
  index.ts 5× no-empty-object-type — the same findings the generated d.ts
  already carries; source+d.ts duplication, documented pattern).

### Gates

- core typecheck ✓ · diatonicvue typecheck ✓ · root lint 0E/866W ✓
- core build ✓ — dist: 12 d.ts changed, 0 runtime, path set stable;
  forms/diatonicvue rebuilds: contamination removals only, 0 other changes
- apidoc: 133 keys, 0 added/removed, 479 paths = campaign budget ✓
- showcase build ✓ · usebase* mirrors byte-identical ✓

## Phase 3 — enforce + record (2026-12-15)

- **Scope**: turn the campaign's invariants into repo gates, fix the one
  typecheck regression the migration exposed, and run the full
  end-to-end verification. No new types were derived; no runtime behavior
  changed. Three new gate scripts + root `build:check` wiring + one
  package-level resolution fix.

### Changes — gates (T3.1 / T3.2)

- `scripts/check-dts-drift.mjs` (new): runs each package's `generate:dts`
  and fails on ANY working-tree diff (`git diff --exit-code` semantics) —
  the "generated checked-in d.ts are reproducible" invariant. Covers 4
  packages (core / forms / icons / diatonicvue), 14 declaration files. Wired
  as `dts:drift`.
- `scripts/check-any-ratchet.mjs` + `scripts/any-ratchet.json` (new):
  per-package public-surface `any` counts with committed baselines —
  diatonicvue 4955 · core 439 · icons 5 · forms 142. Fails on any INCREASE
  (ratchet); a decrease is allowed and prompts a baseline update. This is
  the enforcement half of plan decision 4 (internal `any` ratcheted now,
  eradication a follow-up campaign). Wired as `any:ratchet`.
- root `package.json`: `build:check` = `lint && typecheck && dts:drift &&
  any:ratchet && security:check` — the two new gates placed between
  `typecheck` and `security:check` (plan decision 5). Added the
  `dts:drift` + `any:ratchet` script entries.
- `packages/icons/package.json` `generate:dts`: enumerates the 49 safe dirs
  (excludes `usebaseicon`, whose RUNTIME_TS_PACKAGES guard makes a no-args
  regen rewrite a load-bearing runtime shape) — verified zero drift.

### TS2613 regression — root cause + fix (batch 2.4 fallout)

- **Symptom**: after batch 2.4, `pnpm --filter showcase typecheck` failed
  with TS2613 ("Module … has no default export") on the two forms style
  subpaths. Missed per-batch because root typecheck (all 11 packages) was
  not yet a gate.
- **Mechanism (proven via TS 6.0.3 source + a `resolveModuleName` probe)**:
  TS2613 fires when a resolved module has no default export, no synthetic
  default, and is not default-only. `canHaveSyntheticDefault` returns
  **true** for `.d.ts` declaration files (synthetic default allowed) but
  for non-JS `.ts` **source** files it requires an `export =` assignment —
  a named-only module fails. Pre-campaign, `@diatonicvue/forms/form/style`
  resolved via the exports map (`FormStyle.js` → extension substitution) to
  `FormStyle.d.ts` → synthetic default → clean. Batch 2.4's derived
  `FormStyle.ts` / `FormFieldStyle.ts` siblings now win resolution (TS
  prefers `.ts` over `.d.ts`); both are named-only (`export enum
  FormClasses` + `export interface FormStyle`) → TS2613. The runtime
  `FormStyle.js` HAS a default export (`BaseStyle.extend(...)`), consumed by
  `Form.vue` L6 — a pre-existing type/runtime mismatch the `.ts` shadow
  merely exposed.
- **Why diatonicvue/core/icons were unaffected**: `apps/showcase/nuxt.config.js`
  aliases (`diatonicvue`, `@diatonicvue/core`, `@diatonicvue/icons`) route those
  specifiers through the directory → its `package.json` `types` → a `.d.ts`
  (synthetic default OK). `@diatonicvue/forms` is NOT aliased, and Volt does
  not import forms at all — blast radius limited to showcase.
- **Fix options**: (A) alias `@diatonicvue/forms` in nuxt.config — REJECTED:
  it would also redirect `@diatonicvue/forms/form` off `Form.vue` (the exports
  map points at the `.vue`), silently dropping Form.vue from the typecheck
  program (coverage loss) + exsolve/NUXT_B6005 directory-validation risk.
  (B) a `"types"` condition on the two forms style exports entries —
  CHOSEN: restores the exact pre-campaign resolution (same `.d.ts`), keeps
  Form.vue checked, fixes every consumer, and is runtime-neutral (the
  `default` condition is untouched). The package's own `publishConfig.exports`
  already uses this `types`/`import`/`default` pattern, so it is the
  established shape in this very file.
- **Fix applied** (`packages/forms/package.json`): `./form/style` and
  `./formfield/style` became conditional —
  `{ "types": "./src/form/style/FormStyle.d.ts", "default":
  "./src/form/style/FormStyle.js" }` (and the formfield sibling).
- **Verification**: `pnpm --filter showcase typecheck` exit 0; root
  `pnpm run typecheck` exit 0 (all 11 packages). Diagnosis probe/bisect
  artifacts (`__probe-ts2613.ts`, `__probe-ts2613.vue`,
  `tsconfig.probe.json`, `tsconfig.bisect.json`) removed from the tree.

### Full verification (T3.3)

- `build:check` **GREEN (exit 0)**: lint 0E/866W (845 + 21 documented core
  Api.ts/index.d.ts duplication) · typecheck all 11 packages · dts:drift
  "passed (4 packages, zero diff)" · any:ratchet at baseline (diatonicvue
  4955 / core 439 / icons 5 / forms 142) · `security:check`
  (`pnpm audit --prod --audit-level high`) exit 0 (4 vulns: 1 low + 3
  moderate, below the `high` threshold).
- `build:packages` exit 0; dist md5 parity vs post-fix snapshots: **core
  64 files byte-exact · diatonicvue 1214 byte-exact**; **forms** — only
  `dist/package.json` differs (the intended exports fix propagating through
  postbuild; dist is gitignored; all 48 real artifacts identical);
  **icons** — src untouched, the 100-file snapshot was a stale partial
  build vs the 254-file full rebuild (ordering + missing-map artifact, not
  a regression).
- apidoc rebuild + semantic diff vs pristine-master baseline: **133 keys ·
  0 REMOVED · 0 LOST** (hard gate holds) · 479 differing paths = 436 `| null`
  widenings + 43 truth-additions — exactly the campaign budget.
- unit suite re-run: 3F/435P of 438 (OrderList ×1, PickList ×2 known
  failures — exactly baseline; non-zero exit expected).
- Deliberately UNCOMMITTED (per the apidoc-artifacts policy + mcp styles
  follow-up): `apps/showcase/doc/common/apidoc/index.json`,
  `apps/showcase/server/assets/llms/**`, `packages/mcp/data/components.json`.

### Hand-off (follow-up campaign)

- Internal `any` eradication (diatonicvue 2,652 + core 160 ratcheted sites) —
  plan decision 4; the ratchet now prevents regression while this is pending.
- Dead `usebase*` shadow d.ts NOT deleted (2.1 decision — load-bearing
  shapes / RUNTIME_TS_PACKAGES guard).
- VirtualScroller `columns` prop unpublished (official surface parity) —
  gap kept, flagged.
- mcp `components.json` styles restoration (root cause confirmed above) +
  the apidoc-artifacts regeneration commit.

### Gates

- build:check GREEN (lint 0E/866W · typecheck 11/11 · dts:drift 0 ·
  any:ratchet at baseline · audit exit 0) ✓
- build:packages exit 0 · dist parity core/diatonicvue exact, forms = intended
  package.json fix only, icons src untouched ✓
- apidoc 133 keys / 0 REMOVED / 0 LOST / 479 paths = budget ✓
- unit 3F/435P (baseline) ✓ · showcase typecheck 0 · root typecheck 0 ✓
