<script setup lang="ts">
import type { BadgeProps, BadgeSlots } from './Badge'
import { useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import BadgeStyle from 'diatonicvue/badge/style'
import { computed, provide, useSlots } from 'vue'

defineOptions({
  name: 'Badge',
})

const props = withDefaults(defineProps<BadgeProps>(), {
  value: null,
  severity: null,
  size: null,
})

defineSlots<BadgeSlots>()

const base = useBaseComponent(props, {
  style: BadgeStyle,
})

// Provide $pcBadge and $parentInstance (mirroring BaseBadge's provide topology)
provide('$pcBadge', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// $slots is a template-only convenience — in <script setup> code it is a free
// identifier (ReferenceError); use useSlots()
const slots = useSlots()

const dataP = computed(() => {
  return cn({
    circle: props.value != null && String(props.value).length === 1,
    empty: props.value == null && !slots.default,
    // severity/size are nullable — cn skips falsy values, so guarding the
    // key here is output-identical to the old untyped `[props.severity]`
    ...(props.severity
      ? { [props.severity]: props.severity }
      : {}),
    ...(props.size
      ? { [props.size]: props.size }
      : {}),
  })
})
</script>

<template>
  <span :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')">
    <slot>{{ props.value }}</slot>
  </span>
</template>
