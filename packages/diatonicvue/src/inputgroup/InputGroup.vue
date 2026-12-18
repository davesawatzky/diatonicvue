<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import InputGroupStyle from 'diatonicvue/inputgroup/style'
import { provide } from 'vue'

defineOptions({
  name: 'InputGroup',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: InputGroupStyle,
})

// Provide $pcInputGroup and $parentInstance (mirroring BaseInputGroup's provide topology)
provide('$pcInputGroup', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
