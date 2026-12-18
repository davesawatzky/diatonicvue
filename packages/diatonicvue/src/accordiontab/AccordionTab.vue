<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AccordionTabStyle from 'diatonicvue/accordiontab/style'
import { onMounted, provide } from 'vue'

defineOptions({
  name: 'AccordionTab',
  inheritAttrs: false,
})

// The template is a bare <slot /> (deprecated v3 structure); the props are
// kept for API parity and style/PT context. `disabled: Boolean` mirrors the
// Options API shorthand (absent -> false via Vue's boolean casting).
const props = defineProps({
  ...baseComponentProps,
  header: {
    type: null,
    default: undefined,
  },
  headerStyle: {
    type: null,
    default: undefined,
  },
  headerClass: {
    type: null,
    default: undefined,
  },
  headerProps: {
    type: null,
    default: undefined,
  },
  headerActionProps: {
    type: null,
    default: undefined,
  },
  contentStyle: {
    type: null,
    default: undefined,
  },
  contentClass: {
    type: null,
    default: undefined,
  },
  contentProps: {
    type: null,
    default: undefined,
  },
  disabled: Boolean,
})

const base = useBaseComponent(props, {
  style: AccordionTabStyle,
})

// Provide $pcAccordionTab and $parentInstance (mirroring BaseAccordionTab's provide topology)
provide('$pcAccordionTab', base.hostInstance)
provide('$parentInstance', base.hostInstance)

onMounted(() => {
  console.warn('Deprecated since v4. Use the new structure of Accordion instead.')
})
</script>

<template>
  <slot />
</template>
