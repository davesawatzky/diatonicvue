# Task List: forms JS→TS parity migration

Companion to `tasks/plan-forms-js-to-ts-parity.md`. **Started 2026-12-18**
(HEAD `78c17c2ec`). Clears follow-up #1 of the primevue parity campaign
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

- [ ] **Batch 1 — FormStyle + FormFieldStyle.** Merge each style runtime into
      its `.ts` types module (ButtonStyle.ts pattern: `import BaseStyleRuntime
      from '@primevue/core/base/style'` value import + `BaseStyleRuntime.extend`
      + const-ified default export; the `FormClasses` enum + `FormStyle`
      interface stay). Delete both `.js`. Regenerate both `.d.ts`. Verify
      rollup `addStyle` picks `.ts` (the `.js`-wins skip no longer triggers).
      Repoint package.json `./form/style` + `./formfield/style` exports
      (mirror core's style-export shape). Gates: typecheck · eslint ·
      dts:drift · any:ratchet (expect flat 131) · build + dist diff. Commit.

### Checkpoint: after Batch 1
- [ ] Full loop proven (merge → delete → regenerate → rewire → gates green)
- [ ] dist style modules byte-comparable to baseline (AD-7)

## Phase 2: resolvers (trivial runtimes + the zod edge case)

- [ ] **Batch 2 — joi, yup, superstruct, valibot, zod.** The four clean ones:
      delete the `.js` (the identical `.ts` twin already re-exports); verify
      rollup `addResolvers` picks `.ts`; regenerate `.d.ts`. **zod**: create
      `index.ts` (1-line re-export), delete `index.js`; **verify empirically**
      the generator does not refuse (ownDiagnostics filter should spare the
      third-party zod-3/4 TS2614); fallback = defer zod + document. Repoint
      package.json `./*` resolution as needed. Gates: typecheck (zod still
      excluded) · eslint · dts:drift · any:ratchet · build + dist diff. Commit.

### Checkpoint: after Batch 2
- [ ] No resolver `.js` remains (or zod deferred with rationale recorded)
- [ ] dts:drift green for forms

## Phase 3: useform (the substantive runtime)

- [ ] **Batch 3 — useform/index.js → index.ts.** Merge the 297-line runtime
      (`useForm` + tryOnMounted/watchPausable/groupKeys/getValueByPath) into the
      types module; `export declare function useForm` → `export function
      useForm`. Type the body from the existing permissive interfaces + `as`
      casts — **zero new `any` literals** (ratchet ≤ 131). Delete `index.js`.
      Regenerate `index.d.ts` (gains the `useForm` function declaration — AD-3
      additive). Repoint rollup `addUseForm()` + the `@primevue/forms/useform`
      alias + package.json (`./*` / useform) at `index.ts`. Gates: typecheck ·
      eslint · dts:drift · **any:ratchet (hard gate)** · build + **dist/useform
      diff** · showcase preview smoke (forms docs exercise `useForm`). Commit.

### Checkpoint: after Batch 3
- [ ] any:ratchet forms ≤ 131 (record the exact count)
- [ ] dist/useform/index.mjs functionally identical to baseline (AD-7)
- [ ] showcase forms docs render + validate (runtime smoke)

## Phase 4: barrel

- [ ] **Batch 4 — src/index.js → index.ts.** The `.ts` twin is identical; the
      barrel becomes the runtime entry. Delete `index.js`. Regenerate
      `index.d.ts`. Repoint rollup `addLibrary()` + package.json `.` / `main` /
      `module` (mirror core's root-entry convention). Gates: typecheck · eslint
      · dts:drift · any:ratchet · build + dist diff. Commit.

### Checkpoint: after Batch 4
- [ ] Zero `.js` remains under `packages/forms/src` (find-verified)

## Phase 5: close-out

- [ ] **Close-out.** Full `pnpm build:check` (lint + typecheck + dts:drift +
      any:ratchet + security:check) · `pnpm build:packages` · showcase preview
      smoke. Lower the any-ratchet forms baseline in `scripts/any-ratchet.json`
      if it decreased (deliberate, reviewable). Ledger complete (commits,
      counts, flag list). Restore any build manifest side-effects.

### Checkpoint: campaign complete
- [ ] All gates green · zero forms `.js` runtimes · `.d.ts` drift-free
- [ ] Review with user before merging to master