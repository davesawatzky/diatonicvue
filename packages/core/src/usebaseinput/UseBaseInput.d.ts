import type { UseBaseEditableHolderOptions, UseBaseEditableHolderReturn } from '@diatonicvue/core/usebaseeditableholder'
import type { Ref } from 'vue'

/**
 * Base prop surface for components extending BaseInput.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })`).
 *
 * The declared shape mirrors the runtime object in `UseBaseInput.ts`
 * (prop `type`/`default` per key). vue-tsc's `defineProps` inference reads
 * those fields off the spread type; a lossy placeholder would silently drop
 * every base prop from the inferred props. Keep in sync with the source.
 */
export declare const baseInputProps: {
  size: { type: StringConstructor, default: null }
  fluid: { type: BooleanConstructor, default: null }
  variant: { type: StringConstructor, default: null }
}

export interface UseBaseInputOptions extends UseBaseEditableHolderOptions {}

export interface UseBaseInputReturn extends UseBaseEditableHolderReturn {
  // computeds
  $variant: Ref<string | undefined>
  $fluid: Ref<boolean>
  /** @deprecated use $fluid instead */
  hasFluid: Ref<boolean>
}

/**
 * Composition API equivalent of the Options API `BaseInput.vue` mixin
 * (`$variant`, `$fluid`, `hasFluid` computeds; `$pcFluid` injection).
 * Must be called synchronously inside `setup()` after `useBaseEditableHolder()`
 * (or use this composable which calls it internally).
 *
 * Lifecycle order mirrors the Options API `extends` chain:
 * 1. `useBaseEditableHolder()` — which calls `useBaseComponent()` internally
 * 2. This composable adds computeds (no watchers, so no defer needed)
 * 3. `onCreated` fires after all watchers (handled by `useBaseEditableHolder`)
 */
export declare function useBaseInput(props: Record<string, any>, options?: UseBaseInputOptions): UseBaseInputReturn
