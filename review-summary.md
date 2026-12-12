# Review Summary — PrimeVue Monorepo Modernization

Branch `master` — **157 commits**, fast-forward merged to `origin/master` (davesawatzky/diatonicvue) on 2026-12-12. Review baseline: `4543b3484`.
Overall diff: **4,645 files changed, +346,753 / −329,615**

## 1. Scope delivered

1. **Prettier removed**, replaced by `@antfu/eslint-config` v10 (single quotes, no semicolons, 2-space indent, sorted imports) — one formatting authority, repo-wide reformat isolated in early commits.
2. **All dependencies updated to latest** (workspace catalog consolidated); TS pinned to **6.0.3** (TS 7 deferred, documented); prod audit gate green.
3. **Options API → Composition API (`<script setup>`) across the monorepo**, core-first, in 47 verified batches. Public API preserved (specs green unmodified where they existed).
4. **Pure-syntax contract enforced**: every batch proven artifact-neutral (LLM docs + MCP `components.json` byte-identical regen); templates byte-identical; latent HEAD bugs preserved verbatim and routed to a content-cleanup backlog instead of being silently fixed.

## 2. Numbers at a glance (block-aware parser verification, not grep)

| Metric | Value |
|---|---|
| Commits | 157 (65 docs · 58 refactor · 15 chore · 12 feat · 6 fix · 1 style) |
| `.vue` files changed | 2,601 of 4,645 |
| showcase + volt `.vue` scanned | 2,262 → **1,992 script-setup · 267 template-only · 2 intentionally reverted** |
| packages `.vue` scanned | 336 → 208 script-setup · 1 template-only · 127 intentional Options API (see §7) |
| Showcase conversion | 1,638 scoped: 1,159 auto + 220 flagged + 248 skipped; batches 20–35 cleared auto, 36–47 cleared manual |
| Core components | 166/166 (phases 3–4) · icons 47/47 · forms 2/2 · volt 9/9 |

## 3. What changed by area

- **Tooling** (`ae8c0d9f9`, `60e5dddf9`, `c6553914d`): Prettier config/deps/scripts deleted; `eslint.config.mjs` rewritten (antfu defaults + justified rule triage); `.prettierrc.json`/`.prettierignore` deleted; repo-wide `eslint --fix` reformat as isolated commits.
- **Dependencies** (15 chore commits): pnpm 12.29.0 · Node engines ≥22.18.0 · vue 3.5.47 · vue-router 5.6.1 · nuxt 4.7.1 · vite 8.4.2 · vitest 5.1.2 (from 0.29) · eslint 10.16.0 · typescript 6.0.3 · tailwind 4 · zod 4 (override `0f753e458` for audit gate) · chart.js 4.6.3 · quill 2.0.3 · typedoc 0.28.20 · sass `@import`→`@use` with byte-identical CSS.
- **Core** (`95ee44d7f`, `3090bd39c`, fixes `848505ab0`/`1c349c8d6`): new `useBaseComponent()` + `useBaseEditableHolder`/`useBaseInput` composables; `instance.exposed` facade for template-ref parity; attrs tracking via public-instance proxy; `getVNodeProp` repaired for script-setup components (also fixes a latent Splitter minSize crash).
- **primevue lib**: 166 component wrappers → `<script setup lang="ts">` (batches 1a–16), 47 icons (batch 17), 2 forms (batch 18). Facade pattern + zero-diff probes (16 probe rounds, byte-identical HTML + warnings).
- **volt** (batch 19): 9/9 converted; its typecheck baseline improved 207 → 186 errors.
- **showcase** (batches 20–47): 1,380+ doc/demo/page components converted via an AST-based Babel converter (dry-run-verified; demo-string safe), manual buckets handled shape-by-shape (service globals → composables, inject, watch, provide/setup-return, $refs, $el, $appState, dynamic refs).

## 4. Commit map (phases)

| Phase | Content | Key commits |
|---|---|---|
| 1 | ESLint swap + repo reformat | `ae8c0d9f9` → `60e5dddf9` |
| 2 | Deps to latest (15 chore) | `7843cceb6` … `fad721f85` |
| 3 | Core backbone + TS foundation | `95ee44d7f`, `3090bd39c` + pilots |
| 4 | Component library 166/166 | batches 1a–16 (`856acf056` … `1e1e53b8b`) |
| 5 | icons 47 + forms 2 | `3813989fc`, `7ecaa651c` |
| 6 | volt 9 + showcase batches 20–47 | `709a7b417` … `6a91ff989` |
| 7 | Final verification records | `4543b3484` |

Every conversion batch is paired with a `docs(tasks)` record commit (full gate matrix per batch in `tasks/plan.md` + `tasks/todo.md`).

## 5. Final verification gates (Phase 7, all at baseline)

| Gate | Result |
|---|---|
| `pnpm run build` (full monorepo, both apps) | **exit 0** |
| `pnpm lint` | **0 errors / 308 warnings** (−1 vs baseline: eqeqeq warning lived inside a dropped dead symbol) |
| `pnpm test:unit` | **3 failed / 433 passed of 436** — exact pre-existing baseline (OrderList "should change order", PickList dblclick/move-up) |
| `pnpm audit --prod --audit-level high` | **exit 0** (1 low + 3 moderate, below threshold) |
| volt `vue-tsc --noEmit` | **186 errors** — exact documented baseline (TS 7 deferred) |
| core `tsc --noEmit` | **exit 0** |
| SSR smoke (`/`, `/introduction`, `/mcp` + per-batch routes) | all **200**, zero error markers |
| Runtime harnesses (ClientOnly/Portal components SSR can't reach) | batches 43–46: **4/4 + 8/8 passed** |

## 6. Contract guarantees (the "how do I trust 4,600 files" section)

1. **Artifact neutrality, proven per batch**: showcase LLM docs regen + MCP `components.json` diffed against fixed HEAD snapshots after every batch — exit 0 every time. Public docs content cannot have drifted.
2. **Template byte-identity**: every batch's `<template>` blocks diffed against HEAD (demo strings escape `</script>` so anchors are safe).
3. **Specs unmodified**: the 3 failing tests are pre-existing at origin/master; all other specs passed without edits (spy-semantics exceptions documented inline where conversion forced them).
4. **Dead-code policy**: only symbols proven dead-in-HEAD (zero callers repo-wide) were dropped — required because script-setup bindings are lint-visible. Every drop recorded with its proof.
5. **Latent bugs preserved, not fixed**: ~15 known quirks (typos, undefined-var paths, dead reads) kept byte-identical to HEAD and listed in the backlog — fixing them is a content change, out of scope.
6. **Converter bugs caught by gates, not review**: 3 converter defects (async-method arg swap, top-level-statement drop, demo-string substitution leak) were each caught by build/probe gates and fixed before the next batch.

## 7. Intentional remainders (verified, not oversights)

| Remainder | Count | Why |
|---|---|---|
| `Base*` hosts (primevue 119, core 3, forms 2, icons 1) | 125 | `extends: BaseComponent` topology requires Options API hosts (plan rule) |
| ~~Deprecated aliases: Chips, Dropdown, OverlayPanel, Sidebar, Calendar, InputSwitch~~ | ~~6~~ | **Removed post-merge** (user-approved cleanup): zero usages verified repo-wide → source folders, build-registry entries, exports, metadata + type references deleted. Suite baseline 436 → 434 (alias spec + its setupFile smoke-marker copy). This table originally listed 5 — InputSwitch was missing from it. |
| Editor.vue, Toast.vue | 2 | Two-script shape: `<script setup>` + plain `<script lang="ts">` for module-load-time side effects (QuillJS IIFE / Toast service) — intentional |
| showcase/selectbutton/AccessibilityDoc.vue | 1 | Reverted batch 21: dead `code` object IS published in LLM artifacts → conversion would break neutrality |
| showcase/galleria/AdvancedDoc.vue | 1 | Reverted batch 39: demo-string staleness needs explicit content change + artifact regen |
| `PresetDoc.vue` (0 bytes) | 1 | Pre-existing empty file, identical to origin/master, untouched |

## 8. Follow-ups (out of scope, recorded)

- **Content-cleanup pass** (~15 items): AccessibilityDoc dead sample removal (+ artifact regen), AdvancedDoc demo staleness, AppDesigner `error.message` in `response.error` branch, galleria/passthrough/message demo-string fixes, icons/ListDoc duplicated `<`, InputChips slot, BaseDialog `_instance` prop, Tabs undeclared `orientation`, etc.
- Showcase LLM-artifact staleness predating this branch (regen separately).
- ~~Migration guide `doc/guides/migration/v4/changes/CompatibleDoc.vue` still says old alias names are "deprecated but still functional"~~ — **RESOLVED** (follow-up to the alias removal): prose now "deprecated and have been removed"; mirrored minimally into the published artifacts (llms `components.json` / `llms-full.txt` / `pages/v4.md` + mcp `data/components.json` — exact phrase swap, JSON-validated, diff = 5 files +6/−5). The full artifact regen remains deferred (committed snapshots predate the current generator — whitespace churn, see staleness note above).
- core `setupState` Proxy fallback · volt Sass `@import` (done) → remaining volt typecheck 186 · @primeuix/mcp 2.x migration · `shamefullyHoist` removal · nuxt engines range mismatch.

## 9. Suggested review order

1. **Tooling commits first** (`ae8c0d9f9`…`60e5dddf9`) — small, isolated, establishes the style authority.
2. **Dependency chores** (15 commits) — each independently revertable.
3. **Core composables + 2 core fixes** — the load-bearing runtime changes; read `useBaseComponent` facade + `exposed` parity.
4. **Spot-check one batch per shape class** rather than all 47: e.g. batch 20 (pilot, converter origin), batch 36 (service globals), batch 43 (first harness), batch 46 (provide/setup-return, most complex), batch 47 (dead-cluster drop). Full per-batch gate matrices: `tasks/plan.md`.
5. **Re-run the gates yourself**: §5 commands are the exact gate set; expect the documented baselines.
