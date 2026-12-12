<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { inject } from 'vue'

defineOptions({
  name: 'StepperSeparator',
})

const props = defineProps({
  ...baseComponentProps,
})

// Original: inject { $pcStepper: { default: null } }. Quirk preserved: no
// `?.` in the template — a standalone StepperSeparator (no Stepper ancestor)
// throws on `$pcStepper.pt` identically on both sides. `$pcStepper.pt` reads
// the Stepper's `pt` PROP (facade get-trap falls back to props; Options
// instance exposes it as a prop too). No `inheritAttrs: false` — the
// original BaseComponent inherits attrs (fallthrough lands on the span,
// same as DockSub).
const $pcStepper = inject<any>('$pcStepper', null)

// hostName: 'Stepper' — no own style; host-walk resolves StepperStyle
// (separator: 'p-stepper-separator').
const base = useBaseComponent(props, {
  hostName: 'Stepper',
})
</script>

<template>
  <span :class="base.cx('separator')" v-bind="base.ptmo($pcStepper.pt, 'separator')" />
</template>
