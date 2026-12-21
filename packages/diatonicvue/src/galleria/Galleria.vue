<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { addClass, focus } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import vFocustrap from 'diatonicvue/focustrap'
import GalleriaStyle from 'diatonicvue/galleria/style'
import Portal from 'diatonicvue/portal'
import { blockBodyScroll, unblockBodyScroll } from 'diatonicvue/utils'
import { onBeforeUnmount, onUpdated, provide, reactive } from 'vue'
import GalleriaContent from './GalleriaContent.vue'

defineOptions({
  name: 'Galleria',
  inheritAttrs: false,
})

// Props verbatim from BaseGalleria.vue (<script setup> has no props
// inheritance; the original Galleria extended BaseGalleria which carried
// BaseComponent's props and `style: GalleriaStyle` — the style is passed to
// useBaseComponent below).
const props = defineProps({
  ...baseComponentProps,
  id: {
    type: String,
    default: null,
  },
  value: {
    type: Array,
    default: null,
  },
  activeIndex: {
    type: Number,
    default: 0,
  },
  fullScreen: {
    type: Boolean,
    default: false,
  },
  visible: {
    type: Boolean,
    default: false,
  },
  numVisible: {
    type: Number,
    default: 3,
  },
  responsiveOptions: {
    type: Array,
    default: null,
  },
  showItemNavigators: {
    type: Boolean,
    default: false,
  },
  showThumbnailNavigators: {
    type: Boolean,
    default: true,
  },
  showItemNavigatorsOnHover: {
    type: Boolean,
    default: false,
  },
  changeItemOnIndicatorHover: {
    type: Boolean,
    default: false,
  },
  circular: {
    type: Boolean,
    default: false,
  },
  autoPlay: {
    type: Boolean,
    default: false,
  },
  transitionInterval: {
    type: Number,
    default: 4000,
  },
  showThumbnails: {
    type: Boolean,
    default: true,
  },
  thumbnailsPosition: {
    type: String,
    default: 'bottom',
  },
  verticalThumbnailViewPortHeight: {
    type: String,
    default: '300px',
  },
  showIndicators: {
    type: Boolean,
    default: false,
  },
  showIndicatorsOnItem: {
    type: Boolean,
    default: false,
  },
  indicatorsPosition: {
    type: String,
    default: 'bottom',
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  maskClass: {
    type: String,
    default: null,
  },
  containerStyle: {
    type: null,
    default: null,
  },
  containerClass: {
    type: null,
    default: null,
  },
  containerProps: {
    type: null,
    default: null,
  },
  prevButtonProps: {
    type: null,
    default: null,
  },
  nextButtonProps: {
    type: null,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  ariaRoledescription: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['update:activeIndex', 'update:visible'])

// The original's mutable non-reactive instance fields (root-level custom
// options `container`/`mask`/`documentKeydownListener`) → closure lets
// (exact Options semantics). NB: the option-level `= null` initializers were
// dead — Vue never proxies unknown options, so the first read was `undefined`
// (verified empirically) → lets carry no initializer.
let container: ComponentPublicInstance | null
let mask: HTMLElement | null
let documentKeydownListener: ((event: KeyboardEvent) => void) | null

// Mirrors the original's `data()` state; backs the `$params.state`/`$data`
// channel.
const state = reactive({
  containerVisible: props.visible,
  target: null as Element | null,
})

// Facade-read surface for the spec (`wrapper.vm.onActiveItemChange`); filled
// after the definition (TabView precedent).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: GalleriaStyle, exposed, state })

// Provide $pcGalleria and $parentInstance (mirroring BaseGalleria's provide
// topology) so child components and legacy $parentInstance consumers see
// this instance.
provide('$pcGalleria', base.hostInstance)
provide('$parentInstance', base.hostInstance)

onUpdated(() => {
  if (props.fullScreen && props.visible) {
    state.containerVisible = props.visible
  }
})

onBeforeUnmount(() => {
  if (props.fullScreen) {
    unblockBodyScroll()
  }

  mask = null

  if (container) {
    ZIndex.clear(container.$el || container)
    container = null
  }
})

function onBeforeEnter(el: Element) {
  ZIndex.set('modal', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.modal)
}

function onEnter(el: Element) {
  state.target = document.activeElement
  mask!.style.zIndex = String(parseInt((el as HTMLElement).style.zIndex, 10) - 1)
  blockBodyScroll()
  focusFn()
  bindGlobalListeners()
}

function onBeforeLeave() {
  !base.isUnstyled.value && addClass(mask!, 'p-overlay-mask-leave-active')
}

function onLeave() {
  focus(state.target as HTMLElement)
  state.target = null
}

function onAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
  state.containerVisible = false
  unblockBodyScroll()
  unbindGlobalListeners()
}

function onActiveItemChange(index: number) {
  if (props.activeIndex !== index) {
    emit('update:activeIndex', index)
  }
}

function maskHide() {
  emit('update:visible', false)
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  container = el as ComponentPublicInstance | null
}

function maskRef(el: Element | ComponentPublicInstance | null) {
  mask = el as HTMLElement | null
}

function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Escape') {
    maskHide()
  }
}

function bindDocumentKeyDownListener() {
  if (!documentKeydownListener) {
    // NB: the original used `this.onKeyDown.bind(this)`; the converted
    // function is self-contained (no `this`) → assigned directly.
    documentKeydownListener = onKeyDown
    window.document.addEventListener('keydown', documentKeydownListener)
  }
}

function unbindDocumentKeyDownListener() {
  if (documentKeydownListener) {
    window.document.removeEventListener('keydown', documentKeydownListener)
    documentKeydownListener = null
  }
}

function bindGlobalListeners() {
  if (props.fullScreen) {
    bindDocumentKeyDownListener()
  }
}

function unbindGlobalListeners() {
  if (props.fullScreen) {
    unbindDocumentKeyDownListener()
  }
}

// NB: renamed from `focus` — the name collides with the `focus` util imported
// from diatonicuix/utils/dom (used in onLeave). The original method lived on
// `this`, so there was no collision; a local `function focus()` in
// <script setup> would shadow the import. Not read by specs/style → safe
// (DataView's `sort` → `sortFn` precedent).
function focusFn() {
  const focusTarget = container!.$el.querySelector('[autofocus]')

  if (focusTarget) {
    focusTarget.focus()
  }
}

Object.assign(exposed, { onActiveItemChange })
</script>

<template>
  <Portal v-if="fullScreen">
    <div v-if="state.containerVisible" :ref="maskRef" :class="[base.cx('mask'), maskClass]" role="dialog" :aria-modal="fullScreen ? 'true' : undefined" v-bind="base.ptm('mask')">
      <transition name="p-galleria" appear v-bind="base.ptm('transition')" @before-enter="onBeforeEnter" @enter="onEnter" @before-leave="onBeforeLeave" @leave="onLeave" @after-leave="onAfterLeave">
        <GalleriaContent
          v-if="visible" :ref="containerRef" v-focustrap :templates="$slots" :pt="pt" :unstyled="unstyled" v-bind="$props" @mask-hide="maskHide"
          @activeitem-change="onActiveItemChange"
        />
      </transition>
    </div>
  </Portal>
  <GalleriaContent v-else :templates="$slots" :pt="pt" :unstyled="unstyled" v-bind="$props" @activeitem-change="onActiveItemChange" />
</template>
