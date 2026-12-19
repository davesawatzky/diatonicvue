<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import StepperStyle from 'diatonicvue/stepper/style'
import { provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'Stepper',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: [String, Number],
    default: undefined,
  },
  linear: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:value'])

// Mirrors the original's `data() { d_value }`. Rides `state` for the
// `$params.state`/`$data` surface AND `exposed` for the inject channel
// (StepItem/StepPanel read `$pcStepper.d_value` through the facade — the
// facade has no state fallback, see UseBaseComponent.ts hostInstance get
// trap). Same pattern as Tabs (batch 8).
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

function isStepActive(value: string | number | undefined) {
  return d_value.value === value
}

function isStepDisabled() {
  return props.linear
}

// StepperStyle is a pure class map (no instance reads), but the inject-channel
// consumers (Step/StepPanel/StepItem/StepperSeparator) read the members above
// via $pcStepper.
const exposed: Record<string, unknown> = {
  d_value,
  isStepActive,
  isStepDisabled,
  updateValue,
}

const base = useBaseComponent(props, {
  style: StepperStyle,
  exposed,
  state,
})

// Provide $pcStepper/$parentInstance/$pcStepItem (mirroring BaseStepper's
// provide topology — `$pcStepItem: null` is the default for a Step without a
// StepItem ancestor; a StepItem's own provide overrides it).
provide('$pcStepper', base.hostInstance)
provide('$parentInstance', base.hostInstance)
provide('$pcStepItem', null)
</script>

<template>
  <div :class="base.cx('root')" role="tablist" v-bind="base.ptmi('root')">
    <slot v-if="$slots.start" name="start" />
    <slot />
    <slot v-if="$slots.end" name="end" />
  </div>
</template>
