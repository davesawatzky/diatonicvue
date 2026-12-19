<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TabPanelsStyle from 'diatonicvue/tabpanels/style'
import { provide } from 'vue'

defineOptions({
  name: 'TabPanels',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: TabPanelsStyle,
})

// Provide $pcTabPanels and $parentInstance (mirroring BaseTabPanels's provide topology)
provide('$pcTabPanels', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" role="presentation" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
