<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import TagStyle from 'diatonicvue/tag/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'Tag',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // untyped/null-type props mirror BaseTag (`value: null` normalizes to `{}`)
  value: null,
  severity: null,
  rounded: Boolean,
  icon: String,
})

const base = useBaseComponent(props, {
  style: TagStyle,
})

// Provide $pcTag and $parentInstance (mirroring BaseTag's provide topology)
provide('$pcTag', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const dataP = computed(() => {
  return cn({
    rounded: props.rounded,
    [props.severity]: props.severity,
  })
})
</script>

<template>
  <span :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')">
    <component :is="$slots.icon" v-if="$slots.icon" :class="base.cx('icon')" v-bind="base.ptm('icon')" />
    <span v-else-if="icon" :class="[base.cx('icon'), icon]" v-bind="base.ptm('icon')" />
    <slot v-if="value != null || $slots.default">
      <span :class="base.cx('label')" v-bind="base.ptm('label')">{{ value }}</span>
    </slot>
  </span>
</template>
