# Implementation Plan: ES2022 Target + Babel Removal

Source: user request (2026-12-12) — "Upgrade all tsconfig files to use JS target `es2022`, and remove Babel from the project if possible (user believes Babel is no longer needed)."

Companion record: `tasks/todo-babel-removal.md` (gates, findings, verification detail). Follows up the approach anticipated in `tasks/todo.md` T10a (2026-12-11): "a small local transform plugin on `ts.transpileModule` (TS 6.0.3 already in repo, works on virtual ids, zero new deps)". Created as NEW files per user directive (2026-12-12) — `tasks/todo.md` / `tasks/plan.md` untouched.

## Overview

Two workstreams, one changeset (16 files: 15 modified + 1 new):

1. **tsconfig targets** — every hand-maintained tsconfig resolves to `target: es2022`: 5 upgraded from `es5`, 3 gained an explicit target (previously absent → TS default ES5), 2 already es2022 (core, mcp), 3 pure-`extends` Nuxt configs left inheriting the generated `ESNext`.
2. **Babel removal** — the build pipeline's only Babel consumers were 5 rollup configs (core/diatonicvue/icons/forms/themes) running `preset-env` with NO targets (⇒ ES5 output with inlined helpers) + `plugin-transform-typescript`, plus 4 root devDeps. Replaced by a 60-line local rollup plugin on `ts.transpileModule` — zero new dependencies (TypeScript 6.0.3 is already a root devDep). All 4 Babel devDeps dropped.

**Published-artifact consequence (surfaced to user as an assumption before proceeding; the es2022 ask implies acceptance):** dist goes from ES5-with-inlined-helpers (`_typeof`/`_objectSpread`/`var`) to native ES2022 — smaller files, no runtime helpers, browsers before ~mid-2021 out of scope. Vue 3 itself requires a modern baseline, so the ES5 output was never a deliberate support target.

## Recon facts (2026-12-12, all verified)

- Babel consumers: exactly the 5 rollup configs (identical `BABEL_PLUGIN_OPTIONS` blocks) + 4 root devDeps (`@babel/core`, `@babel/plugin-transform-typescript`, `@babel/preset-env`, `@rollup/plugin-babel`). Nothing else — tsup/nuxt-module-build/vite packages are Babel-free; `.nuxt` "babel" grep hits are pnpm path hashes into Nuxt's own transitive deps.
- `@babel/runtime` was never installed despite `babelHelpers: 'runtime'` (masked by `skipPreflightCheck: true` — helpers were inlined).
- Source has no decorators, no `const enum`, no `.tsx`/`.jsx` → plain `transpileModule` needs no extra compilerOptions.
- 210 `.vue` files with `lang="ts"` across packages; rollup-plugin-vue emits virtual script ids `X.vue?vue&type=script&lang.ts` (templates forced to `lang.js`).
- `ts.transpileModule` returns `sourceMapText` when `compilerOptions.sourceMap: true` (undefined otherwise); elides type-only imports syntactically (same as Babel's TS plugin); prepends `"use strict"` unless `noImplicitUseStrict: true`.
- ES2022 class fields emit natively with define semantics (matches Babel's `_defineProperty` behavior); src has no classes with fields anyway.
- `@rollup/plugin-typescript` remains rejected (`tasks/todo.md` T10a, 2026-12-11): load-based, never sees rollup-plugin-vue virtual modules.

## Architecture Decisions

- **AD-1 — Replacement vehicle**: local rollup plugin `scripts/rollup-plugin-ts.mjs` on `ts.transpileModule` — transform-based (sees virtual ids), zero new deps. `@rollup/plugin-typescript` rejected (load-based, see T10a).
- **AD-2 — Plugin placement**: root `scripts/`, imported by package configs as `../../scripts/rollup-plugin-ts.mjs`. Packages are depth-2; the `../../../` pattern used by `packages/<name>/scripts/build-helper.mjs` consumers is for depth-3 files.
- **AD-3 — Transform scope**: only modules that can carry TypeScript — plain `.ts` files and virtual `?vue&type=script&lang.ts` script modules. `.js` files, compiled template/style virtual modules, and `node_modules` pass through untouched (already-compiled output is never reformatted).
- **AD-4 — Emitter options**: `target: ES2022`, `module: ESNext`, `sourceMap: true`, `noImplicitUseStrict: true` (ESM is always strict; keeps the emit directive-free like Babel's ESM output). Syntax-error diagnostics hard-fail the build via `this.error`. Query-stripped `fileName` passed so sourcemap `sources` point at the original `.vue`/`.ts`.
- **AD-5 — tsconfig scope**: upgrade the 8 hand-maintained configs; leave the 3 pure-`extends` Nuxt configs (apps/volt, nuxt-module playground + playground/server) inheriting the generated `ESNext`.
- **AD-6 — Dependency removal**: drop all 4 Babel devDeps in one change; lockfile refresh expected to show Babel-subtree removal + peer-hash re-resolutions (same versions, new keys) — verified scoped.

## Tasks

- [x] T1: tsconfig target upgrades (8 files) — DONE 2026-12-12.
- [x] T2: Write `scripts/rollup-plugin-ts.mjs` (60 lines) — DONE 2026-12-12.
- [x] T3: Rewire 5 rollup configs (`babel(BABEL_PLUGIN_OPTIONS)` → `tsPlugin()`; delete options block + import; keep vue()/postcss() order) — DONE 2026-12-12.
- [x] T4: Remove 4 Babel devDeps from root package.json; `pnpm install` refreshes lockfile — DONE 2026-12-12.
- [x] T5: Verification gates — full `build:packages` chain exit 0; dist scans (no babel helpers / TS remnants; valid sourcemaps with `sourcesContent` → original sources incl. `lang="ts"` SFCs; UMD built); repo eslint 0E/305W = baseline exactly; `tsc --showConfig` 8/8 es2022; no stray Babel refs — DONE 2026-12-12.
- [x] T6: Restore build side-effects (pre-existing regen behavior: 11 package manifests + mcp data + 119 llm artifacts) and record the work in new files — DONE 2026-12-12.

## Risks and Mitigations

- **Browser baseline shift (ES5 → ES2022)** — inherent to the request; surfaced to user before proceeding. Vue 3 requires a modern baseline; ES2022 is supported by all browsers since ~mid-2021.
- **Sourcemap fidelity** — verified: maps valid (v3), `sources` point at original files, `sourcesContent` included.
- **Type-only import elision** — `transpileModule` elides syntactically (no type checker); verified by dist scan (no TS syntax remnants, no dangling type imports).
- **Formatting change in non-minified dist** — TS emitter style replaces Babel's; minified builds unaffected (terser). Not a correctness issue.
- **`transpileModule` skips type-checking** — acceptable here: Babel never type-checked either; the per-package `tsc -p` gates remain the type-check channel.

## Gate Baselines (as of this change, HEAD 2ad15b103)

- Repo eslint: **0 errors / 305 warnings** (matched exactly).
- Build: `pnpm run build:packages` **exit 0** (9 packages + showcase + volt).
- diatonicvue vitest suite: **not re-run** — this change touches the rollup build pipeline only; vitest transpiles `src` through its own pipeline and never touches the rollup configs or Babel. Latest recorded baseline: 3F/434P of 437 (`tasks/todo.md` T6 sweep).