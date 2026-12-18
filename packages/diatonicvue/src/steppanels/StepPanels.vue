<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import StepPanelsStyle from 'diatonicvue/steppanels/style'
import { provide } from 'vue'

defineOptions({
  name: 'StepPanels',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: StepPanelsStyle,
})

// Provide $pcStepPanels and $parentInstance (mirroring BaseStepPanels's provide topology)
provide('$pcStepPanels', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
