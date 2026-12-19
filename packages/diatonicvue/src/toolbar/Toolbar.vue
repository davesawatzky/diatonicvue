<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ToolbarStyle from 'diatonicvue/toolbar/style'
import { provide } from 'vue'

defineOptions({
  name: 'Toolbar',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ariaLabelledby: {
    type: String,
    default: null,
  },
})

const base = useBaseComponent(props, {
  style: ToolbarStyle,
})

// Provide $pcToolbar and $parentInstance (mirroring BaseToolbar's provide topology)
provide('$pcToolbar', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" role="toolbar" :aria-labelledby="ariaLabelledby" v-bind="base.ptmi('root')">
    <div :class="base.cx('start')" v-bind="base.ptm('start')">
      <slot name="start" />
    </div>
    <div :class="base.cx('center')" v-bind="base.ptm('center')">
      <slot name="center" />
    </div>
    <div :class="base.cx('end')" v-bind="base.ptm('end')">
      <slot name="end" />
    </div>
  </div>
</template>
