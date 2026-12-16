<script setup lang="ts">
import type { HintedString } from '@primevue/core'
import type { PropType } from 'vue'
import { $dt } from '@primeuix/styled'
import { absolutePosition, addClass, addStyle, focus as focusElement, getOffset, isClient, isTouchDevice, setAttribute } from '@primeuix/utils/dom'
import { ZIndex } from '@primeuix/utils/zindex'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@primevue/core/utils'
import vFocustrap from 'primevue/focustrap'
import OverlayEventBus from 'primevue/overlayeventbus'
import PopoverStyle from 'primevue/popover/style'
import Portal from 'primevue/portal'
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
let targetEl: any = null
let eventTarget: any = null
let outsideClickListener: any = null
let scrollHandler: any = null
let resizeListener: any = null
let container: any = null
let styleElement: any = null
let overlayEventListener: any = null
let documentKeydownListener: any = null
let contentResizeObserver: any = null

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
function toggle(event: any, target?: any) {
  if (visible.value)
    hide()
  else show(event, target)
}
function show(event: any, target?: any) {
  visible.value = true
  eventTarget = event.currentTarget
  targetEl = target || event.currentTarget
}
function hide() {
  visible.value = false
}
function onContentClick() {
  selfClick = true
}
function onEnter(el: any) {
  addStyle(el, { position: 'absolute', top: '0' })
  alignOverlay()

  if (props.dismissable) {
    bindOutsideClickListener()
  }

  bindScrollListener()
  bindResizeListener()

  if (props.autoZIndex) {
    ZIndex.set('overlay', el, props.baseZIndex || base.hostInstance.$primevue.config.zIndex.overlay)
  }

  overlayEventListener = (e: any) => {
    if (container.contains(e.target)) {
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
  OverlayEventBus.off('overlay-click', overlayEventListener)
  overlayEventListener = null
  emit('hide')
}
function onAfterLeave(el: any) {
  if (props.autoZIndex) {
    ZIndex.clear(el)
  }
}
function alignOverlay() {
  absolutePosition(container, targetEl, false)

  const containerOffset = getOffset(container)
  const targetOffset = getOffset(targetEl)
  let arrowLeft = 0

  if (containerOffset.left < targetOffset.left) {
    arrowLeft = (targetOffset.left as number) - (containerOffset.left as number)
  }

  container.style.setProperty($dt('popover.arrow.left').name, `${arrowLeft}px`)

  if (containerOffset.top < targetOffset.top) {
    container.setAttribute('data-p-popover-flipped', 'true')
    !base.isUnstyled.value && addClass(container, 'p-popover-flipped')
  }
}
function onContentKeydown(event: any) {
  if (event.code === 'Escape' && props.closeOnEscape) {
    hide()
    focusElement(targetEl)
  }
}
function onButtonKeydown(event: any) {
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
  const focusTarget = container.querySelector('[autofocus]')

  if (focusTarget) {
    focusTarget.focus()
  }
}
function onKeyDown(event: any) {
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
    outsideClickListener = (event: any) => {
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

    contentResizeObserver.observe(container)
  }
}
function unbindContentResizeListener() {
  if (contentResizeObserver) {
    contentResizeObserver.disconnect()
    contentResizeObserver = null
  }
}
function isTargetClicked(event: any) {
  return eventTarget && (eventTarget === event.target || eventTarget.contains(event.target))
}
function containerRef(el: any) {
  container = el
}
function createStyle() {
  if (!styleElement && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$primevue?.config?.csp?.nonce)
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
function onOverlayClick(event: any) {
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
        <slot v-if="$slots.container" name="container" :closeCallback="hide" :keydownCallback="(event: any) => onButtonKeydown(event)" />
        <template v-else>
          <div :class="base.cx('content')" v-bind="base.ptm('content')" @click="onContentClick" @mousedown="onContentClick" @keydown="onContentKeydown">
            <slot />
          </div>
        </template>
      </div>
    </transition>
  </Portal>
</template>
