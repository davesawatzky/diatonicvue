<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { $dt } from 'diatonicuix/styled'
import KnobStyle from 'diatonicvue/knob/style'
import { computed, provide, ref } from 'vue'

defineOptions({
  name: 'Knob',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  size: {
    type: Number,
    default: 100,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  step: {
    type: Number,
    default: 1,
  },
  min: {
    type: Number,
    default: 0,
  },
  max: {
    type: Number,
    default: 100,
  },
  valueColor: {
    type: String,
    default: () => {
      return $dt('knob.value.background').variable
    },
  },
  rangeColor: {
    type: String,
    default: () => {
      return $dt('knob.range.background').variable
    },
  },
  textColor: {
    type: String,
    default: () => {
      return $dt('knob.text.color').variable
    },
  },
  strokeWidth: {
    type: Number,
    default: 14,
  },
  showValue: {
    type: Boolean,
    default: true,
  },
  valueTemplate: {
    type: [String, Function],
    default: '{value}',
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'value-change', 'change'])

// Set fix value for SSR.
const Math_PI = 3.14159265358979

// Style callbacks read $invalid through the facade; the exposed object is
// filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: KnobStyle,
  exposed: styleExposed,
})

const { d_value, writeValue, $invalid } = base

Object.assign(styleExposed, {
  $invalid,
})

// Provide $pcKnob and $parentInstance (mirroring BaseKnob's provide topology)
provide('$pcKnob', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Mirrors the original's `data()` — all constants (nothing mutates them), so
// plain bindings are behaviorally identical to reactive data.
const radius = 40
const midX = 50
const midY = 50
const minRadians = (4 * Math_PI) / 3
const maxRadians = -Math_PI / 3

// `this.$el` in the original (onTouchMove) — the root element.
const knobEl = ref<HTMLElement | null>(null)

const zeroRadians = computed(() => {
  if (props.min > 0 && props.max > 0)
    return mapRange(props.min, props.min, props.max, minRadians, maxRadians)
  else
    return mapRange(0, props.min, props.max, minRadians, maxRadians)
})

const valueRadians = computed(() => {
  return mapRange(d_value.value, props.min, props.max, minRadians, maxRadians)
})

const minX = computed(() => {
  return midX + Math.cos(minRadians) * radius
})

const minY = computed(() => {
  return midY - Math.sin(minRadians) * radius
})

const maxX = computed(() => {
  return midX + Math.cos(maxRadians) * radius
})

const maxY = computed(() => {
  return midY - Math.sin(maxRadians) * radius
})

const zeroX = computed(() => {
  return midX + Math.cos(zeroRadians.value) * radius
})

const zeroY = computed(() => {
  return midY - Math.sin(zeroRadians.value) * radius
})

const valueX = computed(() => {
  return midX + Math.cos(valueRadians.value) * radius
})

const valueY = computed(() => {
  return midY - Math.sin(valueRadians.value) * radius
})

const largeArc = computed(() => {
  return Math.abs(zeroRadians.value - valueRadians.value) < Math_PI
    ? 0
    : 1
})

const sweep = computed(() => {
  return valueRadians.value > zeroRadians.value
    ? 0
    : 1
})

const rangePath = computed(() => {
  return `M ${minX.value} ${minY.value} A ${radius} ${radius} 0 1 1 ${maxX.value} ${maxY.value}`
})

const valuePath = computed(() => {
  return `M ${zeroX.value} ${zeroY.value} A ${radius} ${radius} 0 ${largeArc.value} ${sweep.value} ${valueX.value} ${valueY.value}`
})

const valueToDisplay = computed(() => {
  if (typeof props.valueTemplate === 'string') {
    return props.valueTemplate.replace(/\{value\}/g, d_value.value)
  }
  else {
    return (props.valueTemplate as (val: number) => string)(d_value.value)
  }
})

function updateValueByOffset(offsetX: number, offsetY: number) {
  const dx = offsetX - props.size / 2
  const dy = props.size / 2 - offsetY
  const angle = Math.atan2(dy, dx)
  const start = -Math_PI / 2 - Math_PI / 6

  updateModel(angle, start)
}

function updateModel(angle: number, start: number) {
  let mappedValue: number

  if (angle > maxRadians)
    mappedValue = mapRange(angle, minRadians, maxRadians, props.min, props.max)
  else if (angle < start)
    mappedValue = mapRange(angle + 2 * Math_PI, minRadians, maxRadians, props.min, props.max)
  else
    return

  const newValue = Math.round((mappedValue - props.min) / props.step) * props.step + props.min

  writeValue(newValue)
  emit('change', newValue)
}

function updateModelValue(newValue: number) {
  if (newValue > props.max)
    writeValue(props.max)
  else if (newValue < props.min)
    writeValue(props.min)
  else
    writeValue(newValue)
}

function mapRange(x: number, inMin: number, inMax: number, outMin: number, outMax: number) {
  return ((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin
}

function onClick(event: MouseEvent) {
  if (!props.disabled && !props.readonly) {
    updateValueByOffset(event.offsetX, event.offsetY)
  }
}

function onBlur(event: Event) {
  base.formField.value.onBlur?.(event)
}

function onMouseDown(event: MouseEvent) {
  if (!props.disabled && !props.readonly) {
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    event.preventDefault()
  }
}

function onMouseUp(event: MouseEvent) {
  if (!props.disabled && !props.readonly) {
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
    event.preventDefault()
  }
}

function onTouchStart(event: TouchEvent) {
  if (!props.disabled && !props.readonly) {
    window.addEventListener('touchmove', onTouchMove)
    window.addEventListener('touchend', onTouchEnd)
    event.preventDefault()
  }
}

function onTouchEnd(event: TouchEvent) {
  if (!props.disabled && !props.readonly) {
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    event.preventDefault()
  }
}

function onMouseMove(event: MouseEvent) {
  if (!props.disabled && !props.readonly) {
    updateValueByOffset(event.offsetX, event.offsetY)
    event.preventDefault()
  }
}

function onTouchMove(event: TouchEvent) {
  if (!props.disabled && !props.readonly && event.touches.length === 1) {
    const rect = knobEl.value!.getBoundingClientRect()
    const touch = event.targetTouches.item(0)!
    const offsetX = touch.clientX - rect.left
    const offsetY = touch.clientY - rect.top

    updateValueByOffset(offsetX, offsetY)
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (!props.disabled && !props.readonly) {
    switch (event.code) {
      case 'ArrowRight':

      case 'ArrowUp': {
        event.preventDefault()
        updateModelValue(d_value.value + props.step)
        break
      }

      case 'ArrowLeft':

      case 'ArrowDown': {
        event.preventDefault()
        updateModelValue(d_value.value - props.step)
        break
      }

      case 'Home': {
        event.preventDefault()
        writeValue(props.min)
        break
      }

      case 'End': {
        event.preventDefault()
        writeValue(props.max)
        break
      }

      case 'PageUp': {
        event.preventDefault()
        updateModelValue(d_value.value + 10)
        break
      }

      case 'PageDown': {
        event.preventDefault()
        updateModelValue(d_value.value - 10)
        break
      }
    }
  }
}
</script>

<template>
  <div ref="knobEl" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <svg
      viewBox="0 0 100 100" role="slider" :width="size" :height="size" :tabindex="readonly || disabled ? -1 : tabindex" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="d_value" :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel" v-bind="base.ptm('svg')" @click="onClick" @blur="onBlur" @keydown="onKeyDown" @mousedown="onMouseDown" @mouseup="onMouseUp" @touchstart="onTouchStart" @touchend="onTouchEnd"
    >
      <path :d="rangePath" :stroke-width="strokeWidth" :stroke="rangeColor" :class="base.cx('range')" v-bind="base.ptm('range')" />
      <path :d="valuePath" :stroke-width="strokeWidth" :stroke="valueColor" :class="base.cx('value')" v-bind="base.ptm('value')" />
      <text v-if="showValue" :x="50" :y="57" text-anchor="middle" :fill="textColor" :class="base.cx('text')" v-bind="base.ptm('text')">{{ valueToDisplay }}</text>
    </svg>
  </div>
</template>
<!-- Derived and forked from https://github.com/kramer99/vue-knob-control -->
