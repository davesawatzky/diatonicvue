<script setup lang="ts">
import { cn } from '@primeuix/utils'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import BadgeStyle from 'primevue/badge/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'Badge',
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: [String, Number],
    default: null,
  },
  severity: {
    type: String,
    default: null,
  },
  size: {
    type: String,
    default: null,
  },
})

const base = useBaseComponent(props, {
  style: BadgeStyle,
})

// Provide $pcBadge and $parentInstance (mirroring BaseBadge's provide topology)
provide('$pcBadge', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const dataP = computed(() => {
  return cn({
    circle: props.value != null && String(props.value).length === 1,
    empty: props.value == null && !$slots.default,
    [props.severity]: props.severity,
    [props.size]: props.size,
  })
})
</script>

<template>
  <span :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')">
    <slot>{{ props.value }}</slot>
  </span>
</template>
