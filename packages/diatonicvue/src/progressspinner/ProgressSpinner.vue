<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ProgressSpinnerStyle from 'diatonicvue/progressspinner/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'ProgressSpinner',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  strokeWidth: {
    type: String,
    default: '2',
  },
  fill: {
    type: String,
    default: 'none',
  },
  animationDuration: {
    type: String,
    default: '2s',
  },
})

const base = useBaseComponent(props, {
  style: ProgressSpinnerStyle,
})

// Provide $pcProgressSpinner and $parentInstance (mirroring BaseProgressSpinner's provide topology)
provide('$pcProgressSpinner', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const svgStyle = computed(() => {
  return {
    'animation-duration': props.animationDuration,
  }
})
</script>

<template>
  <div :class="base.cx('root')" role="progressbar" v-bind="base.ptmi('root')">
    <svg :class="base.cx('spin')" viewBox="25 25 50 50" :style="svgStyle" v-bind="base.ptm('spin')">
      <circle :class="base.cx('circle')" cx="50" cy="50" r="20" :fill="props.fill" :stroke-width="props.strokeWidth" strokeMiterlimit="10" v-bind="base.ptm('circle')" />
    </svg>
  </div>
</template>
