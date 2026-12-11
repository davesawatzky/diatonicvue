import type { UseBaseComponentOptions, UseBaseComponentReturn } from '@primevue/core/usebase'

/**
 * Base prop surface for components extending BaseEditableHolder.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })`).
 */
export declare const baseEditableHolderProps: Record<string, any>

export interface UseBaseEditableHolderOptions extends UseBaseComponentOptions {}

export interface UseBaseEditableHolderReturn extends UseBaseComponentReturn {
  // state
  d_value: any
  // computeds
  $filled: any
  $invalid: any
  $formName: any
  $formControl: any
  $formNovalidate: any
  $formDefaultValue: any
  $formValue: any
  controlled: any
  /** @deprecated use $filled instead */
  filled: any
  // instance property (set by form watchers)
  formField: any
  // methods
  writeValue: (value: any, event?: any) => void
  findNonEmpty: (...values: any[]) => any
}

/**
 * Composition API equivalent of the Options API `BaseEditableHolder.vue`
 * mixin (form integration, `d_value` state, `writeValue`, `$filled`/`$invalid`
 * computeds). Must be called synchronously inside `setup()` after
 * `useBaseComponent()` (or use this composable which calls it internally).
 *
 * Lifecycle order mirrors the Options API `extends` chain:
 * 1. `useBaseComponent()` — beforeCreate PT hooks, immediate watchers
 * 2. This composable's immediate watchers (`$formName`, `$formControl`,
 *    `$formDefaultValue`) fire
 * 3. `_fireCreated()` — the `created()` equivalent (deferred from base)
 *
 * The `deferCreated` option ensures `onCreated` fires after all watchers,
 * matching the Options API order where derived watchers fire before `created()`.
 */
export declare function useBaseEditableHolder(props: Record<string, any>, options?: UseBaseEditableHolderOptions): UseBaseEditableHolderReturn
