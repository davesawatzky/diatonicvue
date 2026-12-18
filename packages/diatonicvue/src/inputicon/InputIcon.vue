<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import InputIconStyle from 'diatonicvue/inputicon/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'InputIcon',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  class: {
    type: null,
    default: undefined,
  },
})

const base = useBaseComponent(props, {
  style: InputIconStyle,
})

// Provide $pcInputIcon and $parentInstance (mirroring BaseInputIcon's provide topology)
provide('$pcInputIcon', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const containerClass = computed(() => {
  return [
    base.cx('root'),
    props.class,
  ]
})
</script>

<template>
  <span :class="containerClass" v-bind="base.ptmi('root')" aria-hidden="true">
    <slot />
  </span>
</template>
