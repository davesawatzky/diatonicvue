<script setup lang="ts">
import type { DynamicFormFieldContext } from './types'
import { computed, inject } from 'vue'

const $fcDynamicFormField = inject<DynamicFormFieldContext | undefined>('$fcDynamicFormField', undefined)

const htmlFor = computed(() => $fcDynamicFormField?.groupId)
</script>

<template>
  <label :for="htmlFor">
    <slot />
  </label>
</template>
