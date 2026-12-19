import type { UseBaseEditableHolderOptions, UseBaseEditableHolderReturn } from '@diatonicvue/core/usebaseeditableholder'
import type { Ref } from 'vue'
import { useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { computed, inject } from 'vue'

/**
 * Base prop surface for components extending BaseInput.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })`).
 */
export const baseInputProps = {
  size: {
    type: String,
    default: null,
  },
  fluid: {
    type: Boolean,
    default: null,
  },
  variant: {
    type: String,
    default: null,
  },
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
export function useBaseInput(props: Record<string, any>, options: UseBaseInputOptions = {}): UseBaseInputReturn {
  const base = useBaseEditableHolder(props, options)

  // Inject $pcFluid (BaseInput injects $pcFluid)
  const $pcFluid = inject<any>('$pcFluid', undefined)

  // Computeds
  const $variant = computed(() => props.variant ?? (base.$diatonicvueConfig.value?.inputStyle || base.$diatonicvueConfig.value?.inputVariant))
  const $fluid = computed(() => props.fluid ?? !!$pcFluid)
  const hasFluid = computed(() => $fluid.value) // @deprecated

  return {
    ...base,
    // computeds
    $variant,
    $fluid,
    hasFluid,
  }
}
