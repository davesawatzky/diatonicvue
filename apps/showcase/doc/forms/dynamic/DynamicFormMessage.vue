<script setup lang="ts">
import type { DynamicFormFieldContext } from './types'
import { isNotEmpty } from 'diatonicuix/utils'
import { computed, inject } from 'vue'

// Structural subset of the Form host instance read by this component. The
// library does not re-export FormInstance: '@diatonicvue/forms' resolves
// '@diatonicvue/forms/form' to the script-setup-only SFC, so Form.d.ts's type
// surface is unreachable from the app.
interface PcFormState {
  invalid?: boolean
  errors?: Array<{
    message?: string
    params?: { errorType?: string }
    [key: string]: unknown
  }>
}

interface PcFormInstance {
  states?: Record<string, PcFormState>
}

const props = defineProps({
  errorType: {
    type: String,
    default: undefined,
  },
  severity: {
    type: String,
    default: 'error',
  },
  icon: {
    type: String,
    default: 'di di-key',
  },
})

const $pcForm = inject<PcFormInstance | undefined>('$pcForm', undefined) // Inject DiatonicVue Form component
const $fcDynamicFormField = inject<DynamicFormFieldContext | undefined>('$fcDynamicFormField', undefined)

const fieldName = computed(() => $fcDynamicFormField?.name)
const state = computed(() => (fieldName.value ? $pcForm?.states?.[fieldName.value] : undefined))
const errors = computed(() => state.value?.errors)
const invalid = computed(() => state.value?.invalid)
const error = computed(() => errors.value?.find(error => props.errorType === error.params?.errorType || (props.errorType !== undefined && isNotEmpty(error[props.errorType]))))
const message = computed(() => (props.errorType ? error.value?.message : errors.value?.[0]?.message))
const visible = computed(() => invalid.value && (error.value || props.errorType === undefined))
</script>

<template>
  <Message v-if="visible" :severity :icon size="small" variant="simple">
    <slot>{{ message }}</slot>
  </Message>
</template>
