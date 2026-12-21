<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TimesIcon from '@diatonicvue/icons/times'
import WindowMaximizeIcon from '@diatonicvue/icons/windowmaximize'
import WindowMinimizeIcon from '@diatonicvue/icons/windowminimize'
import { cn } from 'diatonicuix/utils'
import { addClass, addStyle, focus as focusElement, getOuterHeight, getOuterWidth, getViewport, setAttribute } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Button from 'diatonicvue/button'
import DialogStyle from 'diatonicvue/dialog/style'
import vFocustrap from 'diatonicvue/focustrap'
import Portal from 'diatonicvue/portal'
import { blockBodyScroll, unblockBodyScroll } from 'diatonicvue/utils'
import { computed, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, useAttrs, useSlots } from 'vue'

defineOptions({
  name: 'Dialog',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseDialog.vue props (verbatim — <script setup> has no props inheritance)
  header: {
    type: null,
    default: null,
  },
  footer: {
    type: null,
    default: null,
  },
  visible: {
    type: Boolean,
    default: false,
  },
  modal: {
    type: Boolean,
    default: null,
  },
  contentStyle: {
    type: null,
    default: null,
  },
  contentClass: {
    type: String,
    default: null,
  },
  contentProps: {
    type: null,
    default: null,
  },
  maximizable: {
    type: Boolean,
    default: false,
  },
  dismissableMask: {
    type: Boolean,
    default: false,
  },
  closable: {
    type: Boolean,
    default: true,
  },
  closeOnEscape: {
    type: Boolean,
    default: true,
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
  blockScroll: {
    type: Boolean,
    default: false,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  position: {
    type: String,
    default: 'center',
  },
  breakpoints: {
    type: Object,
    default: null,
  },
  draggable: {
    type: Boolean,
    default: true,
  },
  keepInViewport: {
    type: Boolean,
    default: true,
  },
  minX: {
    type: Number,
    default: 0,
  },
  minY: {
    type: Number,
    default: 0,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  closeIcon: {
    type: String,
    default: undefined,
  },
  maximizeIcon: {
    type: String,
    default: undefined,
  },
  minimizeIcon: {
    type: String,
    default: undefined,
  },
  closeButtonProps: {
    type: Object,
    default: () => {
      return {
        severity: 'secondary',
        text: true,
        rounded: true,
      }
    },
  },
  maximizeButtonProps: {
    type: Object,
    default: () => {
      return {
        severity: 'secondary',
        text: true,
        rounded: true,
      }
    },
  },
  // eslint-disable-next-line vue/prop-name-casing -- TODO(phase-3): internal prop read by Dialog.vue; renaming is breaking for BaseDialog extenders
  _instance: null,
})

const emit = defineEmits([
  'update:visible',
  'show',
  'hide',
  'after-hide',
  'maximize',
  'unmaximize',
  'dragstart',
  'dragend',
])

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (Dialog.d.ts declares DialogState { containerVisible,
// maximized }) — the same channel that exposes `state` to user PT functions.
// The remaining data fields (focusableMax, focusableClose, target) are
// internal-only (not in DialogState) and stay top-level refs.
const containerVisible = ref(props.visible)
const maximized = ref(false)
const focusableMax = ref<boolean | null>(null)
const focusableClose = ref<boolean | null>(null)
const target = ref<Element | null>(null)
const state = reactive({ containerVisible, maximized })

// DialogStyle reads `instance.maximized` (root class map) — exposed members
// are unref'd through the facade for style/PT callbacks.
const styleExposed = { maximized }

const base = useBaseComponent(props, { style: DialogStyle, state, exposed: styleExposed })

// Provide $pcDialog, $parentInstance and dialogRef (mirroring BaseDialog's
// provide topology; dialogRef kept for parity — computed over the _instance prop)
provide('$pcDialog', base.hostInstance)
provide('$parentInstance', base.hostInstance)
provide('dialogRef', computed(() => props._instance))

const attrs = useAttrs()
const slots = useSlots()

// The original's mutable custom options (non-reactive, per-instance) → closure
// lets. NB: the `focus` util import is renamed `focusElement` so the public
// `focus()` method does not shadow it (the original resolved the bare `focus`
// call to the import, the method to `this`).
let documentKeydownListener: ((event: KeyboardEvent) => void) | null = null
let container: HTMLElement | null = null
let mask: HTMLElement | null = null
let content: HTMLElement | null = null
let headerContainer: HTMLElement | null = null
let footerContainer: HTMLElement | null = null
// The Button component refs unset to undefined, not null (TieredMenu:92 form).
let maximizableButton: HTMLElement | null | undefined = null
let closeButton: HTMLElement | null | undefined = null
let styleElement: HTMLStyleElement | null = null
let dragging: boolean | null = null
let documentDragListener: ((event: MouseEvent) => void) | null = null
// onBeforeLeave calls the drag-end listener with no args — optional event.
let documentDragEndListener: ((event?: MouseEvent) => void) | null = null
let lastPageX: number | null = null
let lastPageY: number | null = null
let maskMouseDownTarget: EventTarget | null = null

// String `:is` names do not resolve script-setup bindings (resolveDynamicComponent
// checks the `components` option / global registry only), so the icon computeds
// return component objects instead — identical DOM output.
const maximizeIconComponent = computed(() => {
  return maximized.value
    ? (props.minimizeIcon ? 'span' : WindowMinimizeIcon)
    : props.maximizeIcon ? 'span' : WindowMaximizeIcon
})
const ariaLabelledById = computed(() => {
  return props.header != null || attrs['aria-labelledby'] !== null
    ? `${base.$id.value}_header`
    : null
})
const closeAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.close : undefined
})
const dataP = computed(() => {
  return cn({
    maximized: maximized.value,
    modal: props.modal,
  })
})

onUpdated(() => {
  if (props.visible) {
    containerVisible.value = props.visible
  }
})

onBeforeUnmount(() => {
  unbindDocumentState()
  unbindGlobalListeners()
  destroyStyle()

  if (mask && props.autoZIndex) {
    ZIndex.clear(mask)
  }

  container = null
  mask = null
})

onMounted(() => {
  if (props.breakpoints) {
    createStyle()
  }
})

function close() {
  emit('update:visible', false)
}
function onEnter() {
  emit('show')
  target.value = document.activeElement
  enableDocumentSettings()
  bindGlobalListeners()

  if (props.autoZIndex) {
    ZIndex.set('modal', mask!, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.modal)
  }
}
function onAfterEnter() {
  focus()
}
function onBeforeLeave() {
  if (props.modal) {
    !base.isUnstyled.value && addClass(mask!, 'p-overlay-mask-leave-active')
  }

  if (dragging && documentDragEndListener) {
    documentDragEndListener()
  }
}
function onLeave() {
  emit('hide')
  focusElement(target.value as HTMLElement)
  target.value = null
  focusableClose.value = null
  focusableMax.value = null
}
function onAfterLeave() {
  if (props.autoZIndex) {
    ZIndex.clear(mask!)
  }

  containerVisible.value = false
  unbindDocumentState()
  unbindGlobalListeners()
  emit('after-hide')
}
function onMaskMouseDown(event: MouseEvent) {
  maskMouseDownTarget = event.target
}
function onMaskMouseUp() {
  if (props.dismissableMask && props.modal && mask === maskMouseDownTarget) {
    close()
  }
}
function focus() {
  const findFocusableElement = (el: HTMLElement | null) => {
    return el && el.querySelector('[autofocus]')
  }

  let focusTarget = slots.footer && findFocusableElement(footerContainer)

  if (!focusTarget) {
    focusTarget = slots.header && findFocusableElement(headerContainer)

    if (!focusTarget) {
      focusTarget = slots.default && findFocusableElement(content)

      if (!focusTarget) {
        if (props.maximizable) {
          focusableMax.value = true
          focusTarget = maximizableButton
        }
        else {
          focusableClose.value = true
          focusTarget = closeButton
        }
      }
    }
  }

  if (focusTarget) {
    focusElement(focusTarget as HTMLElement, { focusVisible: true })
  }
}
function maximize(event: Event) {
  if (maximized.value) {
    maximized.value = false
    emit('unmaximize', event)
  }
  else {
    maximized.value = true
    emit('maximize', event)
  }

  if (!props.modal) {
    maximized.value
      ? blockBodyScroll()
      : unblockBodyScroll()
  }
}
function enableDocumentSettings() {
  if (props.modal || (!props.modal && props.blockScroll) || (props.maximizable && maximized.value)) {
    blockBodyScroll()
  }
}
function unbindDocumentState() {
  if (props.modal || (!props.modal && props.blockScroll) || (props.maximizable && maximized.value)) {
    unblockBodyScroll()
  }
}
function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Escape' && props.closeOnEscape && !event.isComposing) {
    close()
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
// Element template refs (:ref on plain divs — an element at runtime, never
// a component instance; the house ref signature).
function containerRef(el: Element | ComponentPublicInstance | null) {
  container = el as HTMLElement | null
}
function maskRef(el: Element | ComponentPublicInstance | null) {
  mask = el as HTMLElement | null
}
function contentRef(el: Element | ComponentPublicInstance | null) {
  content = el as HTMLElement | null
}
function headerContainerRef(el: Element | ComponentPublicInstance | null) {
  headerContainer = el as HTMLElement | null
}
function footerContainerRef(el: Element | ComponentPublicInstance | null) {
  footerContainer = el as HTMLElement | null
}

// Button component refs — read the component root (`$el`; TieredMenu:859
// form). Unset to undefined, not null.
function maximizableRef(el: Element | ComponentPublicInstance | null) {
  maximizableButton = el ? (el as ComponentPublicInstance).$el : undefined
}
function closeButtonRef(el: Element | ComponentPublicInstance | null) {
  closeButton = el ? (el as ComponentPublicInstance).$el : undefined
}
function createStyle() {
  if (!styleElement && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.head.appendChild(styleElement)

    let innerHTML = ''

    for (const breakpoint in props.breakpoints) {
      innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-dialog[${base.hostInstance.$attrSelector}] {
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
function initDrag(event: Event) {
  // closest() returns Element | null — the `!` keeps the ORIGINAL's
  // crash-on-null (house form, 1.6p find*HeaderAction).
  if ((event.target as Element).closest('div')!.getAttribute('data-pc-section') === 'headeractions') {
    return
  }

  if (props.draggable) {
    dragging = true
    lastPageX = (event as MouseEvent).pageX
    lastPageY = (event as MouseEvent).pageY

    container!.style.margin = '0'
    document.body.setAttribute('data-p-unselectable-text', 'true')
    !base.isUnstyled.value && addStyle(document.body, { 'user-select': 'none' })

    emit('dragstart', event)
  }
}
function bindGlobalListeners() {
  if (props.draggable) {
    bindDocumentDragListener()
    bindDocumentDragEndListener()
  }

  if (props.closeOnEscape) {
    bindDocumentKeyDownListener()
  }
}
function unbindGlobalListeners() {
  unbindDocumentDragListener()
  unbindDocumentDragEndListener()
  unbindDocumentKeyDownListener()
}
function bindDocumentDragListener() {
  documentDragListener = (event: MouseEvent) => {
    if (dragging) {
      const width = getOuterWidth(container)
      const height = getOuterHeight(container!)
      const deltaX = event.pageX - lastPageX!
      const deltaY = event.pageY - lastPageY!
      const offset = container!.getBoundingClientRect()
      const leftPos = offset.left + deltaX
      const topPos = offset.top + deltaY
      const viewport = getViewport()
      const containerComputedStyle = getComputedStyle(container!)
      const marginLeft = parseFloat(containerComputedStyle.marginLeft)
      const marginTop = parseFloat(containerComputedStyle.marginTop)

      container!.style.position = 'fixed'

      if (props.keepInViewport) {
        if (leftPos >= props.minX && leftPos + width < viewport.width) {
          lastPageX = event.pageX
          container!.style.left = `${leftPos - marginLeft}px`
        }

        if (topPos >= props.minY && topPos + height < viewport.height) {
          lastPageY = event.pageY
          container!.style.top = `${topPos - marginTop}px`
        }
      }
      else {
        lastPageX = event.pageX
        container!.style.left = `${leftPos - marginLeft}px`
        lastPageY = event.pageY
        container!.style.top = `${topPos - marginTop}px`
      }
    }
  }

  window.document.addEventListener('mousemove', documentDragListener)
}
function unbindDocumentDragListener() {
  if (documentDragListener) {
    window.document.removeEventListener('mousemove', documentDragListener)
    documentDragListener = null
  }
}
function bindDocumentDragEndListener() {
  documentDragEndListener = (event?: MouseEvent) => {
    if (dragging) {
      dragging = false
      document.body.removeAttribute('data-p-unselectable-text')
      !base.isUnstyled.value && (document.body.style.userSelect = '')

      emit('dragend', event)
    }
  }

  window.document.addEventListener('mouseup', documentDragEndListener)
}
function unbindDocumentDragEndListener() {
  if (documentDragEndListener) {
    window.document.removeEventListener('mouseup', documentDragEndListener)
    documentDragEndListener = null
  }
}
</script>

<template>
  <Portal :append-to="appendTo">
    <div v-if="containerVisible" :ref="maskRef" :class="base.cx('mask')" :style="base.sx('mask', true, { position, modal })" :data-p="dataP" v-bind="base.ptm('mask')" @mousedown="onMaskMouseDown" @mouseup="onMaskMouseUp">
      <transition name="p-dialog" appear v-bind="base.ptm('transition')" @enter="onEnter" @after-enter="onAfterEnter" @before-leave="onBeforeLeave" @leave="onLeave" @after-leave="onAfterLeave">
        <div v-if="visible" :ref="containerRef" v-focustrap="{ disabled: !modal }" :class="base.cx('root')" :style="base.sx('root')" role="dialog" :aria-labelledby="ariaLabelledById ?? undefined" :aria-modal="modal" :data-p="dataP" v-bind="base.ptmi('root')">
          <slot v-if="$slots.container" name="container" :closeCallback="close" :maximizeCallback="(event: Event) => maximize(event)" :initDragCallback="initDrag" />
          <template v-else>
            <div v-if="showHeader" :ref="headerContainerRef" :class="base.cx('header')" v-bind="base.ptm('header')" @mousedown="initDrag">
              <slot name="header" :class="base.cx('title')">
                <span v-if="header" :id="ariaLabelledById" :class="base.cx('title')" v-bind="base.ptm('title')">{{ header }}</span>
              </slot>
              <div :class="base.cx('headerActions')" v-bind="base.ptm('headerActions')">
                <slot v-if="maximizable" name="maximizebutton" :maximized="maximized" :maximizeCallback="(event: Event) => maximize(event)">
                  <Button
                    :ref="maximizableRef"
                    :autofocus="focusableMax as boolean"
                    :class="base.cx('pcMaximizeButton')"
                    :tabindex="maximizable ? '0' : '-1'"
                    :unstyled="unstyled"
                    v-bind="maximizeButtonProps"
                    :pt="base.ptm('pcMaximizeButton')"
                    data-pc-group-section="headericon"
                    @click="maximize"
                  >
                    <template #icon="slotProps">
                      <slot name="maximizeicon" :maximized="maximized">
                        <component :is="maximizeIconComponent" :class="[slotProps.class, maximized ? minimizeIcon : maximizeIcon]" v-bind="base.ptm('pcMaximizeButton').icon" />
                      </slot>
                    </template>
                  </Button>
                </slot>
                <slot v-if="closable" name="closebutton" :closeCallback="close">
                  <Button
                    :ref="closeButtonRef"
                    :autofocus="focusableClose as boolean"
                    :class="base.cx('pcCloseButton')"
                    :aria-label="closeAriaLabel"
                    :unstyled="unstyled"
                    v-bind="closeButtonProps"
                    :pt="base.ptm('pcCloseButton')"
                    data-pc-group-section="headericon"
                    @click="close"
                  >
                    <template #icon="slotProps">
                      <slot name="closeicon">
                        <component :is="closeIcon ? 'span' : TimesIcon" :class="[closeIcon, slotProps.class]" v-bind="base.ptm('pcCloseButton').icon" />
                      </slot>
                    </template>
                  </Button>
                </slot>
              </div>
            </div>
            <div :ref="contentRef" :class="[base.cx('content'), contentClass]" :style="contentStyle" :data-p="dataP" v-bind="{ ...contentProps, ...base.ptm('content') }">
              <slot />
            </div>
            <div v-if="footer || $slots.footer" :ref="footerContainerRef" :class="base.cx('footer')" v-bind="base.ptm('footer')">
              <slot name="footer">
                {{ footer }}
              </slot>
            </div>
          </template>
        </div>
      </transition>
    </div>
  </Portal>
</template>
