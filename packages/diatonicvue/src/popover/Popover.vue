<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import { $dt } from 'diatonicuix/styled'
import { absolutePosition, addClass, addStyle, focus as focusElement, getOffset, isClient, isTouchDevice, setAttribute } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import vFocustrap from 'diatonicvue/focustrap'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import PopoverStyle from 'diatonicvue/popover/style'
import Portal from 'diatonicvue/portal'
import { onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'Popover',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BasePopover.vue props (verbatim — <script setup> has no props inheritance)
  dismissable: {
    type: Boolean,
    default: true,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  breakpoints: {
    type: Object,
    default: null,
  },
  closeOnEscape: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['show', 'hide'])

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (Popover.d.ts declares PopoverState.visible) — the same
// channel that exposes `state` to user PT functions (TabView/Select precedent).
const visible = ref(false)
const state = reactive({ visible })

// Ref-channel + d.ts surface (Popover.d.ts PopoverMethods: toggle/show/hide/
// alignOverlay) — consumers drive the overlay externally (showcase docs;
// Popover.spec `wrapper.vm.toggle`). PopoverStyle is a pure class map
// (root/content — no instance/state reads), so no style members join the
// channel. Function declarations hoist — referenced here regardless of
// textual position.
const exposed: Record<string, unknown> = {
  toggle,
  show,
  hide,
  alignOverlay,
}

const base = useBaseComponent(props, { style: PopoverStyle, state, exposed })

// Provide $pcPopover and $parentInstance (mirroring BasePopover's provide topology)
provide('$pcPopover', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// The original's mutable custom options (non-reactive, per-instance) → closure
// lets. NB: `target` is renamed `targetEl` so `show(event, target)`'s parameter
// does not shadow it (the original assigned `this.target`, a distinct channel).
let selfClick = false
let targetEl: HTMLElement | null = null
let eventTarget: HTMLElement | null = null
let outsideClickListener: ((event: Event) => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let container: HTMLElement | null = null
let styleElement: HTMLStyleElement | null = null
let overlayEventListener: ((e: unknown) => void) | null = null
let documentKeydownListener: ((event: KeyboardEvent) => void) | null = null
let contentResizeObserver: ResizeObserver | null = null

watch(() => props.dismissable, (newValue) => {
  if (newValue) {
    bindOutsideClickListener()
  }
  else {
    unbindOutsideClickListener()
  }
}, { immediate: true })

onMounted(() => {
  if (props.breakpoints) {
    createStyle()
  }
})

onBeforeUnmount(() => {
  if (props.dismissable) {
    unbindOutsideClickListener()
  }

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  destroyStyle()
  unbindResizeListener()
  unbindContentResizeListener()
  targetEl = null

  if (container && props.autoZIndex) {
    ZIndex.clear(container)
  }

  if (overlayEventListener) {
    OverlayEventBus.off('overlay-click', overlayEventListener)
    overlayEventListener = null
  }

  container = null
})

// Public API (Popover.d.ts PopoverMethods) — called externally through the
// ref channel above (spec: wrapper.vm.toggle), never internally.
function toggle(event: Event, target?: HTMLElement | null) {
  if (visible.value)
    hide()
  else show(event, target)
}
function show(event: Event, target?: HTMLElement | null) {
  visible.value = true
  // currentTarget is the trigger element — the positioning anchor
  // (TieredMenu:247 seam form).
  eventTarget = event.currentTarget as HTMLElement | null
  targetEl = target || (event.currentTarget as HTMLElement | null)
}
function hide() {
  visible.value = false
}
function onContentClick() {
  selfClick = true
}
function onEnter(el: Element) {
  addStyle(el as HTMLElement, { position: 'absolute', top: '0' })
  alignOverlay()

  if (props.dismissable) {
    bindOutsideClickListener()
  }

  bindScrollListener()
  bindResizeListener()

  if (props.autoZIndex) {
    ZIndex.set('overlay', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.overlay)
  }

  overlayEventListener = (e: unknown) => {
    if (container!.contains((e as { target?: Node | null }).target!)) {
      selfClick = true
    }
  }

  bindContentResizeListener()
  focus()
  OverlayEventBus.on('overlay-click', overlayEventListener)
  emit('show')

  if (props.closeOnEscape) {
    bindDocumentKeyDownListener()
  }
}
function onLeave() {
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()
  unbindDocumentKeyDownListener()
  unbindContentResizeListener()
  OverlayEventBus.off('overlay-click', overlayEventListener!)
  overlayEventListener = null
  emit('hide')
}
function onAfterLeave(el: Element) {
  if (props.autoZIndex) {
    ZIndex.clear(el as HTMLElement)
  }
}
function alignOverlay() {
  absolutePosition(container!, targetEl!, false)

  const containerOffset = getOffset(container)
  const targetOffset = getOffset(targetEl)
  let arrowLeft = 0

  if (containerOffset.left < targetOffset.left) {
    arrowLeft = (targetOffset.left as number) - (containerOffset.left as number)
  }

  container!.style.setProperty($dt('popover.arrow.left').name, `${arrowLeft}px`)

  if (containerOffset.top < targetOffset.top) {
    container!.setAttribute('data-p-popover-flipped', 'true')
    !base.isUnstyled.value && addClass(container!, 'p-popover-flipped')
  }
}
function onContentKeydown(event: KeyboardEvent) {
  if (event.code === 'Escape' && props.closeOnEscape) {
    hide()
    focusElement(targetEl!)
  }
}
function onButtonKeydown(event: KeyboardEvent) {
  switch (event.code) {
    case 'ArrowDown':
    case 'ArrowUp':
    case 'ArrowLeft':
    case 'ArrowRight':
      event.preventDefault()

    default:
      break
  }
}
function focus() {
  const focusTarget = container!.querySelector('[autofocus]')

  if (focusTarget) {
    // querySelector yields Element — the autofocus target is an HTML
    // element at runtime (Dialog:285/334 seam form).
    ;(focusTarget as HTMLElement).focus()
  }
}
function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Escape' && props.closeOnEscape) {
    visible.value = false
  }
}
function bindDocumentKeyDownListener() {
  if (!documentKeydownListener) {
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
function bindOutsideClickListener() {
  if (!outsideClickListener && isClient()) {
    outsideClickListener = (event: Event) => {
      if (visible.value && !selfClick && !isTargetClicked(event)) {
        visible.value = false
      }

      selfClick = false
    }

    document.addEventListener('click', outsideClickListener)
  }
}
function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener)
    outsideClickListener = null
    selfClick = false
  }
}
function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(targetEl, () => {
      if (visible.value) {
        visible.value = false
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
      if (visible.value && !isTouchDevice()) {
        visible.value = false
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
function bindContentResizeListener() {
  if (!contentResizeObserver) {
    contentResizeObserver = new ResizeObserver(() => {
      if (visible.value) {
        alignOverlay()
      }
    })

    contentResizeObserver.observe(container!)
  }
}
function unbindContentResizeListener() {
  if (contentResizeObserver) {
    contentResizeObserver.disconnect()
    contentResizeObserver = null
  }
}
function isTargetClicked(event: Event) {
  // click targets are always nodes at runtime (TieredMenu:618 form)
  return eventTarget && (eventTarget === event.target || eventTarget.contains(event.target as Node | null))
}
function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}
function createStyle() {
  if (!styleElement && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.head.appendChild(styleElement)

    let innerHTML = ''

    for (const breakpoint in props.breakpoints) {
      // NB: the template literal's whitespace is preserved verbatim from the
      // original createStyle — the generated CSS is whitespace-insensitive,
      // but byte-identical output is this refactor's fidelity bar.
      innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-popover[${base.hostInstance.$attrSelector}] {
                                width: ${props.breakpoints[breakpoint]} !important;
                            }
                        }
                    `
    }

    styleElement.innerHTML = innerHTML
  }
}
function destroyStyle() {
  if (styleElement) {
    document.head.removeChild(styleElement)
    styleElement = null
  }
}
function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: targetEl,
  })
}
</script>

<template>
  <Portal :append-to="appendTo">
    <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onEnter" @leave="onLeave" @after-leave="onAfterLeave">
      <div v-if="visible" :ref="containerRef" v-focustrap role="dialog" :aria-modal="visible" :class="base.cx('root')" v-bind="base.ptmi('root')" @click="onOverlayClick">
        <slot v-if="$slots.container" name="container" :closeCallback="hide" :keydownCallback="(event: KeyboardEvent) => onButtonKeydown(event)" />
        <template v-else>
          <div :class="base.cx('content')" v-bind="base.ptm('content')" @click="onContentClick" @mousedown="onContentClick" @keydown="onContentKeydown">
            <slot />
          </div>
        </template>
      </div>
    </transition>
  </Portal>
</template>
