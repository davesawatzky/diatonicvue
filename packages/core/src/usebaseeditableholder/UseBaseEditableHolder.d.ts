import type { UseBaseComponentOptions, UseBaseComponentReturn } from '@diatonicvue/core/usebase'
import type { Ref } from 'vue'

/**
 * Base prop surface for components extending BaseEditableHolder.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })`).
 *
 * The declared shape mirrors the runtime object in `UseBaseEditableHolder.ts`
 * (prop `type`/`default` per key — `type: null` means "any type", per the
 * Vue runtime-props convention). vue-tsc's `defineProps` inference reads
 * those fields off the spread type; a lossy placeholder would silently drop
 * every base prop from the inferred props. Keep in sync with the source.
 */
export declare const baseEditableHolderProps: {
  modelValue: { type: null, default: undefined }
  defaultValue: { type: null, default: undefined }
  name: { type: StringConstructor, default: undefined }
  invalid: { type: BooleanConstructor, default: undefined }
  disabled: { type: BooleanConstructor, default: boolean }
  formControl: { type: ObjectConstructor, default: undefined }
}

export interface UseBaseEditableHolderOptions extends UseBaseComponentOptions {}

export interface UseBaseEditableHolderReturn extends UseBaseComponentReturn {
  // state
  d_value: any
  // computeds
  $filled: Ref<boolean>
  $invalid: any
  $formName: any
  $formControl: any
  $formNovalidate: any
  $formDefaultValue: any
  $formValue: any
  controlled: Ref<boolean>
  /** @deprecated use $filled instead */
  filled: Ref<boolean>
  // instance property (set by form watchers)
  formField: any
  // methods
  writeValue: (value: any, event?: any) => void
  findNonEmpty: <T>(...values: T[]) => T | undefined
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
