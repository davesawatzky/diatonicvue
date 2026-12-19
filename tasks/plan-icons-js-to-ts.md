# Implementation Plan: icons style runtime JS→TS (BaseIconStyle)

Status: CLOSED — pushed (`5f85e309d` + `9b813a08c` on `origin/master`, verified 2026-12-18) · Opened 2026-12-18 · Ledger:
`tasks/todo-icons-js-to-ts.md`

## Objective

`packages/icons/src/baseicon/style/BaseIconStyle.js` (41 lines: a CSS
template string + `BaseStyle.extend({ name, css })` default export) is the
last hand-written runtime `.js` in the repo. Icons was excluded from every
prior js→ts campaign (AD-6: "core/forms/icons runtimes"); core and forms
have since been converted as their own campaigns (forms closed
`fb314c615`, core/api closed `982b9ca75`). This campaign converts icons'
one runtime file, finishing the runtime sweep.

Out of scope (recorded, AD-6): generated barrels (icons `src/index.js`,
diatonicvue `src/index.js` + `src/umd/diatonicvue.js` — prebuild outputs whose
content auto-follows the converted modules), spec files.

## Design — forms batch-1 precedent (locked)

Merge the runtime into the existing types module `BaseIconStyle.ts`
(AD-1: merge, don't parallel-file):

- `import type { BaseStyle }` stays (the interface extends it); a value
  import `import BaseStyleRuntime from '@diatonicvue/core/base/style'` joins
  it (forms shape — the rename avoids colliding with the `BaseIconStyle`
  interface name).
- The `BaseIconClasses` enum + `BaseIconStyle` interface stay verbatim.
- Runtime joins verbatim: the `css` template string, then
  `const baseIconStyle: BaseStyle = BaseStyleRuntime.extend({ name:
  'baseicon', css })` + `export default baseIconStyle` (const-ified —
  forms precedent; the annotation is what gives the emitted declaration
  its type).
- `BaseIconStyle.js` deleted.

Pointers (4 flips, all forms convention):

1. folder pkg `src/baseicon/style/package.json` main/module → `./BaseIconStyle.ts`
2. icons pkg exports `"./baseicon/style"` → `./src/baseicon/style/BaseIconStyle.ts`
3. icons rollup alias `@diatonicvue/icons/baseicon/style` → `.ts`
4. diatonicvue rollup alias `@diatonicvue/icons/baseicon/style` → `.ts`

The rollup `resolveComponentFile` stem-pick (`.vue > .js > .ts`) resolves
to `.ts` automatically once the `.js` is gone — `BaseIconStyle.d.ts` never
matches (extname `.ts`, but basename-with-ext-stripped is `BaseIconStyle.d`
≠ `BaseIconStyle`). The explicit alias entries are the only rollup
changes. The prebuild barrels re-export by specifier (folder path) —
unchanged; idempotency verified at baseline (clean git status after a
fresh build).

## Probe evidence (2026-12-18)

- **P1 — the d.ts never declared the default export.**
  `BaseIconStyle.d.ts` declares only the enum + interface. A probe file
  (`import BaseIconStyle from '@diatonicvue/icons/baseicon/style'` with a
  deliberately-wrong assignment) errored TS2322 revealing the default
  import resolves to `typeof import(...)` — a synthetic module namespace
  (esModuleInterop synthesizes a default where none is declared).
  `UseBaseIcon.ts` passes it as `style:` to `useBaseComponent`, whose
  option is untyped — so the gap is swallowed today. The merge makes the
  surface honest: the regenerated d.ts gains `declare const baseIconStyle:
  BaseStyle` + `export default baseIconStyle` (the forms batch-1 d.ts
  delta shape, +2 lines).
- **P2 — the extend call has no wall.** Core's `BaseStyleModule.extend`
  is `(inStyle?) => any`; the `{ name, css }` literal fits without casts;
  the const annotation types the emitted declaration. Zero new tokens
  needed at the body wall.
- **P3 — resolution/stem-pick verified** (above); traceResolution shows
  the folder pkg `types` field routes to the d.ts, so the regenerated d.ts
  (with the real default declaration) becomes the honest type surface.

## Architecture decisions

- **AD-1 — Merge into the types module** (forms/core precedent).
- **AD-2 — d.ts delta is the documented surface change**: +2 lines (the
  default-export declaration). Additive only — the runtime's default
  export existed before; the declaration catches up. Every other icons
  d.ts must regenerate byte-identical.
- **AD-7 — Zero runtime delta**: transpile parity (the `.js` vs the merged
  `.ts` through the build printer; documented diff = import rename +
  const-ification + comment block) + dist diff (baseicon output only) +
  behavior smoke (barrel default export: `name` + `css` byte-equal,
  baseline vs new bundle).
- **AD-8 — Zero new any tokens**: ratchet icons 5 flat; comment prose
  avoids the literal token (bitten-twice lesson from the core/api campaign).

## Batches

### Phase 1 — Batch 1: the merge

- [x] Merge per the design above, delete the `.js`, flip the 4 pointers,
      regenerate the d.ts. Gates: icons typecheck 0E · showcase typecheck
      0E (NUIA) · eslint icons 0E/5W (= baseline) · ratchet icons 5
      (flat) · d.ts diff = +2 lines only · icons build exit 0 + dist diff
      + barrel idempotency · transpile parity · behavior smoke · diatonicvue
      build exit 0. Commit (plan + ledger ship with it — forms convention).

### Phase 2 — close-out

- [x] `pnpm run build:check` · `pnpm run build:packages` (zero tracked
      side-effects) · preview smoke (icon-rendering routes) · ledger
      complete · review with user before push.

**Findings:**

- Batch 1 (2026-12-18): all gates green — counts in the ledger. Two
  deltas vs the plan, both documented:
  1. **Prebuild fix (scope expansion, root cause).** The icons prebuild
     style sub-scan split filenames only on `.js` (`file.split(/(.js)$/)[0]`),
     so after the flip the `baseicon/style` folder contributed nothing: a
     fresh prebuild dropped the package exports entry and both barrel
     re-export lines. Fixed the scan to mirror the main-folder ownership
     rules (`.d.ts` never owns; `.ts` owns only with no same-stem
     `.vue`/`.js`). Post-fix: src barrels byte-identical, package.json
     diff = the exports flip only. Corollary: the icons exports map is
     generator-owned (prebuild regenerates it wholesale) — the hand flip
     is transient by design; the generator is the single source of truth.
  2. **Dist diff narrowed to the documented class.** Only
     `dist/baseicon/style/index.{d.ts,mjs,mjs.map}` + `dist/package.json`
     (the exports flip) differ from baseline; the root dist barrel is
     byte-identical. The `BaseIconClasses` enum IIFE now joins the style
     chunk (the d.ts always declared it; the runtime now provides it —
     forms ledger framing, zero runtime consumers per grep).
- Phase 0 probe P1 confirmed in the wild: the regenerated d.ts gains
  exactly `declare const baseIconStyle: BaseStyle` + `export default
  baseIconStyle` (+2 lines, all other icons d.ts byte-identical) — the
  honest surface the probe predicted.