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

vue 3.5.47 · nuxt 4.7.1 · vite 8.4.2 · @antfu/eslint-config 10.0.0 · eslint 10.16.0 (verify antfu peer range; may pin 9.x latest) · pnpm 12.29.0 · typescript 6.0.3 (user: Vue toolchain not ready for TS 7) · vitest 5.1.2 · @vue/test-utils 2.6.0 · vue-tsc 3.4.1 · tailwindcss 4.3.5 · zod 4.6.7 · chart.js 4.6.3 · quill 2.0.3 · typedoc 0.28.20 · @stackblitz/sdk 1.11.1 · superstruct 2.0.2 · valibot 1.6.0 · yup 1.7.1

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

- [x] T4 pnpm 12 (2026-12-11): packageManager + devDep `pnpm` ^12.29.0 (vite-plus shim honors the field; bootstrap via old pnpm binary); `package-lock.json` deleted.
  - Build-script gate: pnpm ≥10 blocks dep install scripts → `allowBuilds: {esbuild: true, pnpm: true}` in pnpm-workspace.yaml (pnpm 12 renamed `onlyBuiltDependencies`; `pnpm approve-builds --all` wrote the canonical form).
  - ⚠️ pnpm 11+ reads ONLY auth/registry settings from `.npmrc` → `.npmrc` deleted; hoisting moved to `shamefullyHoist: true` in pnpm-workspace.yaml. Without it the root public hoist vanished (921 → 10 entries) and 78/78 primevue specs failed on phantom deps (e.g. `@primeuix/styles/base` imported by core's BaseStyle.js but declared only in primevue). With it: tests back to baseline 406/410. Dep-declaration cleanup (core declaring `@primeuix/styles`, self-refs, forms/primevue `vue`, chart.js/quill in primevue src) deferred — scan results in tracker notes below; revisit when dropping shamefullyHoist (T5+).
  - pnpm 12 lockfile re-recording: +1152/−926 lines — peer suffixes (`debug: 4.4.3(supports-color@…)`), `optional: true`, `os`/`cpu`/`libc` metadata; `lockfileVersion` stays 9.0, zero resolution changes (reruns: "resolution step skipped").
  - eslint.config.mjs comment updated: `pnpm/yaml-enforce-settings` re-enable deferred to T9 (supply-chain policy decision). Note: `yaml/sort-keys` (antfu) enforces a curated pnpm-workspace key order — `shamefullyHoist` → `packages` → `allowBuilds` → `catalog` → `catalogs` (NOT alphabetical).
  - Gates: fresh install ✅ · tests 406/410 == baseline ✅ · lint on changed files 0 errors ✅ · install idempotent ✅

  Phantom-dep scan (2026-12-11, `node /tmp/opencode/scan-deps.mjs` — bare imports vs manifests; kept here for the shamefullyHoist-removal slice, T5+):
  - **Undeclared registry deps (real):** core → `@primeuix/styles` (BaseStyle.js; declared only in primevue — was the 78/78 test break); primevue → `vue` (162 files! no decl at all, not even peer), `chart.js` (Chart.vue), `quill` (Editor.vue — resolve via app-catalog hoist); forms → `vue` (4 files); mcp → `primevue` (src/index.ts).
  - **Self-references** (work via root workspace symlink under hoist; verify `exports` self-reference before dropping hoist): core → `@primevue/core/usestyle` (12), forms → `@primevue/forms` (5), icons → `@primevue/icons` (97), primevue → `primevue` (380), themes → `@primevue/themes` (4).
  - **False positives:** nuxt-module `#imports`/`#primevue-style` (nitro virtual modules), `${…}` template strings caught by regex; nuxt-module `nitropack` (transitive of @nuxt/kit — confirm at T6/T7).
- [x] T5 catalog + root deps to latest — DONE 2026-12-11 (slice A `ebf0ae244` + catalog/typescript slice):
  - @antfu/eslint-config 10.0.0 peer `eslint: ^9.10.0 || ^10.0.0` → eslint 10.16.0 OK, no 9.x pin needed.
  - **typescript: 5.7.3 → 6.0.3** (latest 6.x, exact-pin style kept). History: slice A (`ebf0ae244`) first pinned 5.9.3 because typedoc 0.28.20 peer caps at `…5.9.x || 6.0.x`; then USER DECISION (2026-12-11): jump to 6 — "Vue is not ready for TypeScript 7 yet". **TS 7 (7.0.2) DEFERRED**: Vue toolchain not ready + typedoc 0.28.20 has no 7.x peer. Re-probe TS 7 when vue-tsc/typedoc ship support. Side benefit: @vitest/eslint-plugin peer (wants >=6) RESOLVED. Cost: tsconfck@3.1.6 (nuxt-module transitive) peers `^5.0.0` — conservative/transitive, resolves with T6/T8 tree updates.
  - **Babel 8 probe: BLOCKED** — preset-env 8.1.5 peers `@babel/core ^8`, but @rollup/plugin-babel@7.2.1 (latest) peers `@babel/core ^7` → incompatible. Stay Babel 7: preset-env → ^7.29.17.
  - Phantom build chain made explicit: `rollup` was declared NOWHERE (hoist provided 4.69.3) and `@babel/core` nowhere (hoist 7.29.17); both now root devDeps (`rollup ^4.70.2`, `@babel/core ^7.29.17`). All @rollup/plugin-* + preset-env were root-only, consumed by package rollup configs via hoist (hoist-removal slice must address).
  - Plugin majors (all peer-OK for rollup 4): alias ^5.1.0→^6.1.0, babel ^6.0.3→^7.2.1, node-resolve ^15.2.3→^16.1.0, terser ^0.4.4→^1.1.0; rollup-plugin-vue ^6.0.0-beta.9→^6.0.0 (stable out); rollup-plugin-postcss ^4.0.0→^4.0.2. NOTE: plugin-alias 6 no longer exports ./package.json (strict exports) — probe scripts must not require() it.
  - Peer issues (count 5, NOT caused by these bumps): hoisted vite@7.3.8 wants sass ^1.70 (catalog 1.45.0 — hoist noise); showcase typedoc 0.23.23 wants TS 4.6–4.9; volt typedoc 0.27.9 wants TS 5.0–5.8; 2× @nuxt/schema 3.15.4 vs @nuxt/cli 3.37 wants ^4.4.6; tsconfck@3.1.6 wants TS ^5 (new at TS 6, nuxt-module transitive). @vitest/eslint-plugin (wants ≥6) RESOLVED by 6.0.3. All resolve via T6/T7/T8 (typedoc 0.28, nuxt 4, vite alignment).
  - tsup 9.0.0 probe intel: only breaking change is Node engines `^22.18 || ^24.11 || >=26` (repo on Node 26.15.0 ✓); zero API changes; ships esbuild 0.28.2 (allowBuilds covers by name).
  - ✅ engines.node DECIDED (user, 2026-12-11): `>=12.11.0` → `>=22.18.0`. Rationale: satisfies the repo's whole modern toolchain — tsup 9 (`^22.18`), eslint 10 (`^22.13`), vite 8 / vitest 5 (`≥22.12`), pnpm 12 (`≥18`); keeps Node 22 LTS for library consumers (>=26 would cut 22/24). Caveat: nuxt 4.7.1 declares `^22.22.3 || ^24.15 || >=26` — advisory mismatch only on 22.18–22.22 patches; nuxt is app-dev-only. build-helper syncs root engines into all 11 package manifests on next build (intended content change there).
  - ✅ Catalog consolidation LANDED (2026-12-11): tsup ^8.1.0→`catalog:` (^9.0.0) in mcp/metadata/auto-import-resolver; @stackblitz/sdk ^1.8.2→`catalog:` (^1.11.1), autoprefixer ^10→`catalog:` (^10.7.1), postcss ^8.4.31→`catalog:` (^8.5.34) in showcase+volt. @primeuix/* verified already `catalog:` refs everywhere — nothing left to consolidate there.
  - ⚠️ INCIDENT: pnpm-workspace.yaml was found externally rewritten mid-slice — full auto-catalog of EVERY workspace dep + 5 fabricated `conflicts_*` catalogs (exact `json-enforce-catalog --fix` output pattern, `conflicts: "new-catalog"` default). No git hooks (core.hooksPath unset, no .husky, no active .git/hooks); NOT pnpm install, NOT eslint CLI (run without --fix). **Cause (high confidence): VS Code ESLint extension** — `.vscode/settings.json` sets `source.fixAll.eslint: "explicit"` and `eslint.validate` includes `yaml`; `eslint.rules.customizations` neutralizes fixable style/order rules but NOT `pnpm/*`. An editor fix-all/save on the yaml during the window when `json-enforce-catalog` was temporarily ON produces exactly this state. Now inert: rule OFF + all 12 catalog entries used → fix-all no-ops on these files. Mitigation: restored from HEAD, re-applied only the 4 intended entries, md5 stable across install+lint. **ALWAYS verify yaml/manifest state immediately before committing.**
  - pnpm/json-enforce-catalog: stays OFF (eslint.config.mjs comment documents why) — rule is all-or-nothing (EVERY plain specifier in EVERY manifest errors; fixer fabricates conflicts_* catalogs). Full cataloging would force T6-T8 version decisions (vitest 0.29/3, tailwind 3/4, typedoc 0.23/0.27, vue-tsc, vite shim, zod 3). Revisit after T8 — full on or with `ignores` list.
  - Build-side-effect note: tsup packages' prebuild.mjs runs build-helper `updatePackageJson` (4-space rewrite + root-fields/engines sync). Snapshot/restore protocol used to keep the commit canonical (2-space, engines sync deferred). Engines sync into all 11 manifests lands at next full build (Checkpoint 2).
  - T5 gates (all green): pnpm install EXIT 0 · eslint 0 errors/309 warnings (baseline) · tsup 9 builds of @primevue/mcp, @primevue/metadata, @primevue/auto-import-resolver EXIT 0 incl. dts generation under TS 6.0.3 · volt `vue-tsc --noEmit`: 202 errors with BYTE-IDENTICAL error sites under TS 5.9.3 vs 6.0.3 (pre-existing volt demo-app debt; typecheck is not a gate) — TS 6 introduces zero new type errors · yaml md5 stable across install+lint+build cycle.
  - Deferred to T6/T7/T8 (version conflicts not alignable yet): vitest (0.29 vs 3), vue-tsc (~2.1.6 vs ^2.2.8), vite (4 shim vs app 6), unplugin-vue-components (0.27 vs pinned 28.4.1), typedoc (0.23 vs 0.27), tailwindcss (^3 vs ^4), jsdom ^19, sass/sass-loader/nuxt/chart.js/quill (app catalog).
- [x] T6 workspace packages to latest — DONE 2026-12-11 (slices A/B/C committed; deferrals: devtools 3.x + kit/schema 4 + vitest 5 → T7, typedoc 0.28 → T8, 11-manifest engines sync → Checkpoint 2). mcp/metadata tsup already done at T5 (catalog).
  - **Slice A primevue test stack — DONE 2026-12-11**: vitest ^0.29.8→^5.1.2; vite shim RETARGETED ^4.5.14→^8.4.2 (NOT removable: vitest 5 peers vite ^6.4||^7||^8 and hoisted vite is 6.0.11 from catalog:app — Phase-1 note said "remove/retarget", retarget is the only valid option). New explicit: @vitejs/plugin-vue ^6.1.1 (was phantom, hoist had 5.2.4; peers vite ^5–^8 ✓), jsdom ^31.2.0 (was phantom, hoist 19.0.0), @vitest/coverage-istanbul ^5.1.2 — **test:coverage was BROKEN at baseline** (provider existed nowhere in lockfile). @vue/test-utils ^2.0.0→^2.6.0. vitest.config.js unchanged: globals/environment/onConsoleLog/coverage all still supported under v5; single-arg mergeConfig wrapper is a no-op; __dirname fine (CJS pkg config).
  - Spec fallout (test-side only, both diagnosed + fixed): (1) AutoComplete.spec.js had `it()` nested INSIDE `it()` — vitest 0.29 silently discarded the inner test, so the dropdown/multiple icon assertions NEVER RAN at baseline (latent spec bug). Flattened to top-level tests; the dropdown assertion then failed for real — it targeted `.p-button`, but the current template renders a plain `<button class="p-autocomplete-dropdown">` (PrimeVue 3-era structure); selector fixed to current DOM (verified via AutoCompleteStyle class map). (2) ProgressSpinner.spec.js: jsdom ≥20 (cssstyle) normalizes '.5s'→'0.5s' on style serialization; expectation updated + comment.
  - Test count 410→411: vitest 5 counts the setupFile's own `it()` (Config.spec.js 'should exist') once in the total; 0.29 did not. Benign.
  - **Gate: test:unit 3 failed / 408 passed (411)** — all 3 failures are pre-existing baseline failures (OrderList "should change order", PickList ×2); baseline DataTable "should save local storage" now PASSES on jsdom 31 → failure set is a STRICT SUBSET of baseline. eslint clean on changed files.
  - pnpm-workspace.yaml: pnpm 12 AUTO-WROTE `minimumReleaseAgeExclude: [jsdom@31.2.0]` during install (jsdom 31.2.0 published same-day 01:28 UTC; supply-chain age policy; install reported "Lockfile passes supply-chain policies"). Verified legitimate: mtime == install time, content surgical (single package), idempotent across reruns (md5 stable). NOT the Phase-1 editor-fixer incident pattern.
  - **Slice B nuxt-module — DONE 2026-12-11**: module-builder ^0.8.4→^1.0.4 (typescript ^5.9.3 peer miss vs 6.0.3 = conservative, build gate passed anyway; @nuxt/cli peer not declared — harmless). uvc 28.4.1→^32.1.0 (resolves 32.1.0; `{type, resolve}` resolver contract + ./nuxt + ./types exports survive; NO spread-syntax regressions in dist). pathe ^1.1.2→^2.0.3 (resolves 2.0.3). vitest ^3.0.7→^3.2.6 (resolves 3.2.7; **vitest 5 waits for T7**: test-utils 3.23.0 caps vitest peer at ^3.2.0). vue-tsc ~2.1.6→~3.4.1 (resolves 3.4.1). @nuxt/test-utils ^3→^3.23.0 explicit. **@nuxt/devtools STAYS ^2.1.0** — bisected: devtools ^3.4.4 made the E2E fixture 500 at request time ("Spread syntax requires ...iterable[Symbol.iterator]"), revert to ^2.1.0 (resolves 2.7.0) → 1/1 PASS. devtools 3.x uses nuxt internals absent from 3.15.4 and its peers don't constrain nuxt, so pnpm can't catch it. devtools 3.x/4.x follow nuxt 4 in T7. **kit/schema STAY ^3** — T7 is "@primevue/nuxt-module against nuxt 4".
  - **module-builder 1.x output migration (publishConfig)**: 1.x no longer emits `module.cjs` (CJS deprecated "not required for Nuxt v3+") and types moved `types.d.ts`→`types.d.mts`. Old publishConfig references made the build fail with failOnWarn ("Potential missing package.json files: dist/module.cjs, dist/types.d.ts"). Migrated: main→./dist/module.mjs, types→./dist/types.d.mts, exports types→./dist/types.d.mts, DROPPED `require` condition (ESM-only, matches `"type": "module"`). Top-level `types: ./src/types.d.ts` (dev/source) untouched. Build externals verified intact: module.mjs keeps all bare imports (@nuxt/kit, @primeuix/utils{,/dom,/object}, @primevue/{metadata,auto-import-resolver}, pathe, unplugin-vue-components/nuxt, #imports).
  - **Known non-gate warning**: module-builder 1.x (jiti/mlly) logs MODULE_TYPELESS_PACKAGE_JSON for auto-import-resolver + metadata packages (no `"type": "module"`). Perf-only, pre-existing; candidate for T7/T8 cleanup.
  - **Gate: E2E test 1/1 PASS + build:module EXIT 0.** Manifest normalized back to 2-space + engines reverted to >=12.11.0 (build side-effect; 11-manifest engines sync deferred to Checkpoint 2 per T5). `git diff -w` = intended changes only. yaml md5 stable e17a5f573d3ead156e50ec23c887c2ee.
  - **Slice C resolver+apps — DONE 2026-12-11**: resolver uvc ^0.27.0→^32.1.0 (tsup `dts: true` build EXIT 0; emitted index.d.mts imports ComponentResolver/ComponentResolveResult from `unplugin-vue-components/types` — uvc 32 `./types` subpath export confirmed in exports map, d.mts sibling resolves). volt vue-tsc ^2.2.8→^3.4.1 (resolves 3.4.1); jsdom ^19.0.0→^31.2.0 in volt + showcase (jsdom UNUSED in app code — only fed primevue's phantom hoist; primevue now declares it explicitly). **volt typecheck delta (recorded, not a gate)**: 203 errors = 202 baseline sites BYTE-IDENTICAL + 1 new: `doc/paginator/CustomDoc.vue:88:149 TS7006` (implicit any on inline `@change="(event) => …"` handler — same pattern as baseline TS7006s, stricter vue-tsc 3.4.1 flagging; volt demo debt, do not chase). Gate: resolver build EXIT 0 ✓; install + nuxt prepare postinstalls green ✓.
  - **typedoc NOT bumped in T6** (showcase 0.23.23, volt 0.27.9): build-apidoc.cjs is built entirely on the 0.23-only API (TypeDoc.Application/bootstrap/TSConfigReader/convert + reflection .flags/.extendedTypes) — 0.28 rewrote the API; full rewrite = T8 (tracker already lists "typedoc 0.28 config" there). Their TS peer misses stay documented until T8.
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