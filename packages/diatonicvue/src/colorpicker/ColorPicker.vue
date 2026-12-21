<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import { absolutePosition, addClass, isTouchDevice, relativePosition, removeClass } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import ColorPickerStyle from 'diatonicvue/colorpicker/style'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import { onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'

// Color descriptors shared by the color-math helpers below and the model
// value cluster (`string | { h, s, b } | { r, g, b } | null`, see
// ColorPicker.ts); the original Options API code had no types for these.
interface HSB {
  h: number
  s: number
  b: number
}

interface RGB {
  r: number
  g: number
  b: number
}

defineOptions({
  name: 'ColorPicker',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  // Own props (verbatim — BaseColorPicker's prop surface; `type: null`
  // normalizes to `{}`, SelectButton precedent)
  defaultColor: {
    type: null,
    default: 'ff0000',
  },
  inline: {
    type: Boolean,
    default: false,
  },
  format: {
    type: String,
    default: 'hex',
  },
  tabindex: {
    type: String,
    default: null,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  inputId: {
    type: String,
    default: null,
  },
  panelClass: null,
  overlayClass: null,
})

// Union of ColorPicker's `emits: ['change', 'show', 'hide']` and
// BaseEditableHolder's `['update:modelValue', 'value-change']` — Vue merges
// `emits` across the extends chain (mergeEmitsOrPropsOptions), so the
// effective declaration is the union.
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'show',
  'hide',
])

// The original's instance-level (non-reactive) fields — per-instance closure
// state (Options API instance fields, set by the function refs below).
let hsbValue: HSB | null = null
let localHue: number | null = null
let outsideClickListener: ((event: Event) => void) | null = null
let documentMouseMoveListener: ((event: MouseEvent) => void) | null = null
let documentMouseUpListener: ((event: MouseEvent) => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let hueDragging: boolean | null = null
let colorDragging: boolean | null = null
let selfUpdate: boolean | null = null
let picker: HTMLElement | null = null
let colorSelector: HTMLElement | null = null
let colorHandle: HTMLElement | null = null
let hueView: HTMLElement | null = null
let hueHandle: HTMLElement | null = null

// The only reactive state (original `data()`); top-level ref so the template
// v-if reads it and the listeners toggle it.
const overlayVisible = ref(false)

// Template refs keep their ORIGINAL names — `ref="container"`/`ref="input"`
// set both the setup binding and `$refs.container`/`$refs.input` (the facade's
// dynamic `$refs` getter keeps them visible to PT consumers). The root div is
// both `$refs.container` and the original's `this.$el`.
const container = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)

// Style callbacks read $invalid through the facade; the exposed object is
// filled AFTER the call (the facade reads `options.exposed` lazily,
// unwrapping refs).
const styleExposed: Record<string, unknown> = {}

// `$data`/`$params.state`: the original merged data was { d_value
// (BaseEditableHolder), overlayVisible (ColorPicker) } — and the extends
// merge (mergeDataFn → extend(baseData, childData)) enumerates the base keys
// FIRST: [d_value, overlayVisible]. d_value is declared up front (undefined
// until the composable call fills it — assigning into an existing key keeps
// its position) so the facade's $data/$params.state enumeration order
// matches the original byte-for-byte.
const state = reactive<Record<string, unknown>>({ d_value: undefined, overlayVisible })

const base = useBaseEditableHolder(props, {
  style: ColorPickerStyle,
  exposed: styleExposed,
  state,
})

Object.assign(styleExposed, {
  $invalid: base.$invalid,
})
state.d_value = base.d_value

// Provide $pcColorPicker and $parentInstance (mirroring BaseColorPicker's
// provide topology)
provide('$pcColorPicker', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue } = base

// Mirrors the original's `watch: { modelValue: { immediate: true, ... } }`.
// The immediate run during setup is a no-op for updateUI (the template refs
// are not set yet — every updater is guarded); onMounted re-runs it, exactly
// like the original's mounted() hook.
watch(() => props.modelValue, (newValue) => {
  hsbValue = toHSB(newValue)
  if (selfUpdate)
    selfUpdate = false
  else
    updateUI()
}, { immediate: true })

onMounted(() => {
  updateUI()
})

onBeforeUnmount(() => {
  unbindOutsideClickListener()
  unbindDragListeners()
  unbindResizeListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  if (picker && props.autoZIndex) {
    ZIndex.clear(picker)
  }

  clearRefs()
})

function pickColor(event: MouseEvent | TouchEvent) {
  const rect = colorSelector!.getBoundingClientRect()
  const top = rect.top + (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0)
  const left = rect.left + document.body.scrollLeft
  // The original reads `event.pageX || event.changedTouches[0].pageX`: mouse and
  // touch events both flow through this path, each operand reading the property
  // the other event kind lacks (`||` short-circuits the unused side).
  const mouseEvent = event as MouseEvent
  const touchEvent = event as TouchEvent
  const saturation = Math.floor((100 * Math.max(0, Math.min(150, (mouseEvent.pageX || touchEvent.changedTouches[0].pageX) - left))) / 150)
  const brightness = Math.floor((100 * (150 - Math.max(0, Math.min(150, (mouseEvent.pageY || touchEvent.changedTouches[0].pageY) - top)))) / 150)

  hsbValue = validateHSB({
    h: localHue,
    s: saturation,
    b: brightness,
  })

  selfUpdate = true
  updateColorHandle()
  updateInput()
  updateModel(event)
}

function pickHue(event: MouseEvent | TouchEvent) {
  const top = hueView!.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0)
  // See pickColor: `pageY || changedTouches[0].pageY` spans mouse and touch.
  const mouseEvent = event as MouseEvent
  const touchEvent = event as TouchEvent
  localHue = Math.floor((360 * (150 - Math.max(0, Math.min(150, (mouseEvent.pageY || touchEvent.changedTouches[0].pageY) - top)))) / 150)

  hsbValue = validateHSB({
    h: localHue,
    s: hsbValue!.s,
    b: hsbValue!.b,
  })

  selfUpdate = true
  updateColorSelector()
  updateHue()
  updateModel(event)
  updateInput()
}

function updateModel(event: MouseEvent | TouchEvent) {
  let value = d_value.value

  switch (props.format) {
    case 'hex':
      value = HSBtoHEX(hsbValue!)
      break

    case 'rgb':
      value = HSBtoRGB(hsbValue!)
      break

    case 'hsb':
      value = hsbValue
      break

    default:
      // NoOp
      break
  }

  writeValue(value, event)
  emit('change', { event, value })
}

function updateColorSelector() {
  if (colorSelector) {
    // The original shadowed `this.hsbValue` with a local `const hsbValue`;
    // renamed to avoid the TDZ shadow (script setup has no `this.`).
    const selectorHsb = validateHSB({
      h: hsbValue!.h,
      s: 100,
      b: 100,
    })

    colorSelector.style.backgroundColor = `#${HSBtoHEX(selectorHsb)}`
  }
}

function updateColorHandle() {
  if (colorHandle) {
    colorHandle.style.left = `${Math.floor((150 * hsbValue!.s) / 100)}px`
    colorHandle.style.top = `${Math.floor((150 * (100 - hsbValue!.b)) / 100)}px`
  }
}

function updateHue() {
  if (hueHandle) {
    hueHandle.style.top = `${Math.floor(150 - (150 * hsbValue!.h) / 360)}px`
  }
}

function updateInput() {
  if (input.value) {
    input.value.style.backgroundColor = `#${HSBtoHEX(hsbValue!)}`
  }
}

function updateUI() {
  updateHue()
  updateColorHandle()
  updateInput()
  updateColorSelector()
}

function validateHSB(hsb: { h: number | null, s: number, b: number }): HSB {
  return {
    // `h` may arrive null (localHue before a hue is picked); the original
    // relied on Math.max coercing it to 0 — the cast keeps that at runtime.
    h: Math.min(360, Math.max(0, hsb.h as number)),
    s: Math.min(100, Math.max(0, hsb.s)),
    b: Math.min(100, Math.max(0, hsb.b)),
  }
}

// Dead in the original too — kept for API parity (public method on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function validateRGB(rgb: RGB): RGB {
  return {
    r: Math.min(255, Math.max(0, rgb.r)),
    g: Math.min(255, Math.max(0, rgb.g)),
    b: Math.min(255, Math.max(0, rgb.b)),
  }
}

// Dead in the original too — kept for API parity (public method on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function validateHEX(hex: string) {
  const len = 6 - hex.length

  if (len > 0) {
    const o = []

    for (let i = 0; i < len; i++) {
      o.push('0')
    }

    o.push(hex)
    hex = o.join('')
  }

  return hex
}

function HEXtoRGB(hex: string) {
  const hexValue = parseInt(hex.includes('#')
    ? hex.substring(1)
    : hex, 16)

  return { r: hexValue >> 16, g: (hexValue & 0x00ff00) >> 8, b: hexValue & 0x0000ff }
}

function HEXtoHSB(hex: string) {
  return RGBtoHSB(HEXtoRGB(hex))
}

function RGBtoHSB(rgb: RGB): HSB {
  const hsb = {
    h: 0,
    s: 0,
    b: 0,
  }
  const min = Math.min(rgb.r, rgb.g, rgb.b)
  const max = Math.max(rgb.r, rgb.g, rgb.b)
  const delta = max - min

  hsb.b = max
  hsb.s = max !== 0
    ? (255 * delta) / max
    : 0

  if (hsb.s !== 0) {
    if (rgb.r === max) {
      hsb.h = (rgb.g - rgb.b) / delta
    }
    else if (rgb.g === max) {
      hsb.h = 2 + (rgb.b - rgb.r) / delta
    }
    else {
      hsb.h = 4 + (rgb.r - rgb.g) / delta
    }
  }
  else {
    hsb.h = -1
  }

  hsb.h *= 60

  if (hsb.h < 0) {
    hsb.h += 360
  }

  hsb.s *= 100 / 255
  hsb.b *= 100 / 255

  return hsb
}

function HSBtoRGB(hsb: HSB): RGB {
  let rgb = {
    r: null as number | null,
    g: null as number | null,
    b: null as number | null,
  }
  let h = Math.round(hsb.h)
  const s = Math.round((hsb.s * 255) / 100)
  const v = Math.round((hsb.b * 255) / 100)

  if (s === 0) {
    rgb = {
      r: v,
      g: v,
      b: v,
    }
  }
  else {
    const t1 = v
    const t2 = ((255 - s) * v) / 255
    const t3 = ((t1 - t2) * (h % 60)) / 60

    if (h === 360)
      h = 0

    if (h < 60) {
      rgb.r = t1
      rgb.b = t2
      rgb.g = t2 + t3
    }
    else if (h < 120) {
      rgb.g = t1
      rgb.b = t2
      rgb.r = t1 - t3
    }
    else if (h < 180) {
      rgb.g = t1
      rgb.r = t2
      rgb.b = t2 + t3
    }
    else if (h < 240) {
      rgb.b = t1
      rgb.r = t2
      rgb.g = t1 - t3
    }
    else if (h < 300) {
      rgb.b = t1
      rgb.g = t2
      rgb.r = t2 + t3
    }
    else if (h < 360) {
      rgb.r = t1
      rgb.g = t2
      rgb.b = t1 - t3
    }
    else {
      rgb.r = 0
      rgb.g = 0
      rgb.b = 0
    }
  }

  return {
    r: Math.round(rgb.r!),
    g: Math.round(rgb.g!),
    b: Math.round(rgb.b!),
  }
}

function RGBtoHEX(rgb: RGB): string {
  const hex = [
    rgb.r.toString(16),
    rgb.g.toString(16),
    rgb.b.toString(16),
  ]

  for (const key in hex) {
    if (hex[key].length === 1) {
      hex[key] = `0${hex[key]}`
    }
  }

  return hex.join('')
}

function HSBtoHEX(hsb: HSB): string {
  return RGBtoHEX(HSBtoRGB(hsb))
}

function toHSB(value: string | HSB | RGB | null): HSB {
  let hsb: HSB | undefined

  if (value) {
    switch (props.format) {
      case 'hex':
        hsb = HEXtoHSB(value as string)
        break

      case 'rgb':
        hsb = RGBtoHSB(value as RGB)
        break

      case 'hsb':
        hsb = value as HSB
        break

      default:
        break
    }
  }
  else {
    hsb = HEXtoHSB(props.defaultColor)
  }

  // An unrecognized `format` leaves `hsb` undefined and the reads below throw,
  // exactly as the original did; the `!` marks that invariant, not a coercion.
  if (hsb!.s === 0 || hsb!.b === 0) {
    hsb!.h = localHue as number
  }
  else {
    localHue = hsb!.h
  }

  return hsb!
}

function onOverlayEnter(el: Element) {
  updateUI()
  alignOverlay()
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  if (props.autoZIndex) {
    ZIndex.set('overlay', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.overlay)
  }

  // Issue: #7508
  base.$attrSelector && el.setAttribute(base.$attrSelector, '')

  emit('show')
}

function onOverlayLeave() {
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()
  clearRefs()
  emit('hide')
}

function onOverlayAfterLeave(el: Element) {
  if (props.autoZIndex) {
    ZIndex.clear(el as HTMLElement)
  }
}

function alignOverlay() {
  if (props.appendTo === 'self')
    relativePosition(picker!, input.value!)
  else
    absolutePosition(picker!, input.value!)
}

// NB: the template wires these four handlers as lazy dispatchers
// (...args) => fn(...args) so vi.spyOn(wrapper.vm, fn) intercepts
// DOM-triggered events (ColorPicker.spec) — mirrors the Options API compiled
// output, which reads $options.fn at dispatch time; a direct @click="fn"
// captures the render-time binding instead. BreadcrumbItem precedent.
function onInputClick() {
  if (props.disabled) {
    return
  }

  overlayVisible.value = !overlayVisible.value
}

function onInputKeydown(event: KeyboardEvent) {
  switch (event.code) {
    case 'Space':
      overlayVisible.value = !overlayVisible.value
      event.preventDefault()
      break

    case 'Escape':
    case 'Tab':
      overlayVisible.value = false
      break

    default:
      // NoOp
      break
  }
}

function onInputBlur() {
  base.formField.value.onBlur?.()
}

function onColorMousedown(event: MouseEvent) {
  if (props.disabled) {
    return
  }

  bindDragListeners()
  onColorDragStart(event)
}

function onColorDragStart(event: MouseEvent | TouchEvent) {
  if (props.disabled) {
    return
  }

  colorDragging = true
  pickColor(event)
  // The original's `this.$el` — the root div (same node as $refs.container).
  container.value!.setAttribute('p-colorpicker-dragging', 'true')
  !base.isUnstyled.value && addClass(container.value!, 'p-colorpicker-dragging')
  event.preventDefault()
}

function onDrag(event: MouseEvent | TouchEvent) {
  if (colorDragging) {
    pickColor(event)
    event.preventDefault()
  }

  if (hueDragging) {
    pickHue(event)
    event.preventDefault()
  }
}

function onDragEnd() {
  colorDragging = false
  hueDragging = false
  container.value!.setAttribute('p-colorpicker-dragging', 'false')
  !base.isUnstyled.value && removeClass(container.value!, 'p-colorpicker-dragging')
  unbindDragListeners()
}

function onHueMousedown(event: MouseEvent) {
  if (props.disabled) {
    return
  }

  bindDragListeners()
  onHueDragStart(event)
}

function onHueDragStart(event: MouseEvent | TouchEvent) {
  if (props.disabled) {
    return
  }

  hueDragging = true
  pickHue(event)
  !base.isUnstyled.value && addClass(container.value!, 'p-colorpicker-dragging')
  event.preventDefault()
}

function isInputClicked(event: Event) {
  return input.value && input.value.isSameNode(event.target as Node)
}

function bindDragListeners() {
  bindDocumentMouseMoveListener()
  bindDocumentMouseUpListener()
}

function unbindDragListeners() {
  unbindDocumentMouseMoveListener()
  unbindDocumentMouseUpListener()
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      if (overlayVisible.value && picker && !picker.contains(event.target as Node) && !isInputClicked(event)) {
        overlayVisible.value = false
      }
    }

    document.addEventListener('click', outsideClickListener, true)
  }
}

function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener, true)
    outsideClickListener = null
  }
}

function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(container.value!, () => {
      if (overlayVisible.value) {
        overlayVisible.value = false
      }
    })
  }

  scrollHandler.bindScrollListener()
}

function unbindScrollListener() {
  if (scrollHandler) {
    scrollHandler.unbindScrollListener()
  }
}

function bindResizeListener() {
  if (!resizeListener) {
    resizeListener = () => {
      if (overlayVisible.value && !isTouchDevice()) {
        overlayVisible.value = false
      }
    }

    window.addEventListener('resize', resizeListener)
  }
}

function unbindResizeListener() {
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
}

function bindDocumentMouseMoveListener() {
  if (!documentMouseMoveListener) {
    // The original bound the Options instance (`this.onDrag.bind(this)`);
    // the closure function needs no binding — same stable per-instance ref.
    documentMouseMoveListener = onDrag
    document.addEventListener('mousemove', documentMouseMoveListener)
  }
}

function unbindDocumentMouseMoveListener() {
  if (documentMouseMoveListener) {
    document.removeEventListener('mousemove', documentMouseMoveListener)
    documentMouseMoveListener = null
  }
}

function bindDocumentMouseUpListener() {
  if (!documentMouseUpListener) {
    documentMouseUpListener = onDragEnd
    document.addEventListener('mouseup', documentMouseUpListener)
  }
}

function unbindDocumentMouseUpListener() {
  if (documentMouseUpListener) {
    document.removeEventListener('mouseup', documentMouseUpListener)
    documentMouseUpListener = null
  }
}

function pickerRef(el: Element | ComponentPublicInstance | null) {
  picker = el as HTMLElement | null
}

function colorSelectorRef(el: Element | ComponentPublicInstance | null) {
  colorSelector = el as HTMLElement | null
}

function colorHandleRef(el: Element | ComponentPublicInstance | null) {
  colorHandle = el as HTMLElement | null
}

function hueViewRef(el: Element | ComponentPublicInstance | null) {
  hueView = el as HTMLElement | null
}

function hueHandleRef(el: Element | ComponentPublicInstance | null) {
  hueHandle = el as HTMLElement | null
}

function clearRefs() {
  picker = null
  colorSelector = null
  colorHandle = null
  hueView = null
  hueHandle = null
}

function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: container.value!,
  })
}
</script>

<template>
  <div ref="container" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <input v-if="!inline" :id="inputId" ref="input" type="text" :class="base.cx('preview')" readonly :tabindex="tabindex" :disabled="disabled" v-bind="base.ptm('preview')" @click="() => onInputClick()" @keydown="(...args) => onInputKeydown(...args)" @blur="() => onInputBlur()">
    <Portal :append-to="appendTo" :disabled="inline">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div v-if="inline ? true : overlayVisible" :ref="pickerRef" :class="[base.cx('panel'), panelClass, overlayClass]" v-bind="{ ...base.ptm('panel'), ...base.ptm('overlay') }" @click="(...args) => onOverlayClick(...args)">
          <div :class="base.cx('content')" v-bind="base.ptm('content')">
            <div :ref="colorSelectorRef" :class="base.cx('colorSelector')" v-bind="base.ptm('colorSelector')" @mousedown="onColorMousedown($event)" @touchstart="onColorDragStart($event)" @touchmove="onDrag($event)" @touchend="onDragEnd()">
              <div :class="base.cx('colorBackground')" v-bind="base.ptm('colorBackground')">
                <div :ref="colorHandleRef" :class="base.cx('colorHandle')" v-bind="base.ptm('colorHandle')" />
              </div>
            </div>
            <div :ref="hueViewRef" :class="base.cx('hue')" v-bind="base.ptm('hue')" @mousedown="onHueMousedown($event)" @touchstart="onHueDragStart($event)" @touchmove="onDrag($event)" @touchend="onDragEnd()">
              <div :ref="hueHandleRef" :class="base.cx('hueHandle')" v-bind="base.ptm('hueHandle')" />
            </div>
          </div>
        </div>
      </transition>
    </Portal>
  </div>
</template>
