<script setup lang="ts">
import type { StepPanelsPassThroughOptions, StepPanelsProps } from 'diatonicvue/steppanels'
import StepPanels from 'diatonicvue/steppanels'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ StepPanelsProps {}
defineProps<Props>()

const theme = ref<StepPanelsPassThroughOptions>({
  root: `pt-[0.875rem] pb-[1.125rem] px-2`,
})
</script>

<template>
  <StepPanels
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </StepPanels>
</template>
