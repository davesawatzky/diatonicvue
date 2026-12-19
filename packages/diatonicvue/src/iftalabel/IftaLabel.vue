<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import IftaLabelStyle from 'diatonicvue/iftalabel/style'
import { provide } from 'vue'

defineOptions({
  name: 'IftaLabel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: IftaLabelStyle,
})

// Provide $pcIftaLabel and $parentInstance (mirroring BaseIftaLabel's provide topology)
provide('$pcIftaLabel', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <span :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </span>
</template>
