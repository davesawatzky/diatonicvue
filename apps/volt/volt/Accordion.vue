<script setup lang="ts">
import type { AccordionPassThroughOptions, AccordionProps } from 'diatonicvue/accordion'
import Accordion from 'diatonicvue/accordion'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ AccordionProps {}
defineProps<Props>()

const theme = ref<AccordionPassThroughOptions>({
  root: ``,
})
</script>

<template>
  <Accordion
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </Accordion>
</template>
