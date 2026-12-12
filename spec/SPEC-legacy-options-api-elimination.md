# Spec: Legacy Options API Elimination — V1

Status: proposed

## Objective

Finish the modernization so **zero Options API components remain in `packages/`**. The
`extends: BaseComponent` inheritance topology is rewritten as TypeScript composables — a
pattern that already exists and is proven: `UseBaseComponent.ts` / `UseBaseEditableHolder.ts` /
`UseBaseInput.ts` in core, consumed by 159 components.

Three workstreams (capability map below):

| Module id | Responsibility | Depends on |
|---|---|---|
| `dead-hosts` | Delete the 115 unreferenced `Base*.vue` hosts (113 primevue + 2 forms) | — |
| `baseicon-composable` | `useBaseIcon` TS composable; migrate 47 icons; `BaseIcon.vue` becomes a thin script-setup component | — |
| `core-bases-retirement` | Retire the 3 core Options bases; rewrite the 2 parity specs as pure-composable tests; fix exports/aliases/barrels | `dead-hosts`, `baseicon-composable` |

Build order: `dead-hosts` → `baseicon-composable` → `core-bases-retirement`.
(Each workstream is independently revertable — user's standing requirement: "if it all
fails, we can simply revert to a previous commit later.")

### Current state (verified facts)

- 119 Options API `.vue` files remain: core 3 (`BaseComponent.vue`, `BaseEditableHolder.vue`,
  `BaseInput.vue`), forms 2 (`BaseForm.vue`, `BaseFormField.vue`), icons 1 (`BaseIcon.vue`),
  primevue 113 (all `Base*.vue` hosts).
- The 113 primevue hosts + 2 forms hosts are **dead**: zero runtime references anywhere in
  `packages/*/src`, showcase, or volt (verified repo-wide — only comments mention them).
  They are not in any `package.json` exports map, and rollup's `addFile()` entry discovery
  (basename must match folder name) never bundles them.
- `BaseIcon.vue` is **live**: all 47 icons use `defineOptions({ name, extends: BaseIcon })`
  and call its `pti()` method in templates.
- The 3 core bases are **live only for**: (a) the 2 parity specs
  (`packages/primevue/src/usebase/UseBaseComponent.spec.js`,
  `packages/primevue/src/usebaseeditableholder/UseBaseEditableHolder.spec.js`) which mount
  `LegacyComp { extends: BaseComponent }` side-by-side with the composables; (b) the hosts
  above (being deleted/migrated); (c) public `@primevue/core/*` exports.
- The composables have **zero runtime dependency** on the `.vue` bases (comment references
  only).
- `Editor.vue` / `Toast.vue` plain `<script>` blocks are module-scope helpers (Quill
  resolution, shared counter), not Options API components — out of scope.

## M1 — dead-hosts

Delete, without replacement:

- `packages/primevue/src/*/Base*.vue` — 113 files (full list in the exploration record;
  every primevue host folder keeps its real `X.vue`, `X.d.ts`, `X.spec.js`, `package.json`,
  `style/`).
- `packages/forms/src/form/BaseForm.vue`, `packages/forms/src/formfield/BaseFormField.vue`.

Not touched: the 3 core bases, `BaseIcon.vue`, converted components, comments in converted
components (they document mirrored provide topology — historical value, zero runtime effect).

**Acceptance:** `git grep` finds zero runtime imports of any deleted host; `pnpm build` exit
0; suite unchanged (3F baseline); no exports-map or rollup changes needed (hosts were never
exported or bundled).

## M2 — baseicon-composable

1. **New composable** `packages/icons/src/usebaseicon/UseBaseIcon.ts`:
   - exports `useBaseIcon(props, options?)` + `baseIconProps`
     (`baseComponentProps` + `label: String` + `spin: Boolean`), mirroring the established
     `usebase`/`usebaseinput` shape.
   - internally calls `useBaseComponent` (chain precedent: `UseBaseEditableHolder` →
     `UseBaseComponent`), passing `style: BaseIconStyle`.
   - provides `$pcIcon` + `$parentInstance` via `base.hostInstance` (mirrors the old
     Options `provide()` topology).
   - exposes `pti()` with **byte-identical output** to the current implementation:
     `class: ['p-icon', { 'p-icon-spin': spin }]` only when `!isUnstyled`,
     `role: 'img'` + `aria-label: label` when label non-empty, else `aria-hidden: true`.
2. **Rollup entry**: `usebaseicon/UseBaseIcon.ts` basename matches its folder, so the
   icons `addFile()` discovery picks it up; add `./usebaseicon` to
   `packages/icons/package.json` exports (pointing at the `.ts` source, like core's
   `./usebase`). `@primevue/core/*` is already a dependency and an EXTERNAL in the icons
   rollup config — no config change expected beyond verification.
3. **`BaseIcon.vue`** → thin `<script setup lang="ts">` component using `useBaseIcon`; the
   public `@primevue/icons/baseicon` export keeps working with identical behavior and DOM.
4. **47 icons migrated**: replace `defineOptions({ name, extends: BaseIcon })` with
   `defineOptions({ name })` + explicit props (spread `baseIconProps`-style props verbatim —
   the established "script setup has no props inheritance" precedent) + `useBaseIcon(props)`;
   templates keep `v-bind="pti()"` unchanged.
5. `BaseIcon.d.ts` public type surface preserved.

**Acceptance:** zero `extends: BaseIcon` in `packages/icons/src`; icons build exit 0; DOM of a
sampled icon byte-identical (SSR smoke); suite unchanged.

## M3 — core-bases-retirement

Two commits, in order:

**M3a — parity spec rewrite** (bases still present; suite stays green):

- Rewrite `UseBaseComponent.spec.js` + `UseBaseEditableHolder.spec.js` as pure-composable
  tests: drop every `LegacyComp { extends: ... }` mount and the side-by-side comparison;
  **preserve coverage** of: `instance.exposed = hostInstance` template-ref channel, PT
  resolution (global ⊕ self ⊕ datasets, mergeSections/mergeProps), lifecycle hook firing,
  `$params`/`$style`/`$id`/`isUnstyled` computeds, style load/unload, provide/inject chain,
  editable-holder value lifecycle (`d_value`, `writeValue`, `$filled`, form registration
  watchers) and input computeds (`$variant`, `$fluid`).
- Expect a test-count shift (legacy mounts removed); recorded alias-removal-style with the
  delta fully explained.

**M3b — delete the bases + surface fixes:**

- Delete `packages/core/src/basecomponent/BaseComponent.vue`,
  `baseeditableholder/BaseEditableHolder.vue`, `baseinput/BaseInput.vue`.
- **Keep** `BaseComponent.d.ts`, `BaseEditableHolder.d.ts`, `BaseInput.d.ts` — types-only,
  referenced by ~250 `.d.ts` files (`import type { ComponentHooks } from
  '@primevue/core/basecomponent'`) and by the core barrel. Public **type** surface unchanged.
- `packages/core/package.json` exports: repoint `./basecomponent` to its `.d.ts` (see Open
  Questions for the alternative); delete `./baseeditableholder` + `./baseinput` entries
  (no runtime value remains; type imports migrate per the Open Question decision).
- `packages/core/src/index.js`: remove the `BaseComponent` / `BaseEditableHolder` /
  `BaseInput` value re-exports (keep `BaseComponentStyle`).
- `packages/core/src/index.d.ts`: unchanged where the `.d.ts` files remain.
- Rollup alias cleanup: remove the now-dangling `@primevue/core/basecomponent` →
  `BaseComponent.vue`, `baseeditableholder` → `.vue`, `baseinput` → `.vue` entries from
  `packages/primevue/rollup.config.mjs` (and icons config if present).
- `basecomponent/style/`, `base/`, `basedirective/` untouched (live, independent).

**Acceptance:** `git grep "extends: BaseComponent\|extends: BaseEditableHolder\|extends:
BaseInput"` in `packages/` returns nothing; suite = 3F baseline (count shift explained);
core `tsc --noEmit` exit 0; build exit 0.

## Commands

```
Build:        pnpm build                          (repo root; exit 0)
Tests:        cd packages/primevue && npx vitest run
Lint:         npx eslint .                        (root; 0 errors baseline)
Core types:   cd packages/core && npx tsc --noEmit
Volt types:   cd apps/volt && npx vue-tsc --noEmit (186-error baseline)
Audit gate:   pnpm audit --prod --audit-level high (exit 0)
Icon DOM smoke: nuxt build + SSR check (established showcase procedure)
```

## Code Style

Composable pattern — the established shape (Button.vue / Select.vue precedent):

```ts
// packages/icons/src/usebaseicon/UseBaseIcon.ts
export function useBaseIcon(props: any, options: UseBaseIconOptions = {}) {
  const base = useBaseComponent(props, { style: BaseIconStyle, ...options })
  // provide $pcIcon + $parentInstance via base.hostInstance
  // pti() with byte-identical output to the Options API version
  return { ...base, pti }
}
```

Conventions: single quotes, no semicolons, 2-space indent (antfu eslint config); TS for all
new files; hand-maintained `.d.ts` mirrors where the established pattern has them.

## Testing Strategy

- Vitest suite in `packages/primevue` is the behavior contract: **3 known failures**
  (OrderList "should change order" + PickList dblclick/move-up) tolerated; everything else
  green at every commit.
- M3a's rewritten specs carry the legacy-parity coverage forward (template-ref channel, PT
  resolution, lifecycle, editable-holder value lifecycle) — no coverage loss, only the
  side-by-side comparison drops.
- M2 verified by: icons rollup build + SSR DOM comparison of sampled icons (byte-identical
  `pti()` output) + suite.
- No new test infrastructure. Tests stay JS.

## Boundaries

- **Always:** suite green (3F baseline) before every commit; gates re-run after every batch;
  every workstream lands in revertable commits; record count shifts + decisions in
  `tasks/plan.md` / `tasks/todo.md`; English-only output.
- **Ask first:** deleting the `./baseeditableholder` / `./baseinput` export entries vs
  repointing (Open Question 1); any change to published `.d.ts` type surfaces; touching
  UMD/artifact regeneration beyond what the build does automatically.
- **Never:** touch the content-cleanup backlog items opportunistically; convert
  `Editor.vue` / `Toast.vue` module-scope `<script>` blocks; touch showcase/volt apps,
  upstream remote, or dependency versions; delete tests without the recorded approval
  already given in M3a; alter rendered DOM / props / emits / PT / theming / provide
  topology of any public component.

## Success Criteria

1. Zero Options API `.vue` files under `packages/*/src` — every remaining file is
   `<script setup>` (plus the 2 module-scope plain blocks in Editor.vue/Toast.vue).
2. Zero `extends:` references to base components anywhere in `packages/`.
3. Suite: only the 3 known failures; count shift from the M3a rewrite recorded and fully
   explained.
4. All gates at baseline: `pnpm build` 0 · eslint 0E · core `tsc` 0 · volt typecheck 186 ·
   audit 0.
5. Public behavior unchanged: DOM, props, emits, exposed methods, PT, theming, provide
   topology — proven by the suite + SSR smoke.
6. Public **type** surface unchanged: all `.d.ts` files still resolve; `ComponentHooks` and
   friends still importable.

## Out of Scope (Deferred)

- Editor.vue / Toast.vue module-scope `<script>` blocks — not Options API components.
- Full llm-artifact regeneration — committed snapshots predate the current generator
  (existing backlog).
- Content-cleanup backlog items (demo-string staleness, brace imbalances, dead code) —
  existing backlog; do not fix opportunistically.
- `@primevue/core/basecomponent` runtime value for external downstream consumers — this
  fork's public surface is what the specs verify; revert path exists.
- Showcase/volt app changes.

## Open Questions

1. **Core exports after M3b:** proposal — keep `./basecomponent` repointed to
   `BaseComponent.d.ts` (preserves the ~250 `import type { ComponentHooks } from
   '@primevue/core/basecomponent'` sites), and for `./baseeditableholder` / `./baseinput`
   either delete the entries or repoint to their `.d.ts` (they also carry
   `BaseEditableHolderProps` / `BaseInputProps` types that converted components' `.d.ts`
   files may import). Decision needed before M3b; default if unanswered: repoint all three
   to their `.d.ts` (most conservative, keeps every type path alive).
2. **Test-count shift:** M3a removes legacy mounts, so the suite total will drop below 434.
   Confirm the recorded-explanation approach (alias-removal precedent) is sufficient.