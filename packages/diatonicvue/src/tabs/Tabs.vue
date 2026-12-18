<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TabsStyle from 'diatonicvue/tabs/style'
import { provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'Tabs',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: [String, Number],
    default: undefined,
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  scrollable: {
    type: Boolean,
    default: false,
  },
  showNavigators: {
    type: Boolean,
    default: true,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  selectOnFocus: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:value'])

// Mirrors the original's `data() { d_value }`. Rides `state` for the
// `$params.state`/`$data` surface AND `exposed` for the inject channel
// (TabList/Tab read `$pcTabs.d_value` through the facade — the facade has
// no state fallback, see UseBaseComponent.ts hostInstance get trap).
const d_value = ref<string | number | undefined>(props.value)

const state = reactive({ d_value })

watch(() => props.value, (newValue) => {
  d_value.value = newValue
})

function updateValue(newValue: string | number | undefined) {
  if (d_value.value !== newValue) {
    d_value.value = newValue
    emit('update:value', newValue)
  }
}

// Original quirk preserved: `orientation` is NOT a declared prop (carry-over
// flag) → `this.orientation` was always undefined → isVertical() always false.
function isVertical() {
  return (props as { orientation?: unknown }).orientation === 'vertical'
}

// TabsStyle is a pure class map (no instance reads), but the inject-channel
// consumers (TabList/Tab) read d_value/isVertical/updateValue via $pcTabs.
const exposed: Record<string, unknown> = {
  d_value,
  isVertical,
  updateValue,
}

const base = useBaseComponent(props, {
  style: TabsStyle,
  exposed,
  state,
})

// Provide $pcTabs and $parentInstance (mirroring BaseTabs's provide topology)
provide('$pcTabs', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
