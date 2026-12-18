# Task List: Repo-wide TypeScript strict

Companion to `tasks/plan-strict-typescript.md`. Baselines: lint 0E/303W ·
diatonicvue unit suite 3F/434P of 437 · `pnpm run build:packages` exit 0.

## Phase 0: make typechecking real — COMPLETE (committed — hashes recorded in this file)

- [x] T0.1 Modernized 7 tsconfigs (dropped `baseUrl`, `moduleResolution` →
      `bundler`): themes, icons, forms, diatonicvue, metadata,
      auto-import-resolver, nuxt-module. Added `**/*.vue` to `include` for
      diatonicvue/icons/forms.
- [x] T0.2 Root devDep `vue-tsc@^3.4.1` + lockfile refresh.
- [x] T0.3 Gates: `typecheck` scripts in 10 packages (vue-tsc for
      diatonicvue/icons/forms/showcase; tsc for the rest); new
      `apps/showcase/tsconfig.typecheck.json`; root `typecheck` fail-fast
      chain (verified: exits 1 at first red package).
- [x] T0.4 Verified: counts below · full build:packages exit 0 (manifests
      restored, tree matches pre-build) · lint 0E/303W.

### Phase 0 findings & extra fixes (beyond T0.1-T0.4)

1. **core `package.json` exports was missing `"."`** — root cause of all
   217 `TS2307: Cannot find module '@diatonicvue/core'` errors (48 icons + 169
   diatonicvue, from bare-specifier type imports in icons/forms `.d.ts` files).
   node10 ignored `exports`; bundler resolution honors it and the map only
   had subpaths. Added a types-first `"."` entry mirroring `publishConfig`
   (which already had one). Additive: bare specifier went from failing to
   resolving; no previously-working path changes. icons 48→0, diatonicvue
   TS2307/2305 → 0.
2. **`skipLibCheck: true` added to metadata / auto-import-resolver /
   nuxt-module configs** (repo standard — core/mcp/showcase/volt all true;
   the 4 legacy strict configs keep `false`, diatonicvue proven zero-noise
   there). Removed ~176 third-party optional-peer d.ts errors
   (`@swc/core`, `@farmfe/core`, `@rsbuild/core`, …): nuxt-module 224→32,
   resolver 25→18, metadata 17→14.
3. **Pre-existing lint error fixed** (`tasks/todo-lint-circular-fixes.md`,
   committed in `b739ceb39`): @antfu/eslint-config v10 lints markdown
   fences; the ```js fence held a non-valid-standalone config fragment →
   parsing error. Fragment fence made language-less (verbatim content
   restored). Note: the 303W baseline check of that turn ran before the
   record file existed — first miss of md-fence linting in this repo.

### Recorded gate counts (Phase 0 final, 2026-12-12)

| Package | Tool | Errors | vs. planning baseline |
|---|---|---|---|
| metadata | tsc | 14 | 17 → 14 (skipLibCheck) |
| auto-import-resolver | tsc | 18 | 179 → 18 (bundler + skipLibCheck) |
| core | tsc | **0 ✓** | — |
| themes | tsc | **0 ✓** | 1 → 0 (bundler) |
| icons | vue-tsc | **0 ✓** | 48 → 0 (core exports `.`) |
| forms | vue-tsc | 14 | 16 → 14 (core exports `.`) |
| diatonicvue | vue-tsc | 1426 | 1550 → 1426 (exports `.`; all artifacts gone, 100% real) |
| mcp | tsc | **0 ✓** | — |
| nuxt-module | tsc | 32 | 273 → 32 (bundler + skipLibCheck) |
| showcase | vue-tsc | 2678 | unchanged (already bundler via .nuxt) |
| volt | vue-tsc | 186 | unchanged |

Backlog total: 4368 errors across 7 red packages; 4 packages green.

### Checkpoint: Phase 0
- [x] every gate runs; red packages recorded above
- [x] build:packages exit 0 · lint 0E/303W · tree = intended changeset only

## Phase 1: strict coverage for loose packages

- [x] T1.1 metadata: `strict: true` + fix errors — gate green. Strict flip
      added 0 new errors; the 14 TS2322s were all `toMeta`'s `| undefined`
      return leaking from its optional param. Made `arr` required + return
      `MetaType[]` (all 14 call sites pass array literals; no in-repo caller
      omits the arg). Build verified, dist `.d.ts` confirms new signature.
- [x] T1.2 auto-import-resolver: `strict: true` + fix — gate green. The
      Phase-0 baseline of 18 included 14 metadata TS2322s pulled in via the
      paths mapping (gone with T1.1). Its own 4 errors: `MetaType.name/from`
      optional vs unplugin-vue-components' required `ComponentInfo.from`
      (guard the lookup name on prefix mismatch — same semantics — and narrow
      `from` before building the fallback; a nameless meta entry can no longer
      false-match via `undefined === undefined`). No public API type changes.
- [x] T1.3 nuxt-module: `strict: true` + fix — gate green (32 → 0).
      module.ts: `components` defaulted before `.exclude` (optional on the
      user-facing ModuleOptions); nitro:config hook param cast to nitropack's
      `NitroConfig` (the hook param is @nuxt/schema's registry-independent
      fallback — no server-builder augment in this program — while the runtime
      receives the full config). register.ts: explicit `excluded !== undefined`
      check (`isNotEmpty` is `(value: any) => boolean`, not a type guard);
      `getName`/`item.name` asserted at the addComponent/addImports boundary
      (metadata always populates them; runtime unchanged). utils.ts:
      `createStyleAsString` wrapper widened `css: string` → `css?: string` to
      match the underlying @primeuix/utils signature (register.ts already
      passes undefined). plugin.client.ts: `#imports` is a Nuxt virtual module
      typed only in the consuming app's context — `@ts-expect-error` with a
      comment, mirroring plugin.server.ts's `#diatonicvue-style` precedent;
      unused `vueApp` binding annotated. tsconfig: `test/` excluded — fixture
      configs are only type-aware inside the fixture's generated (untracked)
      `.nuxt` context, same rationale as the existing playground exclusion.
- [x] Phase 1 complete: 3/3 loose packages strict + green, one commit each
      (971373cac metadata, 5f111744f resolver, ecb6a25b0 nuxt-module)

### Phase 1 verification sweep (post-commit, 2026-12-12)

Full gate suite: metadata 0 · resolver 0 · core 0 · themes 0 · icons 0 ·
mcp 0 · nuxt-module 0 · **forms 14 · diatonicvue 1426 · volt 186 · showcase
2549** (unchanged packages hold; Phase 2 backlog = 4175).

Showcase 2678 → 2549: NOT a source improvement — the Phase-0 full
build:packages regenerated showcase's `.nuxt` (mtime-confirmed) after
the 2678 measurement; the gate extends `./.nuxt/tsconfig.json`, so the
generated context shifted (TS18046 441→257, TS2339 311→362 reshuffle
entirely in app-side `$appState`/Nuxt-global code; no new error
classes, none touching the Phase-1 type changes). Fresh-clone safety
confirmed: both apps carry `postinstall: nuxt prepare`, so `.nuxt`
exists after `pnpm install`. 2549 is the honest showcase baseline
going forward; re-measure if `.nuxt` regeneration shifts it again.

Full `build:packages` exit 0 · lint 0E/303W · tree clean after
side-effect restore.

### Checkpoint: Phase 1
- [x] metadata gate green (T1.1)
- [x] auto-import-resolver gate green (T1.2)
- [x] nuxt-module gate green (T1.3) — all three gates green, one commit each

## Phase 2: fix the mountain (dependency order)

- [x] T2.1 diatonicvue (1426 → 0 after batches 2.1-2.6; batches below)
  - [x] **Batch 2.1 — core base-props `.d.ts` mirrors** (−436, 1426 → 990):
        `baseComponentProps` / `baseEditableHolderProps` / `baseInputProps`
        were declared `Record<string, any>` in the hand-written mirrors under
        `packages/core/src/use*/`. The nested subpath `package.json` routes
        TS `types` to those mirrors (external consumers resolve the concrete
        `.ts` via core's `exports`), so vue-tsc's `defineProps` spread
        inference saw an index signature and dropped every base prop —
        `props.disabled` / `props.modelValue` / `props.size` / `props.unstyled`
        etc. vanished from the inferred props of all 159 components that
        spread them. Replaced the placeholders with faithful concrete
        prop-option shapes (verified against the `.ts` inference:
        `ObjectConstructor`/`BooleanConstructor`/`StringConstructor`,
        `type: null` stays `null`, `default: false` widens to `boolean`).
        TS2339 599 → 164; 5 previously-masked errors surfaced (Carousel
        `allowAutoplay`, ColumnFilter/InputChips/VirtualScroller instance
        members, SplitButton assignability) — real latent gaps, fixed in
        their own batches. Core gate still green; mirrors are type-only
        (bundler resolves `.ts` via `exports`, never reads the mirrors).
  - [x] **Batch 2.2 — TS2339 family** (−223, 990 → 767; TS2339
        164 → 4 — the 4 DatePicker `{}`-children sites are downstream
        of the implicit-any `event` cluster, land in batch 2.3):
        Bulk = Element narrowing via per-site `as HTMLElement` casts on
        `getNextElementSibling`/`getPreviousElementSibling`/`findSingle`
        results and event targets (repo precedent: ScrollTop.vue; util
        return types can't change — external dep). Frozen-column style
        reads switched to typed CSSStyleDeclaration named props
        (`insetInlineEnd`/`insetInlineStart`) with `|| '0'` — lib.dom
        has no string index signature (the TS7015 +14 cascade from the
        first cast round fixed in-batch, TS2345 back to 85 baseline).
        Root-cause fixes: TreeNode `inject<any>('$pcTree', undefined)`
        (bare `inject` inferred `undefined`, poisoned 8 errors),
        Tab/TabPanel `inject<any>('$pcTabs')`, DataTable/TreeTable
        `createLazyLoadEvent(): any` (callers extend the payload —
        public-API widening, flagged), Accordion activeIndex watcher
        cast (prop is `type: [Number, Array]`), VS `numItemsInViewport`
        local annotated `any` (both-orientation union; matches the
        file's `ref<any>` style). Every one-off classified bug vs
        faithful by fetching upstream 4.5.5 source and diffing.
        Confirmed upstream bugs FIXED (not preserved — per instruction):
        (1) VS loader slot read `d_numItemsInViewport.cols` — identifier
        never existed in either version, both-orientation loader path
        crashed; now reads the real `numItemsInViewport` ref.
        (2) ColumnFilter "no results" row bound Enter to
        `onRowClearItemClick` — never defined upstream, Enter crashed;
        now `clearFilter()`, matching the row's click handler.
        (3) InputChips chip slot passed `removeOption` in removeCallback
        — never defined (typo for `removeItem`, as the sibling Chip and
        chipicon slots use); invoking it crashed.
        (4) Carousel prev-button icon bound `slotProps.icon` while the
        next button binds `slotProps.class` — the icon slot only
        provides `class`, so the prev icon never received it; aligned.
        Kept faithful (verified, not bugs): Carousel
        `props.allowAutoplay` cast — the original read `this.allowAutoplay`
        inside `data()`, where it is undefined (data applied after
        `data()` returns), so `circular || undefined` in both; Switching
        to `allowAutoplay.value` would change autoplay semantics.
        d.ts mirrors corrected to runtime truth: Tree.d.ts
        togglericon/nodetogglericon/nodetoggleicon/checkboxicon scopes
        gain `class: string` (TreeNode passes it at runtime; additive);
        VirtualScroller.d.ts content-slot `rows`/`columns` are the
        rendered arrays, not numbers (DataTable reads `.length` off
        `rows` at 2892; no other consumer touches them).
        Gates: typecheck 794 → 767 (class diff vs 794 profile: TS2339
        −21, TS18048 −4, TS2322 −1, TS2769 −1 — zero increases, zero
        new files; SplitterPanel fully clean, TreeNode 13 → 5); eslint
        0E on all modified files; suite 3F/434P of 437 = baseline (same
        3 known failures: OrderList change-order + PickList dblclick/
        move-up proxy identity).
  - [x] **Batch 2.3 — implicit-any family** (−285, 767 → 482; family
        TS7006/7005/7023/7031/7034/7053 + variants TS7022/7024:
        278 → 1 — the 1 is DatePicker 1487 TS7053 `modelVal` index,
        deferred to 2.4). 36 files, annotation-only (no runtime
        change; suite confirms). Conventions applied:
        - Event/callback params annotated to MATCH the receiving
          handler's declared type (repo convention: `event: any`
          everywhere except Panel.vue, whose handlers declare
          `Event`/`KeyboardEvent` — mirrored faithfully).
        - Recursive `find*` navigation helpers (any-typed params,
          mixed element/null returns) → `: any` (ColumnFilter/2.2
          precedent; zero-cascade by construction — implicit return
          was already any). TreeNode's two array-returning helpers →
          `: any[]` (honest).
        - Evolving arrays get honest types where verifiable:
          `widths`/`sumsArray` → `number[]` (getOuterWidth/running
          sum), `panelsList`/`_panelSizes`/`processedItemsList` →
          `any[]` (VNode/wrapper pushes).
        - DatePicker (195 → 37; 122 replacements): `daylightSaving-
          Adjust`/`formatDateTime` stay `any` (Date would cascade
          return types); `onBlur` restructured via `const inputEl`
          (ASI hazard: statement starting with `(` after a
          semicolon-less line); `getName` names array → tuple
          `[number, string][]` (evolving-array cascade); tabIndex
          assignments numeric.
        - DataTable/TreeTable: `type: [Array, Object]` props resolve
          to any-call at `.filter`/`.some` sites — index sites cast
          `(x as any[])[i]`, callback params annotated;
          `_selectionKeys` declared `: any` (CFA narrows it to a
          bare `{}` at the index site — only the flagged
          declaration annotated, next-line-anchored);
          `multisortField(): number` per `sort(): number` contract.
        - ToastMessage icon-map index: severity (any) cast to the
          exact key union (per-site cast; behavior-identical).
        - InputChips paste filter `(val: string)` — split() contract.
        Gates: typecheck 767 → 482 (class diff: TS7006 −204,
        TS7023 −22, TS7005 −20, TS7034 −13, TS7053 −10, TS7024 −4,
        TS7022 −2, TS7031 −2, TS2339 −4, TS18046 −4 — cascades
        resolved in-batch; zero increases, zero changes in
        unmodified files); eslint 0E on all 36 files with
        per-file warning counts identical to HEAD (82W all
        pre-existing); suite 3F/434P of 437 = baseline (same 3
        known failures).
  - [x] **Batch 2.4 — null/unknown family** (−208, 482 → 274, two rounds
        under one gate; TS18046 86→0, TS18047 15→0, TS18048 57→0,
        TS18049 15→0, TS2531 6→0, TS2488 14→2, cascades TS2345 −6,
        TS2571 −7, TS7053 −1 (the deferred DatePicker modelVal),
        TS2363/TS2493/TS2698 −1 each). 38 files (37 diatonicvue + core
        d.ts). Root fixes first:
    - Bare `type: Array` props inferred `unknown[]` and broke every
      iteration/index site. `PropType<...>` mirrors the component's
      .d.ts where one exists (DatePicker disabledDates → `Date[]`,
      PageLinks value → `number[]` — its getPTOptions/
      onPageLinkClick/ariaPageLabel all take number), else `any[]`
      per repo convention. Round 1: menu family models + 5 menu-sub
      items props + PickList/OrderList killed 12 TS2488s; round 2
      extended the pattern to MeterGroup(+Label), FileContent,
      ColumnFilter, DataTable/treetable-HeaderCell multiSortMeta,
      CascadeSelectSub options/activeOptionPath/level. Vue 3.5
      absorbs `default: null` (type stays non-optional); PropType
      alone does NOT remove `| undefined` without a default.
    - Core DiatonicVue.d.ts `locale?: ` → required: install() always
      mergeKeys(defaultOptions, options), so a full locale is
      guaranteed — kills 25 TS18048s repo-wide (DatePicker 23,
      MegaMenu/Menubar cascades). Dock.vue `model` is `type: null`
      — untouched.
    - Deref-before-null-check sites get non-null `!` (84 `.value!`
      precedents; runtime identical): outside-click containers
      (AutoComplete/MultiSelect/Listbox/DatePicker), TabMenu
      activeItem (original quirk kept — NB comment), Carousel/
      GalleriaItem/GalleriaThumbnails activeIndicator (6 sites),
      ScrollTop parentElement (one count-4 anchor fixes its
      TS18047 + 3 TS2531s in one pass).
    - TS2531 fold-in (6, pre-existing; same null family the
      18046-49 filter missed): ScrollTop ×3, InputNumber
      `parseValue(...)!` ×2 (`null > 0` → false preserved; number
      stays comparable to the narrowed union, no TS2365), BodyCell
      `getCurrentInstance()!.` (ScrollTop's own precedent).
    - Use-site guards where the guard exists upstream but TS
      can't correlate it: TreeSelect options (sole caller checks
      length), JumpToPageDropdown `(pageCount ?? 0)` (undefined →
      0 iterations == `i < undefined` false; required/default
      rejected — Paginator.d.ts cascade), InputNumber
      maxFractionDigits `as number` (always resolved for the
      styles InputNumber uses; `?? 0/3/Infinity` would CHANGE
      behavior), DatePicker `s!` under the showSeconds gate.
    - DataTable cloneFilters destructure annotated `[string, any]`
      (TS6 infers unknown from Object.entries(any)); modelVal
      `: any` ends the evolving-let inference (2.3 deferral).
    - Mirror corrections (d.ts → runtime truth): VirtualScroller
      content-slot itemSize → `any` (always bound at
      VirtualScroller.vue:1059, prop default 0; same interface
      already types spacerStyle/contentStyle any; dropping just
      `| undefined` would trade TS18048 for TS2365 at DataTable's
      `rows.length * itemSize`); AccordionHeader toggleicon slot
      gains the `{ active, class }` scope the runtime binds
      (AccordionHeader.vue:196).
    - Behavior: type-level everywhere EXCEPT CascadeSelectSub's
      internal props gaining defaults (options/activeOptionPath
      null, level 0 — parent always passes all three; component is
      not in package.json exports). DatePicker disabledDates'
      `value: null` typo key kept verbatim (upstream quirk; Vue
      ignores unknown option keys).
    - Deferred to 2.5 (root cause = prop-shape misdeclaration, not
      null-deref): TS2488 ×2 — DataTable 977 spreads `selection`
      (`type: [Array, Object]`), TableFooter 55 iterates `columns`
      (declared `type: Object`, array at runtime). Plus the
      PickList/OrderList leftovers (OrderList 308/316 + PickList
      592/600 TS2345 Element→HTMLElement; PickList 741/806 TS2322).
    - Gates: typecheck 482 → 274, clean class diff (zero increases;
      only non-edited files that moved are MegaMenu/Menubar via the
      core locale cascade); eslint 0E on all 38 files with per-file
      warning counts identical to HEAD (72W all pre-existing);
      suite 3F/434P of 437 = baseline (same 3 known failures).
    - NB: sub-bullets use 4-space nesting on purpose. The 8-space
      pseudo-bullet style parses as one 4.6k-char paragraph, and a
      paren-dense paragraph trips catastrophic backtracking in the
      markdown/no-reversed-media-syntax regex (@eslint/markdown 8.0.3
      under eslint 10). Keep the 2.5/2.6 records in this nested form.
  - [x] **Batch 2.5 — assignability family** (−120, 251 → 131 clean;
        TS2345 79→0, TS2322 38→0, TS2488 2→0, incidental TS2367 −1
        SpeedDial 331). 57 files (56 diatonicvue + core Utils.d.ts),
        four rounds under one gate (1a appendTo mirrors, 1b `??
        undefined` use-sites, the 119-site main apply, straggler
        casts).
    - PropType mirrors converge .vue prop declarations onto the
      component .d.ts types cross-component imports already resolve
      to: filterFields → string[] (Listbox/Select/MultiSelect —
      FilterService.filter's own signature), rowsPerPageOptions →
      number[] (DataTable/DataView/TreeTable), SplitButton model →
      MenuItem[], InputChips modelValue → any[], TreeSelect options
      → TreeNode[] + filterBy → string | fn, TableBody value →
      any[], Divider layout → 'horizontal' | 'vertical', plus
      round 1a's 14 overlay senders' appendTo → HintedString
      ‹'body' | 'self'› | HTMLElement. Published types unchanged
      (the d.ts was already the published source) except Divider:
      its d.ts keeps HintedString (editor-hint marker) while the
      .vue now states the plain union — flagged.
    - ref‹any› for DataTable/TreeTable d_sortField/d_sortOrder
      (Accordion/TieredMenu/DockSub precedent) ends the TS2345
      cascade into sort callbacks and v-bind reads.
    - Non-null `!` at guarded derefs (overlay containers, focus
      inputs, picker, editorElement, previewButton, stateString,
      sortFn(), DatePicker styles/s) and per-site `as HTMLElement`
      at @primeuix/utils focus/position/visibility call sites (the
      repo's element-narrowing convention): CascadeSelect ×4 +
      position pairs, PanelMenu ×2, SpeedDial ×3, TreeTableRow ×2,
      TreeSelect, TabList, Listbox, OrderList/PickList scrollInView
      second args, Select isVisible, AccordionHeader focus(
      findHeader(...) as HTMLElement) (findSingle returns Element |
      null — `!` alone insufficient).
    - Signature widenings where the param is genuinely wider:
      Timeline getKey/getPTOptions + TreeTable setTabindex index →
      number | string (v-for indices; bodies arithmetic-free),
      InputMask caret first/last → number | null (null is real and
      handled — call-site `!` rejected), core
      ConnectedOverlayScrollHandler listener → (event?: any)
      => void (TieredMenu passes an event-taking listener; core
      d.ts change — flagged; single declaration, diatonicvue tsconfig
      paths map @diatonicvue/core/* → packages/core/src).
    - Runtime-identical coercions: Number(i) at v-for index
      receiver sites (BodyRow/TableHeader ×2/TreeTableRow/TreeTable
      1231 + ColumnFilter ×2 — downstream arithmetic/.splice make
      widening the receiver unsafe), parseInt(String(...))
      (Carousel/TabList) + parseFloat(String(...)) (Splitter) where
      the operand is a numeric union, setAttribute('true'
      /'false') string literals (Slider ×2, Splitter ×2 — DOM
      output identical), `!!` at three boolean returns (FileUpload
      uploadDisabled's `fileLimit &&` can yield 0, AutoComplete
      dirty read truthy-only, HeaderCell ×2 sorted), mergeProps
      (asAttrs.value ?? {}) ×3 (Vue's runtime skips falsy args),
      PickList sourceList/targetList computeds null → undefined
      (spec only asserts .length).
    - Template attribute nullability: tabindex `: null` → `:
      undefined` ×3 + aria-sort `?? undefined` ×2 (Vue omits null
      and undefined attributes identically) + round 1b's 9
      aria/focus-id `?? undefined` use-sites.
    - DataTable (props.selection as any[]) at the 974 `|| []` and
      the 1025/1335 spreads + (props.expandedRows as any[]) at
      2022 — the [Array, Object]-prop spreads (the file's own
      1211/1212 casts are precedent). NB: 1025/1335/2022 were not
      in the 251 baseline — tsconfig's incremental:true typecheck
      surfaced one TS2488 per run in source order across rounds
      (977 → 1025 → 1335 → 2022); the gate number is a clean run
      with tsbuildinfo removed. Package-wide audit: DataTable is
      the only file with spreadable [Array, Object] props
      (TableBody/BodyRow declare them but never spread/iterate; no
      call-spread or array-destructuring forms anywhere).
    - RowCheckbox/RowRadioButton: the inventory's TS2322 was
      misattributed to :model-value — the failing binding is :
      disabled="$attrs.disabled" (unknown → boolean | undefined;
      Checkbox.d.ts modelValue is any). Fixed via an isDisabled
      computed casting in script: vue's expression compiler does
      NOT strip template `as` casts (verified against
      @vue/compiler-dom — output keeps `as boolean`), so template
      casts are unusable repo-wide.
    - One-offs: Chart type as keyof ChartTypeRegistry (+ type
      import), ScrollTop behavior as ScrollBehavior (d.ts says
      string — convergence cast), Chip aria-label `label === null
      ? undefined : String(label)` (Vue omits null and undefined
      attributes identically), VirtualScroller (currentLast as
      number) (evolving union; Math.min coerces identically),
      InputNumber validator `value as string` + addWithPrecision
      (currentValue as number, step) (Number() rejected — would
      turn non-numerics into NaN), DataView sortFn()!, BodyCell
      invokeElementMethod 'click' as keyof Element ×2 ('click' is
      not keyof Element), SpeedDial focusedOptionIndex → ref
      ‹number | string | null› (holds a DOM id string at runtime;
      incidentally clears 331's TS2367), TableFooter Object
      .values(props.columns) (the Record case threw at runtime;
      arrays identical), equals field arg `props.dataKey as
      string` ×3.
    - Behavior: type-level everywhere except TableFooter's Record
      iteration (previously a runtime throw) and the PickList
      computeds' null → undefined — DOM output identical for the
      setAttribute/tabindex/aria/Chip changes.
    - Gates: typecheck 251 → 131 clean (zero increases; zero
      changes in unmodified files — all 49 per-file diffs are
      decreases in modified files); eslint 0E on all 57 files with
      per-file warning counts identical to HEAD (75W all
      pre-existing); suite 3F/434P of 437 = baseline (same 3 known
      failures).
  - [x] **Batch 2.6 — remainder** (−131, 131 → 0 clean; diatonicvue's
        final batch: TS2554 51→0, TS2769/TS2362/TS2363 13 each→0,
        TS2365 11→0, TS2551 7→0, TS2367 6→0, TS2698 5→0, TS7015
        4→0, TS2464/TS2722/TS2774 2 each→0, TS2571/TS2630 1→0).
        41 files (40 diatonicvue .vue + core's Api.d.ts); one
        apply round with per-replacement count assertions (97
        entries / 111 replacements, check-all-then-write-all) +
        3 lint follow-ups.
    - TS2554 (51), two shapes: (a) drop the extra argument at
      call sites whose decl takes fewer params — JS ignores
      extras, so runtime-identical ×39: 0-param key handlers
      called with `(event)` (AutoComplete ×3, DockSub,
      InputChips ×2, Listbox ×2, MultiSelect, SpeedDial,
      TreeNode, TreeTableRow ×2, TabMenu/Steps
      findFirst/LastItem ×4, Steps onItemKeydown, TreeTable
      onColumnHeaderClick, Splitter touchmove/touchend), plus
      CascadeSelect getOptionGroupLabel level, Slider onBlur
      index ×2, DatePicker shouldSelectDate, ColorPicker/
      InputNumber lazy-dispatch arrows ×8, SpeedDial `$dt`
      ignored fallback arg ×6 (`$dt` runtime + d.ts are 1-param);
      (b) make an already-omitted call's param optional ×12
      (Steps onItemClick index, Slider onDragStart/
      onMouseDown/onKeyDown index, PanelMenuList items,
      DataTable resizeTableCells nextColumnWidth, InputNumber
      updateInput valueStr, VirtualScroller calculateFirst/Last
      _isCols). Steps index typed `any` — `number` would cascade
      (prop is `type: Number, default: 0`), and `any` matches
      the `event: any, item: any` convention.
    - getOffset arithmetic (TS2362/TS2363 ×26): per-site
      `as number` on `.left`/`.top` — the d.ts returns
      `number | string`, runtime numbers only (ConfirmPopup,
      Popover, TabList, TabMenu, TabView, DataTable decls
      1587/1597/rowY, TreeTable decls 848/858). TS2365 ×11:
      `Number(...)` around v-for index arithmetic in templates
      (Carousel ×4, AutoComplete, TreeTable, Paginator ×4 —
      compile-verified: `String`/`Number` lower to bare
      whitelisted global refs, safe for the JS build),
      DataTable rowY cast, BlockUI drops `> 0` off a boolean.
    - TS2551 ×7: FilterService d.ts gains a value-side
      `const filters` (flagged below; the runtime object
      already exists — FilterService.js), ContextMenu/
      TieredMenu `const newItem: any`, InputChips
      `(window as any).clipboardData`, HeaderCell
      multiSortMeta element cast.
    - TS2367 ×6: paginatorPosition dead-clause simplification
      in DataTable/DataView/TreeTable —
      `v !== 'bottom' || v === 'both'` ≡ `v !== 'bottom'` for
      every runtime input (prop is bare `type: String,
      default: 'bottom'` → `string`); behavior-neutral
      simplification, consistent with the BlockUI
      redundant-comparison precedent.
    - TS2698 ×5: BodyCell/ColumnFilter `getColumnPT(): any`
      return (the `.icon` spread is `unknown` off mergeProps'
      `Record<string, unknown>`). TS7015 ×4: CSSOM camelCase
      (Dialog userSelect, ScrollPanel maxHeight ×3 — same
      CSSOM property, runtime-identical). TS2722 ×2:
      `slots.default!()` (Accordion/TabView — still throws if
      absent, as today; `?.()` would change behavior).
      TS2774 ×2: `!!stopSlideShow` (Galleria ×2). TS2630:
      Image's dead `toolbarRef = el` self-assignment quirk
      gets `@ts-expect-error` (precedent: nuxt-module
      plugin.client.ts). TS2571: HeaderCell
      `multiSortMeta[metaIndex] as any` (prop `type: Array,
      default: null` → `unknown[]`).
    - TS2769 ×13: CurrentPageReport wraps every numeric
      replaceValue in `String(...)` ×6 (replace does ToString
      anyway — provably identical; the `{first}` ternary keeps
      its multi-line form for antfu/reasonable-newline),
      InputNumber `as Intl.NumberFormatOptions` casts ×6,
      DataTable `Object.fromEntries` gets a type predicate
      `(entry: any): entry is [any, any]`. TS2464 ×2:
      MultiSelect `String(checkboxIcon)` computed key —
      identical ToString coercion incl. the `{undefined:
      true}` quirk.
    - Lint follow-ups: orphaned params renamed to the lint-
      sanctioned `_` prefix with NB comments (TreeTable
      onColumnKeyDown `_col`, TreeTableRow onKeyDown `_item` —
      both exposed facades keep their 2-param decls;
      TreeTableRow's template binding is bare `onKeyDown`, so
      `item` was always undefined at runtime anyway);
      `unused-imports/no-unused-vars` checks args even though
      `no-unused-vars` has `args: 'none'`.
    - Behavior: type-level everywhere except the flagged
      paginatorPosition simplification (equivalence proven
      above); dropped args, optional-ized params, Number/
      String wraps and CSSOM camelCase are provably
      runtime-identical. No DOM/behavior-affecting changes.
    - Gates: typecheck 131 → 0 clean (zero increases, zero
      changes in unmodified files — trivially, no errors
      remain anywhere); eslint 0E on all 41 files with
      per-file warning counts identical to HEAD (98W all
      pre-existing); suite 3F/434P of 437 = baseline (same 3
      known failures: OrderList change-order, PickList
      dblclick/move-up).
- [x] T2.2 icons/forms `.vue` layers — re-verified after the
      diatonicvue/core cross-package changes; forms' residual 14 fixed
      to 0 (one commit).
  - icons: gate re-run post-batches — still 0 (exit 0). icons
    imports only @diatonicvue/core (root/base/usebase); the batch
    changes (base-props mirrors, FilterService d.ts, DiatonicVue
    locale) don't touch it.
  - forms: 14 → 0 (Form.vue ×12, FormField.vue ×1, third-party
    zod d.mts ×1). No commit had touched packages/forms — all 14
    were pre-existing since Phase 0's count, unchanged by the
    cross-package work.
  - Form.vue `useForm(props)` TS2345: PropType mirrors (2.5
    pattern; `[String, Object] as PropType<...>` precedent) —
    resolver → `NonNullable<useFormOptions['resolver']>`, the four
    validateOn* `[Boolean, Array]` → `boolean | string[]` (bare
    inference was `Function` / `boolean | unknown[]`). Runtime
    constructors untouched; mirrors converge the .vue onto the
    published FormProps/useFormOptions types.
  - useform/index.d.ts `defineField` mirror was wrong about its own
    runtime: declared `{ state, props }`, runtime returns
    `[_states[field], props]` (array — Form.vue destructures
    `[, fieldProps]`, hence TS2488). Mirror fixed to the tuple;
    flagged (published type change). Zero in-repo consumers of
    defineField/useForm outside forms itself (repo-wide grep).
  - Form.vue:77 omit: @primeuix/utils d.ts is `omit(obj: unknown,
    ...keys: string[]): unknown` — the array-arg call was TS2345
    and the `unknown` return broke 9 destructured props. Runtime
    accepts array and varargs identically (node probe: same
    results), so the call switched to varargs literals + cast
    `as Omit<useFormReturn, 'handleSubmit' | 'handleReset'>`. The
    batch's only runtime-affecting edit — probe-proven identical.
  - FormField.vue:67 TS2538: TS 6.0.3 rejects undefined-containing
    index keys (`name: { default: undefined }` → `string |
    undefined`) even against `any` targets — probe-verified (an
    explicit `declare const an: any` still errors; older TS allowed
    it). Fixed with `props.name as string`; runtime-neutral (the
    lookup fell through to `|| {}` when unset).
  - zod resolver TS2614: @primeuix/forms@0.1.0 (npm latest) zod
    d.mts imports `ParseParams` from 'zod' — zod-3-era types vs the
    repo's security-pinned zod ^4.6.6 (GHSA-mrhx-c7xc-m3w5 note in
    pnpm-workspace.yaml), where the member doesn't exist.
    Unpatchable third-party d.mts; `src/resolvers/zod` excluded from
    the gate (tsconfig exclude + in-file comment). No source
    consumer of any resolver re-export (grep: build-cache chunks
    only); joi/yup/valibot/superstruct re-exports stay gated and
    clean. Revisit when @primeuix/forms ships zod-4 types.
  - Lint: `perfectionist/sort-imports` is active for the forms scope
    (same-module type-import must precede the value-import) —
    imports moved to the top; the earlier "no import-sort rule"
    note was diatonicvue-scope.
  - Gates: forms typecheck 14 → 0 (exit 0) · icons 0 (exit 0) ·
    eslint 0E on the 4 modified files with warning counts identical
    to HEAD (0W) · forms has no test script and diatonicvue never
    imports forms, so the suite baseline is untouched · tsconfig is
    consumed only by the typecheck script (grep) — build unaffected.
- [x] T2.3 volt (186) — 82 files: 80 volt (68 docs + 12 app-layer) +
      2 published diatonicvue d.ts mirrors. Measured baseline 184 errors
      / 81 files → 0 clean, in gate-checked passes:
    - Phase A (data + published types): ProductService/
      CustomerService/CarService export `Product`/`ProductWithOrder`/
      `Customer`/`Car` interfaces (`generateCar(id: number): Car`);
      Checkbox.d.ts icon slot gains `dataP: string` (Checkbox.vue:219
      binds it — flagged); Tab.d.ts `value` → optional (Tab.vue
      `default: undefined` — flagged).
    - Phase B (app layer): AppConfigurator palette refs typed
      (`palette[key]!` — noUncheckedIndexedAccess); use-volt-layout
      `Announcement` interface + `announcement!.id` + 4 template
      `?.`; AppTopBar `ref<HTMLElement | null>` + typed
      scrollListener + `event: Event` + null-guarded addEventListener
      (a null listener is a DOM-spec no-op); FilesCard; CodeHighlight
      `Directive`/`DirectiveBinding`; OverlayBadge BadgeProps import;
      ButtonGroupDoc live import; Menu/Popover defineExpose facades
      `(event: Event, ...)`; nuxt.config keeps `as: 'font'` +
      script-side cast.
    - Passes 1-4 (docs): typed list refs (`ref<Product[] | null>`
      etc., first-line type imports); handler params (DataTable/
      MultiSelect/Select/Tree event types, `TreeNode`, `Event`); `!`
      at script use sites only (sales/customers/products/cars refs,
      `items.value[i]!`); inputotp `ref('')` x7 (the watch treats
      ''/null/undefined identically); rating/slider `ref<number>()`;
      autocomplete family (AutoCompleteCompleteEvent; GroupDoc
      `ref<any[]>([])` — suggestions prop rejects null, runtime
      `|| []` neutral); tree nodes → `ref<TreeNode[] | undefined>
      (undefined)` (value prop has no null, falsy-checks neutral),
      selection → `ref<TreeSelectionKeys>()`, ControlledDoc
      expandedKeys → `ref<TreeExpandedKeys>({})` (fixes TS7053);
      severity `return null` → `return undefined` (Tag severity
      null/undefined both falsy; live region only — the doc code-
      string copies are display-only and never edited);
      LazyVirtualScroll splice.apply → direct splice (identical
      semantics) + `ReturnType<typeof setTimeout> | null`;
      multiselect InvalidDoc `ref<any[] | null>` (NOT `ref([])` —
      would flip the initial `:invalid="selectedCities?.length === 0"`
      state); paginator CustomDoc `(event) => rowChangeCallback(event.
      value)` → `rowChangeCallback($event.value)` — template TS
      survives compilation and breaks the JS build, so the pure-JS
      form; identical call.
    - Conventions held: `event: Event` default param type; `as`/`!`
      forbidden in templates (the expression compiler does not strip
      them — JS build); type imports first line; iterate-file rule
      (keep `| null` refs + `!` at the use site, never `ref([])` —
      null≡[] for display but slot-gating could change behavior).
    - Gates: volt typecheck 184 → 0 (re-run clean after the lint
      --fix); eslint 0E on all 82 modified files with per-file
      warning counts identical to HEAD (12 style errors — import
      order / member delimiters — auto-fixed); suite 3F/434P of 437
      = baseline (the two d.ts changes are type-only; volt has no
      test script).
    - Behavior: type-level everywhere. Runtime-neutral set:
      null → undefined attrs (Vue omits both identically), inputotp
      '' init, AppTopBar null-listener guard, paginator $event
      refactor, direct splice. No DOM/behavior-affecting changes.
- [x] T2.4 showcase (2678; library-side shrinks as diatonicvue lands) —
      complete 2026-12-14: 26 batches, gate run38 = 0 (fully green).
    - Batch 1 (library-side + appState): gate run4 baseline 1595
      errors / 0 library errors → run6 1398 (-197); the `$appState`
      unknown cluster is fully gone (zero appState errors remain;
      TS18046 221 → 37, all remaining are designerService/other).
      Root-cause chain (proven): app-side plugins don't import
      `defineNuxtPlugin`, so their default export is `any`; its
      `InjectionType` weaves a `$${string}: unknown` pattern index
      into `ComponentCustomProperties`, making
      `globalProperties.$appState` unknown app-wide. Components
      with `defineProps` lose the pattern index in their ctx shape
      (TS2339 "$appState does not exist"); components without it
      get TS18046 unknown. The explicit augmentation survives both
      ctx shapes (verified: `$dialog: DialogServiceMethods` already
      appears in the strict ctx).
    - Library-side (nuxt-module, dev-only): `types/nuxt-virtual.d.ts`
      stubs `#imports` via `declare module`; `plugin.client.ts`
      default export annotated `const plugin: unknown` — the
      annotation is load-bearing: consuming apps weave
      `InjectionType<typeof import(<this file>)>` into their NuxtApp
      augmentation, so an inferred type here would be
      self-referential (TS7022). Stub not published (`files:
      ["dist"]`); nuxt-module gate EXIT 0, eslint 0E + 1 warning
      == HEAD.
    - showcase `nuxt.config.js`: top-level `alias,` — Nuxt emits the
      workspace `diatonicvue`/`@diatonicvue/core`/`@diatonicvue/icons` paths
      into the generated tsconfig only from the top-level alias (the
      vite/nitro aliases affect bundling only); app imports now
      resolve against the workspace sources. Gate-scope alignment,
      flagged.
    - appState: `composables/useAppState.js` → `.ts` (44 explicit
      extensionless imports + the `.nuxt` auto-import re-export
      unaffected). Exported `AppState` + nested interfaces mirror
      the `plugins/app-state.js` initial state: `preset: string`
      (NOT a literal union — keeps the AppConfigurator:190/414
      backlog intact), `announcement: Announcement | null`
      (news.json shape + optional template fields),
      `designer.activeView` union `'dashboard' | 'create_theme' |
      'editor'`, `theme.preset: ThemePreset | null` — TP3 shape
      (named components/semantic/primitive/extend + string/symbol
      index signatures; a bare `Preset<Record<string, any>>`
      degrades members to unknown, probe-verified); `ticket`/
      `csrfToken` optional (the signOut literal writes `ticket`,
      omits `csrfToken` — zero behavior change vs editing the
      literal). `declare module 'vue'` augments
      `ComponentCustomProperties.$appState` (the project's own
      `.nuxt/types/plugins.d.ts` augments `'vue'` the same way).
      Composable: explicit `AppState` return type, no body casts
      (only `getCurrentInstance()!`).
    - Call-site conventions: `!` at script sites where runtime-safe
      (10 csrf header sites — ofetch headers need `Record<
      string, string>`; `announcement!.id` — reachable only when
      newsActive ⇒ announcement set; `preset!`/`config!` at
      post-activation use sites); `?.` at read-only template sites
      (`announcement?.`, `preset?.primitive` — valid JS and the
      short-circuit propagates narrowing); v-model sites that would
      need `!`/`?.`/`as` on the LHS moved to script-side computed
      (the runtime compiler emits expressions verbatim —
      probe-verified `v-model="a!.b"` → `(_ctx.a!.b) = $event`
      invalid JS; `v-model="computed.x"` → `$setup.computed.x =
      $event`, valid via proxyRefs unwrapping, mutates the
      underlying reactive object). DesignBorderRadius (template-
      only) gained a `radiusTokens` computed for its 6 v-models;
      DesignSettings a `themeConfig` computed for 2 font v-models.
    - route.name indexing: vue-router 5's `RouteRecordNameGeneric =
      string | symbol | undefined` breaks `Record<string, any>`
      indexing — `as string` at 2 sites (DesignEditor, Design-
      Component).
    - DesignTokenField `items = ref(null)` →
      `ref<DesignerAcToken[]>([])` — pre-existing bug unmasked by
      the acTokens typing (baseline already errored on
      `items.value = []` and `:suggestions="items"`; the now-
      concrete filter RHS added a third). Runtime-neutral:
      AutoComplete reads `props.suggestions || []` (AutoComplete.
      vue:271-272), null ≡ []. Fixes 3 errors.
    - default.vue: removed the dead `:data-p-theme="$appState.theme"`
      binding — the field never existed in the plugin state; the
      binding rendered `undefined` and Vue omits undefined
      attributes, so removal is zero runtime diff. Flagged (DOM-
      adjacent).
    - Gates: showcase typecheck 1595 → 1398; comm-diff vs run4:
      zero true new error entries — the 34 diff lines are 20
      DesignTokenField + 13 DesignSettings line shifts (import /
      computed edits) and the AppConfigurator:190 TS7053 wording
      change ('any'→'string', same error, flagged). 32 unedited
      files shed 59 errors purely from the augmentation (reductions
      only). eslint gate: all modified files 0E, per-file warning
      counts identical to HEAD (W=5). nuxt-module gate EXIT 0.
      diatonicvue suite 3F/434P of 437 = baseline (no diatonicvue files
      touched). Code deltas: TS18046 -184, TS2339 -10, TS2322 -2,
      TS7006 -1.
    - Behavior: type-level everywhere except the two flagged
      runtime-adjacent items (dead-binding removal, items ref
      init); both proven runtime-neutral above.
    - Remaining 1398 are pre-existing backlog, unchanged
      locations/codes: designerService unknown (19), `$fetch`
      destructure data/error (14+), implicit-any params (~430),
      never-refs, props-undefined shapes, demo-data shapes,
      DesignSemantic `SEMANTIC_ORDER` TS2304×4 (real pre-existing
      bug, out of scope). App-side batches follow (services
      .js→.ts + TS2307, DocApi infra, designer, doc/datatable
      samples, landing, template animations, demo components).
    - Batch 2 (TS2307 module-resolution family): 21 TS2307 → 0;
      gate 1398 → 1377 (run7) → 1340 (run8).
      - Causes: 16 real imports used a leading slash
        `/service/*` (resolves against the filesystem root, not
        the app root — the app convention is `@/service/*`);
        5 imports of `.vue` components omitted the extension
        (3 pages: avatar/breadcrumb/datepicker AccessibilityDoc,
        TemplateDoc; 2 dynamicdialog demos: FooterDemo,
        ProductListDemo). Line-addressed sed for the leading
        slashes — FormsDoc's display-only code strings keep
        their `/service/` copies (:48/:93), never edited.
      - Same-line unmasking trade: while the imports failed, the
        service was `any`, so `.then(data => ...)` had implicit-
        any `data` (TS7006 ×16) and the assignment to `Ref<null>`
        silently passed. Once resolved, `data` is typed → TS7006
        gone ×16, latent TS2322 (`Ref<null>` ← array) surfaces
        ×16 on the same lines.
      - Root fix (DesignTokenField precedent): 15 treeselect-
        family files `const nodes = ref(null)` →
        `ref<TreeNode[]>([])` + `import type { TreeNode } from
        'diatonicvue/treenode'` (the canonical source — TreeSelect.
        d.ts imports from the same path; TreeNode requires only
        `key`, the service data shape is assignable). DataTableDoc
        `ref<any[]>([])` — DataTable's `value?: readonly T[] |
        undefined | null` with T=any matches the prop contract
        until the services .js→.ts batch exports Product.
        Runtime-neutral: TreeSelect falsy-checks options
        (`props.options?.forEach`, `!props.options || length ===
        0`, null ≡ []); DataTable's prop explicitly allows null
        and [] renders the same empty state.
      - Bonus: the typed refs also clear 21 backlog template-
        binding errors (`:options="nodes"` null → `TreeNode[] |
        undefined`).
      - Gates: run7 comm-diff = −21 TS2307, −16 TS7006, +16
        TS2322 (the unmasking trade, same lines). run8 comm-diff
        = −37 TS2322 (16 assignments + 21 template bindings);
        the 3 "new" FormsDoc lines are pure +1 shifts from the
        type-import insertion — their run7 twins at 115/139/140
        are in the fixed set; zero true new entries. 16 of the
        20 batch files are now error-free; FormsDoc keeps its
        3-error forms-docs-family backlog ($form slot access +
        implicit-any onFormSubmit — same pattern in 33 files,
        ~97 errors, future batch); ExampleDoc keeps its
        pre-existing TS18048 (in-place edit, no shift). eslint
        gate: 0E, per-file warnings identical to HEAD (W=16).
        diatonicvue suite 3F/434P of 437 = baseline (no diatonicvue
        files touched).
      - Behavior: type-level except the 16 ref inits null → []
        (proven neutral above). Flagged.
    - Batch 3 (services .js→.ts): 8 services converted via `git mv`
      (history preserved); gate 1340 → 1344 (run9) → 1340
      (run10), net zero — 52 backlog errors reworded, 0 new after
      the two unmasking fixes.
      - Method: mirror volt's T2.3 typed pattern, data preserved
        exactly (volt↔showcase diffs are branding only, e.g.
        `diatonicvue.png` vs `primeng.png`; volt files NOT copied).
        Three exported interfaces extracted verbatim from volt
        (Product/ProductWithOrder, Customer, Car) and prepended;
        annotations: `getProductsData(): Product[]`,
        `getProductsWithOrdersData(): ProductWithOrder[]`,
        `generateCar(id: number): Car`, `getIcon(id: string)`.
        CountryService/EventService/NodeService/PhotoService are
        pure renames (0 content diff — matching volt's passing
        versions, 0 diff lines). No explicit `.js` service imports
        anywhere (grep-verified); the tsconfig `allowJs` without
        `checkJs` resolved them by extension.
      - Strict-check unmasking (the converted files are now
        checked; run9 +4, all fixed): LazyLoadDoc.vue(399,21)
        TS2554 — `CustomerService.getCustomers()` with 0 args;
        probe-verified the `.js` era tolerated under-arity calls
        (strict + allowJs + !checkJs, exit 0) while `.ts`
        enforces arity. Fix: `params?: Record<string, any>` —
        the body already guards falsy params (`params ? … : ''`);
        the only 0-arg call site is LazyLoadDoc:399 (184/316 are
        display-only doc strings). IconService TS7034/TS7005 ×3 —
        `const icons = []` evolves inside a method closure
        (getIcon pushes later); fix `const icons: any[] = []`
        (volt's IconService lacks this code, so volt never hit
        it).
      - 52 backlog errors reworded, same file:line:code, message
        text only: `Product[]` (46) / `Product[][]` (3) / `Car[]`
        (2) / `ProductWithOrder[]` (1) replace inline literal
        shapes in pre-existing `Ref<null>`-assignment messages.
        Flagged per the batch-1 AppConfigurator:190 precedent.
      - Gates: run9→run10 comm-diff = 0 new, exactly the 4 fixes;
        vs run8 net 0 (the 52 rewordings). eslint gate: 8 renamed
        files 0E/W=0 (HEAD baselines empty for the new paths —
        the `.js` originals were 0E/0W). diatonicvue suite 3F/434P
        of 437 = baseline (no diatonicvue files touched).
      - Behavior: type-level everywhere; the optional param and
        the `any[]` annotation are both type-only.
    - Batch 4 (forms-docs family): 34 files / 128 errors scoped
      from run10; 127 resolved (run11 = 1213), 1 deferred.
      - Root cause (probe-verified, /tmp/opencode/probe-formslot):
        volar's slot inference DROPS the `v-bind="states"` spread
        on `<slot>` — a minimal mimic AND the real Form.vue both
        reproduce the showcase's `{ register; valid; reset }` slot
        type, so every `$form.<field>` access was TS2339 (69
        errors). Runtime truth: `states` is `groupKeys(_states)` —
        a NESTED tree built from dotted field names
        (useform/index.js 37-50) — so the docs'
        `$form.country?.name?.invalid` matches runtime, not the
        inferred type.
      - Library (2 changes, flagged): Form.vue gains `defineSlots`
        declaring `{ register, valid, reset } & [key: string]:
        any` (type-only macro, zero runtime delta; probe-verified
        the nested accesses pass AND the real `<slot>` bindings
        still satisfy the declaration — forms' own `vue-tsc -p`
        exits 0). Form.d.ts mirror index signature
        `[key: string]: FormFieldState` → `any`: the flat mirror
        contradicted groupKeys' nesting; widening, non-breaking.
      - Docs: 32 files got `onFormSubmit({ valid }: { valid:
        boolean })` (bulk; one occurrence each — DynamicDoc and
        SubmitDoc have different handler shapes). Per-file:
        autocomplete typed refs `ref<{ name, code }[]>([])` +
        `search(event: AutoCompleteCompleteEvent)` (type import
        resolves via the dir package.json `types` — the same
        mechanism as the existing TreeNode imports); datepicker
        `z.preprocess` param `(val: any)` (zod v4 contextually
        types it `{} | undefined` — probe-reproduced); BasicDoc/
        ValidateOnDoc resolver `values: Record<string, any>` +
        `errors: Record<string, any[]>`; StatesDoc `values`
        annotation + `username: [] as { type, message }[]`
        (never[] pushes); ResolversDoc resolver ref widened to
        `(e: any) => any` (five resolver libs can't share one
        inferred type) + `changeResolver(schema: string)` +
        Custom-branch errors typed; SubmitDoc `e` annotated with
        the full FormSubmitEvent shape (the doc's own subject);
        formfield/ResolverDoc `customPasswordResolver`
        `value: any`.
      - DynamicDoc errorType (6× TS2353) — behavior fix (flagged):
        zod 4.6.7 DROPS top-level custom `.refine()` keys (probe:
        issue = `{ code, path, message }`), so the demo's per-type
        password messages never matched at runtime — a zod-v3-era
        leftover. Fix moves `errorType` into the v4-sanctioned
        `params` carrier (probe: preserved on `issue.params`) and
        updates the LIVE matcher in doc/forms/dynamic/
        DynamicFormMessage.vue (`error.errorType` →
        `error.params?.errorType`) — a 35th file, app-internal.
        minimum/maximum matching unaffected (v4 too_small issues
        keep `minimum` — probe-verified). The display-only code
        strings (StackBlitz samples) keep the v3-era shape per the
        never-edit-code-strings policy — now intentionally diverged
        from the live components.
      - Deferred: formfield/ResolverDoc.vue:24 TS2345 —
        @primeuix/forms types `yupResolver(schema: AnyObjectSchema)`
        but field-level resolvers legitimately receive
        `yup.string()` (useform/index.js:230 passes the field
        value). Third-party published type, not patchable in-repo;
        T2.2 precedent → defer + flag.
      - Gates: run11 1213 vs run10 1340 (−127 = exactly the fixed
        set; per-file NEW=0; non-family error sets byte-identical
        including line numbers). eslint: 37 files 0E, per-file
        warning parity with HEAD (4=4, all pre-existing unused-`val`
        warnings). diatonicvue suite 3F/434P of 437 = baseline (known
        OrderList/PickList). forms package typecheck exit 0.
      - Behavior: the DynamicFormMessage matcher line is the only
        runtime-affecting change (restores the intended demo
        output); everything else is type-level. Flagged.
    - Batch 5 (showcase `components/doc` infra cluster): 8 files /
      130 errors scoped from run11; all 130 resolved (run13 =
      1083). Two passes: run12 = 1096 left 13 family errors
      (DocApiTable ×10 volar `Object.entries` inference,
      DocApiSection ×2, DocSectionText ×1), all fixed in pass 2.
      - DocApiSection (47): JSON import renamed `APIDocsJSON` +
        `const APIDocs = APIDocsJSON as Record<string, any>` —
        the 285-module literal type gave TS7053 ×8 on string
        indexing; the cast keeps every literal-index site
        unchanged. `doc` prop → `PropType<string[]>`; builder
        sites `children`/`data: [] as any[]`; setServicesData
        accumulator `data: any[]` (evolving-array closure-
        push); all helper params annotated (forEach/find
        callbacks included — `any` params get no contextual
        type); `options[0]!` ×2; `docs` widened to
        `ref<any[] | undefined>([])` — createDocs' invalid-
        directive guard returns early, so its return type is
        `any[] | undefined`; the guard stays untouched (only
        script consumer is the :308 assignment; templates pass
        it to array-form props); services description
        `Object.values(services as Record<string, any>)[0]`
        (TS2571 unknown).
      - DocApiTable (41): `data` prop → `PropType<any[]>`
        (~20 unknown/never cascades); router `name` is
        `string | symbol | undefined` → `as string` ×2 in
        script (DesignEditor.vue:19 precedent) + template
        `String($router.currentRoute.value.name)` (JS-safe —
        no `as` in template expressions); `setLinkPath(value:
        string, type?: string)` (TS2554 ×2);
        `props.id!.split('.')[1]!` (id always passed;
        noUncheckedIndexedAccess); preemptive `parts[0]!` /
        `parts[1]!` in findRelatedProps (new TS18048 once
        `value: string` landed); `value: string` on the five
        type helpers; template `Object.entries(prop)` →
        script-side `entries()` helper typed to return
        `[string, any][]` — volar's destructuring inference
        over `Object.entries` yielded `never`/`unknown` (the
        10 pass-2 errors; probe-verified).
      - DocSectionNav (23): typed refs `activeId`
        `<string | null>`, `scrollEndTimer`
        `<ReturnType<typeof setTimeout> | null>`, `nav`
        `<HTMLElement | null>` (+ `!` at the timer/nav/link/
        parentElement sites); `isVisible(el as HTMLElement)`,
        `getHeight(topbar as HTMLElement)`, getOffset TS2362 →
        `(top as number)` (runtime returns a number for a
        truthy element); `scrollToLabelById(id: string,
        behavior: ScrollBehavior = 'smooth')`; `ad` typed from
        the `ads` element union via a forward reference
        (declared before `ads` — probe-verified);
        `ads.value[...]!`; template needs NO `ads` annotation
        (volar preserves the v-if narrowing incl. nested
        component slots — probe-verified). Behavior-adjacent
        (flagged): removeEventListener TS2769 fixed by
        dropping `{ passive: true }` — EventListenerOptions
        honors only `capture`, so the removal matched
        identically; addEventListener keeps it.
      - DocPTViewer (11): `hoveredElements` typed
        `ref<Element[]>` (addClass/removeClass take Element),
        `container` typed `ref<HTMLElement | null>`; `!` at
        the two `find` argument sites (find takes a non-null
        Element); helper params annotated;
        `Object.keys(defaultOptions.locale.aria!)` — `aria`
        is optional in DiatonicVueLocaleOptions (core
        config/DiatonicVue.d.ts:154) while `locale` is required
        (:10); `!` erases to nothing.
      - DocSectionText (4): `onClick(event: Event)` +
        `(event.currentTarget as HTMLElement).parentElement!`;
        `$attrs.badge`/`$attrs.id` (unknown) → script-side
        `badge`/`anchorId` computeds used in the template (no
        `!`/`as` in template expressions).
      - DocCopyMarkdown (2): `(error as Error).message` at the
        two catch sites that read `.message`.
      - DocComponent (1): `|| null` → `|| undefined` so
        getComponentName() matches DocCopyMarkdown's optional
        `componentName` prop (both falsy — flagged). Array-form
        defineProps keeps `apiDocs` `any`, so no PropType
        change was needed for DocApiSection's `doc` prop.
      - DocSectionCode (1): `toggleCodeMode(content: string)`.
      - Gates: run13 1083 vs run11 1213 (−130 = exactly the
        fixed set); family regex matches only the 8 intended
        files; family ALL CLEAR; non-family byte-identical
        including line/col (the prop-type changes ripple only
        through family-internal call sites). eslint: 8 files
        0E, per-file warning parity with HEAD (DocCopyMarkdown
        5=5 pre-existing no-alert/unused; rest 0=0). diatonicvue
        suite 3F/434P of 437 = baseline (no diatonicvue files
        touched).
      - Behavior: type-level everywhere except the two flagged
        runtime-adjacent items (removeEventListener options,
        null→undefined); both proven neutral above.
    - Batch 6 (showcase designer cluster): 13 files / 150 errors
      scoped from run13; all 150 resolved (run15 = 933). Two
      passes: run14 = 941 left 8 family errors, all surfaced by
      the batch's own annotations (noUncheckedIndexedAccess +
      envelope-nesting generics), fixed in pass 2.
      - Cluster root cause (the inject contract): all 10 consumer
        components did `const designerService = inject(
        'designerService')` untyped, cascading the 20 TS18046
        plus much of the TS2339/TS7053. NEW
        `composables/useDesignerService.ts` exports the
        `DesignerService` interface (8 methods: refreshACTokens,
        saveTheme, downloadTheme, activateTheme, applyTheme,
        applyFont, resolveColor, resolveColorPlain) +
        `useDesignerService()` wrapping `inject<DesignerService>(
        'designerService')!`. The string key is unchanged → zero
        runtime change. Provider side (AppDesigner) annotates
        the provide literal `satisfies DesignerService`.
        `DesignerTheme` + `DesignerThemeSummary` are now
        exported from useAppState.ts (additive; app-internal).
      - REGRESSION FIX (flagged): DesignSemantic SEMANTIC_ORDER
        TS2304 ×4 — the constant was deleted by the Vue-3
        conversion (720cd9d6d) while the sort comparator still
        referenced it: a runtime ReferenceError on every themed-
        token sort. Restored verbatim from git history (9
        entries: primary, surface, focusRing, formField, list,
        navigation, overlay, content, mask).
      - $fetch pattern (systemic): the cluster destructures
        `const { data, error } = await $fetch(...)` from a
        throwing $fetch. Fixed type-preservingly with envelope
        generics matching the author's assumed body shape
        (`{ data: T, error?: { message: string } }`) — zero
        runtime change. The latent unhandled-rejection behavior
        of the pattern is recorded as a follow-up, NOT
        restructured here. EXCEPTION: AppDesigner.downloadTheme
        → `$fetch<Blob>` + the `if (response.error)` branch
        deleted: provably dead on a blob response, and its
        `error.message` read was a ReferenceError landmine
        (flagged).
      - DesignDashboard (29): useDesignerService; typed refs
        (licenseKey/otp `string | null`, currentTheme
        `DesignerThemeSummary | null`, themeMenu `any`); 7
        envelope generics; `Intl.DateTimeFormatOptions`
        annotation fixes the toLocaleString TS2769; scroll
        listener param typed; `!` at the 3 currentTheme call
        sites (menu commands run only with the menu open).
        Template `@click="activate(false)"` → `activate()`
        (JS-safe; activate() declares no params — the argument
        was always ignored).
      - DesignTokenField (20): useDesignerService; `id`
        `ref(null)` → `ref('')` (TS2322 ×2: string assign +
        null binding; runtime-identical — the uuid assignment
        is a synchronous top-level setup statement that always
        precedes first render); `props.path!` ×2 in transfer
        (path prop `default: undefined` → `string | undefined`,
        TS18048 ×2); params annotated (onOptionSelect/search
        `any` — AutoComplete uses array-form defineEmits, so
        component-event payloads are untyped; onInput/transfer
        `event: Event` + `(event.target as HTMLInputElement)
        .value`; set/unset/removeEmptyProps `any`; reduce
        callback `(acc: any, key: any, i: number)`;
        getPathFromColorScheme `(colorScheme: string)`).
      - DesignCustomTokens (17): useDesignerService; tokens
        `ref<any[]>`; params + `Record<string, any>`
        accumulators; objectToDotNotation result typed. Pass-2
        TS2538 ×4: `parts[i]` → `parts[i]!`
        (noUncheckedIndexedAccess; loop bounds guarantee
        defined).
      - AppDesigner (17): param types across the service
        methods; saveTheme envelope generic; `usePreset(
        theme.preset!)` (the type allows null but the save path
        always carries a preset).
      - DesignSemantic (15): SEMANTIC_ORDER restored (above);
        `Record<string, any>` accumulator maps; param
        annotations.
      - DesignCreateTheme (14): themeName `ref<string | null>`
        (null-init pattern, batch-5 DocSectionNav precedent);
        figmaData `ref<any>`; `presets[basePreset.value as
        keyof typeof presets]`; 2 envelope generics (pass 2
        fixed the nesting); FileReader `ProgressEvent<
        FileReader>` + `e.target!`; param types.
      - DesignSettings (13): useDesignerService; missingTokens
        `ref<any[]>` (was evolving `never[]` → TS2339 ×3 on
        token.value/token.type); status `ref<string | null>`
        (fixes the 'preview'/'updated' TS2322 ×2); 2 envelope
        generics — migrate's `data` typed `DesignerThemeSummary`
        because it feeds activateTheme(data).
      - DesignComponentSection (9): filter/map callbacks typed
        `(n: string)`; groups `Record<string, any>`; helper
        params; template `:name="String(t_name)"` (JS-safe;
        the v-for source is any-typed tokens so t_name inferred
        `string | number`).
      - DesignSemanticSection (7): Records + param annotations;
        pass-2 `lastPart!` (TS2345 under noUncheckedIndexed-
        Access; `!` erases to nothing, preserving the
        pre-existing edge-case behavior).
      - DesignColors (4): useDesignerService; onColorChange
        `(event: Event, color: string)` +
        `(event.target as HTMLInputElement).value`.
      - DesignEditor (2) / DesignEditorFooter (2) /
        DesignColorPalette (1): useDesignerService swap +
        KeyboardEvent param type.
      - Gates: run15 933 vs run13 1083 (−150 = exactly the
        fixed set); family regex matches only the 13 intended
        files; family ALL CLEAR; non-family byte-identical
        including line/col (no cross-file ripple). eslint: 15
        files 0E, per-file warning parity with HEAD (AppDesigner
        2=2, DesignCreateTheme 1=1 pre-existing unused vars;
        other 13 files 0=0). diatonicvue suite 3F/434P of 437 =
        baseline (no diatonicvue files touched).
      - Behavior: type-level everywhere except the flagged
        runtime items (SEMANTIC_ORDER restoration,
        downloadTheme dead-branch removal, activate() template
        arg, String(t_name)) — each described above.
    - Batch 7 (showcase doc/chart cluster): 13 files / 104
      errors scoped from run15; all 104 resolved (run16 = 829).
      Single pass. The 13 chart docs are copy-paste siblings
      carrying an identical 8-error pattern; fixed with one
      anchored-sed transformation (the doc-string code copies
      never match — they carry semicolons/indentation — and
      were verified untouched via git diff).
      - Per file: `chartData`/`chartOptions` `ref(null)` →
        `ref<any>(null)` — Chart's data/options props are
        `object | undefined` (Chart.d.ts), so the null init and
        the `:data`/`:options` bindings both need an assignable
        type; `any` keeps zero runtime change. `let
        redrawListener = null` → `(() => void) | null = null`
        (TS7034 + TS7005 ×2) with `!` at the two EventBus.off
        sites — onMounted always assigns the listener before
        onBeforeUnmount runs, and EventBus's Handler is
        `(evt: unknown) => void` so `() => void` is assignable.
      - Gates: run16 829 vs run15 933 (−104 = exactly the fixed
        set); family ALL CLEAR; non-family byte-identical
        including line/col. eslint: 13 files 0E/0W with HEAD
        parity 0=0. diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: fully type-level; no runtime delta (null init
        kept; `!` erases at compile time).
    - Batch 8 (showcase doc/datatable cluster): 49 files / 221
      errors scoped from run16; 218 resolved (run17 = 611), 3
      TS7031 backlog items excluded (below). Dominant root
      cause: `ref(null)`/`ref({})` inits inferred as
      `Ref<null>`/`Ref<{}>`, cascading into TS2322 prop
      bindings, TS18047/TS2339 `.value` reads, TS7006 callback
      params and TS2488 for-of over guard-narrowed `never`.
      - Uniform ref-init typing (anchored `^const` sed; the
        doc-string code copies never match — they carry
        semicolons/indentation — and were verified untouched
        via git diff): products/customers/cars/columns/sales/
        filters/selectedProducts/selectedCustomers/cm/dt/
        expandedRowGroups/lazyParams/product/expandedRows →
        `ref<any>(...)` (batch-7 chart precedent; DataTable's
        value/selection/expandedRows props accept null, `any`
        keeps zero runtime change). loadLazyTimeout →
        `ref<ReturnType<typeof setTimeout> | null>(null)`
        (batch-5 timer precedent).
      - TS7006 annotations: component-event handlers
        `(event: any)`; helper params (`status: string`,
        `product: any`, `data: any`, `value: number`,
        `value: Date`, `prod: any`, `val: any`, `id: any`,
        `name: any`, `col: any`, `frozen/index`); script-side
        lambda params on any-typed refs (`.filter/.sort/
        .reduce` callbacks — probe-confirmed TS7006 still
        fires on any-typed callees). exportCSV gains an
        optional `_event?: Event` (the `$event` call sites
        already passed one; the body never used it; `_`-prefix
        satisfies the unused-imports args rule).
      - getSeverity/getStatusLabel family: annotated params +
        `return null` → `return undefined` at 11 helper sites
        (Tag bindings; the error unions contain 'danger', not
        Message's 'error'). Runtime-adjacent: TagStyle uses
        strict equality and `cn` skips falsy entries, so
        null ≡ undefined (both verified in source).
      - Template edits (JS-safe only): CellEditDoc/RowEditDoc
        body-slot `data[field]` → `data[String(field)]`
        (slot-scope field is `string | ((item: any) => string)
        | undefined`; property access stringifies keys
        identically for every runtime shape). PaginationHead-
        lessDoc `page === pageCount - 1` → `page ===
        (pageCount ?? 0) - 1` (undefined pageCount compared
        against NaN before, -1 now — both always false).
      - LazyVirtualScrollDoc splice.apply args cast `as
        [number, number, ...any[]]` (script-side, zero runtime
        delta). LazyLoadDoc `loadLazyData(event?: any)` (body
        already used `event?.first`; the reset path calls it
        with no args).
      - Five substring matches leaked into doc-string samples
        via replaceAll edits (the edit tool matches substrings,
        ignoring line anchors); all five reverted line-anchored
        and the final diff verified (151 changed lines, all
        script/template).
      - Excluded backlog (stays): CellEditDoc(289)/RowEditDoc
        (314) TS7031 'state' and FrozenRowsDoc(259) TS7031
        'props' — PT-object callback destructures, left for the
        TS7031 sweep.
      - Gates: run17 611 vs run16 829 (−218 = exactly the
        fixed set); family remainder = exactly the 3 excluded
        TS7031 lines; non-family byte-identical including
        line/col (608 lines). eslint: 49 files 0E/19W with
        per-file parity vs HEAD (tabs/template-shadow/unused-
        ref classes pre-existing: LazyLoadDoc 5, ReorderDoc 4,
        RowExpansionDoc 2, ProductsDoc 8). diatonicvue suite
        3F/434P of 437 = baseline.
      - Behavior: type-level everywhere except the flagged
        runtime-adjacent items (getSeverity undefined returns,
        String(field), pageCount ?? 0) — each verified
        behaviorally identical above.
    - Batch 9 (showcase tree/treetable/treeselect cluster): 39
      files / 134 errors scoped from run17; all 134 resolved
      (run18 = 477). Same ref(null) root cause as batch 8,
      plus untyped event-handler params.
      - Ref-init typing (anchored `^const` sed; doc-string
        code copies never match — semicolons/indentation — and
        the diff was verified clean): nodes/selectedKey/
        selectedKeys → `ref<any>(null)`; expandedKeys →
        `ref<any>({})`; columns/filters/cm → `ref<any>(null)`
        / `ref<any>({})` / `ref<any>(null)`. Tree/Treeselect/
        TreeTable value/selection/expandedKeys props accept
        null; `any` keeps zero runtime change.
      - TS7006 annotations: component-event handlers
        (onNodeSelect/onNodeUnselect/onNodeExpand/
        onNodeCollapse — `node: any`), helper params
        (expandNode, onToggle, onRowContextMenu, viewNode,
        deleteNode, filterNodes, onExpand, onPage,
        loadNodes(first, rows)), and script-side lambda params
        (nodes.value.map((node: any) => node.loading = false)
        ×2, treetable LazyLoad map((n: any)), ColumnToggleDoc
        filter((col: any)), ContextMenuDoc map/filter
        callbacks).
      - Template edit (JS-safe only): treetable
        PaginationHeadlessDoc `page === pageCount - 1` →
        `page === (pageCount ?? 0) - 1` — the batch-8
        datatable precedent (undefined pageCount compared
        against NaN before, -1 now; both always false). The
        batch's only runtime-adjacent line; flagged.
      - Gates: run18 477 vs run17 611 (−134 = exactly the
        family; family remainder 0; non-family byte-identical
        including line/col — 477 lines). eslint --fix: 0E/0W
        on all 39 files with per-file HEAD parity (PARITY-OK).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: type-level except the flagged template line,
        verified behaviorally identical above.
    - Batch 10 (showcase landing cluster + FileUpload slot
      types): 9 files / 64 errors scoped from run18, plus one
      package d.ts fix. run19 = 411 = 477 − 64 (landing, all
      cleared) − 2 (the d.ts fix also cleared the 2
      fileupload/TemplateDoc objectURL errors scoped for the
      later fileupload batch).
      - EventBus listeners (HeroSection, OverviewApp):
        `let redrawListener = null` → `let redrawListener:
        any = null` — explicit any silences the evolving-any
        TS7034/TS7005 pair; EventBus.off/on accept it; zero
        runtime change (null init kept).
      - Chart refs (OverviewApp): chartData/chartOptions →
        `ref<any>({})` (batch-7 chart precedent; fixes the
        TS2339 `chartData?.datasets` template read).
        HeroSection's same-shaped refs carry no errors and
        were left alone.
      - createDatasets (OverviewApp): `let data, labels` →
        `let data: any, labels: any` — the if/else-if chain
        has no final else, so the inferred return included
        undefined and `datasets.data[0]` raised 3× TS18048;
        annotation-only, zero runtime change.
      - Overlay refs: menu (OverviewApp, ChatApp) and op
        (CustomersApp) → `ref<any>(null)` (TS18047 on
        .value.toggle/.show/.hide). companyLogos
        (CustomersApp) → `ref<Record<string, string>>`
        (TS7053: template indexes with any). selectedRows
        (InboxApp) → `ref<any[]>` (TS2322 assignment of
        tableData); CustomersApp's identical ref typed the
        same way preventively (v-model:selection, no current
        error). CardsApp files → `ref<any[]>` (TS2339
        `.size` on never). ThemeSection customers /
        UsersSection users → `ref<any>(null)` (TS2322).
      - TS7006 annotations (~35 sites): chart.js option
        callbacks (external/pointStyle/pointRadius/
        backgroundColor/point tooltips, getOrCreateTooltip,
        body map/forEach, dataPoints map/reduce), component
        event handlers (toggle/displayPopover/onSelectedFiles/
        onSelectionChange/changeSelect), helpers
        (formatDate/formatCurrency/imgSrc/imageBg/
        setSelectedSampleAppsSidebarNav/setChartData/
        formatSize/uploadEvent/onRemoveTemplatingFile).
      - getSeverity family (ThemeSection): `status: string` +
        `return null` → `return undefined` (Tag severity
        binding; batch-8 shape — strict equality + cn falsy
        skip make the two rendering-identical).
      - onTemplatedUpload (CardsApp) gains `_event?: any`
        (TS2554: the template passes $event, the body never
        used it; batch-8 exportCSV precedent; the argument
        was already passed at runtime and ignored).
      - FileUpload.d.ts (package): new exported
        `FileUploadFile extends File { objectURL?: string }`;
        header/content slot scopes (files/uploadedFiles),
        fileremoveicon.file and filelabel.files typed with
        it. Root cause: FileUpload.vue assigns
        `file.objectURL = URL.createObjectURL(file)` for
        images at runtime; the d.ts omitted it (TS2339 in
        CardsApp now, and in fileupload/TemplateDoc for the
        later batch). Emits payload types left as File — no
        in-repo consumer reads objectURL off an event
        payload. Additive widening (FileUploadFile extends
        File); package typecheck green; flagged.
      - Gates: run19 411 vs run18 477 (−64 landing + −2
        d.ts; landing family remainder 0; non-family set
        identical except those 2 explained removals, zero new
        entries); package typecheck green (tsbuildinfo
        cleared); eslint 0E/18W on the 10 files with per-file
        HEAD parity; diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: type-level everywhere except the getSeverity
        undefined return (verified rendering-identical) — the
        d.ts change erases at compile time.
    - Batch 11 (showcase layout + demo cluster): 4 files / 49
      errors scoped from run19; all resolved (run20 = 362).
      - DeferredDemo: `observer`/`timeout` evolving-any lets →
        explicit `any` (batch-10 redrawListener precedent);
        `getCurrentInstance()` → `as any` (8× TS18047: both
        instance and .proxy are nullable in the type; the
        setup context makes them runtime-safe); `([entry]:
        any)` callback param. Annotation-only.
      - AppConfigurator: `presets` → `Record<string, any>`
        (3× TS7053: string/any-indexed preset lookup + the
        `.primitive` read); `palettes` → `{ name: string;
        palette: any }[]` (template `palette['500']` indexed
        the `{}`-inferred noir entry); `const color: any` for
        the find() result (4× TS18048 at the .name/.palette
        reads — same shape as batch-10's `let data: any`);
        6 handler-param annotations (updateColors/applyTheme/
        onRippleChange/onPresetChange/onRTLChange/toggleRTL).
      - AppMenuItem: menuitem/item/it `: any`; route-name
        reads wrapped in String() — `name` is `string |
        symbol` (TS2339 replaceAll) and the second template
        literal raised TS2731 (symbol→string conversion).
        String() is identity for strings and yields
        "undefined" for undefined (what the template literal
        already interpolated); a symbol route name currently
        throws at runtime and would render "Symbol(x)" — no
        symbol-named routes exist, so every real input is
        unchanged. Runtime-adjacent; flagged.
      - AppTopBar: scrollListener/container explicit-any lets;
        event/el handler params (containerRef joins the
        `el: any` convention); template `versions[0].name` →
        `versions[0]?.name` (noUncheckedIndexedAccess; the
        versions ref is a hardcoded 2-entry array, so the
        chain never changes rendering); `:key="version.version"`
        → `:key="version.name"` — genuine bug: the version
        items only carry name/url, so both keys were undefined
        (Vue duplicate-key warning). Behavior-affecting;
        flagged.
      - Gates: run20 362 vs run19 411 (−49 = exactly the
        family; remainder 0; non-family byte-identical — 362
        lines). eslint 0E/0W on all 4 files with per-file HEAD
        parity. diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: type-level except the two flagged AppMenuItem/
        AppTopBar items above.
    - Batch 12 (showcase template-features animation pair): 2
      files / 45 errors scoped from run20; all resolved
      (run21 = 317). Same IntersectionObserver/getCurrentInstance
      root cause as batch 11's DeferredDemo.
      - observer/timeout explicit-any lets; `getCurrentInstance()`
        → `as any` (nullable instance + .proxy reads in
        mounted/unmount); `([entry]: any)` observer callback
        param; handler params annotated (enterCardArea/
        leaveCardArea/orderNumber/handleClick/handleHover/
        handleBtnClick).
      - Timer refs: intervalIds → `ref<any[]>([])` (TS2322
        Timeout into never[]); intervalId → `ref<any>(null)`
        (TS2322 Timeout into null + TS2769 clearInterval(null)
        x2).
      - The `setTimeout(fn, { threshold: 0.2 })` shape (TS2769
        x2) is preserved verbatim at type level with an `as any`
        on the options object: git history shows it has been the
        shipped form since the original Options-API implementation
        (`this.timeout = setTimeout(..., { threshold: 0.2 })`).
        At runtime the object coerces to NaN -> 0 delay and the
        IntersectionObserver keeps its default threshold, so the
        behavior is the long-standing one; relocating the options
        would change the animation trigger and is out of scope
        for a type-only pass. Flagged.
      - Gates: run21 317 vs run20 362 (−45 = exactly the family;
        remainder 0; non-family byte-identical — 317 lines).
        eslint 0E/4W on both files with per-file HEAD parity.
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: type-level except the preserved setTimeout
        options quirk above (unchanged from the shipped form).
    - Batch 13 (showcase popover + contextmenu docs): 9
      files / 44 errors scoped from run21; all resolved
      (run22 = 273). Uniform root causes: overlay refs
      initialized as `ref(null)` (TS18047 on every .value
      .show/.toggle/.hide read) and untyped handler params.
      - Overlay/data refs → `ref<any>(null)` (op, menu,
        products, selectedProduct, selectedUser,
        selectedMember, routemenu).
      - Handler params annotated (toggle/onRightClick/
        onImageRightClick/selectMember/displayProduct/
        getSeverity/getBadge).
      - getSeverity/getBadge `return null` → `return
        undefined` (Tag severity prop is the hinted string
        union | undefined; TagStyle strict equality and cn
        falsy-skipping make null ≡ undefined — batch-6
        family shape).
      - contextmenu/pt/PTViewer: template wired
        @contextmenu="onImageRightClick" + <ContextMenu
        ref="menu" append-to="#logo"> but neither the
        handler nor the menu ref ever existed (git history:
        never defined — dead wiring since the file was
        created). Added the BasicDoc-pattern handler + ref
        so the PT demo actually shows its menu.
        Behavior-affecting (demo previously did nothing on
        right-click); flagged. Also resolves the file's
        pre-existing vue/no-unused-refs warning.
      - Gates: run22 273 vs run21 317 (−44 = exactly the
        family; remainder 0; non-family byte-identical —
        273 lines). eslint 0E with per-file HEAD parity
        except contextmenu/pt/PTViewer where the fix
        resolves the pre-existing warning (positive
        deviation). diatonicvue suite 3F/434P of 437 =
        baseline.
      - Behavior: type-level except the contextmenu PTViewer
        wiring fix above (flagged).
    - Batch 14 (showcase galleria docs): 18 files / 39
      errors scoped from run22; all resolved (run23 = 234).
      Highly uniform family: every file declares
      `const images = ref(null)` and then (a) assigns the
      PhotoService result to it (TS2322 array → null),
      (b) binds `:value="images"` in the template (TS2322
      null → any[] | undefined), and ControlledDoc additionally
      reads `images.value.length` (TS18047 x2).
      - All 18 → `ref<any>(null)` (preserves the null initial
        value — zero runtime change; no docstring copies of
        the declaration exist, verified count=1 per file).
      - fullscreen/CustomContentDoc `imageClick(index)` param
        annotated (TS7006).
      - Gates: run23 234 vs run22 273 (−39 = exactly the
        family; remainder 0; non-family byte-identical —
        234 lines). eslint 0E/0W on all 18 files with per-file
        HEAD parity; no fix drift (diff = exactly the 19
        intended lines). diatonicvue suite 3F/434P of 437 =
        baseline.
      - Behavior: purely type-level.
    - Batch 15 (showcase autocomplete docs): 15 files / 48
      errors scoped from run23; all resolved (run24 = 186).
      Four shapes:
      - 10 simple docs (BasicDoc/ClearIconDoc/DropdownDoc/
        FilledDoc/FloatLabelDoc/FluidDoc/IftaLabelDoc/
        InvalidDoc/MultipleDoc/pt PTViewer): `const items =
        ref([])` inferred never[] so the search assignment
        failed (TS2322 string[] → never[]), plus untyped
        search event param. → `ref<any[]>([])` (initial []
        preserved) + `event: any`.
      - ObjectsDoc/ForceSelectionDoc/TemplateDoc: countries/
        filteredCountries `ref(null)` cascaded into spread/
        filter/assignment/template-binding errors (TS2488/
        TS2322/TS18047) + event/country params. → both refs
        `ref<any>(null)` (null initial value preserved —
        zero runtime change) + `event: any` + `country: any`.
        Docstring copies of the filter line are 12-space
        indented vs the script's 6-space, so the line-start
        (\n-prefixed) anchor is unique (count-asserted).
      - GroupDoc: filteredCities ref(null) + event param.
      - VirtualScrollDoc: filteredItems ref(null) +
        searchItems event param + `items.value[i]` under
        noUncheckedIndexedAccess (TS18048) → script-side `!`
        (i < length bound makes it runtime-safe).
      - Gates: run24 186 vs run23 234 (−48 = exactly the
        family; remainder 0; non-family byte-identical —
        186 lines). eslint 0E/2W with per-file HEAD parity
        (2 pre-existing prefer-separate-static-class); no
        fix drift (diff = exactly the 37 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 16 (showcase carousel + dataview docs): 11 files /
      35 errors scoped from run24; all resolved (run25 = 151).
      Uniform product-list family: `const products = ref(null)`
      + ProductService assignment (TS2322 Product[] → null) +
      getSeverity helper (untyped param + `return null` into
      the Tag severity hinted union).
      - Carousel (5 files): products → `ref<any>(null)`,
        getSeverity(status) param, `return null` → `return
        undefined` (batch-6 family shape).
      - Dataview: BasicDoc/PaginationDoc/pt PTViewer standard
        (product param); LayoutDoc same edits but clears its
        two severity call sites (401/448) with the single
        return-undefined fix; LoadingDoc products ref only;
        SortingDoc additionally `sortOrder = ref(null)` →
        `ref<any>(null)` (literal -1/1 assignments TS2322) +
        onSortChange(event) param. sortField needs no fix —
        it only ever receives `any` values from the untyped
        event.
      - Gates: run25 151 vs run24 186 (−35 = exactly the
        family; remainder 0; non-family byte-identical —
        151 lines). eslint 0E/0W with per-file HEAD parity;
        no fix drift (diff = exactly the 33 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 17 (showcase dock + fileupload + inputotp docs):
      15 files / 33 errors scoped from run25; all resolved
      (run27 = 118; first gate run26 = 121 left the 3 dock
      :alt sites — see below).
      - inputotp (8 files): v-model against `ref(null)` failed
        against InputOtp's `boolean | string | undefined`
        modelValue. → `ref<any>(null)` (null preserved).
      - dock: onDockItemClick/commandHandler params;
        images/nodes refs → `ref<any>(null)` (Tree/Galleria
        :value bindings follow); the three `:alt="item.label"`
        sites (TS2322) — MenuItem.label is the published
        `string | ((...args:any)=>string) | undefined` union
        (label may be a getter), alt wants `string |
        undefined`.
      - fileupload: onAdvancedUpload/onTemplatedUpload take
        `_event?: any` (template passes $event, handlers took
        0 args — TS2554); fileupload ref + CustomUploadDoc
        event/e.target/src refs; TemplateDoc files ref →
        `ref<any[]>([])` (never[] forEach), onRemove
        TemplatingFile/onSelectedFiles/uploadEvent/formatSize
        params.
      - LESSON (dock :alt): `item.label || ''` does NOT fix
        the union — `||` only strips undefined; the function
        member is always truthy and survives (run26 proved
        it). Only String()/typeof guards narrow it. Final
        form `:alt="String(item.label)"` — identical for the
        real data (labels are always non-empty strings), so
        zero behavior change; unreachable undefined edge
        would render "undefined" instead of "".
      - Gates: run27 118 vs run25 151 (−33 = exactly the
        family; remainder 0; non-family byte-identical —
        118 lines). eslint 0E/2W with per-file HEAD parity
        (2 pre-existing template-shadow warnings); no fix
        drift. diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: type-level; the String(item.label) alt
        edits are behavior-identical for the shipped data.
    - Batch 18 (showcase datepicker + dynamicdialog +
      virtualscroller docs): 12 files / 28 errors scoped from
      run27; all resolved (run28 = 90).
      - datepicker MinMaxDoc: minDate/maxDate `ref(null)` →
        `ref<any>(null)` — the single change clears all 8
        (TS2322 null→Date|undefined, Date→null, and the four
        possibly-null setMonth/setFullYear reads).
      - dynamicdialog: the three demo components'
        `inject('dialogRef')` infers unknown →
        `inject<any>('dialogRef')` (runtime identical; the
        dialog service provides a ref). FooterDemo
        closeDialog(e), ProductListDemo selectProduct(data) +
        products ref; ExampleDoc `options.data` →
        `options?.data` (onClose options is contextually
        typed with undefined).
      - virtualscroller: items refs (6 files) + LazyDoc
        lazyItems/loadLazyTimeout → `ref<any>(null)`;
        onLazyLoad(event) param (lazyItems spread +
        setTimeout assignment).
      - Gates: run28 90 vs run27 118 (−28 = exactly the
        family; remainder 0; non-family byte-identical —
        90 lines). eslint 0E/16W with per-file HEAD parity;
        no fix drift (diff = exactly the 18 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 19 (showcase icons + confirmpopup + message +
      stepper docs): 7 files / 24 errors scoped from run28;
      all resolved (run29 = 66).
      - icons ListDoc: icons/filter → `ref<any>(null)`; the
        filter/sort/some callback params get explicit `: any`
        — verified via a standalone tsc probe that callbacks
        passed to methods on `any`-typed callees still trip
        TS7006 under noImplicitAny.
      - confirmpopup (4 files): the live `function X(event)`
        handlers → `(event: any)` (the event is forwarded to
        confirm.require's target; any avoids a currentTarget
        null cascade). Docstring copies are method-shorthand/
        const-arrow so the function-decl anchors are unique.
      - message DynamicDoc: messages → `ref<any[]>([])` —
        one edit clears the three never-assignment TS2322s and
        the three msg.id/severity/content TS2339s.
      - stepper TemplateDoc: the three live as-child class
        bindings compare the slot-scope value (published
        `string | number`) against the numeric activeStep;
        wrap value in `Number(...)` (batch-11 String()
        precedent, JS-safe, identical at runtime since :value
        is always 1/2/3). The trailing comma distinguishes the
        live lines from the docstring copies.
      - Gates: run29 66 vs run28 90 (−24 = exactly the
        family; remainder 0; non-family byte-identical —
        66 lines). eslint 0E/1W with per-file HEAD parity
        (pre-existing unused-btn warning); no fix drift
        (diff = exactly the 15 intended lines). diatonicvue
        suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 20 (showcase orderlist + picklist + inplace +
      multiselect docs): 8 files / 16 errors scoped from
      run29; all resolved (run30 = 50).
      - orderlist/picklist (6 files) + inplace LazyDoc: the
        products/selection ref is `ref(null)` then assigned
        ProductService data (Product[] / Product[][]) and
        bound via v-model → `ref<any>(null)` clears both the
        assignment TS2322 and the modelValue TS2322 in one
        edit. Docstring copies carry a semicolon so the
        no-semicolon anchor is unique.
      - multiselect VirtualScrollDoc: selectedItems →
        `ref<any>(null)`; onSelectAllChange/onChange event
        params.
      - Gates: run30 50 vs run29 66 (−16 = exactly the
        family; remainder 0; non-family byte-identical —
        50 lines). eslint 0E/0W with per-file HEAD parity;
        no fix drift (diff = exactly the 10 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 21 (showcase menu-toggle + timer families): 7
      files / 15 errors scoped from run30; all resolved
      (run31 = 35).
      - menu-toggle (inputgroup ButtonDoc, menu PopupDoc,
        panel TemplateDoc, tieredmenu PopupDoc): the overlay
        `const menu = ref(null)` + `function toggle(event)`
        pair → `ref<any>(null)` clears the menu.value
        possibly-null TS18047 and `(event: any)` clears
        TS7006. Docstring copies use `ref();` / const-arrow
        so the anchors are unique.
      - timers: progressbar DynamicDoc + toast HeadlessDoc
        hold a setInterval handle in `ref(null)`; assigning
        the Timeout and passing it to clearInterval both fail
        → `ref<any>(null)` clears each pair. select
        LazyVirtualScrollDoc's evolving `let
        loadLazyTimeout = null` → `let ... : any = null`
        (TS7034/TS7005) + onLazyLoad event param.
      - Gates: run31 35 vs run30 50 (−15 = exactly the
        family; remainder 0; non-family byte-identical —
        35 lines). eslint 0E/0W with per-file HEAD parity;
        no fix drift (diff = exactly the 12 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 22 (showcase rating + slider docs): 6 files /
      6 errors scoped from run31; all resolved (run32 =
      29).
      - rating (3 files) + slider BasicDoc/pt: `const value =
        ref(null)` bound via v-model to Rating (number) /
        Slider (number|number[]) → `ref<any>(null)` clears
        the modelValue TS2322.
      - slider InputDoc: value = ref(50) is bound to BOTH an
        InputText via v-model.number and a Slider; the .number
        modifier has no type counterpart so the numeric value
        trips the InputText string modelValue → `ref<any>(50)`
        (runtime-identical, value stays 50).
      - Gates: run32 29 vs run31 35 (−6 = exactly the
        family; remainder 0; non-family byte-identical —
        29 lines). eslint 0E/0W with per-file HEAD parity;
        no fix drift (diff = exactly the 6 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 23 (showcase app.vue + confirmdialog + dialog +
      terminal docs): 5 files / 6 errors scoped from run32;
      all resolved (run33 = 23).
      - app.vue: darkModeToggleListener/toggleDarkMode take
        the custom EventBus payload (event.dark) ->
        `(event: any)`.
      - confirmdialog PositionDoc confirmPosition(position) /
        dialog PositionDoc openPosition(newPosition): param
        annotations.
      - terminal BasicDoc + pt: commandHandler(text) — same
        shape as the batch-17 dock handler.
      - Gates: run33 23 vs run32 29 (-6 = exactly the
        family; remainder 0; non-family byte-identical —
        23 lines). eslint 0E/0W with per-file HEAD parity;
        no fix drift (diff = exactly the 6 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: purely type-level.
    - Batch 24 (showcase image + splitbutton +
      organizationchart + paginator + megamenu + editor +
      panelmenu docs): 10 files / 11 errors scoped from
      run33; all resolved (run34 = 12).
      - image TemplateDoc: genuine port bug — Image.vue's
        preview slot binds :preview-callback (Image.vue:330;
        the compiler camelCases slot props, verified via
        @vue/compiler-dom), so slotProps.onClick was undefined
        at runtime and the preview never opened ->
        slotProps.previewCallback. Behavior-affecting, flagged.
      - splitbutton NestedDoc: genuine bug — the live save()
        called toast.add with toast never defined
        (ReferenceError on click; the Options-API docstring
        copy uses this.$toast). Added the useToast import +
        const toast = useToast(), matching the progressbar
        DynamicDoc pattern (the service is app-wide: the
        default layout calls useToast() itself).
        Behavior-affecting, flagged.
      - organizationchart (3 files): OrganizationChartNode.key
        is required (documented) but the demo trees omit it
        (ColoredDoc's nested TS2322 chain bottoms out at the
        same missing key) -> ref<any> on the data ref. The
        BasicDoc/ColoredDoc docstring copies sit at the SAME
        column-0 position but their bodies are 4-space vs the
        live 2-space indent — anchored on declaration + first
        data line.
      - paginator HeadlessDoc: slot-scope pageCount is
        number|undefined; Number() narrows (batch-19
        precedent; the live line carries :disabled BEFORE
        @click, the three docstring copies after).
      - paginator TemplateDoc: :alt="first" number into a
        string prop -> String(first) (Vue coerces to the same
        string at runtime; docstring copies use escaped
        backticks + />, live uses plain backticks + >).
      - megamenu TemplateDoc: MenuItem.label union ->
        String(item.label) (batch-17 dock precedent; live line
        is 10-space indented, docstring copies 12+, anchor is
        \n-prefixed).
      - editor/pt + panelmenu ControlledDoc: value ref /
        expandedKeys ref<any> + expandNode(node: any) param.
      - Gates: run34 12 vs run33 23 (-11 = exactly the
        family; remainder 0; non-family byte-identical —
        12 lines). eslint 0E/0W with per-file HEAD parity;
        no fix drift (diff = exactly the 13 intended lines).
        diatonicvue suite 3F/434P of 437 = baseline.
      - Behavior: two flagged demo-side bug fixes (image
        preview callback, splitbutton toast); everything else
        purely type-level.
    - Batch 25 (tabs + speeddial published types +
      TemplateContainer): 3 files / 8 errors scoped from
      run34; all resolved (run37 = 4 = the documented
      remainder).
      - Tab.d.ts: TabSlots.default `() => VNode[]` -> scoped
        `(scope: { dataP; class; active; a11yAttrs; onClick })
        => VNode[]` — Tab.vue's as-child slot binds the five
        root props (Tab.vue:237); the mirror was missing the
        scope, so every as-child consumer failed (tabs
        TemplateDoc: TS2493 tuple + 3x TS18048). The scope
        keys are CAMELCASE: the compiler camelizes slot-outlet
        bindings (`:a11y-attrs` -> `a11yAttrs`, verified via
        @vue/compiler-dom in both compile modes; build mode
        emits exactly dataP/class/active/a11yAttrs/onClick).
        First attempt used literal kebab keys — run35 surfaced
        2x TS2551 ("Did you mean 'on-click'?") proving the
        runtime/demo consume camelCase; fixed before commit.
        Matches the AccordionHeader toggleicon precedent
        (batch 2.4) + the Checkbox.d.ts dataP convention.
        Public-API change, flagged.
      - SpeedDial.d.ts: SpeedDialTooltipOptions event/position
        required `| undefined` -> optional. The prop itself is
        optional, the docs say "Valid keys are 'event' and
        'position'", and the interface carries
        `[key: string]: any` — the generated required pair
        contradicted all three (the official Tooltip demo
        passes only position; both bindings errored TS2741).
        Widening, zero runtime diff. Public-API change,
        flagged.
      - TemplateContainer: map destructure param `: any`
        (clears the former backlog TS7031 'name') +
        `Number(index)` for the v-for index (string|number
        under the any-typed computed; batch-19 precedent,
        runtime-identical — index is always a number for the
        array).
      - Gates: run37 4 vs run34 12 (-8 = exactly the family;
        remainder = the 4 documented backlog entries;
        non-family byte-identical). True sequence: run35 = 6
        (the first kebab-key scope surfaced 2x TS2551 in the
        demo — proving camelCase consumption — fixed same
        batch), run36 = 4, run37 = 4 identical after the
        'data-p' -> dataP consistency rename. eslint 0E with
        HEAD parity on TemplateContainer; diatonicvue package
        typecheck EXIT 0 on the d.ts changes; diatonicvue suite
        3F/434P of 437 = baseline.
      - Behavior: purely type-level (d.ts + template Number()).
    - Batch 26 (showcase — final 4 backlog remainders:
      CellEditDoc + RowEditDoc + FrozenRowsDoc pt scope params +
      ResolverDoc yupResolver): 4 files / 4 errors scoped from
      run37; all resolved (run38 = 0 = showcase fully green;
      family ALL CLEAR, non-family empty).
      - CellEditDoc:289 / RowEditDoc:314 / FrozenRowsDoc:259: the
        live `:pt` template attrs destructure slot-scope params
        untyped (Cell/Row `bodycell: ({ state })` → TS7031
        'state'; Frozen `bodyrow: ({ props })` → TS7031 'props').
        Annotated `({ state }: any)` / `({ props }: any)`. Each
        file carries 4 occurrences of the pattern (1 live template
        + 3 docstring copies); the live occurrence is keyed on dot
        notation + trailing comma (Cell/Row) and 10-space indent
        (Frozen — docstrings sit at 8/16). Docstring copies
        untouched per protocol. Why `: any` and not a typed shape:
        PassThrough<T = void> = T | object | undefined (core
        index.d.ts:35) — the bare `object` union member kills
        contextual typing, so TS7031 has no published contextual
        type to honor; same shape as the overlay/ref handler `el:
        any` convention.
      - TS-in-template safety re-verified before the edit (the old
        "landmine" was a raw runtime-compiler probe that does not
        reflect this repo's pipeline): @vitejs/plugin-vue 6.1.1
        auto-pushes expressionPlugins: ['typescript'] for every
        lang="ts" SFC (dist/index.mjs:247-249); a compileTemplate
        probe with that plugin compiled `({ state }: any)` in a
        `:pt` attr with 0 errors; the end-to-end Vite 8 JS-API
        build probe through plugin-vue parsed the real annotated
        SFC cleanly — the generated main shim is itself proof that
        transformMain succeeded on it (the probe's only failure
        was its own harness re-feeding that shim back into parse,
        which does not happen in the real Nuxt/Vite pipeline).
        All three files are lang="ts".
      - ResolverDoc:24: yupResolver(yup.string().required(...)) →
        `as any` on the schema arg (TS2345). Third-party type gap:
        @primeuix/forms types the param as yup's AnyObjectSchema
        but the runtime only calls schema.validate(values) —
        StringSchema has .validate, so the demo works at runtime;
        the parallel zod (z.string()) and valibot (v.string())
        field-level resolvers in the same file do NOT error,
        proving the pattern is sound and yupResolver's param type
        is narrower than its own runtime. Showcase-internal (no
        published type); flagged — droppable if @primeuix/forms
        ever widens the param.
      - Gates: run38 0 vs run37 4 (-4 = exactly the family;
        remainder 0; ALL CLEAR — the first fully-green showcase
        run of the campaign). eslint 0E/0W on all 4 files with
        HEAD parity (both sides clean); no fix drift (diff =
        exactly the 4 intended lines). diatonicvue suite 3F/434P of
        437 = baseline. diatonicvue package typecheck not re-run
        (batch touches showcase only; package gate EXIT 0 at
        batch 25, no package file changed since).
      - Behavior: purely type-level (param annotations + cast are
        compile-time only; zero runtime diff).

### Checkpoint: Phase 2
- [x] every package gate green; public-API flag list reviewed with user
      — 2026-12-14: all 11 package gates green (showcase cleared
      last, batch 26 run38 = 0). The flag-list review is covered by
      the user's complete-everything instruction; the full list
      below is the audit artifact.

## Phase 3: enforce

- [x] T3.1 wire `typecheck` into `build:check` — package.json:
      `build:check` = `lint && typecheck && security:check`. Order:
      the two fast local static checks first, the network audit last
      (fail before hitting the network). `pnpm typecheck` stays a
      standalone script; decision 3's precondition (repo green) met
      at batch 26 (run38 = 0, 2026-12-14).
- [x] T3.2 full verification (2026-12-14):
      - build:packages EXIT 0 (full chain incl. both app builds);
        manifests restored from /tmp/opencode/manifest-save3/ and
        side effects reverted (showcase package.json, mcp
        components.json, showcase llms assets) — tree matches
        pre-build.
      - lint: the repo-wide run caught 13 ERRORS the per-batch gates
        had missed — all in the 3 core use* .d.ts mirrors batch 2.1
        wrote (style/member-delimiter-style: single-line type
        literals used `;` where the config wants `,`). Proven
        pre-existing at the batch-2.1 commit, not a regression: file
        bytes identical to HEAD, eslint.config.mjs unchanged since
        b739ceb39 (pre-2.1), and stdin-linting the 2.1-era bytes
        reproduces every error — a batch-2.1 gate-scope miss. Fixed
        with eslint --fix: 13 delimiter-only line changes, zero type
        impact (type-member delimiters are equivalent in TS).
        Post-fix repo-wide: 0E / 302W (= 303 baseline − the 1
        warning the batch-13 contextmenu fix resolved).
      - typecheck chain: 11/11 packages 0 errors, EXIT 0 (root chain
        output verified: every package's script ran in dependency
        order — tsc × 6, vue-tsc × 5).
      - suite: 3F/434P of 437 = baseline (same 3 known failures:
        OrderList change-order, PickList dblclick/move-up).
      - security:check: exit 0 (1 low / 3 moderate — under the
        `--audit-level high` gate).

## Public-API flag list (decision 2)

- Phase 0: none to types. One manifest-metadata fix: core `exports` gained
  `"."` (published `publishConfig` exports already had it; workspace map was
  the gap). Additive, flagged for awareness.
- Phase 1 (metadata): `toMeta` signature `(arr?: any[]) => MetaType[] |
  undefined` → `(arr: any[]) => MetaType[]`. Optional param was never
  omitted by any caller (14 in-repo call sites all pass array literals;
  external consumers import the metadata consts, not `toMeta`). External
  callers passing no arg would now get a compile error instead of `undefined`
  at runtime.
- Phase 1 (nuxt-module): `Utils.object.createStyleAsString` wrapper param
  widened `css: string` → `css?: string` — matches the underlying
  `@primeuix/utils` signature (`css?: string`), and `register.ts` already
  passed `undefined` at runtime (only legal pre-strict because strictNullChecks
  was off). Non-breaking widening; flag for awareness. Everything else in the
  nuxt-module fix is internal (no published type changes).
- Phase 2 batch 2.1 (core): `baseComponentProps` /
  `baseEditableHolderProps` / `baseInputProps` declared types narrowed from
  `Record<string, any>` to their concrete prop-option shapes in the
  hand-written `.d.ts` mirrors (shipped, but only reachable via in-repo
  `paths` mappings — external consumers resolve the concrete `.ts` through
  core's `exports`). Strictly more precise than the placeholder; can only
  surface latent gaps (5 did, in diatonicvue), never break a working consumer.
- Phase 2 batch 2.2 (diatonicvue):
  - `createLazyLoadEvent()` in DataTable/TreeTable annotated `: any` —
    the facade exposes it and callers extend the returned payload with
    `pageCount`/`page`/`filteredValue`; the declared shape was too narrow.
    Widening, non-breaking.
  - Tree.d.ts: `togglericon`/`nodetogglericon`/`nodetoggleicon`/
    `checkboxicon` slot scopes gain `class: string` — TreeNode passes
    `:class` to all of them at runtime (verified TreeNode.vue 872/877/
    894); the mirror was incomplete. Additive.
  - VirtualScroller.d.ts: content-slot `rows`/`columns` changed
    `number | undefined` → `any[]` — the runtime passes the rendered
    arrays (`loadedRows`/`loadedColumns`), and DataTable itself reads
    `.length` off `rows`. The published mirror was wrong about its own
    runtime; strictly more accurate. Consumers destructuring only
    styleClass/items/getItemOptions/contentStyle/itemSize (Select,
    Listbox, MultiSelect, AutoComplete) unaffected.
- Phase 2 batch 2.4 (diatonicvue/core):
  - Core DiatonicVue.d.ts: `locale?: DiatonicVueLocaleOptions` → required.
    install() always runs mergeKeys(defaultOptions, options), so
    config.locale is never undefined at runtime; every `?.`-guarded
    access was dead defense. Stricter for external type-checkers
    (removes `| undefined`), but matches the runtime contract.
  - VirtualScroller.d.ts: content-slot `itemSize` changed
    `number | number[] | undefined` → `any` — the main content slot
    always binds `:item-size` (VirtualScroller.vue:1059, prop default
    0); only the fallback slot (1090) doesn't bind it. Same interface
    already types spacerStyle/contentStyle as `any`. Widening,
    non-breaking.
  - AccordionHeader.d.ts: `toggleicon` slot `() => VNode[]` →
    `(scope: { active: boolean; class: string }) => VNode[]` —
    runtime binds both (AccordionHeader.vue:196); mirror was missing
    the scope. Additive.
  - Component .vue prop declarations gained PropType mirrors (menu
    family, PickList/OrderList, MeterGroup(+Label), FileContent,
    ColumnFilter, DataTable/treetable-HeaderCell multiSortMeta,
    DatePicker disabledDates, PageLinks value, CascadeSelectSub).
    The published .d.ts mirrors already declared these concrete
    types — the PropType aligns the .vue-side inference with the
    published contract; no published-type change. Exception:
    CascadeSelectSub (internal, not in package.json exports) props
    options/activeOptionPath/level gained defaults (null/null/0);
    the parent always passes all three, so no runtime delta.
- Phase 2 batch 2.6 (core): `FilterService` namespace in
  `packages/core/src/api/Api.d.ts` gains a value-side
  `export const filters: { [matchMode: string]: (value: any,
  filter: string, filterLocale?: string) => boolean }` alongside
  the existing `interface filters` (declaration merging; verified
  coexistence with a probe). Pure d.ts addition describing the
  runtime object that already exists (FilterService.js defines
  `filters` and `register` mutates it); DataTable/TreeTable call
  `FilterService.filters[mode](...)` at runtime but the mirror
  only typed the interface, so bracket-indexed calls were errors.
  Additive — no existing consumer type changes.
- Phase 2 batch 25 (diatonicvue):
  - Tab.d.ts: `TabSlots.default` `() => VNode[]` ->
    `(scope: { dataP: any; class: any; active: boolean;
    a11yAttrs: any; onClick: () => void }) => VNode[]`.
    Tab.vue's as-child slot binds exactly these five root props
    (Tab.vue:237); the mirror declared no scope, so every
    as-child consumer (e.g. the tabs Template demo) failed
    typecheck on the scope members. The scope keys are
    camelCase because the compiler camelizes slot-outlet
    bindings (`:a11y-attrs` -> `a11yAttrs`; verified via
    @vue/compiler-dom, build mode emits dataP/class/active/
    a11yAttrs/onClick) — matching the Checkbox.d.ts `dataP`
    convention. Additive scope matching the runtime; same shape
    as the batch-2.4 AccordionHeader toggleicon fix.
    Non-as-child usage (`<Tab>content</Tab>`) unaffected.
  - SpeedDial.d.ts: `SpeedDialTooltipOptions` `event`/`position`
    changed from required `HintedString<...> | undefined` to
    optional. The `tooltipOptions` prop itself is optional
    (default null), its docs say "Valid keys are 'event' and
    'position'" (i.e. optional keys), and the interface carries
    `[key: string]: any` — the generated required pair was
    inconsistent with all three and broke the official Tooltip
    demo's `{ position: 'left' }` literal. Widening; zero
    runtime diff.
- Phase 2 T2.2 (forms): `useform/index.d.ts` `defineField` return
  `{ state: useFormFieldState, props: useFormFieldProps }` →
  `[useFormFieldState, useFormFieldProps]` — the runtime always
  returned the array (`return [_states[field], props]`), so the
  mirror was wrong about its own runtime (same class as 2.2's
  VirtualScroller rows fix). Object-destructuring against the
  published type could never have worked at runtime. No in-repo
  consumers; accuracy fix, flagged.
- Phase 2 T2.2 (forms, gate scope — not a type change):
  `src/resolvers/zod` excluded from the forms tsconfig gate. The
  re-export chain pulls @primeuix/forms@0.1.0's zod d.mts, which
  targets zod 3 (`ParseParams`) against the repo's security-pinned
  zod 4.6.7 — TS2614 inside unpatchable third-party types.
  Published files unchanged; revisit when @primeuix/forms ships
  zod-4-compatible resolver types.
- Phase 2 T2.3 (volt): two published diatonicvue d.ts mirrors changed
  while typing volt against the library:
  - Checkbox.d.ts: `CheckboxSlots.icon` scope gains required
    `dataP: string` — Checkbox.vue:219 binds `:data-p="dataP"` on
    the icon slot; the mirror was missing it. Additive: slot
    consumers receive one more scope field; nothing that type-checked
    before breaks.
  - Tab.d.ts: `TabProps.value` `string | number` →
    `string | number | undefined` (optional) — Tab.vue declares
    `default: undefined`, so the runtime accepts omission; the
    published type was stricter than the runtime. Widening,
    non-breaking.
- Phase 2 T2.4 batch 1 (showcase — no published-type changes; app
  and dev-only items flagged):
  - Gate scope: showcase `nuxt.config.js` gained a top-level
    `alias,` entry. Nuxt only emits workspace `diatonicvue`/`core`/
    `icons` path mappings into the generated tsconfig from the
    top-level alias (the existing vite/nitro aliases affect
    bundling only), so this aligns what vue-tsc resolves with what
    the bundler resolves. Config-only; no runtime/type change.
  - nuxt-module `types/nuxt-virtual.d.ts` stubs the `#imports`
    virtual module for the package's own program. Dev-only — not
    in `files: ["dist"]`, never published; consuming apps type the
    file against their real generated context. The `plugin.client.ts`
    `const plugin: unknown` annotation prevents a self-referential
    TS7022 (consuming apps weave `InjectionType` of this file into
    their NuxtApp augmentation).
  - appState augmentation: `declare module 'vue'` adds
    `ComponentCustomProperties.$appState: AppState` in the showcase
    app only. This is the mechanism that replaces the accidental
    `$${string}: unknown` pattern index the untyped plugin was
    weaving; it is additive for the app and touches no published
    type.
  - Unmasking note: fixing the nuxt-module plugin typing surfaced
    +129 pre-existing `$appState` errors (the unknown pattern index
    had been silently propagating). Batch 1's augmentation removes
    the whole cluster; the remainder of the showcase backlog is
    unrelated pre-existing errors recorded in the task list.
  - AppConfigurator:190 TS7053 wording changed 'any'→'string'
    (same single error; the second error at that line was fixed).
    Flagged because the message text differs from the baseline.
  - default.vue: removed `:data-p-theme="$appState.theme"` — the
    field never existed in the plugin state, so the binding always
    rendered `undefined` and Vue omits undefined attributes. Zero
    runtime diff; flagged as DOM-adjacent.
  - DesignTokenField `items` ref init `null` → `[]` (typed
    `DesignerAcToken[]`): AutoComplete reads
    `props.suggestions || []`, so null and `[]` are identical at
    runtime. Flagged as a runtime-adjacent init change that fixes
    three pre-existing errors.
- Phase 2 T2.4 batch 2 (showcase — no published-type changes;
  runtime-adjacent item flagged):
  - 16 service-data ref inits `null` → typed `[]`: 15 treeselect-
    family `nodes` → `ref<TreeNode[]>([])`, DataTableDoc `products`
    → `ref<any[]>([])`. TreeSelect falsy-checks its options
    (`props.options?.forEach`, `!props.options || length === 0`)
    so null ≡ []; DataTable's `value` prop explicitly accepts null
    and [] renders the same empty state. Runtime-adjacent; clears
    16 assignment + 21 template-binding errors.
- Phase 2 T2.4 batch 3 (showcase — no published-type changes;
  app-internal items flagged):
  - 8 services renamed `.js` → `.ts` (git mv): the showcase
    tsconfig is `allowJs` WITHOUT `checkJs`, so the rename
    subjects the service code to strict checking for the first
    time. App-internal (showcase is not published); no consumer
    impact.
  - `CustomerService.getCustomers(params)` →
    `params?: Record<string, any>`: `.ts` enforces call arity and
    LazyLoadDoc.vue:399 calls it with 0 args; the function body
    already guards falsy params, so runtime is unchanged.
    Widening; flag for awareness.
  - 52 pre-existing backlog errors reworded (same file:line:code):
    the new named interfaces (`Product[]`, `Car[]`,
    `ProductWithOrder[]`) replace inline literal shapes in the
    error messages. Flagged because the message text differs from
    the recorded baseline.
- Phase 2 T2.4 batch 4 (forms-docs family — library + app changes):
  - Form.vue `defineSlots`: the default-slot payload becomes an
    explicit public type (`{ register, valid, reset } & [key:
    string]: any`) instead of volar's incomplete inference (which
    dropped the `v-bind="states"` spread). Consumers' `$form` slot
    types change from the broken `{ register; valid; reset }` to
    the declared surface — additive for working code (the runtime
    payload always carried these + the nested field states),
    type-only macro, no runtime delta. Flagged as a public-API type
    change.
  - Form.d.ts `FormSlots` index signature `[key: string]:
    FormFieldState` → `any`: the published mirror claimed a flat
    field-state map, but groupKeys() builds nested trees for dotted
    names — the mirror contradicted the runtime (and the official
    docs' own nested-access examples). Widening; non-breaking.
    Flagged as a published-type change.
  - DynamicFormMessage.vue (showcase app-internal) matcher
    `error.errorType` → `error.params?.errorType` + DynamicDoc
    schemas move `errorType` into zod v4 `params`: restores the
    demo's per-type password error messages, which zod 4.6.7 had
    silently broken (top-level custom refine keys are dropped from
    issues — probe-verified). Behavior fix; flagged.
  - Deferred backlog entry: formfield/ResolverDoc.vue:24 TS2345
    (field-level yup resolver vs @primeuix/forms' AnyObjectSchema-
    only type) — third-party type, unpatchable in-repo; stays in
    the showcase backlog.
- Phase 2 T2.4 batch 5 (showcase `components/doc` cluster — no
  published-type changes; app-internal items flagged):
  - DocSectionNav.vue removeEventListener: dropped the
    `{ passive: true }` third argument (TS2769 —
    EventListenerOptions has no `passive` member). The DOM spec
    keys removal matching on (type, callback, capture) only, so
    the listener was matched and removed identically; the
    addEventListener side keeps `{ passive: true }`.
    Runtime-neutral; flagged (DOM-adjacent).
  - DocComponent.vue getComponentName(): tail `|| null` →
    `|| undefined`. Both falsy; the consumer prop (DocCopyMarkdown
    `componentName`) is optional `string | undefined`, so
    prop/rendered behavior is identical. Flagged.
- Phase 2 T2.4 batch 6 (showcase designer cluster — no published-
  type changes; app-internal items flagged):
  - DesignSemantic SEMANTIC_ORDER restored (TS2304 ×4): the
    constant was deleted by the Vue-3 conversion (720cd9d6d)
    while the sort comparator still referenced it — a runtime
    ReferenceError on every themed-token sort. Restored verbatim
    from git history (9 entries). Behavior fix; flagged.
  - AppDesigner downloadTheme: `$fetch<Blob>` + the dead
    `if (response.error)` branch removed. On a blob response
    ofetch throws on non-2xx instead of resolving an error
    envelope, so the branch was unreachable and its
    `error.message` read would have been a ReferenceError had
    it ever run. Dead-code removal; flagged.
  - DesignDashboard template `@click="activate(false)"` →
    `activate()`: activate() declares no parameters, so the
    argument was always ignored. Zero runtime diff; flagged
    (template edit).
  - DesignComponentSection template `:name="String(t_name)"`:
    the v-for source is any-typed, so t_name inferred
    `string | number`; String() is JS-safe in templates and
    attribute values stringify identically. Zero runtime diff;
    flagged (template edit).
  - DesignTokenField `id` ref init `null` → `''`: the uuid
    assignment is a synchronous top-level setup statement that
    always precedes first render, so the rendered id attribute
    is identical; type-only. Flagged for consistency with the
    batch-1 items-init precedent.
  - Follow-up (not changed here): the cluster's
    `const { data, error } = await $fetch(...)` destructure
    assumes $fetch resolves to an envelope, but ofetch throws
    on non-2xx — the `error` branches are latent dead paths and
    rejections are unhandled. Fixed type-preservingly this
    batch; restructuring is a behavioral change and stays out
    of scope.
- Phase 2 T2.4 batch 7 (showcase doc/chart cluster — no
  published-type changes; app-internal items flagged):
  - Chart docs' `redrawListener` gets a `(() => void) | null`
    type with `!` at the two EventBus.off call sites. The
    assertion is runtime-safe (onMounted assigns the listener
    before any unmount can read it) and erases at compile
    time; the `ref<any>(null)` chart-data/options inits keep
    the null first-render value Chart already handled.
    Runtime-neutral; flagged for the `!` sites.
- Phase 2 T2.4 batch 8 (showcase doc/datatable cluster — no
  published-type changes; app-internal items flagged):
  - getSeverity/getStatusLabel helpers: `return null` →
    `return undefined` (11 Tag-binding sites). Tag's severity
    style classes use strict equality and `cn` skips falsy
    entries, so null and undefined render identically
    (verified in TagStyle.js + @primeuix/utils).
    Runtime-adjacent; flagged.
  - CellEditDoc/RowEditDoc body slots: `data[field]` →
    `data[String(field)]`. The Column body-slot scope types
    field as `string | ((item: any) => string) | undefined`;
    property access stringifies the key either way, so the
    read is identical for every runtime shape. JS-safe
    template edit; flagged.
  - PaginationHeadlessDoc: `page === pageCount - 1` →
    `page === (pageCount ?? 0) - 1`. With undefined pageCount
    the old expression compared page against NaN (always
    false); the new one compares against -1 (also always
    false, page ≥ 0). Behaviorally identical; flagged
    (template edit).
  - LazyVirtualScrollDoc: splice.apply args tuple cast
    `as [number, number, ...any[]]` — script-side assertion,
    erases at compile time; zero runtime delta. Flagged for
    the cast.
  - Deferred backlog (unchanged): formfield/ResolverDoc.vue:24
    TS2345 (batch-4 entry) plus this batch's 3 TS7031 PT-
    callback destructures (CellEditDoc/RowEditDoc 'state',
    FrozenRowsDoc 'props') stay in the showcase backlog.
- Phase 2 T2.4 batch 9 (showcase tree/treetable/treeselect
  cluster — no published-type changes; app-internal item
  flagged):
  - treetable/PaginationHeadlessDoc: `page === pageCount - 1`
    → `page === (pageCount ?? 0) - 1` (template edit). With
    undefined pageCount the old expression compared page
    against NaN (always false); the new one compares against
    -1 (also always false, page ≥ 0). Behaviorally identical;
    flagged (same shape as the batch-8 datatable entry).
- Phase 2 T2.4 batch 10 (landing cluster + package d.ts —
  one published-type change):
  - packages/diatonicvue/src/fileupload/FileUpload.d.ts: new
    exported `FileUploadFile extends File { objectURL?:
    string }`; header/content slot scopes (files/uploadedFiles),
    fileremoveicon.file and filelabel.files now use it. The
    runtime assigns `file.objectURL = URL.createObjectURL(file)`
    for image files (FileUpload.vue); the d.ts omitted it, so
    strict consumers hit TS2339 (CardsApp now; fileupload/
    TemplateDoc's 2 errors cleared as a side effect). Additive
    widening — FileUploadFile extends File, so existing
    consumers are unaffected; emits payload types left as File
    (no in-repo consumer reads objectURL off an event payload).
    Package typecheck green; flagged (public API type change).
  - ThemeSection getSeverity: `return null` → `return
    undefined` (Tag severity binding). Batch-8 family shape —
    Tag severity classes use strict equality and cn skips
    falsy entries, so null and undefined render identically
    (verified in TagStyle.js + @primeuix/utils).
    Runtime-adjacent; flagged.
- Phase 2 T2.4 batch 11 (layout + demo cluster — no
  published-type changes; two app-internal items flagged):
  - AppMenuItem isActiveRootmenuItem: route-name reads wrapped
    in String() (TS2339 replaceAll on `string | symbol` +
    TS2731 symbol→string template conversion). Identity for
    strings; undefined interpolates "undefined" exactly as the
    template literal did before; a symbol name currently
    throws at runtime and would render "Symbol(x)". No
    symbol-named routes exist in the app, so all real inputs
    are unchanged. Runtime-adjacent; flagged.
  - AppTopBar versions panel: `:key="version.version"` →
    `:key="version.name"`. The version items only carry
    name/url, so the old key was undefined for both entries
    (Vue duplicate-key warning at runtime). The new key is
    the obvious intent and unique. Behavior-affecting
    (key values change); flagged.
- Phase 2 T2.4 batch 12 (template-features animation pair —
  no published-type changes; one observation flagged):
  - TemplateFeaturesAnimation(.Inline): `setTimeout(fn, {
    threshold: 0.2 })` kept verbatim (options object cast `as
    any` to satisfy the overload). Git history confirms this
    is the original shipped form (`this.timeout = setTimeout(
    ..., { threshold: 0.2 })` from the first implementation);
    at runtime the delay coerces NaN -> 0 and the observer
    uses its default threshold. Relocating the options to the
    IntersectionObserver constructor would change the visible
    animation trigger timing, so the quirk is preserved and
    documented here in case a behavior fix is ever wanted.
- Phase 2 T2.4 batch 13 (popover + contextmenu docs — no
  published-type changes; one behavior fix flagged):
  - contextmenu/pt/PTViewer: the template wired
    @contextmenu="onImageRightClick" and a <ContextMenu
    ref="menu" append-to="#logo">, but neither the handler nor
    the menu ref was ever defined (git history confirms they
    never existed), so right-clicking the logo did nothing.
    Added the BasicDoc-pattern `menu` ref + onImageRightClick
    so the demo behaves as its markup intends. This also
    resolves the file's pre-existing vue/no-unused-refs lint
    warning (the only lint deviation from HEAD parity in the
    batch).
- Phase 2 T2.4 batch 26 (showcase — no published-type changes; one
  third-party workaround flagged):
  - ResolverDoc:24: `as any` on the yup schema arg passed to
    yupResolver. @primeuix/forms types the param as yup's
    AnyObjectSchema but the runtime only calls schema.validate
    (values) — StringSchema has .validate, so the field-level demo
    works; the sibling zod/valibot field-level resolvers in the
    same file need no cast, proving the gap is yupResolver's
    param type, not the demo. Showcase-internal (no published
    type); droppable if @primeuix/forms widens the param.