<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import SplitterPanelStyle from 'diatonicvue/splitterpanel/style'
import { computed, provide, ref, useSlots } from 'vue'

defineOptions({
  name: 'SplitterPanel',
  inheritAttrs: false,
})

// Props verbatim from BaseSplitterPanel.vue (<script setup> has no props
// inheritance; the `default: null` on a Number prop is an untyped-prop
// mirror, verbatim).
const props = defineProps({
  ...baseComponentProps,
  size: {
    type: Number,
    default: null,
  },
  minSize: {
    type: Number,
    default: null,
  },
})

const slots = useSlots()

// Mirrors the original's `data()`. NB: written as a side effect inside the
// isNested computed (original quirk) and read by a NESTED Splitter through
// the injected `$parentInstance` facade — exposed so the facade read
// resolves in prod inline builds too (empty setupState).
const nestedState = ref<boolean | null>(null)

// Template ref for the original's `ref="container"` (never read by script —
// kept for ref-surface parity).
const container = ref<HTMLElement | null>(null)

const isNested = computed(() => {
  return slots.default!().some((child) => {
    nestedState.value = (child.type as unknown as { name?: string }).name === 'Splitter'
      ? true
      : null

    return nestedState.value
  })
})

// NB: the original's getPTOptions is a COMPUTED returning the params object,
// passed to ptmi unwrapped — mirrored as a computed.
const getPTOptions = computed(() => {
  return {
    context: {
      nested: isNested.value,
    },
  }
})

const base = useBaseComponent(props, {
  style: SplitterPanelStyle,
  exposed: { isNested, nestedState },
})

// Provide $pcSplitterPanel and $parentInstance (mirroring
// BaseSplitterPanel's provide topology)
provide('$pcSplitterPanel', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div ref="container" :class="base.cx('root')" v-bind="base.ptmi('root', getPTOptions)">
    <slot />
  </div>
</template>
