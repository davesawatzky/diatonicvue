import type { UseBaseComponentOptions, UseBaseComponentReturn } from '@diatonicvue/core/usebase'

/**
 * Base prop surface for components extending BaseIcon.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })` —
 * the SFC compiler only sets `__name`, while PT resolution reads `type.name`).
 */
export declare const baseIconProps: Record<string, any>

export interface UseBaseIconOptions extends UseBaseComponentOptions {}

export interface UseBaseIconReturn extends UseBaseComponentReturn {
  // methods
  pti: () => Record<string, any>
}

/**
 * Composition API equivalent of the Options API `BaseIcon.vue` base
 * (label/spin props, `$pcIcon`/`$parentInstance` provide topology, `pti()`).
 * Must be called synchronously inside `setup()`. Provides `$pcIcon` +
 * `$parentInstance` itself via the host facade, so icon components only need
 * `const { pti } = useBaseIcon(props)`.
 */
export declare function useBaseIcon(props: Record<string, any>, options?: UseBaseIconOptions): UseBaseIconReturn
