<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import FluidStyle from 'diatonicvue/fluid/style'
import { provide } from 'vue'

defineOptions({
  name: 'Fluid',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: FluidStyle,
})

// Provide $pcFluid and $parentInstance (mirroring BaseFluid's provide topology).
// Consumers (useBaseInput, BaseInput, Button, Password, TreeSelect, DatePicker,
// MultiSelect, SplitButton, AutoComplete) only truthiness-check $pcFluid.
provide('$pcFluid', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
