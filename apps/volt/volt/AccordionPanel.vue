<script setup lang="ts">
import type { AccordionPanelPassThroughOptions, AccordionPanelProps } from 'diatonicvue/accordionpanel'
import AccordionPanel from 'diatonicvue/accordionpanel'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ AccordionPanelProps {}
const props = defineProps<Props>()

const theme = ref<AccordionPanelPassThroughOptions>({
  root: `flex flex-col border-b border-surface-200 dark:border-surface-700`,
})
</script>

<template>
  <AccordionPanel
    :value="props.value"
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </AccordionPanel>
</template>
