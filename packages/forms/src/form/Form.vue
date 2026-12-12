<script setup lang="ts">
import { omit } from '@primeuix/utils'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import FormStyle from '@primevue/forms/form/style'
import { useForm } from '@primevue/forms/useform'
import { provide, ref } from 'vue'

defineOptions({
  name: 'Form',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseForm.vue props (verbatim — <script setup> has no props inheritance)
  resolver: {
    type: Function,
    default: null,
  },
  initialValues: {
    type: Object,
    default: null,
  },
  validateOnValueUpdate: {
    type: [Boolean, Array],
    default: true,
  },
  validateOnBlur: {
    type: [Boolean, Array],
    default: false,
  },
  validateOnMount: {
    type: [Boolean, Array],
    default: false,
  },
  validateOnSubmit: {
    type: [Boolean, Array],
    default: true,
  },
})

const emit = defineEmits(['submit', 'reset'])

// The original was a hybrid (Options shell extending BaseForm + a full
// setup()): useForm() ran inside setup(), i.e. BEFORE BaseComponent's
// beforeCreate hook, immediate watchers and provides (applyOptions) — the
// call order below keeps that sequence (useForm before useBaseComponent).
const formRef = ref<any>(null)
const $form = useForm(props)

function submit() {
  formRef.value?.requestSubmit()
}

function register(field: any, options: any) {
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
const { defineField, setFieldValue, getFieldState, validate, setValues, reset, valid, states, fields } = omit($form, ['handleSubmit', 'handleReset'])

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
