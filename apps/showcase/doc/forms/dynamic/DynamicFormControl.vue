<script setup lang="ts">
import type { Component } from 'vue'
import type { DynamicFormContext, DynamicFormFieldContext } from './types'
import * as DiatonicVue from 'diatonicvue'
import { computed, inject } from 'vue'

const props = defineProps({
  as: {
    type: String,
    default: 'InputText',
  },
  schema: null,
  defaultValue: {
    default: '',
  },
})

const $fcDynamicForm = inject<DynamicFormContext | undefined>('$fcDynamicForm', undefined)
const $fcDynamicFormField = inject<DynamicFormFieldContext | undefined>('$fcDynamicFormField', undefined)

const id = computed(() => $fcDynamicFormField?.groupId)
const name = computed(() => $fcDynamicFormField?.name)
const component = computed(() => (DiatonicVue as unknown as Record<string, Component>)[props.as] ?? props.as)

$fcDynamicForm?.addField(name.value!, props.schema, props.defaultValue)
</script>

<template>
  <component :is="component" :id :name class="w-full" />
</template>
