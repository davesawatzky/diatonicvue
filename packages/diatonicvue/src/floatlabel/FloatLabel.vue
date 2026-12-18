<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import FloatLabelStyle from 'diatonicvue/floatlabel/style'
import { provide } from 'vue'

defineOptions({
  name: 'FloatLabel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  variant: {
    type: String,
    default: 'over',
  },
})

const base = useBaseComponent(props, {
  style: FloatLabelStyle,
})

// Provide $pcFloatLabel and $parentInstance (mirroring BaseFloatLabel's provide topology)
provide('$pcFloatLabel', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <span :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </span>
</template>
