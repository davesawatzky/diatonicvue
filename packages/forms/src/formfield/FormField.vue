<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import FormFieldStyle from '@diatonicvue/forms/formfield/style'
import { computed, inject, provide, watch } from 'vue'

defineOptions({
  name: 'FormField',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseFormField.vue props (verbatim — <script setup> has no props inheritance)
  name: {
    type: String,
    default: undefined,
  },
  resolver: {
    type: Function,
    default: undefined,
  },
  initialValue: {
    type: null,
    default: undefined,
  },
  validateOnValueUpdate: {
    type: Boolean,
    default: undefined,
  },
  validateOnBlur: {
    type: Boolean,
    default: undefined,
  },
  validateOnMount: {
    type: Boolean,
    default: undefined,
  },
  validateOnSubmit: {
    type: Boolean,
    default: undefined,
  },
  as: {
    type: [String, Object],
    default: 'DIV',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
})

// Object-form inject WITH `default: undefined` — exact mirror of the
// original `inject: { $pcForm: { default: undefined } }`: resolves to
// undefined without a provider and never dev-warns.
const $pcForm = inject<any>('$pcForm', undefined)

const formControl = computed(() => ({
  name: props.name,
  resolver: props.resolver,
  initialValue: props.initialValue,
  validateOnValueUpdate: props.validateOnValueUpdate,
  validateOnBlur: props.validateOnBlur,
  validateOnMount: props.validateOnMount,
  validateOnSubmit: props.validateOnSubmit,
}))

// NB `as string`: TS 6.0 raises TS2538 for undefined-containing index keys
// even against `any` targets (probe-verified). Runtime-neutral — the lookup
// fell through to `|| {}` whenever `name` was unset anyway.
const field = computed(() => $pcForm?.fields?.[props.name as string] || {})

const fieldAttrs = computed(() => ({
  ...field.value.props,
  ...field.value.states,
}))

// deferCreated: the original Options API order was BaseComponent's immediate
// watchers (isUnstyled, dt) -> FormField's own `formControl` watcher ->
// created(). The facade runs the base watchers; the derived watcher below is
// registered first, then `_fireCreated()` fires the onCreated hook.
const base = useBaseComponent(props, {
  style: FormFieldStyle,
  deferCreated: true,
  exposed: {
    formControl,
    field,
    fieldAttrs,
  },
})

watch(formControl, (newValue) => {
  $pcForm?.register?.(props.name, newValue)
}, { immediate: true })

base._fireCreated()

// Provide topology mirror — BaseFormField.vue provided `$pcFormField`/`$parentInstance`
provide('$pcFormField', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <component :is="as" v-if="!asChild" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot :props="field.props" v-bind="fieldAttrs" />
  </component>
  <slot v-else :class="base.cx('root')" :props="field.props" v-bind="fieldAttrs" />
</template>
