<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { resolveFieldData } from 'diatonicuix/utils/object'
import TimelineStyle from 'diatonicvue/timeline/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'Timeline',
  inheritAttrs: false,
})

// Props verbatim from BaseTimeline.vue: the `mode: String` keys are the
// original's typo (invalid prop option Vue ignores — kept as-is, DatePicker
// precedent) and `value: null`/`dataKey: null` are untyped-prop shorthands;
// the SFC compiler passes the declarations through verbatim either way.
const props = defineProps({
  ...baseComponentProps,
  value: null,
  align: {
    mode: String,
    default: 'left',
  },
  layout: {
    mode: String,
    default: 'vertical',
  },
  dataKey: null,
})

const dataP = computed(() => cn({
  [props.layout]: props.layout,
  [props.align]: props.align,
}))

function getKey(item: unknown, index: number | string) {
  return props.dataKey
    ? resolveFieldData(item, props.dataKey)
    : index
}

const base = useBaseComponent(props, {
  style: TimelineStyle,
})

function getPTOptions(key: string, index: number | string) {
  return base.ptm(key, {
    context: {
      index,
      count: props.value.length,
    },
  })
}

// Provide $pcTimeline and $parentInstance (mirroring BaseTimeline's provide
// topology)
provide('$pcTimeline', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <ol :class="base.cx('root')" v-bind="base.ptmi('root')" :data-p="dataP">
    <li v-for="(item, index) of value" :key="getKey(item, index)" :class="base.cx('event')" v-bind="getPTOptions('event', index)" :data-p="dataP">
      <div :class="base.cx('eventOpposite', { index })" v-bind="getPTOptions('eventOpposite', index)" :data-p="dataP">
        <slot name="opposite" :item="item" :index="index" />
      </div>
      <div :class="base.cx('eventSeparator')" v-bind="getPTOptions('eventSeparator', index)" :data-p="dataP">
        <slot name="marker" :item="item" :index="index">
          <div :class="base.cx('eventMarker')" v-bind="getPTOptions('eventMarker', index)" :data-p="dataP" />
        </slot>
        <slot v-if="index !== value.length - 1" name="connector" :item="item" :index="index">
          <div :class="base.cx('eventConnector')" v-bind="getPTOptions('eventConnector', index)" :data-p="dataP" />
        </slot>
      </div>
      <div :class="base.cx('eventContent')" v-bind="getPTOptions('eventContent', index)" :data-p="dataP">
        <slot name="content" :item="item" :index="index" />
      </div>
    </li>
  </ol>
</template>
