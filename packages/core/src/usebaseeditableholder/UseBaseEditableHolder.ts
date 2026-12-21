import type { UseBaseComponentOptions, UseBaseComponentReturn } from '@diatonicvue/core/usebase'
import type { Ref } from 'vue'
import { useBaseComponent } from '@diatonicvue/core/usebase'
import { isNotEmpty } from 'diatonicuix/utils'
import { computed, inject, ref, shallowRef, watch } from 'vue'

/**
 * Base prop surface for components extending BaseEditableHolder.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })`).
 */
export const baseEditableHolderProps = {
  modelValue: {
    type: null,
    default: undefined,
  },
  defaultValue: {
    type: null,
    default: undefined,
  },
  name: {
    type: String,
    default: undefined,
  },
  invalid: {
    type: Boolean,
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  formControl: {
    type: Object,
    default: undefined,
  },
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
export function useBaseEditableHolder(props: Record<string, any>, options: UseBaseEditableHolderOptions = {}): UseBaseEditableHolderReturn {
  // Call useBaseComponent with deferCreated so we can fire onCreated after our watchers
  const base = useBaseComponent(props, { ...options, deferCreated: true })

  // Inject (BaseEditableHolder injects $pcForm, $pcFormField; $parentInstance already injected in base)
  const $pcForm = inject<any>('$pcForm', undefined)
  const $pcFormField = inject<any>('$pcFormField', undefined)

  // State: d_value (initialized from defaultValue ?? modelValue)
  const d_value = ref(props.defaultValue !== undefined
    ? props.defaultValue
    : props.modelValue)

  // Computeds (in dependency order)
  const $formControl = computed(() => props.formControl || $pcFormField?.formControl)
  const $formNovalidate = computed(() => $formControl.value?.novalidate)
  const $formName = computed(() => !$formNovalidate.value
    ? props.name || $formControl.value?.name
    : undefined)
  const $formDefaultValue = computed(() => findNonEmpty(d_value.value, $pcFormField?.initialValue, $pcForm?.initialValues?.[$formName.value]))
  const $formValue = computed(() => findNonEmpty($pcFormField?.$field?.value, $pcForm?.getFieldState($formName.value)?.value))
  const $filled = computed(() => isNotEmpty(d_value.value))
  const $invalid = computed(() => !$formNovalidate.value && findNonEmpty(props.invalid, $pcFormField?.$field?.invalid, $pcForm?.getFieldState($formName.value)?.invalid))
  const controlled = computed(() => Object.hasOwn(base.$inProps.value, 'modelValue') || (!Object.hasOwn(base.$inProps.value, 'modelValue') && !Object.hasOwn(base.$inProps.value, 'defaultValue')))
  const filled = computed(() => $filled.value) // @deprecated

  // Instance property (set by form watchers; not reactive in Options API, but we use shallowRef for consistency)
  const formField = shallowRef<any>({})

  // Watchers (in same order as Options API)
  watch(() => props.modelValue, (newValue: any) => {
    d_value.value = newValue
  }, { deep: true })
  watch(() => props.defaultValue, (newValue: any) => {
    d_value.value = newValue
  })
  watch($formName, (newValue: any) => {
    formField.value = $pcForm?.register?.(newValue, $formControl.value) || {}
  }, { immediate: true })
  watch($formControl, (newValue: any) => {
    formField.value = $pcForm?.register?.($formName.value, newValue) || {}
  }, { immediate: true })
  watch($formDefaultValue, (newValue: any) => {
    d_value.value !== newValue && (d_value.value = newValue)
  }, { immediate: true })
  watch($formValue, (newValue: any) => {
    if ($pcForm?.getFieldState($formName.value) && newValue !== d_value.value) {
      d_value.value = newValue
    }
  })

  // Methods
  function writeValue(value: any, event?: any) {
    if (controlled.value) {
      d_value.value = value
      base.instance.emit('update:modelValue', value)
    }

    base.instance.emit('value-change', value)

    formField.value.onChange?.({ originalEvent: event, value })
  }

  function findNonEmpty<T>(...values: T[]) {
    return values.find(isNotEmpty)
  }

  // Fire created after all watchers are set up (matching Options API order)
  base._fireCreated()

  return {
    ...base,
    // state
    d_value,
    // computeds
    $filled,
    $invalid,
    $formName,
    $formControl,
    $formNovalidate,
    $formDefaultValue,
    $formValue,
    controlled,
    filled,
    // instance property
    formField,
    // methods
    writeValue,
    findNonEmpty,
  }
}
