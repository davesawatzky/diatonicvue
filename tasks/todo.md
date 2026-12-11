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
- `pnpm build:packages` baseline: RUNNING (record result below when done)

## Version targets (latest, 2026-12-11)

vue 3.5.47 · nuxt 4.7.1 · vite 8.4.2 · @antfu/eslint-config 10.0.0 · eslint 10.16.0 (verify antfu peer range; may pin 9.x latest) · pnpm 12.29.0 · typescript 7.0.2 (compat?) · vitest 5.1.2 · @vue/test-utils 2.6.0 · vue-tsc 3.4.1 · tailwindcss 4.3.5 · zod 4.6.7 · chart.js 4.6.3 · quill 2.0.3 · typedoc 0.28.20 · @stackblitz/sdk 1.11.1 · superstruct 2.0.2 · valibot 1.6.0 · yup 1.7.1

## Phase 1: ESLint tooling swap

- [ ] T1 install: `pnpm add -Dw -u eslint @antfu/eslint-config vue` (versions per check above); remove `prettier eslint-config-prettier eslint-plugin-prettier eslint-plugin-vue` (+ `globals` if unused after config rewrite)
- [ ] T2 config: rewrite eslint.config.mjs → `antfu({ vue: true, ignores: [...] })`; keeps: `**/prism.js`, generated d.ts, dist/.nuxt (gitignore-covered); delete .prettierrc.json .prettierignore; scripts: drop format/format:check, build:check → lint + security:check; .editorconfig indent_size 2; .vscode: eslint formatter, remove prettier ext refs
- [ ] T3 run `pnpm lint:fix` repo-wide; triage remaining errors; verify no semantic changes (build + tests)
- [ ] Checkpoint 1: lint clean · build:packages green · tests == baseline

## Phase 2: Dependencies to latest

- [ ] T4 pnpm 12: packageManager pnpm@12.29.0, devDep pnpm ^12.29.0, `onlyBuiltDependencies` in pnpm-workspace.yaml (esbuild, sass-*, etc. as prompted), delete package-lock.json, fresh install
- [ ] T5 catalog + root deps to latest (check @antfu/eslint-config peerDependencies.eslint first; TS 7 probe: vue-tsc + typedoc)
- [ ] T6 workspace packages to latest (primevue: vitest/@vue/test-utils; nuxt-module: @nuxt/kit, unplugin-vue-components, @nuxt/module-builder, vitest, vue-tsc; mcp/metadata: tsup; resolver: tsup/unplugin-vue-components; apps: all)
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