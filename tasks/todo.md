# Task Tracker: PrimeVue Modernization

Plan: tasks/plan.md · Branch: `refactor/modernization` · Started: 2026-12-11

## Baseline facts (2026-12-11, pre-change)

- lint (old config): clean · prettier check: clean
- `pnpm audit --prod`: FAILS (zod GHSA-mrhx-c7xc-m3w5; showcase zod@3.23.8, @primeuix/mcp → zod@3.25.76)
- unit tests (primevue): 406/410 pass; pre-existing failures:
  - DataTable > should save local storage
  - OrderList > should change order
  - PickList > should dblclick an item from source list
  - PickList > should move item up
- `pnpm build:packages` baseline: ✅ GREEN (all packages + both apps built)
- ⚠️ Build side effect: prebuild/llmdocs scripts REWRITE tracked generated files (package.json exports, apps/showcase/server/assets/llms/**, packages/mcp/data/components.json). Restore with `git checkout --` after verification builds unless regeneration is an intended change. Don't edit packages/{icons,primevue,themes}/package.json while a build is running.

## Version targets (latest, 2026-12-11)

vue 3.5.47 · nuxt 4.7.1 · vite 8.4.2 · @antfu/eslint-config 10.0.0 · eslint 10.16.0 (verify antfu peer range; may pin 9.x latest) · pnpm 12.29.0 · typescript 7.0.2 (compat?) · vitest 5.1.2 · @vue/test-utils 2.6.0 · vue-tsc 3.4.1 · tailwindcss 4.3.5 · zod 4.6.7 · chart.js 4.6.3 · quill 2.0.3 · typedoc 0.28.20 · @stackblitz/sdk 1.11.1 · superstruct 2.0.2 · valibot 1.6.0 · yup 1.7.1

## Phase 1: ESLint tooling swap

- [x] T1 install: eslint 10.16.0 + @antfu/eslint-config 10.0.0 + vue 3.5.47 + globals 17.15.0; prettier/eslint-config-prettier/eslint-plugin-prettier/eslint-plugin-vue removed
- [x] T2 config: eslint.config.mjs rewritten (antfu defaults, vue:true); .prettierrc.json/.prettierignore deleted; scripts: format* dropped, build:check → lint + security:check; .editorconfig → 2-space; .vscode → eslint formatter
- [x] T3 repo-wide `eslint --fix` + rule-by-rule triage → **`pnpm lint`: 0 errors / 309 warnings, exit 0**
  - ⚠️ INCIDENT (pass 1): antfu auto-detects the catalog and enables `pnpm/json-enforce-catalog` + `pnpm/yaml-enforce-settings`; their autofixers rewrote dep specifiers in 9 manifests to `catalog:` refs, injected pnpm>=10 settings (trustPolicy/shellEmulator/minimumReleaseAgeExcludePrune) into pnpm-workspace.yaml, and invented `conflicts_*` catalogs. Fix: reverted 9 manifests + yaml + lockfile to HEAD, redid root dep swap via pnpm, disabled both rules in eslint.config.mjs (documented there). Catalog consolidation is a deliberate Phase 2 task only.
  - eslint ignores added + files restored for generated artifacts: `apps/showcase/server/assets/llms/**`, `packages/mcp/data/**`, and the 5 build-regenerated tracked sources (`packages/primevue/src/index.js`, `index.d.ts`, `src/umd/**`, `packages/icons/src/index.js`, `index.d.ts`) — prebuild/build-api/rollup rewrite these in generated style (4-space + semicolons) on every build, byte-identical to the committed state; linting them fights the build. core/forms/themes `src/index.*` are hand-written (not Auto-Generated) → committed as reformatted.
  - Config triage (eslint.config.mjs): `vue/custom-event-name-casing` + `vue/no-reserved-component-names` OFF (public-API events/component names); legacy-semantics rules → warn (see debt below); spec-file override; `**/*.d.ts` override OFF for `no-unused-vars` (TS enum members are the public style API, ~712 false positives) + `jsdoc/check-param-names` (slot inline-object `@param` noise, ~532). Block ordering matters: the `.d.ts` override must come AFTER the global legacy block or `no-unused-vars:warn` re-wins.
  - ~30 zero-risk code fixes applied (process imports, Symbol descriptions, new-cap param renames, var→const + case braces, map→forEach, matchAll, etc.); 4 latent bugs got scoped `eslint-disable` + TODO(phase-3) instead of silent fixes: CascadeSelect no-op `!== -1`, CascadeSelectSub `optionLabel: String | Function` (bitwise-or → 0), BaseDialog `_instance` prop, useform `isNaN` (end-of-path detection is load-bearing).
  - 9 fixable warnings deliberately NOT auto-fixed: 2× `vue/attribute-hyphenation` on `pt:pcListbox:root`/`pt:pcList:root` (camelCase PT child keys match `$pcListbox` instance keys — hyphenating breaks passthrough), 7× `vue/attributes-order` in DataTable TableBody/TableHeader (left for conversion phase).
- [x] Post-build verification (build → lint → test) + incident recovery:
  - Build gate: `pnpm build:packages` EXIT 0. Log noise (`Cannot find module .../metadata/src/components/index`, nuxt-module dist warning) is pre-existing (metadata/src/index.ts diff is semicolon-only).
  - Build side effects handled: 11 package manifests rewritten to 4-space (content no-op vs HEAD) → `eslint --fix` back to 2-space (`jsonc/indent` is error-level; do NOT `git checkout --` manifests to HEAD — key order/indent are lint-required, incl. mcp `files` array sort). Regenerated `llms/**` + `mcp/data/**` (121 files, ~87k lines) → `git checkout --` restored. 5 generated sources → eslint-ignored (see T3 note). Root cause of the 4-space rewrites: `scripts/build-helper.mjs` writes manifests with `JSON.stringify(pkg, null, 4)` — left untouched in Phase 1; consider 2-space in a later phase so build output is lint-clean without a post-build fix pass.
  - ⚠️ REGRESSION found + fixed: `e18e/prefer-object-has-own` (antfu, HAS A FIXER) rewrote BaseComponent.vue `pt?.hasOwnProperty('_usept')` → `Object.hasOwn(pt, '_usept')`, dropping optional chaining. `pt` prop is `default: undefined` (globalPT passes `$primevueConfig?.pt`) → `Object.hasOwn(undefined, …)` throws → 332/410 tests failed ("Cannot convert undefined or null to object" via created→_hook→_getPT). Fix: guarded `pt && Object.hasOwn(pt, '_usept')` — same pattern HEAD's BaseDirective.js already used; truthiness-equivalent to `?.hasOwnProperty` for all inputs — at all 3 sites (`_getPT`, `_usePT`; attrs line uses plain `Object.hasOwn` since `mergeProps()` output is always an object). Restoring HEAD's `?.hasOwnProperty` is NOT viable: `no-prototype-builtins` (error) forbids it. AUDIT: `?.hasOwnProperty` existed only in BaseComponent (3 sites); every other `Object.hasOwn` conversion is semantics-identical (`Object.prototype.hasOwnProperty.call(x,k)` and direct `x.hasOwnProperty(k)` both throw on nullish, same as `Object.hasOwn`; useform + BaseDirective were already guarded in HEAD).
  - ⚠️ TEST-STACK incident fixed (committed): primevue's vitest 0.29.8 CJS-bundles vitest.config.js and `require('vite')` — a phantom dep resolved through `shamefully-hoist` root `node_modules/vite`, whose version flips across installs (baseline ? → 7.3.8 ESM-only after dep-swap reinstall → 6.0.11 after next install) → "vite resolved to an ESM file" config-load crash. Fix: explicit `vite: ^4.5.14` devDep in packages/primevue → resolves vitest's own CJS-capable vite 4.5.14 regardless of hoist layout. Phase 2: remove/retarget when vitest 5 lands.
- [x] Checkpoint 1 (2026-12-11): lint 0 errors / 309 warnings ✅ · build:packages green ✅ · tests 406/410 == baseline (4 known pre-existing failures) ✅

## Deferred lint debt (Phase 1 triage — 309 warnings, all intentional)

Downgraded to `warn` (not fixed) because changing them in library code risks behavior changes that need test coverage first; each is addressed in a later phase. Full per-file list: re-run `pnpm exec eslint . -f json` and filter `severity==1`.

- **Dead code → conversion phases (3/4/5/6):** `unused-imports/no-unused-vars` 41, `no-unused-vars`(src) 15, `vue/no-unused-vars` 1, `vue/no-unused-refs` 17, `vue/no-template-shadow` 17, `no-alert` 4.
- **Semantics audit → conversion phases:** `eqeqeq` 41 + `vue/eqeqeq` 2 (loose equality), `no-fallthrough` 14, `no-throw-literal` 9, `no-use-before-define` 17 + `ts/no-use-before-define` 19.
- **Type-declaration style → Phase 2/7:** `ts/method-signature-style` 16, `ts/no-empty-object-type` 5, `ts/no-unsafe-function-type` 3, `vue/order-in-components` 3.
- **Template style → conversion phases:** `vue/prefer-separate-static-class` 15, `vue/attributes-order` 7.
- **Regex hygiene (library validation) → audit with tests:** `prefer-regex-literals` 2, `regexp/no-empty-character-class` 2, `regexp/strict` 1, `regexp/no-obscure-range` 1.
- **Style noise:** `style/no-tabs` 37 (tabs live inside demo-code sample strings + JSDoc, not layout).
- **Tests → testing phase:** `test/no-identical-title` 18.
- **Deliberately not fixed:** `vue/attribute-hyphenation` 2 (PT camelCase child keys — see T3 note).

## Phase 2: Dependencies to latest

- [ ] T4 pnpm 12: packageManager pnpm@12.29.0, devDep pnpm ^12.29.0, `onlyBuiltDependencies` in pnpm-workspace.yaml (esbuild, sass-*, etc. as prompted), delete package-lock.json, fresh install
- [ ] T5 catalog + root deps to latest (check @antfu/eslint-config peerDependencies.eslint first; TS 7 probe: vue-tsc + typedoc)
- [ ] T6 workspace packages to latest (primevue: vitest 5/@vue/test-utils + remove Phase-1 `vite` devDep shim; nuxt-module: @nuxt/kit, unplugin-vue-components, @nuxt/module-builder, vitest, vue-tsc; mcp/metadata: tsup; resolver: tsup/unplugin-vue-components; apps: all)
- [ ] T7 Nuxt 4 compat-mode upgrade: showcase + volt nuxt.config; @primevue/nuxt-module against nuxt 4; fix fallout
- [ ] T8 code fallout: chart.js 4 demos, zod 4 form demos, tailwind 4 showcase (or documented pin), vitest 5 migration of specs if needed, typedoc 0.28 config
- [ ] T9 audit: `pnpm audit --prod --audit-level high` exits 0 (zod fixed; overrides if @primeuix/mcp lags — document)
- [ ] Checkpoint 2: `pnpm build` fully green · tests ≥ baseline · install clean from scratch

## Phase 3: Composition API — core backbone

- [ ] T10 `useBaseComponent()` composable in packages/core (convert BaseComponent.vue logic: PT hooks incl. onBeforeCreate at setup top, theme/style loading, cx/ptm/ptmi, $parentInstance, watchers); export via core `./usebase`; BaseComponent.vue delegates or is removed after callers migrate
- [ ] T11 BaseInput.vue + BaseEditableHolder.vue → composables/script setup
- [ ] T12 pilots: Divider, Badge (+BaseBadge), Button (+BaseButton), Panel — defineExpose audit each
- [ ] Checkpoint 3: pilots' specs green · full suite green · build green

## Phase 4: Component library (279 files) — family batches

Order: presentational (Badge/Chip/Tag/Avatar/…) → buttons/toggles → inputs (Text/Textarea/Select/Mask/…) → pickers (Calendar/DatePicker/ColorPicker/…) → navigation (Menu/Tabs/Steps/…) → overlays (Dialog/Toast/Popover/…) → data (Tree/TreeTable/DataTable/VirtualScroller last) → services/directives/composables (UseDialog/UseToast/Ripple/…).
Each family task: BaseX → composable · X.vue → `<script setup>` · defineExpose public methods · family spec green · commit.

- [ ] Batch 1 (families 1-10): …
- [ ] Batch 2 (11-20): …
- [ ] (continue; update as work proceeds)

## Phase 5: icons (48) + forms (4)

- [ ] icons: script setup conversion (simple)
- [ ] forms: 4 files

## Phase 6: apps

- [ ] volt: 9 Options API files
- [ ] showcase: 1,387 doc/demo files (batch by component doc folder)

## Phase 7: Final verification

- [ ] Full `pnpm build` · `pnpm lint` · unit tests · `pnpm audit` · volt `typecheck`
- [ ] Docs: remove Prettier references (README/CONTRIBUTING if any), update plan/todo status
- [ ] Review with user before merging to master