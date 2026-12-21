<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import ProgressBarStyle from 'diatonicvue/progressbar/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'ProgressBar',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Number,
    default: null,
  },
  mode: {
    type: String,
    default: 'determinate',
  },
  showValue: {
    type: Boolean,
    default: true,
  },
})

// Declared before useBaseComponent: ProgressBarStyle.root reads
// instance.determinate / instance.indeterminate through the host facade
const indeterminate = computed(() => props.mode === 'indeterminate')

const determinate = computed(() => props.mode === 'determinate')

const base = useBaseComponent(props, {
  style: ProgressBarStyle,
  exposed: { determinate, indeterminate },
})

// Provide $pcProgressBar and $parentInstance (mirroring BaseProgressBar's provide topology)
provide('$pcProgressBar', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const progressStyle = computed(() => {
  return {
    width: `${props.value}%`,
    display: 'flex',
  }
})

const dataP = computed(() => {
  return cn({
    determinate: determinate.value,
    indeterminate: indeterminate.value,
  })
})
</script>

<template>
  <div role="progressbar" :class="base.cx('root')" aria-valuemin="0" :aria-valuenow="props.value" aria-valuemax="100" :data-p="dataP" v-bind="base.ptmi('root')">
    <div v-if="determinate" :class="base.cx('value')" :style="progressStyle" :data-p="dataP" v-bind="base.ptm('value')">
      <div v-if="props.value != null && props.value !== 0 && props.showValue" :class="base.cx('label')" :data-p="dataP" v-bind="base.ptm('label')">
        <slot>{{ `${props.value}%` }}</slot>
      </div>
    </div>
    <div v-else-if="indeterminate" :class="base.cx('value')" :data-p="dataP" v-bind="base.ptm('value')" />
  </div>
</template>
