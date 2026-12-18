# Considered: Vite/Rolldown Build Migration for Packages

Date: 2026-12-12 · Status: **CONSIDERED — DEFERRED** (user decision 2026-12-12: "I'll leave it for now. Record it as considered.")

Question (user, 2026-12-12): "Is there any possibility of changing the whole build process to use Vite? I know nuxt 4 already uses vite."

## Pipeline state at assessment time

- 5 packages built by rollup 4.70.2 (`core`, `diatonicvue`, `icons`, `forms`, `themes`) — configs already minimized by two changes in this session: Babel removal (`7dddb62cc`: local `tsPlugin()` on `ts.transpileModule`, target es2022; records in `tasks/todo-babel-removal.md` / `tasks/plan-babel-removal.md`) and postcss removal (committed alongside this record; proven no-op, dists byte-identical). `PLUGINS` is now just `[vue(), tsPlugin()]` (+ `alias`/`resolve`/`terser` on variant builds).
- 3 packages built by tsup/esbuild (`metadata`, `mcp`, `auto-import-resolver`); `nuxt-module` by `@nuxt/module-builder`; both apps by Nuxt 4.7.1 → Vite.
- Verified repo fact: **Vite 8.4.2 here is Rolldown-powered** (`rolldown@1.5.0` in the lockfile inside the nuxt/vite peer resolutions; volt build output references rolldown.rs). So "switch the packages to Vite" = "switch from Rollup to **Rolldown** via Vite library mode" — not a move to the classic rollup engine.
- Already in the tree: `@vitejs/plugin-vue@6.1.1` (apps), `vite@8.4.2`, `rolldown@1.5.0`. Legacy pieces on the package side: `rollup-plugin-vue@6.0.0`, rollup + `@rollup/plugin-{alias,node-resolve,terser}`.

## Feasibility: yes — what maps cleanly

| Current | Vite equivalent | Note |
|---|---|---|
| `rollup-plugin-vue@6` (legacy) | `@vitejs/plugin-vue@6.1.1` | already installed; same SFC compiler as the apps → removes a divergence risk |
| `tsPlugin()` (local, `scripts/`) | Vite built-in TS transform (oxc) | would become unnecessary |
| `@rollup/plugin-alias` / `node-resolve` | Vite `resolve.alias` / built-in | drop-in |
| `@rollup/plugin-terser` | Vite minify (or terserOptions) | see risk 3 |
| rollup | Rolldown via Vite | the migration itself |

Payoff if done: 5 root devDeps eliminable (rollup, 3 @rollup plugins, rollup-plugin-vue), one bundler engine repo-wide, Rust-fast builds, maintained SFC plugin.

## What does NOT map cleanly (the actual work)

1. **Orchestration is hand-rolled, not config-shaped**: the configs call rollup's *programmatic API* in loops — `ENTRY.format.cjs/es/umd()` builders, per-entry `update.packageJson`, custom `onwarn`. Vite's `build()` API has a different shape; this logic gets rewritten, not translated.
2. **UMD is the first spike item**: `diatonicvue.min.js` is a published UMD artifact. Rolldown's format support is its least mature edge (es/cjs first-class; UMD needs verification at 1.5.0). If UMD is shaky, that build stays on rollup or moves elsewhere — breaking the "one engine" goal.
3. **Minified output changes bytes**: Vite's minifier defaults differ from the terser options in use (`keep_infinity`, `pure_getters`, `reduce_funcs`). Parity would need re-verification (precedent: Phase 8 icon SSR DOM byte-identity harness, `tasks/todo.md` T3).
4. **Multi-entry library mode is awkward**: Vite lib mode targets one entry; ~280 component folders as `rollupOptions.input` with per-folder output paths works but forfeits lib-mode conveniences — the output-path logic is fully owned.

## Cost/benefit verdict (as recorded)

Possible, but a substantial project — orchestration rewrite + UMD spike + parity harnesses per package — whose payoff is **consolidation and speed, not capability**. The current pipeline works, is verified (full `build:packages` chain green, dists scanned, lint at baseline), and the repo already tolerates three build systems (rollup/tsup/module-builder) plus Nuxt/Vite without pain. Deferred rather than rejected.

## If reconsidered: de-risked path (never big-bang)

1. Spike: UMD output + `themes` (smallest package) in Vite lib mode → verify UMD works under Rolldown 1.5.x at all.
2. Parity harnesses per package (byte-identity for unminified where possible; DOM-level for runtime behavior).
3. Port `themes` → `core` → `icons` → `forms` → `diatonicvue`, one package per commit, full chain + lint gates each step.
4. Only then consider removing rollup devDeps.

## Reconsideration triggers

- Build speed becomes a pain point (current chain: seconds — not yet).
- `rollup-plugin-vue@6` legacy risk materializes (it's the oldest build dep; superseded upstream by plugin-vue).
- Desire for a single bundler engine across packages + apps.