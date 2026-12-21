<script setup lang="ts">
import type { useFormFieldOptions, useFormFieldProps, useFormOptions, useFormReturn } from '@diatonicvue/forms/useform'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import FormStyle from '@diatonicvue/forms/form/style'
import { useForm } from '@diatonicvue/forms/useform'
import { omit } from 'diatonicuix/utils'
import { provide, ref } from 'vue'

defineOptions({
  name: 'Form',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseForm.vue props (verbatim — <script setup> has no props inheritance)
  resolver: {
    // PropType mirror of the published FormProps.resolver — bare `Function`
    // isn't assignable to useFormOptions' resolver signature.
    type: Function as PropType<NonNullable<useFormOptions['resolver']>>,
    default: null,
  },
  initialValues: {
    type: Object,
    default: null,
  },
  // PropType mirrors — bare [Boolean, Array] infers `boolean | unknown[]`,
  // but useFormOptions (and the published FormProps) take `boolean | string[]`.
  validateOnValueUpdate: {
    type: [Boolean, Array] as PropType<NonNullable<useFormOptions['validateOnValueUpdate']>>,
    default: true,
  },
  validateOnBlur: {
    type: [Boolean, Array] as PropType<NonNullable<useFormOptions['validateOnBlur']>>,
    default: false,
  },
  validateOnMount: {
    type: [Boolean, Array] as PropType<NonNullable<useFormOptions['validateOnMount']>>,
    default: false,
  },
  validateOnSubmit: {
    type: [Boolean, Array] as PropType<NonNullable<useFormOptions['validateOnSubmit']>>,
    default: true,
  },
})

const emit = defineEmits(['submit', 'reset'])

// The runtime default-slot payload is `<slot :register :valid :reset
// v-bind="states" />` — register/valid/reset plus the nested field-state
// tree that groupKeys() builds from the registered field names. Volar's
// inferred slot type drops the v-bind spread (probe-verified), so declare
// the surface explicitly; the dynamic part is any because field names
// (and their nesting depth) are runtime strings. defineSlots is a
// type-only macro — no runtime delta.
defineSlots<{
  default: (props: {
    register: (field: string, options: useFormFieldOptions) => useFormFieldProps | Record<string, unknown>
    valid: boolean
    reset: () => void
    [key: string]: any
  }) => any
}>()

// The original was a hybrid (Options shell extending BaseForm + a full
// setup()): useForm() ran inside setup(), i.e. BEFORE BaseComponent's
// beforeCreate hook, immediate watchers and provides (applyOptions) — the
// call order below keeps that sequence (useForm before useBaseComponent).
const formRef = ref<HTMLFormElement | null>(null)
const $form = useForm(props)

function submit() {
  formRef.value?.requestSubmit()
}

function register(field: string, options: useFormFieldOptions): useFormFieldProps | Record<string, unknown> {
  if (!options?.novalidate) {
    const [, fieldProps] = $form.defineField(field, options)

    return fieldProps
  }

  return {}
}

const onSubmit = $form.handleSubmit((e: any) => {
  emit('submit', e)
})

const onReset = $form.handleReset((e: any) => {
  emit('reset', e)
})

// The $form surface minus handleSubmit/handleReset — the original's setup()
// return spread. Rides `exposed` so template refs and injected `$pcForm`
// consumers (FormField, BaseEditableHolder/UseBaseEditableHolder) see the
// same members; refs are unwrapped on read, matching the original instance.
// omit() takes varargs string keys per diatonicuix/utils' d.ts (`...keys:
// string[]`) and returns `unknown`; the runtime treats an array arg and the
// varargs form identically (verified), so spell the keys out and cast the
// result back to the precise surface.
const { defineField, setFieldValue, getFieldState, validate, setValues, reset, valid, states, fields } = omit($form, 'handleSubmit', 'handleReset') as Omit<useFormReturn, 'handleSubmit' | 'handleReset'>

const base = useBaseComponent(props, {
  style: FormStyle,
  exposed: {
    formRef,
    submit,
    register,
    onSubmit,
    onReset,
    defineField,
    setFieldValue,
    getFieldState,
    validate,
    setValues,
    reset,
    valid,
    states,
    fields,
  },
})

// Provide topology mirror — BaseForm.vue provided `$pcForm`/`$parentInstance`
provide('$pcForm', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <form ref="formRef" :class="base.cx('root')" v-bind="base.ptmi('root')" @submit.prevent="onSubmit" @reset.prevent="onReset">
    <slot :register :valid :reset v-bind="states" />
  </form>
</template>
