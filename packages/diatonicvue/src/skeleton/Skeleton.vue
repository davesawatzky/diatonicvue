<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import SkeletonStyle from 'diatonicvue/skeleton/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'Skeleton',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  shape: {
    type: String,
    default: 'rectangle',
  },
  size: {
    type: String,
    default: null,
  },
  width: {
    type: String,
    default: '100%',
  },
  height: {
    type: String,
    default: '1rem',
  },
  borderRadius: {
    type: String,
    default: null,
  },
  animation: {
    type: String,
    default: 'wave',
  },
})

const base = useBaseComponent(props, {
  style: SkeletonStyle,
})

// Provide $pcSkeleton and $parentInstance (mirroring BaseSkeleton's provide topology)
provide('$pcSkeleton', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const containerStyle = computed(() => {
  if (props.size)
    return { width: props.size, height: props.size, borderRadius: props.borderRadius }
  else return { width: props.width, height: props.height, borderRadius: props.borderRadius }
})

const dataP = computed(() => {
  return cn({
    [props.shape]: props.shape,
  })
})
</script>

<template>
  <div :class="base.cx('root')" :style="[base.sx('root'), containerStyle]" aria-hidden="true" v-bind="base.ptmi('root')" :data-p="dataP" />
</template>
