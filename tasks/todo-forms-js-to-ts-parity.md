# Task List: forms JS→TS parity migration

Companion to `tasks/plan-forms-js-to-ts-parity.md`. **Started 2026-12-18**
(HEAD `78c17c2ec`). Clears follow-up #1 of the diatonicvue parity campaign
close-out: the nine `.js` runtimes in `packages/forms`.

Baselines (re-measured live 2026-12-18): forms typecheck 0E · eslint 0E/148W ·
dts:drift zero-diff (4 pkgs) · any:ratchet forms 131 (at baseline) · forms
build exit 0 + idempotent (zero tracked diff; `dist/` untracked, captured for
the AD-7 diff). `any` distribution: all nine `.js` runtimes carry 0 `any`;
the 29 live only in `useform/index.{ts,d.ts}`.

Recording convention (from the parity / dts-retirement campaigns): every batch
appends findings, counts, and commit hashes here; public-API deviations go on
the plan's flag list; counts are re-measured, never quoted from memory.

## Phase 1: styles (prove the merge loop on the known-good reference)

- [x] **Batch 1 — FormStyle + FormFieldStyle.** Merge each style runtime into
      its `.ts` types module (ButtonStyle.ts pattern: `import BaseStyleRuntime
      from '@diatonicvue/core/base/style'` value import + `BaseStyleRuntime.extend`
      + const-ified default export; the `FormClasses` enum + `FormStyle`
      interface stay). Delete both `.js`. Regenerate both `.d.ts`. Verify
      rollup `addStyle` picks `.ts` (the `.js`-wins skip no longer triggers).
      Repoint package.json `./form/style` + `./formfield/style` exports
      (mirror core's style-export shape). Gates: typecheck · eslint ·
      dts:drift · any:ratchet (expect flat 131) · build + dist diff. Commit.

### Checkpoint: after Batch 1 — DONE, commit `8db255c65`
- [x] Full loop proven (merge → delete → regenerate → rewire → gates green)
- [x] dist style modules byte-comparable to baseline (AD-7)

**Batch 1 findings (2026-12-18):**
- Reference for the simple `{ name, classes }` shape is `AccordionContentStyle.ts`
  (no `@primeuix/styles` import), not ButtonStyle.
- The generator names the merged const **camelCase + `: BaseStyle` typed**
  (`declare const formStyle: BaseStyle` in the d.ts) — NOT `any`, NOT
  PascalCase. PascalCase + same-stem interface trips `ts/no-redeclare`;
  untyped emits `any` and breaks the ratchet (+2). Typed camelCase satisfies
  both. This is the convention for batches 3–4.
- `updatePackageJson` (prebuild) only syncs version/author/license/engines —
  `exports` is hand-owned, safe to repoint.
- **dts:drift gate semantics:** it runs `git status --porcelain` over the whole
  `src/` after regenerating — ANY in-flight source change counts as "drift".
  The gate is only meaningful on a clean tree: run it AFTER the batch commit.
- Dist diff (AD-7 documented class): import renamed to `BaseStyleRuntime`,
  default export const-ified, classes-enum IIFE added (d.ts always declared
  it; runtime now provides it), comment block. Default export object is the
  same `BaseStyle.extend({ name, classes })` — zero behavior delta.
- Exports shape follows core's converted convention: plain string → `.ts`
  (`"./form/style": "./src/form/style/FormStyle.ts"`), replacing the legacy
  `{ types, default }` split.
- Gate results: typecheck 0E · eslint 0E/148W (baseline warnings unchanged) ·
  ratchet forms 131 (flat) · build exit 0 + idempotent · dts:drift green
  post-commit (zero diff, 14 declarations).

## Phase 2: resolvers (trivial runtimes + the zod edge case)

- [x] **Batch 2 — joi, yup, superstruct, valibot, zod.** The four clean ones:
      delete the `.js` (the identical `.ts` twin already re-exports); verify
      rollup `addResolvers` picks `.ts`; regenerate `.d.ts`. **zod**: create
      `index.ts` (1-line re-export), delete `index.js`; **verify empirically**
      the generator does not refuse (ownDiagnostics filter should spare the
      third-party zod-3/4 TS2614); fallback = defer zod + document. Repoint
      package.json `./*` resolution as needed. Gates: typecheck (zod still
      excluded) · eslint · dts:drift · any:ratchet · build + dist diff. Commit.

### Checkpoint: after Batch 2 — DONE, commit `580423169`
- [x] No resolver `.js` remains (or zod deferred with rationale recorded)
- [x] dts:drift green for forms

**Batch 2 findings (2026-12-18):**
- zod edge case **resolved empirically — no deferral**: generate-dts builds
  its program from explicit rootNames and its `ownDiagnostics` filter only
  rejects on errors in the module files themselves; the third-party zod-3
  TS2614 (in `@primeuix/forms`' d.mts — why the folder is tsconfig-excluded)
  does not block. `zod/index.d.ts` regenerates byte-identical.
- **`"./*"` wildcard repoint DEFERRED to batch 3** (plan adjustment): useform's
  `.ts` twin is still type-only, so a premature `"./*" → index.ts` repoint
  would break runtime resolution of `@diatonicvue/forms/useform`. Batch 2 uses
  explicit `./resolvers/*` entries → `.ts` instead (widest tooling
  compatibility); the wildcard repoint lands in batch 3 with the last
  index.js runtime folder.
- Resolver folder-level `package.json` shims repointed `main`/`module` →
  `./index.ts` (core usestyle's converted convention). The rollup
  `update.packageJson` hook rewrites dist copies to `./index.mjs` regardless,
  so dist is unaffected by the source shim value.
- No runtime consumers of `@diatonicvue/forms/useform` or `/resolvers/*` exist
  outside the package in this repo (docs live elsewhere) — the exports map
  exists for the published package; kept correct regardless.
- AD-7: all five dist resolver modules **BYTE-IDENTICAL** to baseline
  (strongest zero-delta form). git recorded zod as a 100% rename.
- Gate results: typecheck 0E · eslint 0E/148W · ratchet forms 131 (flat) ·
  build exit 0 (rollup `addResolvers` picked all five from `.ts` via the
  `.vue > .js > .ts` fall-through, no rollup change needed) · dts:drift
  green post-commit.

## Phase 3: useform (the substantive runtime)

- [x] **Batch 3 — useform/index.js → index.ts.** Merge the 297-line runtime
      (`useForm` + tryOnMounted/watchPausable/groupKeys/getValueByPath) into the
      types module; `export declare function useForm` → `export function
      useForm`. Type the body from the existing permissive interfaces + `as`
      casts — **zero new `any` literals** (ratchet ≤ 131). Delete `index.js`.
      Regenerate `index.d.ts` (gains the `useForm` function declaration — AD-3
      additive). Repoint rollup `addUseForm()` + the `@diatonicvue/forms/useform`
      alias + package.json (`./*` / useform) at `index.ts`. Gates: typecheck ·
      eslint · dts:drift · **any:ratchet (hard gate)** · build + **dist/useform
      diff** · showcase preview smoke (forms docs exercise `useForm`). Commit.

### Checkpoint: after Batch 3 — DONE, commit `abcdd631a`
- [x] any:ratchet forms ≤ 131 — **131, flat** (merged runtime adds zero tokens)
- [x] dist/useform/index.mjs functionally identical to baseline (AD-7) —
      byte-identical modulo comments after printer normalization (strongest
      form achieved for a substantive runtime; batch 2's byte-identity was
      trivial re-export shims)
- [x] showcase forms docs render + validate (runtime smoke) —
      `pnpm --filter showcase build` exit 0, zero errors (client + SSR +
      nitro, 35.5s): the forms docs graph (105 resolver imports + barrel)
      and `Form.vue`'s `useForm` value import bundled from source through
      the repointed exports map. Build left zero tracked delta.

**Batch 3 findings (2026-12-18):**
- **Parity proof (AD-7):** transpiled the merged `.ts` and the original `.js`
  through the build's exact printer (`ts.transpileModule`, ES2022/ESNext/
  noImplicitUseStrict — `scripts/rollup-plugin-ts.mjs`); output is a strict
  comment superset of the original (**+20/−0 lines** — the provenance block
  and the groupKeys comment). Every cast (`as useFormFieldProps`,
  `as unknown as number`, `reduce<unknown>`, event intersection types,
  `UseFormRuntimeResult` annotations) erases byte-identically.
- **Dist gate:** the TS-derived dist is re-printed by the tsc printer
  (4-space, semicolons, `return;`) unlike the `.js` pass-through baseline;
  proved identical by running both dists through the same printer with
  `removeComments` → **byte-identical**. The `return`+newline → `return;`
  delta is a printer artifact (a newline after `return` is already ASI
  `return;` — both parse identically).
- **Zero new `any` tokens** typing the 297-line runtime (ratchet 131 flat;
  the file keeps the same 29, all in the permissive interfaces). The 8
  initial typecheck errors and fixes:
  - `watchPausable`: local `UseFormWatcher` interface (structurally = the
    published `_watcher` shape → restores the verbatim `_watcher,`);
    callback as plain 2-param type with `oldValue: T | undefined` — Vue's
    `MaybeUndefined` is honest about the first `undefined` call with
    `immediate: true` (TS2554/TS2322/TS2345).
  - `groupKeys`: `isNaN(arr[idx + 1] as unknown as number)` — keeps the
    eslint-disable and the intentional `undefined`→`true` end-of-path quirk
    (TS2345).
  - `getValueByPath`: `reduce<unknown>` (TS2769).
  - `mergeProps`: cast both `resolve(...)` results to `useFormFieldProps` —
    its `[key: string]: any` index satisfies vue's `Data & VNodeProps` with
    zero new any (TS2339/TS2345).
  - Event handlers: `(event as Event & { value: unknown }).value` — the DOM
    `InputEvent` has no `.value` (2× TS2339).
  - `validate()`: no bag variables — annotated `let result: UseFormRuntimeResult`
    / `const fieldResult: UseFormRuntimeResult` directly (local `unknown`-based
    runtime-view interface), keeping original statement text → no new runtime
    variables in dist.
- Regenerated d.ts diff = **exactly one line**: `useForm(options:
  useFormOptions)` → `useForm(options?: useFormOptions)` (AD-3 additive —
  the runtime default `= {}` was always in the `.js` at L75; the checked-in
  declaration omitted it). Recorded on the plan's flag list.
- **Stale folder `package.json` shims fixed (batch 1 oversight):**
  `src/form/style` + `src/formfield/style` still pointed at the deleted
  `./FormStyle.js`/`./FormFieldStyle.js` → repointed `.ts`; useform shim →
  `./index.ts`. (Rollup's `update.packageJson` hook rewrites the dist copies
  to `.mjs` regardless — batch 2 rationale applies.)
- Exports map: `"./*"` → `./src/*/index.ts` safe — useform is the only folder
  with a runtime `index.*` left; every other wildcard candidate has an
  explicit entry. Node `import.meta.resolve` verified: `useform`→`.ts`,
  `.`→`.js` (barrel — batch 4), resolvers→`.ts`, styles→`.ts`.
- The barrel does NOT export `useform` (only form/formfield/styles) — the
  real `@diatonicvue/forms/useform` consumer is `Form.vue` (value import),
  covered by the forms rollup build (alias path, dist proven identical) +
  node resolution (exports path). Showcase docs import no `useForm`
  directly (105 resolver imports + 2 barrel imports).
- **Ratchet trap:** the counter counts tokens in comments ("deliberately
  coarse") — the first-draft provenance comment contained three literal
  `any` tokens (would have been 134 > 131); reworded to hold the ceiling.
- eslint: **0E/148W — exactly baseline**. `--fix` resolved 5 self-introduced
  formatting errors (ternary indents ×2, onChange indent, eol-last) +
  type-import order (type imports erase → output order unchanged; parity
  re-verified post-fix). `ts/no-use-before-define` (`reset` — .ts-only rule,
  same structure in the original `.js`) nets out against the 148.
- Gate results: typecheck 0E · eslint 0E/148W · ratchet forms 131 (flat) ·
  build exit 0 · dist parity byte-identical · dts:drift green post-commit ·
  showcase smoke: see checkpoint above.

## Phase 4: barrel

- [x] **Batch 4 — src/index.js → index.ts.** The `.ts` twin is identical; the
      barrel becomes the runtime entry. Delete `index.js`. Regenerate
      `index.d.ts`. Repoint rollup `addLibrary()` + package.json `.` / `main` /
      `module` (mirror core's root-entry convention). Gates: typecheck · eslint
      · dts:drift · any:ratchet · build + dist diff. Commit.

### Checkpoint: after Batch 4 — DONE, commit `3d24ec5e1`
- [x] Zero `.js` remains under `packages/forms/src` (find-verified: 0)

**Batch 4 findings (2026-12-18):**
- The `.ts` twin was **byte-identical** to the `.js` (diff-verified) — pure
  delete + rewire, no merge work.
- Repoint: rollup `addLibrary()` input → `index.ts`; package.json `.` /
  `main` / `module` → `./src/index.ts` (exactly 3 lines; `types` stays
  `./src/index.d.ts`). The barrel keeps the plain-string exports shape
  (batch 1 convention); `publishConfig.main → ./index.mjs` means the
  published runtime entry is dist-based — the source `main`/`module` repoint
  only affects source consumers (the showcase workspace).
- Typecheck inclusion probe: `src/index.ts` was already inside the tsconfig
  (`include: **/*.ts`) and already passing — the self-referential
  `export * from '@diatonicvue/forms/form'` resolves via the tsconfig `paths`
  mapping. Probe: an intentional type error in the barrel was caught by
  `pnpm --filter @diatonicvue/forms typecheck`, then reverted.
- Regenerated `index.d.ts` **byte-identical** (zero surface delta — the
  barrel re-exports only form/formfield/styles; it does not export useform).
- **AD-7 strongest form:** `dist/index.mjs` **byte-identical** to the
  `.js`-built baseline (diff exit 0).
- Node resolution post-repoint: `@diatonicvue/forms` → `src/index.ts`,
  `@diatonicvue/forms/useform` → merged `.ts`.
- Showcase build (root-entry swap, the docs' 2 barrel imports + every
  workspace consumer): exit 0, zero errors (24.9s), zero tracked delta.
- Gate results: typecheck 0E · eslint 0E/148W (exactly baseline) · ratchet
  forms 131 (flat) · build exit 0 + dist byte-identical · showcase exit 0 ·
  dts:drift green post-commit.

## Phase 5: close-out

- [x] **Close-out.** Full `pnpm build:check` (lint + typecheck + dts:drift +
      any:ratchet + security:check) · `pnpm build:packages` · showcase preview
      smoke. Lower the any-ratchet forms baseline in `scripts/any-ratchet.json`
      if it decreased (deliberate, reviewable). Ledger complete (commits,
      counts, flag list). Restore any build manifest side-effects.

**Close-out results (2026-12-18):**
- **`build:check` run 1 FAILED — and earned its keep.** The showcase
      typecheck (tsconfig extends Nuxt's generated one:
      `noUncheckedIndexedAccess: true`) compiles the forms sources under a
      stricter flag than the forms package's own tsconfig. Pre-batch-3 the
      useform runtime lived only in unchecked `.js`; the merged `.ts` exposed
      **17 × TS2532** on `_states[field]` / `fields[field]` member reads.
      Fixed in `82eab843a`: non-null assertions at the 17 sites (repo
      convention — InputMask.vue `tests[p]!.test(c)`; no eslint rule against
      it; keys guaranteed by defineField's registration before any closure
      is created). Erasure re-proven: transpile parity vs the original `.js`
      stays a strict comment superset (+24/−0), useform + barrel dists stay
      byte-identical. **Lesson:** forms is source-consumed by the showcase —
      runtime merges there must satisfy the consumer's stricter flags, not
      just the forms-local tsconfig.
- **Ratchet trap, second occurrence:** the first wording of the new
      provenance note contained a literal token in prose ("…before any
      handler…") → forms 132 > 131; reworded → 131. The counter counts
      comments by design; provenance prose must avoid the token.
- **`build:check` run 2: exit 0.** Repo lint 0 errors (3685 pre-existing
      warnings) · full typecheck 10/10 packages 0 errors (incl. showcase +
      volt) · dts:drift zero-diff (4 packages) · any:ratchet passed ·
      security audit passed at `--audit-level high` (1 low / 3 moderate
      pre-existing advisories, below the gate).
- **`build:packages`: exit 0, zero errors** — metadata, resolver, core,
      diatonicvue, nuxt-module, themes, icons, mcp, forms, showcase, volt.
- **Preview smoke:** `nuxt preview` on the fresh build; `curl /forms` →
      HTTP 200, 603KB SSR'd HTML, 469 × `p-form`, zero errors in the
      server log. Forms docs render end-to-end from the converted sources.
- **Ratchet baseline:** unchanged — forms held at 131 (flat) across all
      batches; no decrease to bank in `scripts/any-ratchet.json`.
- **Manifest side-effects:** none — tree clean after all builds (prebuild
      version/author syncs are no-ops at identical versions; showcase
      llmdocs regenerated byte-identical).
- **Stash:** `stash@{0}: On master: 1.2j-splitbutton` untouched (verified).
- **Final shape:** 9/9 `.js` runtimes eliminated (find-verified zero `.js`
      under `packages/forms/src`); 5 campaign commits + this close-out on
      top of `78c17c2ec`; flag list holds exactly one AD-3 entry (useform
      `options` optional).

### Checkpoint: campaign complete
- [x] All gates green · zero forms `.js` runtimes · `.d.ts` drift-free
- [x] Review with user before merging to master — resolved: campaign merged on `master` and pushed (close-out `fb314c615` is on `origin/master`; verified 2026-12-18)