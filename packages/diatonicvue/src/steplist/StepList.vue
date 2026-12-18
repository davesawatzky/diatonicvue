<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import StepListStyle from 'diatonicvue/steplist/style'
import { provide } from 'vue'

defineOptions({
  name: 'StepList',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: StepListStyle,
})

// Provide $pcStepList and $parentInstance (mirroring BaseStepList's provide topology).
// Step/StepPanel inject $pcStepList and read only its truthiness and `$el`
// (the facade's `$el` resolves to the root element).
provide('$pcStepList', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
