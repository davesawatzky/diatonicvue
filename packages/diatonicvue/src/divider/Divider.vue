<script setup lang="ts">
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import DividerStyle from 'diatonicvue/divider/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'Divider',
})

const props = defineProps({
  ...baseComponentProps,
  align: {
    type: String,
    default: null,
  },
  layout: {
    type: String as PropType<'horizontal' | 'vertical'>,
    default: 'horizontal',
  },
  type: {
    type: String,
    default: 'solid',
  },
})

const base = useBaseComponent(props, {
  style: DividerStyle,
})

// Provide $pcDivider and $parentInstance (mirroring BaseDivider's provide topology)
provide('$pcDivider', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const dataP = computed(() => {
  return cn({
    [props.align]: props.align,
    [props.layout]: props.layout,
    [props.type]: props.type,
  })
})
</script>

<template>
  <div :class="base.cx('root')" :style="base.sx('root')" role="separator" :aria-orientation="props.layout" :data-p="dataP" v-bind="base.ptmi('root')">
    <div v-if="$slots.default" :class="base.cx('content')" :data-p="dataP" v-bind="base.ptm('content')">
      <slot />
    </div>
  </div>
</template>
