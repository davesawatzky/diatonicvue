<script setup lang="ts">
import type { ZodTypeAny } from 'zod'
import type { DynamicFormContext } from './types'
import { zodResolver } from '@diatonicvue/forms/resolvers/zod'
import { isNotEmpty } from 'diatonicuix/utils'
import { z } from 'zod'
import DynamicFormControl from './DynamicFormControl.vue'
import DynamicFormField from './DynamicFormField.vue'
import DynamicFormLabel from './DynamicFormLabel.vue'
import DynamicFormMessage from './DynamicFormMessage.vue'
import DynamicFormSubmit from './DynamicFormSubmit.vue'

const props = defineProps({
  fields: Object,
})

const emit = defineEmits(['submit'])

const defaultValues = ref<Record<string, unknown>>({})
const schemas = ref<Record<string, ZodTypeAny>>({})

const resolver = computed(() => (isNotEmpty(schemas.value)
  ? zodResolver(z.object(schemas.value))
  : undefined))
const initialValues = computed(() => defaultValues.value)

function addField(name: string, schema: ZodTypeAny | undefined, defaultValue: unknown) {
  schema && (schemas.value[name] = schema)
  defaultValues.value[name] = defaultValue
}

provide<DynamicFormContext>('$fcDynamicForm', {
  addField,
})
</script>

<template>
  <Form v-slot="$form" :initial-values :resolver class="flex flex-col gap-4 w-full sm:w-56" @submit="$emit('submit', $event)">
    <slot v-bind="$form">
      <template v-for="({ groupId, label, messages, ...rest }, name) in fields" :key="name">
        <DynamicFormField :group-id :name>
          <DynamicFormLabel>{{ label }}</DynamicFormLabel>
          <DynamicFormControl v-bind="rest" />
          <DynamicFormMessage v-for="(message, index) in messages || [{}]" :key="index" v-bind="message" />
        </DynamicFormField>
      </template>
      <DynamicFormSubmit />
    </slot>
  </Form>
</template>
