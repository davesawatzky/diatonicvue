# Plan — core/api JS→TS parity: `Api.js` + `FilterService.js`

Status: CLOSED — complete, merged + pushed (close-out `982b9ca75` on `origin/master`, verified 2026-12-18) · Opened 2026-12-18 · Ledger: `tasks/todo-core-api-js-to-ts.md`

## Objective

Eliminate the last two non-spec `.js` runtimes in `packages/core/src/api/`:

- `Api.js` (7 lines) — the pure re-export barrel (`@diatonicvue/core/api` entry)
- `FilterService.js` (275 lines) — the `FilterService` runtime object (17
  matchers + `filter` + `register`)

Same campaign discipline as the forms JS→TS parity campaign (closed at
`fb314c615`): dedicated plan + ledger, live baselines, batched thin slices
with per-batch gates, ledger backfill, conventional commits with root-cause
bodies, AD-7 runtime-parity proofs, AD-3 surface pins, zero-new-`any` ratchet.

Out of scope: core root `src/index.js` barrel (AD-6, Core E deferred it to
close-out — separate concern), `stash@{0}: 1.2j-splitbutton` (never touch),
diatonicvue/icons/forms trees.

## Prior records (why these two were deferred, and why now)

Core B (`7e6a8b1f4`, tasks/todo-js-to-ts-parity.md) converted the 4 simple api
siblings and deferred exactly these two files with a documented rationale:

1. **Namespace/value collision**: `FilterService` is a type-only namespace in
   `Api.ts` + a runtime module; merging into one module = TS2395 ×2 / TS2484
   (namespace + const same name).
2. **Body wall**: the published `filters.*` signatures (`value: unknown`) are
   "lies" about the body (`value.toString()`, `.getTime()`, `.toDateString()`
   on unknown; `between` treats `filter` as an array). Honest `any`
   annotations add ~16 tokens → ratchet fails (core baseline 351, never
   raise). The generics route was probed and closed (TS2339 / TS2345 /
   AD-3 pin). Erasure-cast targets need non-`any` interfaces + ~30 invasive
   edits. "The eradication campaign (plan decision 4) is the right venue."
3. **Helpful fact**: the barrel needs no change for sibling conversions —
   tsPlugin `resolveId` maps extensionless relative imports to `.ts` when no
   `.js` sibling exists.

The eradication venue has since run and **decided to keep** the surface
`any`s (tasks/todo-any-eradication.md rows 36/37, 38/55 — consumer
boundary; a generic `filter<T>` broke Listbox overload resolution, 19
diatonicvue typecheck errors, reverted). So the surface stays exactly as
published; what remains is the structural conversion + honest internal
typing with **zero new `any` tokens**. The user explicitly re-opened this
work on 2026-12-18 ("work on the Api.js and FilterService.js … refactor
these files as well").

## Recon findings (2026-12-18, measured live at `fb314c615`)

**Mechanics map:**

- `Api.ts` (378 lines) — types-only module: 4 `*Options` interfaces + 4
  ambient `export declare const` + `export declare namespace FilterService`
  (the pinned public surface). Generates `Api.d.ts` via
  `pnpm --filter @diatonicvue/core generate:dts`
  (`packages/diatonicvue/scripts/generate-dts.mjs --package core '' api …`).
- Generator: walks `src/` collecting every non-`.d.ts` `.ts` (minus
  `INTERNAL_RUNTIME_HELPERS`), emits via the package tsconfig with
  `declaration: true, emitDeclarationOnly: true`; own-file diagnostics are
  hard failures; output eslint-normalized. Emit target = `src/<dir>/<Name>.d.ts`.
- Core rollup `addFile`: folder entry = `resolveComponentFile(files, folderName)`
  — **stem must match the folder name, case-insensitive** (`api/` → `Api.*`).
  A `.ts` target only becomes an entry when the folder package.json declares
  main/module ending in `.ts` (the `isRuntime` gate; usebase* shape).
  Type-only stems are never entries (would write an empty dist bundle).
- Primevue rollup: hardcoded alias `@diatonicvue/core/api` →
  `../core/src/api/Api.js` (repoint, Core-B precedent).
- Root exports: `"./api": "./src/api/Api.js"`; api folder pkg:
  main/module `./Api.js`, types `./Api.d.ts`.
- Consumers: 5 diatonicvue components (`DataTable`, `Select`, `Listbox`,
  `MultiSelect`, `TreeTable`) + 2 showcase docs — **all value-space**
  (`FilterService.filter(...)`, `FilterService.filters[mode](...)`,
  `.filters.contains`). **Zero type-space uses** of the namespace (grep
  verified: no `: FilterService`, no `import type`, no `FilterService.X` in
  type position). Core itself imports `{ FilterMatchMode }` from the barrel
  (`config/DiatonicVue.ts:6`).
- Core tsconfig: `strict: true`, **no** `noUncheckedIndexedAccess` — but the
  showcase typecheck (Nuxt-generated tsconfig) **does** enable it and
  compiles core sources (forms close-out lesson, `82eab843a`): the batch
  gates must include the showcase typecheck.
- `@primeuix/utils/object`: `equals(obj1: any, obj2: any, field?): boolean`,
  `removeAccents(str: string): string` (strict string — call sites need the
  cast before `.toString()` result flows in), `resolveFieldData(data: any,
  field: any): any`. Their `any`s live in node_modules — not ratchet-counted.
- Baselines: core ratchet **351** (flat target); core eslint baseline to be
  measured live; `dist/api/index.mjs` 18816 bytes (fresh build).

**The namespace surface (pinned, in `Api.d.ts`):**

```
export declare namespace FilterService {
  function filter(value: any, fields: string[], filterValue: any, filterMatchMode: string, filterLocale?: string): any[]
  interface filters { startsWith(value: unknown, filter: string, filterLocale?: string): boolean … ×17 }
  const filters: { [matchMode: string]: (value: unknown, filter: string, filterLocale?: string) => boolean }
  function register(rule: string, fn: (...arg: any[]) => boolean): void
}
```

## Design decision — merged `Api.ts` with a REAL (implemented) namespace

`Api.ts` becomes the merged folder module (config/`DiatonicVue.ts`,
usestyle/`UseStyle.ts`, utils/`Utils.ts` precedent): the 4 ambient consts
become **typed re-exports** and the ambient namespace becomes a **real
namespace carrying the runtime**:

```
import FilterMatchModeImpl from './FilterMatchMode'
export const FilterMatchMode: FilterMatchModeOptions = FilterMatchModeImpl
// … ×3 siblings …

// eslint-disable-next-line ts/no-namespace
export namespace FilterService {
  export function filter(value: any, fields: string[], filterValue: any, filterMatchMode: string, filterLocale?: string): any[] { /* verbatim body */ }
  export interface filters { /* pinned ×17, unchanged */ }
  export const filters: { [matchMode: string]: (value: unknown, filter: string, filterLocale?: string) => boolean } = { /* verbatim matchers + erasure casts */ }
  export function register(rule: string, fn: (...arg: any[]) => boolean): void { /* verbatim body */ }
}
```

- `Api.js` + `FilterService.js` deleted; no new files (no
  `INTERNAL_RUNTIME_HELPERS` entry, no index.ts, no rollup surgery).
- Rollup: stem match picks `Api.ts` once `Api.js` is gone; the folder-pkg
  flip (main/module → `./Api.ts`) satisfies the `isRuntime` gate — both
  automatic, **zero rollup config changes**.
- Member declaration order (filter → interface filters → const filters →
  register) mirrors the pinned emit order.

### Probe evidence (2026-12-18, /tmp/opencode/core-api-probe)

1. **d.ts emit reproduces the pinned surface**: a real namespace with the
   pinned annotations emits `export declare namespace FilterService {
   function filter(…): any[]; interface filters {…}; const filters: {…};
   function register(…): void }` — identical structure/member order
   (formatting normalized by the generator's eslint pass). Typed re-export
   emits `export declare const FilterMatchMode: FilterMatchModeOptions`
   (DiatonicVue.ts `defaultOptions` is the in-repo precedent).
2. **JS emit = namespace IIFE**: `export var FilterService;
   (function (FilterService) { … FilterService.filter = filter; … })
   (FilterService || (FilterService = {}))` — the documented AD-7 delta
   class (below).
3. **`this` fails inside namespace functions** (TS2683 under strict) →
   the 2 sites (`filter`, `register`) rewrite `this.filters` →
   `FilterService.filters` — Core-B "documented non-observable binding
   conversion" class; identical under method invocation (all real consumers),
   strictly more permissive for detached calls (nobody detaches — grep
   verified).
4. **Contextual typing**: the pinned `const filters` index-signature
   annotation contextually types all 17 matcher implementations — zero
   per-method parameter annotations required.
5. `const filteredItems = []` → TS7034/7005 (evolving any[] + early return)
   → annotate `: unknown[]` (erases; `unknown[]` assignable to the pinned
   `any[]` return; zero new tokens).

### Rejected alternatives

- **Separate `FilterService.ts` + `index.ts` barrel + addCore hardcode**:
  dist would stay near-byte-identical (object literal preserved), but costs
  rollup surgery (addCore hardcode — against the addFile-discoverability
  @todo), a non-stem-matching barrel file, and folder-pkg types-only
  demotion. Fights the mechanics for a dist-text nicety; the IIFE delta is
  non-observable with a behavior-smoke proof. Rejected.
- **Namespace → interface+const surface change** (drop the pinned namespace):
  consumers are value-only so it would typecheck, but it REMOVES public
  declarations (the `interface filters` ×17) — AD-3 forbids; no user
  decision to change the surface exists. Rejected.
- **Real namespace in a separate `FilterService.ts` + Api.ts re-export**:
  declaration emit would leave a dangling `export { FilterService } from
  './FilterService'` in the d.ts (the helper has no d.ts — postbuild
  collapse forbids a second one). Rejected.
- **Ambient namespace + value re-export in one module**: the Core-B probe
  verdict (TS2395/TS2484) — a language-level fact, re-confirmed by the
  design analysis. Dead.

### AD flags

- **AD-3 (surface): ZERO expected.** `Api.d.ts` must regenerate
  byte-identical (probe-1 evidence; the drift gate is the proof). Any diff
  → stop, flag, investigate — do not paper over.
- **AD-7 (runtime): documented delta class.** `dist/api/index.mjs` changes
  shape (object literal → namespace IIFE) + the 2-site `this` rewrite +
  annotation/cast additions (all erasure). Proof obligations:
  (a) transpile parity — original `FilterService.js` vs the new namespace
  bodies through the build printer, comment-stripped: matcher bodies
  identical modulo erasure casts/annotations; (b) **behavior smoke** — a
  fixture matrix (strings, numbers, Dates, objects, arrays, `between` with
  array filter, custom `register`, `filter` end-to-end) run through BOTH
  the baseline `dist/api/index.mjs` and the new one, deep-equal results.
- **AD-2 (d.ts generated + drift-checked): unchanged pipeline.** `Api.d.ts`
  stays generator-produced; `dts:drift` post-commit green.
- **Ratchet: flat by design.** The 3 surface `any` tokens (filter ×2,
  register ×1) stay in `Api.ts` (same file, declare→real move = net 0);
  matcher internals use `unknown` + erasure casts (zero `any` literals);
  the ratchet counter counts comment tokens — provenance prose must avoid
  the literal token (twice-bitten lesson, forms campaign).
- Core ratchet baseline: **351** — target: exactly 351 (no decrease
  available; the surface `any`s are keep-records).

## Batches

### Batch 1 — the merge (single code batch; the two files' fates are coupled)

1. Write merged `Api.ts` (typed re-exports ×4 + real namespace + verbatim
   runtime). Typecheck loop: fix the body wall with erasure casts/local
   view types per the rules below; zero new `any`.
2. Delete `Api.js` + `FilterService.js`.
3. Pointers: api folder pkg main/module → `./Api.ts`; root exports `./api`
   → `./src/api/Api.ts`; diatonicvue rollup alias → `Api.ts`.
4. `generate:dts api` → `Api.d.ts` byte-diff vs pinned (must be empty).
5. Commit (conventional, root-cause body) → post-commit `dts:drift` +
   ratchet sanity.

**Body-wall rules (batch 1 typing):**

- Zero `any` literals (ratchet counts comments too).
- All casts erasure (`as` between non-`any` types; `unknown`-based).
- Body text preserved except: casts/annotations, the `filteredItems:
  unknown[]` annotation, the 2-site `this` rewrite, indentation into the
  namespace. No reordering, no "cleanup".
- Prefer inline casts at the failing site; a module-local (non-exported)
  view interface is allowed where a site needs structural honesty (e.g.
  date-match parameter rebinding); method bivariance keeps implementations
  assignable to the pinned index signature.
- Verbatim quirks preserved (e.g. `==`/`!=` in equals/notEquals/lt-lte-gt-gte
  fallbacks, `filter == null` in between, the `if (…) return … else return`
  single-line forms) — eslint's existing warnings are the baseline; do not
  fix warnings this campaign did not create.

**Batch 1 gates (all re-measured live):**

- `pnpm --filter @diatonicvue/core typecheck` 0E
- `pnpm --filter showcase typecheck` 0E (NUIA — forms close-out lesson)
- `pnpm eslint packages/core` 0E (warnings ≤ baseline, measured)
- `pnpm run any:ratchet` core ≤ 351 (target: exactly 351)
- `generate:dts api` → `Api.d.ts` byte-identical
- core build exit 0 + behavior smoke (baseline vs new dist, deep-equal)
- transpile parity proof (matcher bodies modulo erasure)
- diatonicvue build green (alias consumer) + showcase build green
- post-commit: `pnpm run dts:drift` green

### Close-out

- Full `pnpm run build:check` + `pnpm run build:packages`.
- Preview smoke (`/forms` route exercises FilterService end-to-end through
  Listbox/MultiSelect/Select/DataTable/TreeTable docs).
- Ledger complete; no ratchet decrease to bank (351 flat); restore any
  build-manifest side-effects; review with user before merging.

## Flag list (AD-3 surface changes requiring sign-off)

| Batch | File | Delta | Disposition |
|---|---|---|---|
| — | — | — | none so far (target: zero) |
