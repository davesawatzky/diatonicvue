<script setup lang="ts">
import type { PropType } from 'vue'
import type { MeterItem } from './MeterGroup'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import MeterGroupStyle from 'diatonicvue/metergroup/style'
import { computed, provide } from 'vue'
import MeterGroupLabel from './MeterGroupLabel.vue'

defineOptions({
  name: 'MeterGroup',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Array as PropType<MeterItem[]>,
    default: null,
  },
  min: {
    type: Number,
    default: 0,
  },
  max: {
    type: Number,
    default: 100,
  },
  orientation: {
    type: String,
    default: 'horizontal',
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

const totalPercent = computed(() => {
  return roundedPercent(props.value.reduce((total, val) => total + val.value, 0))
})

const percentages = computed(() => {
  let sum = 0
  const sumsArray: number[] = []

  props.value.forEach((item) => {
    sum += item.value
    sumsArray.push(sum)
  })

  return sumsArray
})

const dataP = computed(() => {
  return cn({
    [props.orientation]: props.orientation,
  })
})

function percent(meter = 0) {
  const percentOfItem = ((meter - props.min) / (props.max - props.min)) * 100
  return Math.max(0, Math.min(100, percentOfItem))
}

function roundedPercent(meter = 0) {
  return Math.round(percent(meter))
}

function percentValue(meter: number) {
  return `${roundedPercent(meter)}%`
}

function meterCalculatedStyles(val: MeterItem) {
  return {
    backgroundColor: val.color,
    width: props.orientation === 'horizontal' && `${percent(val.value)}%`,
    height: props.orientation === 'vertical' && `${percent(val.value)}%`,
  }
}

// MeterGroupStyle is a pure class map, but MeterGroupLabel (the default
// label-slot fallback) reads `$parentInstance.percentValue` through the
// facade → percentValue rides `exposed`.
const exposed: Record<string, unknown> = {
  percentValue,
}

const base = useBaseComponent(props, {
  style: MeterGroupStyle,
  exposed,
})

// Declared after `base` (no-use-before-define): the template's meter-section
// PT merge. Internal helper — not d.ts-declared, stays off `exposed`.
function getPTOptions(key: string, value: MeterItem, index: number) {
  return base.ptm(key, {
    context: {
      value,
      index,
    },
  })
}

// Provide $pcMeterGroup and $parentInstance (mirroring BaseMeterGroup's
// provide topology)
provide('$pcMeterGroup', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" role="meter" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="totalPercent" :data-p="dataP" v-bind="base.ptmi('root')">
    <slot v-if="labelPosition === 'start'" name="label" :value="value" :totalPercent="totalPercent" :percentages="percentages">
      <MeterGroupLabel :value="value" :label-position="labelPosition" :label-orientation="labelOrientation" :unstyled="unstyled" :pt="pt" />
    </slot>
    <slot name="start" :value="value" :totalPercent="totalPercent" :percentages="percentages" />
    <div :class="base.cx('meters')" :data-p="dataP" v-bind="base.ptm('meters')">
      <template v-for="(val, index) in value" :key="index">
        <slot name="meter" :value="val" :index="index" :class="base.cx('meter')" :orientation="orientation" :size="percentValue(val.value)" :totalPercent="totalPercent">
          <span v-if="roundedPercent(val.value)" :class="base.cx('meter')" :style="meterCalculatedStyles(val)" :data-p="dataP" v-bind="getPTOptions('meter', val, index)" />
        </slot>
      </template>
    </div>
    <slot name="end" :value="value" :totalPercent="totalPercent" :percentages="percentages" />
    <slot v-if="labelPosition === 'end'" name="label" :value="value" :totalPercent="totalPercent" :percentages="percentages">
      <MeterGroupLabel :value="value" :label-position="labelPosition" :label-orientation="labelOrientation" :unstyled="unstyled" :pt="pt" />
    </slot>
  </div>
</template>
