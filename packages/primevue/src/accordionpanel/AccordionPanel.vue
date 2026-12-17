<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import AccordionPanelStyle from 'primevue/accordionpanel/style'
import { computed, inject, mergeProps, provide } from 'vue'

defineOptions({
  name: 'AccordionPanel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseAccordionPanel.vue props (verbatim — <script setup> has no props inheritance)
  value: {
    type: [String, Number],
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  as: {
    type: [String, Object],
    default: 'DIV',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
})

// AccordionPanelStyle's root callback reads `instance.active` through the
// facade, and the panel's consumers ($pcAccordionPanel) read `.active` too;
// the exposed object is filled after the computed (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, {
  style: AccordionPanelStyle,
  exposed: styleExposed,
})

// Provide $pcAccordionPanel and $parentInstance (mirroring BaseAccordionPanel's provide topology)
provide('$pcAccordionPanel', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// No inject default — mirrors the Options API `inject: ['$pcAccordion']` (undefined when absent)
const $pcAccordion = inject<any>('$pcAccordion')

const active = computed(() => $pcAccordion.isItemActive(props.value))

Object.assign(styleExposed, { active })

// Dependency-first order (computeds may not reference later computeds)
const a11yAttrs = computed(() => {
  return {
    'data-pc-name': 'accordionpanel',
    'data-p-disabled': props.disabled,
    'data-p-active': active.value,
  }
})
const ptParams = computed(() => {
  return {
    context: {
      active: active.value,
    },
  }
})
const attrs = computed(() => mergeProps(a11yAttrs.value, base.ptmi('root', ptParams.value)))
</script>

<template>
  <component :is="as" v-if="!asChild" :class="base.cx('root')" v-bind="attrs">
    <slot />
  </component>
  <slot v-else :class="base.cx('root')" :active="active" :a11yAttrs="a11yAttrs" />
</template>
