<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@primeuix/utils'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { computed, inject } from 'vue'

defineOptions({
  name: 'MeterGroupLabel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Array as PropType<any[]>,
    default: null,
  },
  labelPosition: {
    type: String,
    default: 'end',
  },
  labelOrientation: {
    type: String,
    default: 'horizontal',
  },
})

// No inject default — mirrors the Options API `inject: ['$pcMeterGroup']`
// (required; warns when absent). dataP reads the HOST's labelOrientation
// (the facade resolves it from props).
const $pcMeterGroup = inject<any>('$pcMeterGroup')

// Mirrors the BaseComponent-inherited `inject: { $parentInstance: { default:
// undefined } }` — the template reads `$parentInstance.percentValue(...)`
// (MeterGroup's facade carries percentValue in `exposed`).
const $parentInstance = inject<any>('$parentInstance', undefined)

const dataP = computed(() => {
  return cn({
    [$pcMeterGroup.labelOrientation]: $pcMeterGroup.labelOrientation,
  })
})

// hostName: 'MeterGroup' — no own style; host-walk resolves MeterGroupStyle
// (labelList/label/labelIcon/labelMarker/labelText classes).
const base = useBaseComponent(props, {
  hostName: 'MeterGroup',
})
</script>

<template>
  <ol :class="base.cx('labelList')" :data-p="dataP" v-bind="base.ptm('labelList')">
    <li v-for="(val, index) in value" :key="`${index}_label`" :class="base.cx('label')" v-bind="base.ptm('label')">
      <slot name="icon" :value="val" :class="base.cx('labelIcon')">
        <i v-if="val.icon" :class="[val.icon, base.cx('labelIcon')]" :style="{ color: val.color }" v-bind="base.ptm('labelIcon')" />
        <span v-else :class="base.cx('labelMarker')" :style="{ backgroundColor: val.color }" v-bind="base.ptm('labelMarker')" />
      </slot>
      <span :class="base.cx('labelText')" v-bind="base.ptm('labelText')">{{ val.label }} ({{ $parentInstance.percentValue(val.value) }})</span>
    </li>
  </ol>
</template>
