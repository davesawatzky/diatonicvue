<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { inject } from 'vue'

defineOptions({
  name: 'StepperSeparator',
})

const props = defineProps({
  ...baseComponentProps,
})

interface PcStepperShape {
  pt?: Record<string, unknown>
}

// Original: inject { $pcStepper: { default: null } }. Quirk preserved: no
// `?.` in the template — a standalone StepperSeparator (no Stepper ancestor)
// throws on `$pcStepper.pt` identically on both sides. `$pcStepper.pt` reads
// the Stepper's `pt` PROP (facade get-trap falls back to props; Options
// instance exposes it as a prop too). No `inheritAttrs: false` — the
// original BaseComponent inherits attrs (fallthrough lands on the span,
// same as DockSub).
// `as` assertion: the null default is unreachable in the rendered tree (a
// StepperSeparator is only rendered inside a Stepper); standalone use throws
// on `.pt` identically on both sides.
const $pcStepper = inject<PcStepperShape | null>('$pcStepper', null) as PcStepperShape

// hostName: 'Stepper' — no own style; host-walk resolves StepperStyle
// (separator: 'p-stepper-separator').
const base = useBaseComponent(props, {
  hostName: 'Stepper',
})
</script>

<template>
  <span :class="base.cx('separator')" v-bind="base.ptmo($pcStepper.pt, 'separator')" />
</template>
