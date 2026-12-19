<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ButtonGroupStyle from 'diatonicvue/buttongroup/style'
import { provide } from 'vue'

defineOptions({
  name: 'ButtonGroup',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: ButtonGroupStyle,
})

// Provide $pcButtonGroup and $parentInstance (mirroring BaseButtonGroup's provide topology)
provide('$pcButtonGroup', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <span :class="base.cx('root')" role="group" v-bind="base.ptmi('root')">
    <slot />
  </span>
</template>
