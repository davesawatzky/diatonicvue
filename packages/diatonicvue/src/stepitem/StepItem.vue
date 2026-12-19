<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import StepItemStyle from 'diatonicvue/stepitem/style'
import { computed, inject, provide } from 'vue'

defineOptions({
  name: 'StepItem',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: [String, Number],
    default: undefined,
  },
})

// StepItemStyle's root callback reads `instance.isActive` through the facade;
// the exposed object is filled after the call (mutable styleExposed pattern).
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, {
  style: StepItemStyle,
  exposed: styleExposed,
})

// Provide $pcStepItem and $parentInstance (mirroring BaseStepItem's provide topology).
// Step/StepPanel inject $pcStepItem and read `.value` (facade resolves props)
// and its truthiness.
provide('$pcStepItem', base.hostInstance)
provide('$parentInstance', base.hostInstance)

interface PcStepperShape {
  d_value?: unknown
}

// No inject default — mirrors the Options API `inject: ['$pcStepper']` (undefined when absent)
const $pcStepper = inject<PcStepperShape | undefined>('$pcStepper')

const isActive = computed(() => {
  return $pcStepper?.d_value === props.value
})

Object.assign(styleExposed, { isActive })
</script>

<template>
  <div :class="base.cx('root')" :data-p-active="isActive" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
