<script setup lang="ts">
import type { StepItemPassThroughOptions, StepItemProps } from 'primevue/stepitem'
import StepItem from 'primevue/stepitem'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ StepItemProps {}
defineProps<Props>()

const theme = ref<StepItemPassThroughOptions>({
  root: `flex flex-col flex-initial p-active:flex-auto last-of-type:*:last:ps-8`,
})
</script>

<template>
  <StepItem
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </StepItem>
</template>
