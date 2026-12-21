<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { addClass, getHeight, removeClass } from 'diatonicuix/utils/dom'
import ScrollPanelStyle from 'diatonicvue/scrollpanel/style'
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, onUpdated, provide, ref } from 'vue'

defineOptions({
  name: 'ScrollPanel',
  inheritAttrs: false,
})

// Props verbatim from BaseScrollPanel.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  step: {
    type: Number,
    default: 5,
  },
})

// The original's root-level custom options — non-reactive instance
// properties; per-instance closure lets mirror them (BlockUI `mask`
// precedent). NB: `initialized` is NEVER assigned true in the original (only
// read in updated()) — mirrored as a closure let that stays false, so
// initialize() re-runs on updates while $el.offsetParent is truthy, exactly
// as before. The original's `outsideClickListener: null` option is dead
// (declared, never read or written) — dropped (InlineMessage `timeout`
// precedent).
const initialized = false
let documentResizeListener: (() => void) | null = null
// The mousemove listener's param is the event it reads (pageX/pageY); the
// mouseup wrapper takes no arguments (see the bind-site NB) — the let types
// mirror the assigned functions exactly.
let documentMouseMoveListener: ((e: MouseEvent) => void) | null = null
let documentMouseUpListener: (() => void) | null = null
let frame: number | null = null
let scrollXRatio: number | null = null
let scrollYRatio: number | null = null
let isXBarClicked = false
let isYBarClicked = false
let lastPageX: number | null = null
let lastPageY: number | null = null
let timer: ReturnType<typeof setTimeout> | null = null

// Mirrors the original's `data()`.
const orientation = ref('vertical')
const lastScrollTop = ref(0)
const lastScrollLeft = ref(0)

// Template refs for the original's `this.$refs.content` / `.xBar` / `.yBar`.
const content = ref<HTMLElement | null>(null)
const xBar = ref<HTMLElement | null>(null)
const yBar = ref<HTMLElement | null>(null)

// The original's methods read `this.$el` — `getCurrentInstance().proxy.$el`
// is the exact same channel as Options API `this.$el` (ScrollTop precedent).
const instance = getCurrentInstance()!

const base = useBaseComponent(props, {
  style: ScrollPanelStyle,
})

const contentId = computed(() => `${base.$id.value}_content`)

function initialize() {
  moveBar()
  bindDocumentResizeListener()
  calculateContainerHeight()
}

function calculateContainerHeight() {
  const containerStyles = getComputedStyle(instance.proxy!.$el as HTMLElement)
  const xBarStyles = getComputedStyle(xBar.value!)
  const pureContainerHeight = getHeight(instance.proxy!.$el as HTMLElement) - parseInt(xBarStyles.height, 10)

  if (containerStyles.maxHeight !== 'none' && pureContainerHeight === 0) {
    if (content.value!.offsetHeight + parseInt(xBarStyles.height, 10) > parseInt(containerStyles.maxHeight, 10)) {
      ;(instance.proxy!.$el as HTMLElement).style.height = containerStyles.maxHeight
    }
    else {
      ;(instance.proxy!.$el as HTMLElement).style.height = `${content.value!.offsetHeight + parseFloat(containerStyles.paddingTop) + parseFloat(containerStyles.paddingBottom) + parseFloat(containerStyles.borderTopWidth) + parseFloat(containerStyles.borderBottomWidth)}px`
    }
  }
}

function moveBar() {
  if (content.value) {
    /* horizontal scroll */
    const totalWidth = content.value.scrollWidth
    const ownWidth = content.value.clientWidth
    const bottom = ((instance.proxy!.$el as HTMLElement).clientHeight - xBar.value!.clientHeight) * -1

    scrollXRatio = ownWidth / totalWidth

    /* vertical scroll */
    const totalHeight = content.value.scrollHeight
    const ownHeight = content.value.clientHeight
    const right = ((instance.proxy!.$el as HTMLElement).clientWidth - yBar.value!.clientWidth) * -1

    scrollYRatio = ownHeight / totalHeight

    const scrollBarWidth = Math.max(scrollXRatio * 100, 10)
    const scrollBarHeight = Math.max(scrollYRatio * 100, 10)

    frame = requestAnimationFrame(() => {
      if (xBar.value) {
        if (scrollXRatio! >= 1) {
          xBar.value.setAttribute('data-p-scrollpanel-hidden', 'true')
          !base.isUnstyled.value && addClass(xBar.value, 'p-scrollpanel-hidden')
        }
        else {
          xBar.value.setAttribute('data-p-scrollpanel-hidden', 'false')
          !base.isUnstyled.value && removeClass(xBar.value, 'p-scrollpanel-hidden')

          xBar.value.style.cssText = `width:${scrollBarWidth}%; inset-inline-start:${(Math.abs(content.value!.scrollLeft) / (totalWidth - ownWidth)) * (100 - scrollBarWidth)}%;bottom:${bottom}px;`
        }
      }

      if (yBar.value) {
        if (scrollYRatio! >= 1) {
          yBar.value.setAttribute('data-p-scrollpanel-hidden', 'true')
          !base.isUnstyled.value && addClass(yBar.value, 'p-scrollpanel-hidden')
        }
        else {
          yBar.value.setAttribute('data-p-scrollpanel-hidden', 'false')
          !base.isUnstyled.value && removeClass(yBar.value, 'p-scrollpanel-hidden')

          yBar.value.style.cssText = `height:${scrollBarHeight}%; top: calc(${(content.value!.scrollTop / (totalHeight - ownHeight)) * (100 - scrollBarHeight)}% - ${xBar.value!.clientHeight}px); inset-inline-end:${right}px;`
        }
      }
    })
  }
}

function onYBarMouseDown(e: MouseEvent) {
  isYBarClicked = true
  yBar.value!.focus()
  lastPageY = e.pageY
  yBar.value!.setAttribute('data-p-scrollpanel-grabbed', 'true')
  !base.isUnstyled.value && addClass(yBar.value!, 'p-scrollpanel-grabbed')
  document.body.setAttribute('data-p-scrollpanel-grabbed', 'true')
  !base.isUnstyled.value && addClass(document.body, 'p-scrollpanel-grabbed')

  bindDocumentMouseListeners()
  e.preventDefault()
}

function onXBarMouseDown(e: MouseEvent) {
  isXBarClicked = true
  xBar.value!.focus()
  lastPageX = e.pageX
  // NB: verbatim — the original sets the Y bar's grabbed state to 'false'
  // here (not the X bar's); mirrored 1:1.
  yBar.value!.setAttribute('data-p-scrollpanel-grabbed', 'false')
  !base.isUnstyled.value && addClass(xBar.value!, 'p-scrollpanel-grabbed')
  document.body.setAttribute('data-p-scrollpanel-grabbed', 'false')
  !base.isUnstyled.value && addClass(document.body, 'p-scrollpanel-grabbed')

  bindDocumentMouseListeners()
  e.preventDefault()
}

function onScroll(event: Event) {
  // The scroll target is the content div carrying @scroll — the cast pins
  // the read surface (VirtualScroller:754 local-const precedent).
  const target = event.target as HTMLElement

  if (lastScrollLeft.value !== target.scrollLeft) {
    lastScrollLeft.value = target.scrollLeft
    orientation.value = 'horizontal'
  }
  else if (lastScrollTop.value !== target.scrollTop) {
    lastScrollTop.value = target.scrollTop
    orientation.value = 'vertical'
  }

  moveBar()
}

function onKeyDown(event: KeyboardEvent) {
  if (orientation.value === 'vertical') {
    switch (event.code) {
      case 'ArrowDown': {
        setTimer('scrollTop', props.step)
        event.preventDefault()
        break
      }

      case 'ArrowUp': {
        setTimer('scrollTop', props.step * -1)
        event.preventDefault()
        break
      }

      case 'ArrowLeft':

      case 'ArrowRight': {
        event.preventDefault()
        break
      }

      default:
        // no op
        break
    }
  }
  else if (orientation.value === 'horizontal') {
    switch (event.code) {
      case 'ArrowRight': {
        setTimer('scrollLeft', props.step)
        event.preventDefault()
        break
      }

      case 'ArrowLeft': {
        setTimer('scrollLeft', props.step * -1)
        event.preventDefault()
        break
      }

      case 'ArrowDown':

      case 'ArrowUp': {
        event.preventDefault()
        break
      }

      default:
        // no op
        break
    }
  }
}

function onKeyUp() {
  clearTimer()
}

function repeat(bar: 'scrollTop' | 'scrollLeft', step: number) {
  ;(content.value as HTMLElement)[bar] += step
  moveBar()
}

function setTimer(bar: 'scrollTop' | 'scrollLeft', step: number) {
  clearTimer()
  timer = setTimeout(() => {
    repeat(bar, step)
  }, 40)
}

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
  }
}

function onDocumentMouseMove(e: MouseEvent) {
  if (isXBarClicked) {
    onMouseMoveForXBar(e)
  }
  else if (isYBarClicked) {
    onMouseMoveForYBar(e)
  }
  else {
    onMouseMoveForXBar(e)
    onMouseMoveForYBar(e)
  }
}

function onMouseMoveForXBar(e: MouseEvent) {
  const deltaX = e.pageX - lastPageX!

  lastPageX = e.pageX

  frame = requestAnimationFrame(() => {
    content.value!.scrollLeft += deltaX / scrollXRatio!
  })
}

function onMouseMoveForYBar(e: MouseEvent) {
  const deltaY = e.pageY - lastPageY!

  lastPageY = e.pageY

  frame = requestAnimationFrame(() => {
    content.value!.scrollTop += deltaY / scrollYRatio!
  })
}

function onFocus(event: FocusEvent) {
  if (xBar.value!.isSameNode(event.target as Node)) {
    orientation.value = 'horizontal'
  }
  else if (yBar.value!.isSameNode(event.target as Node)) {
    orientation.value = 'vertical'
  }
}

function onBlur() {
  if (orientation.value === 'horizontal') {
    orientation.value = 'vertical'
  }
}

function onDocumentMouseUp() {
  yBar.value!.setAttribute('data-p-scrollpanel-grabbed', 'false')
  !base.isUnstyled.value && removeClass(yBar.value!, 'p-scrollpanel-grabbed')
  xBar.value!.setAttribute('data-p-scrollpanel-grabbed', 'false')
  !base.isUnstyled.value && removeClass(xBar.value!, 'p-scrollpanel-grabbed')
  document.body.setAttribute('data-p-scrollpanel-grabbed', 'false')
  !base.isUnstyled.value && removeClass(document.body, 'p-scrollpanel-grabbed')

  unbindDocumentMouseListeners()
  isXBarClicked = false
  isYBarClicked = false
}

// NB: local renamed from the original's `frame` to avoid shadowing the
// closure let of the same name; behavior identical (the fallback path makes
// the call return undefined at runtime, exactly as the original — the
// `if (frame)` guard in beforeUnmount then skips cancelAnimationFrame).
function requestAnimationFrame(f: (t: number) => void): number {
  const raf = window.requestAnimationFrame || timeoutFrame

  return raf(f) as number
}

// Dead method mirrored 1:1 (never called, not in the template, not in the
// d.ts): kept for vm-surface parity with the Options API original
// (toolbarRef/rotateClass precedent).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function refresh() {
  moveBar()
}

// Dead method mirrored 1:1 (never called; the keyboard path goes through
// repeat()): kept for vm-surface parity (toolbarRef precedent).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function scrollTop(scrollTop: number) {
  const scrollableHeight = content.value!.scrollHeight - content.value!.clientHeight

  scrollTop = scrollTop > scrollableHeight
    ? scrollableHeight
    : scrollTop > 0
      ? scrollTop
      : 0
  content.value!.scrollTop = scrollTop
}

function timeoutFrame(fn: (t: number) => void) {
  setTimeout(fn, 0)
}

function bindDocumentMouseListeners() {
  if (!documentMouseMoveListener) {
    documentMouseMoveListener = (e: MouseEvent) => {
      onDocumentMouseMove(e)
    }

    document.addEventListener('mousemove', documentMouseMoveListener)
  }

  if (!documentMouseUpListener) {
    // NB: the original's wrapper declared `(e)` and forwarded it to
    // onDocumentMouseUp, which ignores its arguments — behavior identical.
    documentMouseUpListener = () => {
      onDocumentMouseUp()
    }

    document.addEventListener('mouseup', documentMouseUpListener)
  }
}

function unbindDocumentMouseListeners() {
  if (documentMouseMoveListener) {
    document.removeEventListener('mousemove', documentMouseMoveListener)
    documentMouseMoveListener = null
  }

  if (documentMouseUpListener) {
    document.removeEventListener('mouseup', documentMouseUpListener)
    documentMouseUpListener = null
  }
}

function bindDocumentResizeListener() {
  if (!documentResizeListener) {
    documentResizeListener = () => {
      moveBar()
    }

    window.addEventListener('resize', documentResizeListener)
  }
}

function unbindDocumentResizeListener() {
  if (documentResizeListener) {
    window.removeEventListener('resize', documentResizeListener)
    documentResizeListener = null
  }
}

onMounted(() => {
  if ((instance.proxy!.$el as HTMLElement).offsetParent) {
    initialize()
  }
})

onUpdated(() => {
  if (!initialized && (instance.proxy!.$el as HTMLElement).offsetParent) {
    initialize()
  }
})

onBeforeUnmount(() => {
  unbindDocumentResizeListener()

  if (frame) {
    window.cancelAnimationFrame(frame)
  }
})

// Provide $pcScrollPanel and $parentInstance (mirroring BaseScrollPanel's
// provide topology)
provide('$pcScrollPanel', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div :class="base.cx('contentContainer')" v-bind="base.ptm('contentContainer')">
      <div :id="contentId" ref="content" :class="base.cx('content')" v-bind="base.ptm('content')" @scroll="onScroll" @mouseenter="moveBar">
        <slot />
      </div>
    </div>
    <div
      ref="xBar"
      :class="base.cx('barx')"
      tabindex="0"
      role="scrollbar"
      aria-orientation="horizontal"
      :aria-controls="contentId"
      :aria-valuenow="lastScrollLeft"
      v-bind="base.ptm('barx')"
      data-pc-group-section="bar"
      @mousedown="onXBarMouseDown"
      @keydown="onKeyDown($event)"
      @keyup="onKeyUp"
      @focus="onFocus"
      @blur="onBlur"
    />
    <div
      ref="yBar"
      :class="base.cx('bary')"
      tabindex="0"
      role="scrollbar"
      aria-orientation="vertical"
      :aria-controls="contentId"
      :aria-valuenow="lastScrollTop"
      v-bind="base.ptm('bary')"
      data-pc-group-section="bar"
      @mousedown="onYBarMouseDown"
      @keydown="onKeyDown($event)"
      @keyup="onKeyUp"
      @focus="onFocus"
    />
  </div>
</template>
