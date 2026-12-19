<script setup lang="ts">
import type { StepListPassThroughOptions, StepListProps } from 'diatonicvue/steplist'
import StepList from 'diatonicvue/steplist'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ StepListProps {}
defineProps<Props>()

const theme = ref<StepListPassThroughOptions>({
  root: `relative flex justify-between items-center m-0 p-0 list-none overflow-x-auto`,
})
</script>

<template>
  <StepList
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </StepList>
</template>
