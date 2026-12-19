<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import Badge from 'diatonicvue/badge'
import OverlayBadgeStyle from 'diatonicvue/overlaybadge/style'
import { provide } from 'vue'

defineOptions({
  name: 'OverlayBadge',
  inheritAttrs: false,
})

// BaseOverlayBadge extended the (since-converted) Options API-era Badge chain;
// the props surface is Badge's: value/severity/size + the base props.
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
  style: OverlayBadgeStyle,
})

// Provide $pcOverlayBadge and $parentInstance (mirroring BaseOverlayBadge's provide topology)
provide('$pcOverlayBadge', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
    <Badge v-bind="props" :pt="base.ptm('pcBadge')" />
  </div>
</template>
