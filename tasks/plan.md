# Implementation Plan: PrimeVue Monorepo Modernization

Source spec: user request (2026-12-11) — refactor entire codebase, update all dependencies to latest, replace Prettier with antfu's ESLint config, update Vue to latest, convert everything to the Composition API.

## Overview

Modernize the PrimeVue monorepo (v4.5.5) in three verified phases:

1. **Tooling** — remove Prettier, adopt `@antfu/eslint-config` (antfu defaults: single quotes, no semicolons, 2-space indent, sorted imports), reformat the repo.
2. **Dependencies** — update everything to latest: Vue 3.5.47, Nuxt 4.7.1, Vite 8.4.2, pnpm 12.29.0, Vitest 5.x, TypeScript 7 (compatibility permitting), Tailwind 4, zod 4.6.7, chart.js 4, etc. Fix all breakages; make `pnpm audit` pass (baseline currently fails on a zod advisory).
3. **Composition API** — convert ~1,730 Options API `.vue` files: library core first (BaseComponent backbone → composables), then the 279 component-library files, then icons/forms packages, then the showcase/volt apps. Verified per slice against the existing vitest specs.

User decisions (2026-12-11): core-first full scope · antfu default style · everything to latest majors (Nuxt 4, Vite 8).

## Baseline (recorded before any changes)

- `pnpm lint` (old config): **clean**
- `prettier --check`: **clean**
- `pnpm audit --prod --audit-level high`: **FAILS** — zod advisory GHSA-mrhx-c7xc-m3w5 (fixed in zod ≥4.6.6; showcase pins 3.23.8, `@primeuix/mcp` pulls zod 3.25.76 transitively)
- `pnpm test:unit` (packages/primevue, vitest 0.29.8): **406/410 pass**. Pre-existing failures (not regressions):
  - `DataTable.spec.js > should save local storage`
  - `OrderList.spec.js > should change order`
  - `PickList.spec.js > should dblclick an item from source list`
  - `PickList.spec.js > should move item up`
- `pnpm build:packages`: baseline captured in tasks/notes (see todo)

## Architecture Decisions

- **Phase order: tooling → deps → Composition API.** Each phase leaves the repo buildable/lintable/testable at baseline before the next starts. Rationale: style reformat first keeps logic diffs clean; dep fixes then land in the new style.
- **ESLint**: `@antfu/eslint-config` v10 at repo root, antfu defaults, `vue: true`. Remove `prettier`, `eslint-config-prettier`, `eslint-plugin-prettier`, `eslint-plugin-vue` (bundled), and the `format`/`format:check` scripts. Keep ignores for vendored `prism.js` and generated files. `.editorconfig` → 2-space indent. `.vscode` → ESLint as formatter, drop Prettier extension.
- **Package manager**: pnpm 12.29.0 (it is a root devDependency + `packageManager` field). Delete the stale `package-lock.json` (pnpm-lock.yaml is canonical). Handle pnpm ≥10 build-script approval (`onlyBuiltDependencies`) for native deps (esbuild, sass, etc.).
- **Nuxt 4**: run in v3-compatibility mode (no `compatibilityVersion: 4` opt-in) to bound blast radius; directory-structure migration is out of scope.
- **Version pins only when tooling is incompatible** (e.g. TypeScript 7 vs vue-tsc/typedoc) — deviations from "latest" are reported, never silent.
- **Composition API target architecture** (the core redesign):
  - `BaseComponent.vue` (Options API backbone: theming, PT hooks, `cx`/`ptm`/`ptmi`, style loading, `$parentInstance` plumbing) → **composable** `useBaseComponent()` in `@primevue/core`, exported via a new `./usebase` entry.
  - Intermediate `BaseX.vue` components (BaseButton, BaseBadge, …) → per-family composables `useBaseX()` colocated in the component folder.
  - Leaf components → `<script setup>` with **explicit `defineProps`** (each component declares its full public prop surface incl. inherited base props — Vue has no props inheritance in `<script setup>`), `defineEmits`, `defineOptions({ inheritAttrs: false })` where used, Vue 3.5 reactive props destructure where convenient.
  - **Public API preservation is mandatory**: methods reachable via template refs today (e.g. `DataTable.exportCSV()`, `reset()`, overlay `show()`/`hide()`) must stay reachable → `defineExpose()` the public surface. Specs verify behavior per family.
  - `beforeCreate` PT hooks → invoked at the top of `setup()`; lifecycle hooks map 1:1 (`onMounted`, `onBeforeUnmount`, `watch(..., { immediate: true })`).
- **Git**: work on branch `refactor/modernization`, atomic commits per verified slice, master untouched until review.

## Task List

### Phase 1: ESLint tooling swap
- [ ] T1: Install `@antfu/eslint-config` + latest compatible ESLint; remove Prettier-era deps; add `vue` to root devDeps
- [ ] T2: Rewrite `eslint.config.mjs` (antfu defaults + ignores); delete `.prettierrc.json`/`.prettierignore`; update root scripts (`build:check`, drop `format*`); update `.editorconfig` + `.vscode/*`
- [ ] T3: Repo-wide `eslint --fix`; triage unfixable fallout rule-by-rule (adjust config only where the rule is wrong for this codebase, with justification)
- [ ] Checkpoint 1: `pnpm lint` clean · `pnpm build:packages` green · unit tests at baseline (4 pre-existing failures only)

### Phase 2: Dependencies to latest
- [ ] T4: pnpm 12 migration (`packageManager`, devDep, `onlyBuiltDependencies` approvals; delete `package-lock.json`)
- [ ] T5: Update `pnpm-workspace.yaml` catalog + root devDeps to latest (verify `@antfu/eslint-config` ESLint peer range first)
- [ ] T6: Update all workspace package.json deps/devDeps to latest
- [ ] T7: Nuxt 3→4 for showcase + volt (compat mode; fix config/module fallout; `@primevue/nuxt-module` compat)
- [ ] T8: Fix major-bump code fallout: chart.js 3→4 demo APIs, zod 3→4 form demos, Tailwind 3→4 (showcase), Vitest 0.29→5 infra, typedoc, jsdom, etc.
- [ ] T9: Security: `pnpm audit --prod` passes (zod advisory resolved or documented override)
- [ ] Checkpoint 2: clean install · `pnpm build` fully green (incl. security:check) · tests ≥ baseline

### Phase 3: Composition API — core backbone (TypeScript throughout — see tasks/todo.md TS directive)
- [x] T10a: TS build foundation — babel TS plugin + `.ts` support in the 5 rollup configs; core tsconfig modernization (target es2022) — DONE (records in todo.md)
- [x] T10: Design note + `useBaseComponent()` composable (`packages/core/src/usebase/UseBaseComponent.ts` + hand-written `.d.ts` mirror), keep old file working until callers migrate — DONE 6/6 parity spec (records in todo.md)
- [x] T11: Convert `BaseInput.vue`, `BaseEditableHolder.vue` (script setup, `lang="ts"`) — DONE 12/12 parity spec (records in todo.md)
- [x] T12: Pilot families: Divider, Badge, Button (+`useBaseButton`), Panel — specs green; style files ride with family conversion — DONE 4/4 (Divider 3/3 · Badge 2/2 · Panel 3/3 · Button 5/5). Button's "icon-only class" failure was a style-callback `instance.*` resolution issue, NOT compilation: script-setup computeds are invisible to the hostInstance Proxy's `instance.proxy` fallthrough (Vue `hasSetupBinding` excludes `__isScriptSetup`). Fix pattern for Phase 4: surface style/PT-read computeds via `useBaseComponent({ exposed })` (Proxy unwraps on access); grep `instance\.` in each family's `*Style.js` to know what to expose. Panel hardening: direct `:is` component binding (no script-setup `components` reg). Records in todo.md.
- [x] Checkpoint 3: pilot specs + full unit suite green · build green · public API spot-check (template-ref methods) · `tsc` clean on new `.ts` sources — DONE 2026-12-11: pilots 13/13 · suite 3F/429P of 432 (baseline + 3 new ref-channel parity tests) · prod build green · tsc clean · eslint 0E/310W. The spot-check (real template refs, A/B vs pre-conversion originals) proved the defineExpose risk REAL: `<script setup>` refs saw only publicPropertiesMap builtins because Vue resolves refs through `instance.exposed` (always `{}` without `defineExpose`). Fix: `useBaseComponent` assigns `instance.exposed = hostInstance` (refs get the same facade as PT/injection channels) + Panel `state` option wired for the documented `$params.state.d_collapsed` contract. Phase 4 pattern: public methods/read members via `exposed:`, PT state via `state:`; never `defineExpose()` after the composable. Records in todo.md.

### Phase 4: Composition API — component library (279 files, ~90 families)
- [ ] T13+: family-by-family conversion in batches, each: `X.vue` → `<script setup lang="ts">` (BaseX.vue stays Options API per pilot precedent — the converted X inlines BaseX props and provides the `useBaseComponent` facade), `exposed:`/`state:` options for public + style-read members (never `defineExpose()` after the composable), family specs green. Batch order: simple presentational → form inputs → navigation → overlays → data (DataTable last) → services/directives
- [x] Batch 1 (10 presentational families: skeleton/tag/chip → progressbar/progressspinner → avatar/avatargroup → inlinemessage/message/blockui) — DONE 2026-12-11 (commits `856acf056`/`44d0dcfe1`/`40dfc7703`): suite 3F/430P of 433 (baseline) · `tsc -p` clean · eslint 0E/308W. Rules established: `exposed:` only for style/PT-read + d.ts-declared members (VTU spies write setupState only — exposing spied keys breaks them); component `$primevue` reads go through `base.hostInstance.$primevue` (mocks channel in tests, globalProperties in prod); Options-API-internal spies (definition-object / vm-on-closure-methods) → behavioral spec rewrites; untyped `null`-type props + vestigial code mirrored 1:1. Records in todo.md.
- [x] Batch 2 (10 form-input families: InputText/Textarea/ToggleSwitch/RadioButton → Checkbox/SelectButton/Rating/Knob → InputMask/InputNumber) — DONE 2026-12-11 (commits `49d0c15da`/`9b1f4fe6d`/`28a43f496`): suite 3F/430P of 433 (baseline) · `tsc -p` clean · eslint 0E/306W · primevue prod build green. Rules added: mutable `styleExposed` (fill AFTER the composable call — facade reads `options.exposed` lazily + unrefs); emits via `defineEmits` + `emit()`; `ptmi` merges non-PT attrs (native-listener fallthrough into inner InputText); Vue `extends` does NOT inherit `setup()` → Options API extenders of converted components must delegate explicitly (InputSwitch); undeclared/custom Options API state → per-instance closure vars (InputNumber parser + `lastValue`); script-setup local may not reuse a helper's name (`const x = helper()` self-shadow → TDZ); eqeqeq 'smart' keeps `== null`. InputOtp deferred (no spec); CheckboxGroup/RadioButtonGroup `$invalid` facade exposure flagged for their batch. Records in todo.md.
- [x] Batch 3 (15 wrapper/small families: ButtonGroup/FloatLabel/Fluid/IconField/IftaLabel/InputGroup/InputGroupAddon/StepList/StepPanels/TabPanels + Toolbar/InputIcon/OverlayBadge/StepItem/AccordionTab) — DONE 2026-12-11 (commit `5c35f28cd`): suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/306W · primevue prod build green. **OverlayBadge latent Batch-1 regression found+fixed** (BaseOverlayBadge extended converted Badge; setup not inherited; render failure; no spec — first family spec added). New rules: audit `extends <converted>` before each family conversion; deprecated alias families (Calendar/Chips/Dropdown/OverlayPanel/Sidebar) ride with their bases + need setup() delegation; `primeVue.vue > should exist` is a no-op smoke marker (no global mount coverage); AccordionTab `disabled: Boolean` shorthand kept for boolean casting. Records in todo.md.
- [x] Batch 4a (Password + Slider + InputChips + Chips alias) — DONE 2026-12-11 (commit `9df9ef024`): suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/303W · prod build green. Rules added: first `state:`-consuming family (InputChips `reactive({ focusedIndex })` — reactive unwraps nested refs for style callbacks); locale computeds via `hostInstance.$primevue.config.locale` (facade proxy fallback = mocks channel); `component :is` icon strings → direct component bindings; root template ref replaces `this.$el` (Slider rootEl, Password rootEl); spied methods stay top-level bindings out of `exposed`. TreeSelect/CascadeSelect deferred (no spec / latent bugs). Records in todo.md.
- [x] Batch 4b (Listbox) — DONE 2026-12-11 (commit `29df7f3f7`): suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/304W · prod build green. Rules added: style-file grep decides `state:` vs styleExposed — ListboxStyle reads `instance.focusedOptionIndex`/`getOptionIndex()` directly → styleExposed, NO `state:` (the precedent Select's `state:` had to deviate from); deprecated computeds kept with scoped disables naming BOTH unused-vars rules. Records in todo.md.
- [x] Batch 4c (Select + Dropdown alias) — DONE 2026-12-11 (commit `cff505dbc`): select 10/10 · suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/302W (net −2) · prod build green. Rules added: first `state:`-consuming PICKER (SelectStyle reads `state.` → `state: reactive({ focused, overlayVisible, focusedOptionIndex })`); `container` template ref stands in for `this.$el` (same root element); dead `ref="clearIcon"` kept verbatim with scoped `vue/no-unused-refs` disable; Dropdown delegates via explicit `Select.setup(props, context)` + deprecation warn. Records in todo.md.
- [x] Batch 4d (MultiSelect + AutoComplete) — DONE 2026-12-11 (commits `aec6d6874` + `44cae6bc2`): multiselect 19/19 · autocomplete 6/6 · suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/302W · prod build green. Rules added: **core facade `$refs` getter fix** — `setRef` REPLACES `instance.refs` (EMPTY_OBJ → {}) after setup(), so the facade's captured `$refs` was permanently stale/empty; now `get $refs()` (found via MultiSelect spec — the only converted-family spec using `vm.$refs`; diagnosed with removed empirical probes); dual-typed template refs (AutoComplete `$refs.focusInput` = InputText facade OR native input depending on `multiple` → `ref<any>`, `.$el`/`.value` per branch); styleExposed may carry COMPUTEDS safely (facade `exposed` read unrefs — L313-314); unused injects with no public surface may be dropped (AutoComplete `$pcFluid`), but unused-but-instance-visible computeds stay (MultiSelect local `hasFluid`). Batch 4 complete: TreeSelect/CascadeSelect remain deferred (no spec / latent bugs). Records in todo.md.
- [x] Batch 5a (Accordion + Breadcrumb families) — DONE 2026-12-11 (commit `0715c926a`): suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/302W · prod build green. **Headline rule (repo-wide)**: Options API compiler emits call-time lazy dispatchers for identifier event handlers (`(...args) => ($options.m && ...)`), so `vi.spyOn(wrapper.vm, m)` + DOM trigger intercepts; script setup emits render-time `$setup.m` refs the DOM invoker captures forever → specs with spy+trigger pairs need an explicit template dispatcher `@click="(...args) => m(...args)"` (BreadcrumbItem fix, `_vei`-probe verified; grep each future family's spec for `spyOn(wrapper.vm` + `.trigger(`). Also: `hostName:` option → host-walk style resolution (BreadcrumbItem resolves Breadcrumb's `$style`, no own style option); Accordion `state: reactive({ d_value })` for the `$params.state` PT-metadata surface; styleExposed `{ isItemActive, updateValue }` (Accordion injection channel) + `{ active }` (Panel) + `{ disabled }` (BreadcrumbItem); `'ChevronDownIcon'` latent unresolved string preserved. Batch 5 remaining: 5b Menu/PanelMenu · 5c Menubar/MegaMenu · 5d TabView cluster. Records in todo.md.
- [x] Batch 5b (Menu + PanelMenu families) — DONE 2026-12-11 (commit `15b078053`): suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/302W · prod build green. No dispatchers needed (5b specs have zero `spyOn(wrapper.vm` — grep-verified). Rules added: **jsdom never fires transition enter/leave hooks** (original behaves identically — verified) so popup-lifecycle probes must drive `onEnter`/`onLeave` directly via the setupState proxy (ZIndex 1001 / position absolute / outside-click hide all confirmed identical); **vitest setupFiles' tests count once per test file** (Config.spec.js 1 test → +1 per file in run totals); PanelMenuList `searchLocale` latent bug preserved (undefined → default locale, TODO(phase-3)); Menu `selectedOptionIndex` dead-state API-parity ref; Menuitem/PanelMenuSub styleExposed `{ disabled }` / `{ isItemFocused, isItemDisabled }`; PanelMenu styleExposed `{ isItemActive, isItemDisabled }`; DOM-fidelity probes (menu, menu popup, panelmenu, panelmenu expandedKeys) all byte-identical. Batch 5 remaining: 5c Menubar/MegaMenu · 5d TabView cluster. Records in todo.md.
- [x] Batch 5c (Menubar + MegaMenu families) — DONE 2026-12-11 (commit `aa01da455`): suite 3F/433P of 436 · `tsc -p` clean · eslint 0E/302W · prod build green. No dispatchers (zero `spyOn(wrapper.vm` in both specs). Rules added: **facade `$parentInstance` is native** (internal target, L273) → style callbacks reading `instance.$parentInstance.x` need no work; **Object.assign(styleExposed, …) must come AFTER computed definitions** (TDZ — MegaMenu horizontal/vertical); fs-write probe methodology (vitest console.log not captured in run output); hosts' internally-dead `isItemGroup` kept with scoped double-disable (parity); MegaMenu-specific verbatim quirks preserved (`show()` level-field shape, `hide()` 1ms timer, `changeFocusedItemInfo` no-guard, `onEscapeKey` missing parentKey, `onArrowRightKey` inner shadow, no ZIndex.clear on unmount, `:id="$id"` root, camelCase `ptm('buttonIcon')` vs Menubar's lowercase). Batch 5 remaining: 5d TabView cluster. Records in todo.md.
- [ ] Checkpoints every ~10 families: suite green + build green

### Phase 5: icons (48) + forms (4) packages
### Phase 6: apps — volt (9 files) then showcase (1,387 doc/demo files)
### Phase 7: Final verification — full build, lint, tests, audit, volt typecheck; update docs (README/CONTRIBUTING references to Prettier)

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| BaseComponent redesign subtly changes theming/PT behavior | High | Keep specs green per family; spot-check rendered classes/PT output; pilot before rollout |
| `defineExpose` misses break consumer template-ref usage | High | Inventory each Options component's public methods before conversion; spec coverage — PROVEN REAL at Checkpoint 3 (pilots lost the whole ref surface); fixed core-side via `instance.exposed = hostInstance` + `exposed:` option pattern, +3 parity tests on real refs |
| pnpm 9→12 lockfile/behavior changes break install | Med | Isolated in T4; rollback = restore lockfile + packageManager |
| Nuxt 4 / Vite 8 breakage in apps | Med | Compat mode; apps build is a checkpoint gate |
| TypeScript 7 incompatibility (vue-tsc/typedoc) | Med | Probe early in T5; pin latest working TS and report deviation |
| vitest 0.29→5 changes test semantics | Med | Run suite after upgrade; the 4 pre-existing failures give a diff signal |
| Enormous diff size (reformat + conversion) obscures review | Med | Atomic commits per slice; reformat isolated in Phase 1 commits |

## Open Questions

- TypeScript 7.0.2 vs vue-tsc 3.4.1 / typedoc 0.28.20 compatibility — resolve empirically in T5; pin latest working version if broken.
- Showcase Tailwind 3→4 migration depth — if the v4 migration proves destructive for the demo app, pin `tailwindcss@3` latest and report (volt is already on v4).
- `@primeuix/mcp` transitive zod 3.25.76 — if no release fixes it, use a pnpm `override` for the advisory or document residual risk.