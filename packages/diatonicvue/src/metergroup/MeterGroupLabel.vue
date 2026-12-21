<script setup lang="ts">
import type { PropType } from 'vue'
import type { MeterItem } from './MeterGroup'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { computed, inject } from 'vue'

defineOptions({
  name: 'MeterGroupLabel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Array as PropType<MeterItem[]>,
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

interface PcMeterGroupShape {
  labelOrientation: string
}

interface ParentInstanceShape {
  percentValue: (meter: number) => string
}

// No inject default — mirrors the Options API `inject: ['$pcMeterGroup']`
// (required; warns when absent). dataP reads the HOST's labelOrientation
// (the facade resolves it from props).
// `as` assertions: MeterGroup is the sole provider of both keys (the label is
// only rendered by it) — absent-ancestor use throws on the first member read
// identically on both sides.
const $pcMeterGroup = inject<PcMeterGroupShape | undefined>('$pcMeterGroup') as PcMeterGroupShape

// Mirrors the BaseComponent-inherited `inject: { $parentInstance: { default:
// undefined } }` — the template reads `$parentInstance.percentValue(...)`
// (MeterGroup's facade carries percentValue in `exposed`).
const $parentInstance = inject<ParentInstanceShape | undefined>('$parentInstance', undefined) as ParentInstanceShape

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
