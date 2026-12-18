# Task Tracker: ES2022 Target + Babel Removal

Plan: `tasks/plan-babel-removal.md` · Branch: `master` · Date: 2026-12-12 · Status: complete — committed (`7dddb62cc`, 2026-12-12) and pushed

User request (2026-12-12): "Upgrade all tsconfig files to use JS target `es2022`, and remove Babel from the project if possible (user believes Babel is no longer needed)." Fulfils the approach anticipated in `tasks/todo.md` T10a (2026-12-11): "a small local transform plugin on `ts.transpileModule` (TS 6.0.3 already in repo, works on virtual ids, zero new deps)". Records created as NEW files per user directive — `tasks/todo.md` / `tasks/plan.md` untouched.

## Baseline facts (2026-12-12, at HEAD 2ad15b103)

- Repo eslint: 0 errors / 305 warnings · `pnpm run build:packages`: green (9 packages + showcase + volt) · suite (last recorded): 3F/434P of 437.
- Current dist: ES5 with inlined Babel helpers (`_typeof`/`_objectSpread`/`_defineProperty`/`_slicedToArray`, `var`) — `@babel/preset-env` with NO targets; `@babel/runtime` never installed (`babelHelpers: 'runtime'` masked by `skipPreflightCheck: true`).
- Babel consumers: exactly 5 rollup configs (core/diatonicvue/icons/forms/themes — identical `BABEL_PLUGIN_OPTIONS` blocks) + 4 root devDeps. Nothing else (tsup/nuxt-module-build/vite Babel-free; `.nuxt` grep hits are pnpm path hashes).
- Source: no decorators, no `const enum`, no `.tsx`/`.jsx`; 210 `.vue` files with `lang="ts"`.
- TS 6.0.3 + rollup 4.70.2 are root devDeps (pnpm-workspace `shamefullyHoist: true` → package configs consume them via hoisting).

## Changes (16 files: 15 modified + 1 new; 892+/2009−, lockfile dominates)

- [x] T1 tsconfig targets (8 files) — DONE 2026-12-12:
  - `es5` → `es2022`: `packages/{icons,forms,themes,diatonicvue}/tsconfig.json`, `apps/showcase/tsconfig.json`.
  - Added explicit `"target": "es2022"` (was absent → TS default ES5): `packages/{nuxt-module,metadata,auto-import-resolver}/tsconfig.json`.
  - Already es2022 (untouched): `packages/core`, `packages/mcp`.
  - Left as-is (pure `extends`, inherit generated `ESNext`): `apps/volt`, `packages/nuxt-module/playground{,/server}`.
- [x] T2 New `scripts/rollup-plugin-ts.mjs` (60 lines) — DONE 2026-12-12: rollup plugin on `ts.transpileModule` with `{ target: ES2022, module: ESNext, sourceMap: true, noImplicitUseStrict: true }` (noImplicitUseStrict: transpileModule otherwise prepends `"use strict"`; ESM is always strict; keeps emit directive-free like Babel's ESM output). Transforms only plain `.ts` files and virtual `X.vue?vue&type=script&lang.ts` script modules — query-stripped `fileName` so sourcemap `sources` point at the original `.vue`; skips `node_modules`; hard-fails on syntax-error diagnostics via `this.error`; returns `{ code, map }` with `map: JSON.parse(sourceMapText)`. Everything else passes through untouched.
- [x] T3 Rewired 5 rollup configs — DONE 2026-12-12: `import { babel } from '@rollup/plugin-babel'` + `BABEL_PLUGIN_OPTIONS` block + `babel(BABEL_PLUGIN_OPTIONS)` → `import { tsPlugin } from '../../scripts/rollup-plugin-ts.mjs'` + `tsPlugin()`. Plugin order preserved (vue()/postcss() around it). **Path gotcha**: `../../` not `../../../` — packages are depth-2; first build failed with the depth-3 pattern (ERR_MODULE_NOT_FOUND), fixed ×5.
- [x] T4 Dropped 4 Babel devDeps — DONE 2026-12-12: root `package.json` (`@babel/core`, `@babel/plugin-transform-typescript`, `@babel/preset-env`, `@rollup/plugin-babel`); `pnpm install` → lockfile 869+/1940−, diff verified scoped to Babel subtree removal + nuxt/vitest peer-hash re-resolutions (same versions, new keys). Pre-existing deprecation/peer warnings unchanged.
- [x] T5 Verification gates — DONE 2026-12-12 (below).
- [x] T6 Records — DONE 2026-12-12 (this file + `tasks/plan-babel-removal.md`; user directive: new files, don't overwrite existing ones).

## Verification gates (T5)

- Full `pnpm run build:packages` chain **EXIT 0** — all 9 packages + showcase + volt built; all 5 rewired configs exercised; UMD (`diatonicvue.min.js`) built.
- Dist scans across ALL package dists: zero `_typeof`/`_objectSpread`/`_defineProperty`/`_slicedToArray`/`_classCallCheck`/`_createClass`/`@babel/helpers`/`_inheritsLoose`/`_unsupportedIterableToArray`; zero TS-syntax remnants (`interface`/`type X =`/`: string`/`as any`); plain `.ts` entries correctly transpiled (type-only imports elided, JSDoc preserved); native ES2022 spread (no helper calls).
- Sourcemaps: valid v3, `sources` → original files (e.g. `../../src/angleup/AngleUpIcon.vue`), `sourcesContent` included.
- Repo eslint: **0 errors / 305 warnings — exact HEAD baseline match**.
- `tsc --showConfig`: all 8 edited configs resolve to `target: es2022`.
- Stray-ref grep: no `@babel/*` or `@rollup/plugin-babel` references outside task records (only the plugin's own doc comment).
- Post-lint-fix rebuild of icons: exit 0, 51 files created, dist still clean — proves the exact on-disk bytes build.

## Findings / side notes

- **Lint scare (resolved, not a change defect)**: first post-build lint run showed 1070 errors — all in build side-effects (showcase/volt package.json rewritten 4-space by `updatePackageJson` in build-helper, 119 llm artifacts regenerated). Pre-existing regen behavior documented in `tasks/todo.md` baseline facts; restored with `git checkout --`. Final tree = intended changeset only.
- **3 lint errors in the new plugin file** (antfu/reasonable-newline on the `map` ternary ×2 + style/eol-last) — fixed; rollup configs + root package.json were clean from the start.
- **Build side-effects inventory** (restored after verification): 9 package manifests + `apps/{showcase,volt}/package.json` + `packages/mcp/data/components.json` + `apps/showcase/server/assets/llms/**` (119 files).
- **Unit tests NOT re-run**: change is rollup-pipeline-only; vitest transpiles `src` through its own pipeline, never touches the rollup configs or Babel.
- **Class-field semantics check**: ES2022 emits class fields natively with define semantics (matches Babel's `_defineProperty`); no classes with fields in src anyway — safe.
- **Baseline shift surfaced**: ES5 → ES2022 published-output change flagged to the user as an assumption before proceeding (user's es2022 request implies acceptance; Vue 3 requires a modern baseline). Non-minified dist formatting is now TS-emitter style rather than Babel's (minified builds unaffected — terser).

## Status

Complete — committed as `7dddb62cc` ("build: replace Babel with local
ts.transpileModule rollup plugin, target es2022", 2026-12-12) on `master`
and pushed. (This line originally read "uncommitted, pending review" at
HEAD `2ad15b103`; bookkeeping corrected 2026-12-18.)