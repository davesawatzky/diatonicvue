<script setup lang="ts">
import { cn } from '@primeuix/utils'
import { getHeight, getOuterHeight, getOuterWidth, getWidth, isRTL } from '@primeuix/utils/dom'
import { isArray, isNotEmpty } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { getVNodeProp } from '@primevue/core/utils'
import SplitterStyle from 'primevue/splitter/style'
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, provide, ref, useSlots, watch } from 'vue'

defineOptions({
  name: 'Splitter',
  inheritAttrs: false,
})

// Props verbatim from BaseSplitter.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  layout: {
    type: String,
    default: 'horizontal',
  },
  gutterSize: {
    type: Number,
    default: 4,
  },
  stateKey: {
    type: String,
    default: null,
  },
  stateStorage: {
    type: String,
    default: 'session',
  },
  step: {
    type: Number,
    default: 5,
  },
})

const emit = defineEmits(['resizestart', 'resizeend', 'resize'])

const slots = useSlots()

// The original's root-level custom options — non-reactive instance
// properties; per-instance closure lets mirror them (BlockUI `mask`
// precedent). `panelSizes` is mutated in place by onResize (non-reactive in
// the original too). NB: the original's `dragging: false` option is written
// (onResizeStart/clear) but NEVER read — dropped (ScrollTop `overlay`
// dead-assignment precedent).
let mouseMoveListener: ((event: any) => void) | null = null
let mouseUpListener: ((event: any) => void) | null = null
let touchMoveListener: ((event: any) => void) | null = null
let touchEndListener: ((event: any) => void) | null = null
let size: number | null = null
let gutterElement: any = null
let startPos: number | null = null
let prevPanelElement: any = null
let nextPanelElement: any = null
let nextPanelSize: number | null = null
let prevPanelSize: number | null = null
let panelSizes: any[] | null = null
let prevPanelIndex: number | null = null
let timer: ReturnType<typeof setInterval> | null = null

// NB: verbatim quirk — the original's touchEndListener calls
// `this.resizeEnd(event)`, a method that does NOT exist (the method is
// onResizeEnd) → TypeError at runtime when touchend fires. Mirrored with an
// unassigned local so the failure mode stays identical (a silent "fix" to
// onResizeEnd would change behavior).
const resizeEnd: any = undefined

// Mirrors the original's `data()`.
const prevSize = ref<any>(null)

// Template ref for the original's `this.$refs.gutter` — a v-for ref, so the
// runtime collects the gutter elements into an array (indexed by v-for
// order), exactly as `this.$refs.gutter` was in the Options API.
const gutter = ref<any[]>([])

// The original's methods read `this.$el` — `getCurrentInstance().proxy.$el`
// is the exact same channel as Options API `this.$el` (ScrollTop precedent).
const instance = getCurrentInstance()!

const base = useBaseComponent(props, {
  style: SplitterStyle,
})

const panels = computed(() => {
  const panelsList: any[] = []

  slots.default!().forEach((child) => {
    if (isSplitterPanel(child)) {
      panelsList.push(child)
    }
    else if (child.children instanceof Array) {
      child.children.forEach((nestedChild) => {
        if (isSplitterPanel(nestedChild)) {
          panelsList.push(nestedChild)
        }
      })
    }
  })

  return panelsList
})

const panelSizeConfig = computed(() => {
  // programmatic changes
  return panels.value.map(panel => getPanelSize(panel)).join(',')
})

// NB: declaration order differs from the original (horizontal before
// gutterStyle) — computed order is unobservable (both lazy); moved to keep
// no-use-before-define clean.
const horizontal = computed(() => {
  return props.layout === 'horizontal'
})

const gutterStyle = computed(() => {
  if (horizontal.value)
    return { width: `${props.gutterSize}px` }
  else return { height: `${props.gutterSize}px` }
})

// NB: the original's getPTOptions is a COMPUTED returning the params object
// (`this.$slots`-derived context), passed to ptmi unwrapped — mirrored as a
// computed so the template passes the same object.
const getPTOptions = computed(() => {
  return {
    context: {
      nested: base.hostInstance.$parentInstance?.nestedState,
    },
  }
})

const prevPanelMinSize = computed(() => {
  const _prevPanelMinSize = getVNodeProp(panels.value[prevPanelIndex!], 'minSize')

  if (panels.value[prevPanelIndex!].props && _prevPanelMinSize) {
    return _prevPanelMinSize
  }

  return 0
})

const nextPanelMinSize = computed(() => {
  const _nextPanelMinSize = getVNodeProp(panels.value[prevPanelIndex! + 1], 'minSize')

  if (panels.value[prevPanelIndex! + 1].props && _nextPanelMinSize) {
    return _nextPanelMinSize
  }

  return 0
})

const dataP = computed(() => {
  return cn({
    [props.layout]: props.layout,
    nested: base.hostInstance.$parentInstance?.nestedState != null,
  })
})

watch(panelSizeConfig, () => {
  initializePanels()
})

function isSplitterPanel(child: any) {
  return child.type.name === 'SplitterPanel'
}

function getPanelSize(panel: any) {
  const sizeProp = panel.props && isNotEmpty(panel.props.size)
    ? panel.props.size
    : null

  return sizeProp ?? 100 / panels.value.length
}

function initializePanels() {
  if (panels.value && panels.value.length) {
    let initialized = false

    if (isStateful()) {
      initialized = restoreState()
    }

    if (!initialized) {
      const children = [...(instance.proxy!.$el as HTMLElement).children].filter(child => child.getAttribute('data-pc-name') === 'splitterpanel') as HTMLElement[]
      const _panelSizes: any[] = []

      panels.value.forEach((panel, i) => {
        const panelSize = getPanelSize(panel)

        _panelSizes[i] = panelSize
        children[i].style.flexBasis = `calc(${panelSize}% - ${(panels.value.length - 1) * props.gutterSize}px)`
      })

      panelSizes = _panelSizes
      prevSize.value = parseFloat(_panelSizes[0]).toFixed(4)
    }
  }
}

function onResizeStart(event: any, index: number, isKeyDown?: boolean) {
  gutterElement = event.currentTarget || event.target.parentElement
  size = horizontal.value
    ? getWidth(instance.proxy!.$el as HTMLElement)
    : getHeight(instance.proxy!.$el as HTMLElement)

  if (!isKeyDown) {
    // NB: verbatim state machine — the original also set `this.dragging =
    // true` here (a write-only option, dropped; see the declaration comment).
    startPos = props.layout === 'horizontal'
      ? event.pageX || event.changedTouches[0].pageX
      : event.pageY || event.changedTouches[0].pageY
  }

  prevPanelElement = gutterElement.previousElementSibling
  nextPanelElement = gutterElement.nextElementSibling

  if (isKeyDown) {
    prevPanelSize = horizontal.value
      ? getOuterWidth(prevPanelElement, true)
      : getOuterHeight(prevPanelElement, true)
    nextPanelSize = horizontal.value
      ? getOuterWidth(nextPanelElement, true)
      : getOuterHeight(nextPanelElement, true)
  }
  else {
    prevPanelSize = (100 * (horizontal.value
      ? getOuterWidth(prevPanelElement, true)
      : getOuterHeight(prevPanelElement, true))) / size!
    nextPanelSize = (100 * (horizontal.value
      ? getOuterWidth(nextPanelElement, true)
      : getOuterHeight(nextPanelElement, true))) / size!
  }

  prevPanelIndex = index
  emit('resizestart', { originalEvent: event, sizes: panelSizes })
  gutter.value[index].setAttribute('data-p-gutter-resizing', true)
  ;(instance.proxy!.$el as HTMLElement).setAttribute('data-p-resizing', 'true')
}

function onResize(event: any, step?: number, isKeyDown?: boolean) {
  let newPos, newPrevPanelSize, newNextPanelSize

  if (isKeyDown) {
    if (horizontal.value) {
      newPrevPanelSize = (100 * (prevPanelSize! + step!)) / size!
      newNextPanelSize = (100 * (nextPanelSize! - step!)) / size!
    }
    else {
      newPrevPanelSize = (100 * (prevPanelSize! - step!)) / size!
      newNextPanelSize = (100 * (nextPanelSize! + step!)) / size!
    }
  }
  else {
    if (horizontal.value) {
      if (isRTL(instance.proxy!.$el as HTMLElement)) {
        newPos = ((startPos! - event.pageX) * 100) / size!
      }
      else {
        newPos = ((event.pageX - startPos!) * 100) / size!
      }
    }
    else {
      newPos = ((event.pageY - startPos!) * 100) / size!
    }

    newPrevPanelSize = prevPanelSize! + newPos
    newNextPanelSize = nextPanelSize! - newPos
  }

  if (!validateResize(newPrevPanelSize, newNextPanelSize)) {
    newPrevPanelSize = Math.min(Math.max(prevPanelMinSize.value, newPrevPanelSize), 100 - nextPanelMinSize.value)
    newNextPanelSize = Math.min(Math.max(nextPanelMinSize.value, newNextPanelSize), 100 - prevPanelMinSize.value)
  }

  prevPanelElement.style.flexBasis = `calc(${newPrevPanelSize}% - ${(panels.value.length - 1) * props.gutterSize}px)`
  nextPanelElement.style.flexBasis = `calc(${newNextPanelSize}% - ${(panels.value.length - 1) * props.gutterSize}px)`
  panelSizes![prevPanelIndex!] = newPrevPanelSize
  panelSizes![prevPanelIndex! + 1] = newNextPanelSize
  prevSize.value = parseFloat(String(newPrevPanelSize)).toFixed(4)

  emit('resize', { originalEvent: event, sizes: panelSizes })
}

function onResizeEnd(event?: any) {
  if (isStateful()) {
    saveState()
  }

  emit('resizeend', { originalEvent: event, sizes: panelSizes })
  // NB: verbatim — the arrow parameter shadows the `gutter` ref here, as
  // `gutter` was a plain parameter name in the original (no ref existed).
  gutter.value.forEach(gutter => gutter.setAttribute('data-p-gutter-resizing', false))
  ;(instance.proxy!.$el as HTMLElement).setAttribute('data-p-resizing', 'false')
  clear()
}

function repeat(event: any, index: number, step: number) {
  onResizeStart(event, index, true)
  onResize(event, step, true)
}

function setTimer(event: any, index: number, step: number) {
  if (!timer) {
    timer = setInterval(() => {
      repeat(event, index, step)
    }, 40)
  }
}

function clearTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function onGutterKeyUp() {
  clearTimer()
  onResizeEnd()
}

function onGutterKeyDown(event: any, index: number) {
  switch (event.code) {
    case 'ArrowLeft': {
      if (props.layout === 'horizontal') {
        setTimer(event, index, props.step * -1)
      }

      event.preventDefault()
      break
    }

    case 'ArrowRight': {
      if (props.layout === 'horizontal') {
        setTimer(event, index, props.step)
      }

      event.preventDefault()
      break
    }

    case 'ArrowDown': {
      if (props.layout === 'vertical') {
        setTimer(event, index, props.step * -1)
      }

      event.preventDefault()
      break
    }

    case 'ArrowUp': {
      if (props.layout === 'vertical') {
        setTimer(event, index, props.step)
      }

      event.preventDefault()
      break
    }

    default:
      // no op
      break
  }
}

function onGutterMouseDown(event: any, index: number) {
  onResizeStart(event, index)
  bindMouseListeners()
}

function onGutterTouchStart(event: any, index: number) {
  onResizeStart(event, index)
  bindTouchListeners()
  event.preventDefault()
}

function onGutterTouchMove(event: any) {
  onResize(event)
  event.preventDefault()
}

function onGutterTouchEnd(event: any) {
  onResizeEnd(event)
  unbindTouchListeners()
  event.preventDefault()
}

function bindMouseListeners() {
  if (!mouseMoveListener) {
    mouseMoveListener = (event: any) => onResize(event)
    document.addEventListener('mousemove', mouseMoveListener)
  }

  if (!mouseUpListener) {
    mouseUpListener = (event: any) => {
      onResizeEnd(event)
      unbindMouseListeners()
    }

    document.addEventListener('mouseup', mouseUpListener)
  }
}

function bindTouchListeners() {
  if (!touchMoveListener) {
    touchMoveListener = (event: any) => onResize(event.changedTouches[0])
    document.addEventListener('touchmove', touchMoveListener)
  }

  if (!touchEndListener) {
    // NB: verbatim — calls the nonexistent `resizeEnd` (original typo; see
    // the declaration comment above) → TypeError, mirrored 1:1.
    touchEndListener = (event: any) => {
      resizeEnd(event)
      unbindTouchListeners()
    }

    document.addEventListener('touchend', touchEndListener)
  }
}

function validateResize(newPrevPanelSize: number, newNextPanelSize: number) {
  if (newPrevPanelSize > 100 || newPrevPanelSize < 0)
    return false
  if (newNextPanelSize > 100 || newNextPanelSize < 0)
    return false

  if (prevPanelMinSize.value > newPrevPanelSize) {
    return false
  }

  if (nextPanelMinSize.value > newNextPanelSize) {
    return false
  }

  return true
}

function unbindMouseListeners() {
  if (mouseMoveListener) {
    document.removeEventListener('mousemove', mouseMoveListener)
    mouseMoveListener = null
  }

  if (mouseUpListener) {
    document.removeEventListener('mouseup', mouseUpListener)
    mouseUpListener = null
  }
}

function unbindTouchListeners() {
  if (touchMoveListener) {
    document.removeEventListener('touchmove', touchMoveListener)
    touchMoveListener = null
  }

  if (touchEndListener) {
    document.removeEventListener('touchend', touchEndListener)
    touchEndListener = null
  }
}

function clear() {
  // NB: the original also cleared `this.dragging` here (write-only option,
  // dropped; see the declaration comment).
  size = null
  startPos = null
  prevPanelElement = null
  nextPanelElement = null
  prevPanelSize = null
  nextPanelSize = null
  gutterElement = null
  prevPanelIndex = null
}

function isStateful() {
  return props.stateKey != null
}

function getStorage() {
  switch (props.stateStorage) {
    case 'local':
      return window.localStorage

    case 'session':
      return window.sessionStorage

    default:
      throw new Error(`${props.stateStorage} is not a valid value for the state storage, supported values are "local" and "session".`)
  }
}

function saveState() {
  if (isArray(panelSizes)) {
    getStorage().setItem(props.stateKey!, JSON.stringify(panelSizes))
  }
}

function restoreState() {
  const storage = getStorage()
  const stateString = storage.getItem(props.stateKey!)

  if (stateString) {
    panelSizes = JSON.parse(stateString)
    const children = [...(instance.proxy!.$el as HTMLElement).children].filter(child => child.getAttribute('data-pc-name') === 'splitterpanel') as HTMLElement[]

    children.forEach((child, i) => {
      child.style.flexBasis = `calc(${panelSizes![i]}% - ${(panels.value.length - 1) * props.gutterSize}px)`
    })

    return true
  }

  return false
}

// Dead method mirrored 1:1 (never called, not in the template, not in the
// d.ts): kept for vm-surface parity with the Options API original
// (ScrollPanel refresh/scrollTop precedent).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function resetState() {
  initializePanels()
}

onMounted(() => {
  initializePanels()
})

onBeforeUnmount(() => {
  clear()
  unbindMouseListeners()
})

// Provide $pcSplitter and $parentInstance (mirroring BaseSplitter's provide
// topology)
provide('$pcSplitter', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" :data-p-resizing="false" :data-p="dataP" v-bind="base.ptmi('root', getPTOptions)">
    <template v-for="(panel, i) of panels" :key="i">
      <component :is="panel" tabindex="-1" />
      <div
        v-if="i !== panels.length - 1"
        ref="gutter"
        :class="base.cx('gutter')"
        tabindex="-1"
        :data-p-gutter-resizing="false"
        :data-p="dataP"
        v-bind="base.ptm('gutter')"
        @mousedown="onGutterMouseDown($event, i)"
        @touchstart="onGutterTouchStart($event, i)"
        @touchmove="onGutterTouchMove($event, i)"
        @touchend="onGutterTouchEnd($event, i)"
      >
        <div
          :class="base.cx('gutterHandle')"
          role="separator"
          tabindex="0"
          :style="[gutterStyle]"
          :aria-orientation="layout"
          :aria-valuenow="prevSize"
          :data-p="dataP"
          v-bind="base.ptm('gutterHandle')"
          @keyup="onGutterKeyUp"
          @keydown="onGutterKeyDown($event, i)"
        />
      </div>
    </template>
  </div>
</template>
