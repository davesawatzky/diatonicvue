<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { cn } from 'diatonicuix/utils'
import { getAttribute, getWindowScrollLeft, getWindowScrollTop, isRTL } from 'diatonicuix/utils/dom'
import SliderStyle from 'diatonicvue/slider/style'
import { computed, onBeforeUnmount, provide, ref } from 'vue'

defineOptions({
  name: 'Slider',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  min: {
    type: Number,
    default: 0,
  },
  max: {
    type: Number,
    default: 100,
  },
  orientation: {
    type: String,
    default: 'horizontal',
  },
  step: {
    type: Number,
    default: null,
  },
  range: {
    type: Boolean,
    default: false,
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

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'slideend',
])

// The original's `vertical` computed was vestigial (never read by the
// template or methods) — dropped.

// The original's instance-level (non-reactive) fields — per-instance closure state.
let dragging = false
let handleIndex: number | null | undefined = null
let initX: number | null = null
let initY: number | null = null
let barWidth: number | null = null
let barHeight: number | null = null
let dragListener: ((event: MouseEvent | TouchEvent) => void) | null = null
let dragEndListener: ((event: MouseEvent | TouchEvent) => void) | null = null

// Template ref for the root element (the original's `this.$el`).
const rootEl = ref<HTMLElement | null>(null)

// Style callbacks read $invalid through the facade; the exposed object is
// filled AFTER the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: SliderStyle,
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  $invalid: base.$invalid,
})

// Provide $pcSlider and $parentInstance (mirroring BaseSlider's provide topology)
provide('$pcSlider', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue } = base

const value = computed(() => {
  if (props.range) {
    return [d_value.value?.[0] ?? props.min, d_value.value?.[1] ?? props.max]
  }

  return d_value.value ?? props.min
})

const horizontal = computed(() => props.orientation === 'horizontal')

const handlePosition = computed(() => {
  if (value.value < props.min)
    return 0
  else if (value.value > props.max)
    return 100
  else return ((value.value - props.min) * 100) / (props.max - props.min)
})

const rangeStartPosition = computed(() => {
  if (value.value && value.value[0] !== undefined) {
    if (value.value[0] < props.min)
      return 0
    else return ((value.value[0] - props.min) * 100) / (props.max - props.min)
  }
  else {
    return 0
  }
})

const rangeEndPosition = computed(() => {
  if (value.value && value.value.length === 2 && value.value[1] !== undefined) {
    if (value.value[1] > props.max)
      return 100
    else return ((value.value[1] - props.min) * 100) / (props.max - props.min)
  }
  else {
    return 100
  }
})

const dataP = computed(() => {
  return cn({
    [props.orientation]: props.orientation,
  })
})

onBeforeUnmount(() => {
  unbindDragListeners()
})

function updateDomData() {
  const rect = rootEl.value!.getBoundingClientRect()

  initX = rect.left + getWindowScrollLeft()
  initY = rect.top + getWindowScrollTop()
  barWidth = rootEl.value!.offsetWidth
  barHeight = rootEl.value!.offsetHeight
}

function setValue(event: MouseEvent | TouchEvent) {
  let handleValue
  const pageX = (event as TouchEvent).touches ? (event as TouchEvent).touches[0].pageX : (event as MouseEvent).pageX
  const pageY = (event as TouchEvent).touches ? (event as TouchEvent).touches[0].pageY : (event as MouseEvent).pageY

  if (props.orientation === 'horizontal') {
    // @todo: Check this
    if (isRTL(rootEl.value!)) {
      handleValue = ((initX! + barWidth! - pageX) * 100) / barWidth!
    }
    else {
      handleValue = ((pageX - initX!) * 100) / barWidth!
    }
  }
  else {
    handleValue = ((initY! + barHeight! - pageY) * 100) / barHeight!
  }

  let newValue = (props.max - props.min) * (handleValue / 100) + props.min

  if (props.step) {
    const oldValue = props.range ? value.value[handleIndex!] : value.value
    const diff = newValue - oldValue

    if (diff < 0)
      newValue = oldValue + Math.ceil(newValue / props.step - oldValue / props.step) * props.step
    else if (diff > 0)
      newValue = oldValue + Math.floor(newValue / props.step - oldValue / props.step) * props.step
  }
  else {
    newValue = Math.floor(newValue)
  }

  updateModel(event, newValue)
}

// The original's `value` parameter is renamed `nextValue` — a parameter named
// `value` would shadow the top-level `value` computed.
function updateModel(event: MouseEvent | TouchEvent | KeyboardEvent, nextValue: number) {
  let newValue = Math.round(nextValue * 100) / 100
  let modelValue

  if (props.range) {
    modelValue = value.value
      ? [...value.value]
      : []

    if (handleIndex === 0) {
      if (newValue < props.min)
        newValue = props.min
      else if (newValue >= props.max)
        newValue = props.max

      modelValue[0] = newValue
    }
    else {
      if (newValue > props.max)
        newValue = props.max
      else if (newValue <= props.min)
        newValue = props.min

      modelValue[1] = newValue
    }
  }
  else {
    if (newValue < props.min)
      newValue = props.min
    else if (newValue > props.max)
      newValue = props.max

    modelValue = newValue
  }

  writeValue(modelValue, event)
  emit('change', modelValue)
}

function onDragStart(event: MouseEvent | TouchEvent, index?: number) {
  if (props.disabled) {
    return
  }

  rootEl.value!.setAttribute('data-p-sliding', 'true')
  dragging = true
  updateDomData()

  if (props.range && value.value[0] === props.max) {
    handleIndex = 0
  }
  else {
    handleIndex = index
  }

  (event.currentTarget as HTMLElement).focus()
}

function onDrag(event: MouseEvent | TouchEvent) {
  if (dragging) {
    setValue(event)
  }
}

function onDragEnd(event: MouseEvent | TouchEvent) {
  if (dragging) {
    dragging = false
    rootEl.value!.setAttribute('data-p-sliding', 'false')
    emit('slideend', { originalEvent: event, value: value.value })
  }
}

function onBarClick(event: MouseEvent) {
  if (props.disabled) {
    return
  }

  if (getAttribute(event.target as Element, 'data-pc-section') !== 'handle') {
    updateDomData()
    setValue(event)
  }
}

function onMouseDown(event: MouseEvent, index?: number) {
  bindDragListeners()
  onDragStart(event, index)
}

function onKeyDown(event: KeyboardEvent, index?: number) {
  handleIndex = index

  switch (event.code) {
    case 'ArrowDown':
    case 'ArrowLeft':
      decrementValue(event, index)
      event.preventDefault()
      break

    case 'ArrowUp':
    case 'ArrowRight':
      incrementValue(event, index)
      event.preventDefault()
      break

    case 'PageDown':
      decrementValue(event, index, true)
      event.preventDefault()
      break

    case 'PageUp':
      incrementValue(event, index, true)
      event.preventDefault()
      break

    case 'Home':
      updateModel(event, props.min)
      event.preventDefault()
      break

    case 'End':
      updateModel(event, props.max)
      event.preventDefault()
      break

    default:
      break
  }
}

function onBlur(event: FocusEvent) {
  base.formField.value.onBlur?.(event)
}

function decrementValue(event: KeyboardEvent, index: number | undefined, pageKey = false) {
  let newValue

  if (props.range) {
    if (props.step)
      newValue = value.value[index!] - props.step
    else newValue = value.value[index!] - 1
  }
  else {
    if (props.step)
      newValue = value.value - props.step
    else if (!props.step && pageKey)
      newValue = value.value - 10
    else newValue = value.value - 1
  }

  updateModel(event, newValue)
  event.preventDefault()
}

function incrementValue(event: KeyboardEvent, index: number | undefined, pageKey = false) {
  let newValue

  if (props.range) {
    if (props.step)
      newValue = value.value[index!] + props.step
    else newValue = value.value[index!] + 1
  }
  else {
    if (props.step)
      newValue = value.value + props.step
    else if (!props.step && pageKey)
      newValue = value.value + 10
    else newValue = value.value + 1
  }

  updateModel(event, newValue)
  event.preventDefault()
}

function bindDragListeners() {
  if (!dragListener) {
    // No `.bind(this)` needed — script-setup functions close over their state.
    dragListener = onDrag
    document.addEventListener('mousemove', dragListener)
  }

  if (!dragEndListener) {
    dragEndListener = onDragEnd
    document.addEventListener('mouseup', dragEndListener)
  }
}

function unbindDragListeners() {
  if (dragListener) {
    document.removeEventListener('mousemove', dragListener)
    dragListener = null
  }

  if (dragEndListener) {
    document.removeEventListener('mouseup', dragEndListener)
    dragEndListener = null
  }
}

function rangeStyle() {
  if (props.range) {
    const rangeSliderWidth = rangeEndPosition.value > rangeStartPosition.value
      ? rangeEndPosition.value - rangeStartPosition.value
      : rangeStartPosition.value - rangeEndPosition.value
    const rangeSliderPosition = rangeEndPosition.value > rangeStartPosition.value
      ? rangeStartPosition.value
      : rangeEndPosition.value

    if (horizontal.value) {
      return { 'inset-inline-start': `${rangeSliderPosition}%`, 'width': `${rangeSliderWidth}%` }
    }
    else {
      return { bottom: `${rangeSliderPosition}%`, height: `${rangeSliderWidth}%` }
    }
  }
  else {
    if (horizontal.value) {
      return { width: `${handlePosition.value}%` }
    }
    else {
      return { height: `${handlePosition.value}%` }
    }
  }
}

function handleStyle() {
  if (horizontal.value) {
    return { 'inset-inline-start': `${handlePosition.value}%` }
  }
  else {
    return { bottom: `${handlePosition.value}%` }
  }
}

function rangeStartHandleStyle() {
  if (horizontal.value) {
    return { 'inset-inline-start': `${rangeStartPosition.value}%` }
  }
  else {
    return { bottom: `${rangeStartPosition.value}%` }
  }
}

function rangeEndHandleStyle() {
  if (horizontal.value) {
    return { 'inset-inline-start': `${rangeEndPosition.value}%` }
  }
  else {
    return { bottom: `${rangeEndPosition.value}%` }
  }
}
</script>

<template>
  <div ref="rootEl" :class="base.cx('root')" v-bind="base.ptmi('root')" :data-p-sliding="false" :data-p="dataP" @click="onBarClick">
    <span :class="base.cx('range')" :style="[base.sx('range'), rangeStyle()]" v-bind="base.ptm('range')" :data-p="dataP" />
    <span
      v-if="!range"
      :class="base.cx('handle')"
      :style="[base.sx('handle'), handleStyle()]"
      :tabindex="tabindex"
      role="slider"
      :aria-valuemin="min"
      :aria-valuenow="d_value"
      :aria-valuemax="max"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :aria-orientation="orientation"
      v-bind="base.ptm('handle')"
      :data-p="dataP"
      @touchstart.passive="onDragStart($event)"
      @touchmove.passive="onDrag($event)"
      @touchend="onDragEnd($event)"
      @mousedown="onMouseDown($event)"
      @keydown="onKeyDown($event)"
      @blur="onBlur($event)"
    />
    <span
      v-if="range"
      :class="base.cx('handle')"
      :style="[base.sx('handle'), rangeStartHandleStyle()]"
      :tabindex="tabindex"
      role="slider"
      :aria-valuemin="min"
      :aria-valuenow="d_value ? d_value[0] : null"
      :aria-valuemax="max"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :aria-orientation="orientation"
      v-bind="base.ptm('startHandler')"
      :data-p="dataP"
      @touchstart.passive="onDragStart($event, 0)"
      @touchmove.passive="onDrag($event)"
      @touchend="onDragEnd($event)"
      @mousedown="onMouseDown($event, 0)"
      @keydown="onKeyDown($event, 0)"
      @blur="onBlur($event)"
    />
    <span
      v-if="range"
      :class="base.cx('handle')"
      :style="[base.sx('handle'), rangeEndHandleStyle()]"
      :tabindex="tabindex"
      role="slider"
      :aria-valuemin="min"
      :aria-valuenow="d_value ? d_value[1] : null"
      :aria-valuemax="max"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :aria-orientation="orientation"
      v-bind="base.ptm('endHandler')"
      :data-p="dataP"
      @touchstart.passive="onDragStart($event, 1)"
      @touchmove.passive="onDrag($event)"
      @touchend="onDragEnd($event)"
      @mousedown="onMouseDown($event, 1)"
      @keydown="onKeyDown($event, 1)"
      @blur="onBlur($event)"
    />
  </div>
</template>
