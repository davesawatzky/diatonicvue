import type { UseBaseEditableHolderOptions, UseBaseEditableHolderReturn } from '@primevue/core/usebaseeditableholder'

/**
 * Base prop surface for components extending BaseInput.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })`).
 */
export declare const baseInputProps: Record<string, any>

export interface UseBaseInputOptions extends UseBaseEditableHolderOptions {}

export interface UseBaseInputReturn extends UseBaseEditableHolderReturn {
  // computeds
  $variant: any
  $fluid: any
  /** @deprecated use $fluid instead */
  hasFluid: any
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
