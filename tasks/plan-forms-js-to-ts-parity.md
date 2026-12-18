# Plan: forms JS→TS parity migration

Companion task list: `tasks/todo-forms-js-to-ts-parity.md`. **Started 2026-12-18 · COMPLETE 2026-12-18** (9/9 `.js` runtimes eliminated; close-out `fb314c615`, pushed).

Clears the one recorded follow-up left by the diatonicvue JS→TS parity campaign
(`tasks/todo-js-to-ts-parity.md` close-out, follow-up #1): the nine `.js`
runtimes in `packages/forms`. Scope was withheld from that campaign by the
AD-6 amendment ("do everything in DiatonicVue" + the Core A–E scope amendment);
forms was explicitly deferred, not forgotten.

## Scope (re-measured 2026-12-18, HEAD `78c17c2ec`)

Nine non-spec `.js` runtimes under `packages/forms/src`:

| # | File | Lines | Nature | `.ts` types-module twin? |
|---|------|-------|--------|--------------------------|
| 1 | `useform/index.js` | 297 | **the real runtime** — `useForm` composable + 4 helpers | yes (73L, type-only) |
| 2 | `form/style/FormStyle.js` | 10 | style runtime (`BaseStyle.extend`) | yes (17L) |
| 3 | `formfield/style/FormFieldStyle.js` | 10 | style runtime | yes (17L) |
| 4 | `src/index.js` | 11 | hand-maintained barrel (`export *` re-exports) | yes (identical 11L) |
| 5 | `resolvers/joi/index.js` | 1 | `export * from '@primeuix/forms/resolvers/joi'` | yes (identical) |
| 6 | `resolvers/yup/index.js` | 1 | ditto | yes (identical) |
| 7 | `resolvers/superstruct/index.js` | 1 | ditto | yes (identical) |
| 8 | `resolvers/valibot/index.js` | 1 | ditto | yes (identical) |
| 9 | `resolvers/zod/index.js` | 1 | ditto | **NO** (excluded from typecheck) |

**Out of scope (unchanged):** `Form.vue` / `FormField.vue` (component runtimes,
stay `.vue`) and their `Form.ts` / `FormField.ts` types modules (stay);
`types.ts` / `types.d.ts`; the generated `.d.ts` files (regenerated, not
authored); `@primeuix/forms` third-party resolvers.

## Current module shape (the interlock that makes this non-trivial)

Every forms module is a **triple**:

- **runtime** — `.js` (useform, styles, resolvers, barrel) or `.vue` (components)
- **types module** — `.ts`, type-only (`import type`, `export interface`,
  `export declare function`), created by the dts-retirement campaign
  (`9c2827869` "retire forms d.ts into .ts types modules"). This is the
  **source of truth** for the public API shape.
- **declaration** — `.d.ts`, a **generated artifact** (AD-2), emitted from the
  types module by `packages/diatonicvue/scripts/generate-dts.mjs --package forms`
  and gated by `pnpm run dts:drift` (zero-diff or fail).

So forms differs from core: core retired its `.d.ts` into runtime `.ts`
modules during dts-retirement; forms **kept** `.d.ts` as generated artifacts.
This campaign keeps that — `.d.ts` stays generated + drift-checked (AD-2).

## Conversion pattern (AD-7 typed-module merge)

Reference end-state: `packages/diatonicvue/src/button/style/ButtonStyle.ts`
(parity batch 7) — runtime merged into the types module, one typed `.ts`:

1. Merge the `.js` runtime body into the sibling `.ts` types module. Types
   (enums/interfaces/`declare`) stay; the runtime becomes real code.
   `export declare function useForm` → `export function useForm`.
2. Delete the `.js`.
3. Regenerate the `.d.ts` (`generate:dts`); commit it (drift gate). The
   generated `.d.ts` gains the runtime's default/function export declaration
   (the AD-3 additive class already flagged for the 123 diatonicvue styles).
4. Update wiring so the runtime entry resolves to `.ts`:
   - `rollup.config.mjs`: `addUseForm()` + `addLibrary()` hardcode
     `index.js` → `index.ts`; the `@diatonicvue/forms/useform` alias (L60-62) →
     `index.ts`. `addStyle()` / `addResolvers()` / `resolveComponentFile`
     already fall through `.vue > .js > .ts`, so they pick `.ts` once `.js` is
     gone — verify, don't assume.
   - `package.json`: `exports` (`.` / `./*` / style entries) + `main` / `module`
     currently point at `.js` → repoint at the merged `.ts`. **Mirror core's
     fully-converted convention** (`exports` subpaths already point at `.ts`;
     confirm the exact shape for `.` and the style `types`/`default` split).

**AD-7 — zero runtime delta.** Every annotation/assertion is compile-time only.
forms has **no unit tests** (0 spec files), so verification is: build-output
diff (baseline `dist/` captured), `typecheck`, `dts:drift`, `build:packages`,
lint, any-ratchet, plus a showcase preview smoke (showcase imports
`@diatonicvue/forms` from source in its forms docs — exercises `useForm` end to end).

## Constraints honored

- **AD-2** — `.d.ts` stays a generated artifact; regenerate + commit each batch.
- **AD-3** — public-API surface parity; the generated `.d.ts` gaining the
  runtime default/function export is the same additive class flagged for the
  123 diatonicvue styles. Record any deviation on the flag list.
- **AD-7** — zero runtime delta (above).
- **any-ratchet** — `scripts/check-any-ratchet.mjs`: `\bany\b` count over
  `packages/forms/src` (`.ts`+`.d.ts`+`.vue`+`.js`) must stay **≤ 131**
  (monotonic-decrease ceiling; `delta > 0` fails). Re-measured distribution:
  **all nine `.js` runtimes carry 0 `any` tokens**; the 29 live only in
  `useform/index.ts` + `useform/index.d.ts` (interfaces). So the merge is
  ratchet-neutral **iff** the useform runtime body introduces no new `any`
  literal — type it from the existing permissive interfaces
  (`useFormOptions`, `useFormReturn`, `useFormFieldState`, `[key: string]: any`
  fields) + `as` casts, never a fresh `any`. If a batch would push the count up,
  either tighten a field (a deliberate decrease, then lower the baseline) or
  rework the annotation.
- **zod** — `src/resolvers/zod` is `exclude`d from the forms tsconfig (zod-3
  `ParseParams` vs repo zod-4 `^4.6.6`; TS2614 inside a third-party d.mts). The
  generator builds its program from explicit `rootNames` and rejects **only on
  diagnostics in the module files themselves** (`ownDiagnostics` filter,
  generate-dts.mjs L433) — a third-party-file error does not block. So creating
  `zod/index.ts` should generate cleanly; **verify empirically** in its batch.
  Fallback if it does not: defer zod (leave the 1-line `.js`, document) rather
  than add generator-exclusion plumbing for a re-export shim.

## Baselines (re-measured live 2026-12-18, HEAD `78c17c2ec`)

- `pnpm --filter @diatonicvue/forms typecheck` → exit 0 (zod excluded)
- `pnpm eslint packages/forms` → 0 errors / 148 warnings (exit 0)
- `pnpm run dts:drift` → zero diff, 4 packages (exit 0)
- `pnpm run any:ratchet` → forms 131 (at baseline)
- `pnpm --filter @diatonicvue/forms build` → exit 0, **idempotent** (zero tracked
  diff after build; `dist/` untracked). Baseline `dist/` captured for AD-7 diff.

## Batches (ordered: prove the wiring on a known-good reference first, hardest last)

- **Batch 1 — styles** (`FormStyle`, `FormFieldStyle`). Lowest risk; clear
  reference (ButtonStyle); exercises the full loop (merge → delete `.js` →
  regenerate `.d.ts` → rollup `addStyle` → package.json style export → gates).
- **Batch 2 — resolvers** (joi, yup, superstruct, valibot + **zod**). Trivial
  runtimes; exercises `addResolvers` + the zod generator edge case.
- **Batch 3 — useform** (the 297-line runtime). Hardest typing; by now the
  pattern + wiring are proven. Gate hard on any-ratchet + dist diff + showcase
  smoke.
- **Batch 4 — barrel** (`src/index.js`). Exercises `addLibrary` + the package.json
  root entry (`.` / `main` / `module`).
- **Close-out** — full `build:check` + `build:packages` + preview smoke; ledger
  complete; lower the any-ratchet forms baseline if it decreased; record the
  commit hashes.

Each batch: gates green → commit `refactor(forms): …` (or `types(forms):` where
the delta is declaration-only) → ledger backfill. Do NOT touch `stash@{0}`.

## Risks and mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| useform runtime needs new `any` to type cleanly (event handlers, resolver results) | High — breaks ratchet | Type from existing permissive interfaces + `as` casts; ratchet gate per batch; tighten-a-field escape hatch (deliberate decrease) |
| zod `.ts` trips the generator's type-check | Med — breaks dts:drift for all forms | `ownDiagnostics` filter should spare it (verify); fallback: defer zod, document |
| rollup/package.json repointing breaks workspace resolution | Med — showcase/volt build | Mirror core's converted convention; `build:packages` + showcase preview smoke per batch |
| no forms unit tests → silent runtime regression | Med | AD-7 dist-output diff + build green + showcase forms-docs preview smoke (exercises `useForm`) |
| generated `.d.ts` surface drift (AD-3) | Low | dts:drift gate; record the additive default/function-export class on the flag list |

## Public-API flag list (AD-3)

| Module | Surface | Decision |
|--------|---------|----------|
| useform (batch 3) | regenerated `index.d.ts`: `useForm(options: useFormOptions)` → `useForm(options?: useFormOptions)` | AD-3 additive. The runtime default `= {}` was always in the `.js` (L75); the checked-in declaration omitted it — the regenerated declaration is now faithful to the runtime. Batches 1–2: zero d.ts delta (drift gate verified). |