<script setup lang="ts">
import type { ConfirmationOptions } from 'diatonicvue/confirmationoptions'
import type { ComponentPublicInstance } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import { $dt } from 'diatonicuix/styled'
import { absolutePosition, addClass, focus as focusElement, getOffset, isTouchDevice } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Button from 'diatonicvue/button'
import ConfirmationEventBus from 'diatonicvue/confirmationeventbus'
import ConfirmPopupStyle from 'diatonicvue/confirmpopup/style'
import vFocustrap from 'diatonicvue/focustrap'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref } from 'vue'

defineOptions({
  name: 'ConfirmPopup',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseConfirmPopup.vue props (verbatim — <script setup> has no props inheritance)
  group: String,
})

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (ConfirmPopup.d.ts declares ConfirmPopupState
// { visible, confirmation }); autoFocusAccept/autoFocusReject are
// internal-only (not in ConfirmPopupState) and stay top-level refs.
const visible = ref(false)
const confirmation = ref<ConfirmationOptions | null>(null)
const autoFocusAccept = ref<boolean | null>(null)
const autoFocusReject = ref<boolean | null>(null)
const state = reactive({ visible, confirmation })

// ConfirmPopupStyle is a pure class map (no instance reads) — no styleExposed.
const base = useBaseComponent(props, { style: ConfirmPopupStyle, state })

// Provide topology mirrors BaseConfirmPopup's provide() ($pcConfirmPopup/
// $parentInstance: this) via the hostInstance facade.
provide('$pcConfirmPopup', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// The original's mutable instance fields (root-level options + data()'s
// reactive `target`) → closure lets. `target` was reactive data in the
// original but is only ever read from JS (never the template), so a closure
// let is behavior-identical (Popover 6a precedent for the mutable custom
// options). `container` is set through the containerRef template ref.
let target: HTMLElement | null | undefined = null
let outsideClickListener: ((event: Event) => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let container: HTMLElement | null = null
let confirmListener: ((options: unknown) => void) | null = null
let closeListener: (() => void) | null = null

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- message (kept for API parity; the original's template reads confirmation.message directly)
const message = computed(() => {
  return confirmation.value ? confirmation.value.message : null
})

const acceptLabel = computed(() => {
  if (confirmation.value) {
    // Local renamed from the original's `confirmation` — in `<script setup>`
    // a same-named local TDZ-shadows the outer ref on the right-hand side.
    const confirmationOptions = confirmation.value

    return confirmationOptions.acceptLabel || confirmationOptions.acceptProps?.label || base.hostInstance.$diatonicvue.config.locale.accept
  }

  return base.hostInstance.$diatonicvue.config.locale.accept
})

const rejectLabel = computed(() => {
  if (confirmation.value) {
    const confirmationOptions = confirmation.value

    return confirmationOptions.rejectLabel || confirmationOptions.rejectProps?.label || base.hostInstance.$diatonicvue.config.locale.reject
  }

  return base.hostInstance.$diatonicvue.config.locale.reject
})

// The dead false-branch ternary is preserved (byte-fidelity bar); `!`
// assertions type the provably-null branch (the reads never execute).
const acceptIcon = computed(() => {
  return confirmation.value
    ? confirmation.value.acceptIcon
    : confirmation.value!.acceptProps ? confirmation.value!.acceptProps.icon : null
})

const rejectIcon = computed(() => {
  return confirmation.value
    ? confirmation.value.rejectIcon
    : confirmation.value!.rejectProps ? confirmation.value!.rejectProps.icon : null
})

onMounted(() => {
  confirmListener = (options: unknown) => {
    if (!options) {
      return
    }

    if ((options as ConfirmationOptions).group === props.group) {
      confirmation.value = options as ConfirmationOptions
      target = (options as ConfirmationOptions).target

      if (confirmation.value.onShow) {
        confirmation.value.onShow()
      }

      visible.value = true
    }
  }

  closeListener = () => {
    visible.value = false
    confirmation.value = null
  }

  ConfirmationEventBus.on('confirm', confirmListener)
  ConfirmationEventBus.on('close', closeListener)
})

onBeforeUnmount(() => {
  ConfirmationEventBus.off('confirm', confirmListener!)
  ConfirmationEventBus.off('close', closeListener!)

  unbindOutsideClickListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  unbindResizeListener()

  if (container) {
    ZIndex.clear(container)
    container = null
  }

  target = null
  confirmation.value = null
})

function accept() {
  if (confirmation.value!.accept) {
    confirmation.value!.accept()
  }

  visible.value = false
}

function reject() {
  if (confirmation.value!.reject) {
    confirmation.value!.reject()
  }

  visible.value = false
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- onHide (kept for API parity; the original's template never binds it either — external callers only)
function onHide() {
  if (confirmation.value!.onHide) {
    confirmation.value!.onHide()
  }

  visible.value = false
}

function onAcceptKeydown(event: KeyboardEvent) {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
    accept()
    focusElement(target!)
    event.preventDefault()
  }
}

function onRejectKeydown(event: KeyboardEvent) {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
    reject()
    focusElement(target!)
    event.preventDefault()
  }
}

function onEnter(el: Element) {
  autoFocusAccept.value = !!(confirmation.value!.defaultFocus === undefined || confirmation.value!.defaultFocus === 'accept')
  autoFocusReject.value = confirmation.value!.defaultFocus === 'reject'

  target = target || (document.activeElement as HTMLElement | null)

  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  ZIndex.set('overlay', el as HTMLElement, base.hostInstance.$diatonicvue.config.zIndex.overlay)
}

function onAfterEnter() {
  focus()
}

function onLeave() {
  autoFocusAccept.value = null
  autoFocusReject.value = null

  focusElement(target!)
  target = null

  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()
}

function onAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
}

function alignOverlay() {
  absolutePosition(container!, target!, false)

  const containerOffset = getOffset(container)
  const targetOffset = getOffset(target)
  let arrowLeft = 0

  if (containerOffset.left < targetOffset.left) {
    arrowLeft = (targetOffset.left as number) - (containerOffset.left as number)
  }

  container!.style.setProperty($dt('confirmpopup.arrow.left').name, `${arrowLeft}px`)

  if (containerOffset.top < targetOffset.top) {
    container!.setAttribute('data-p-confirmpopup-flipped', 'true')
    !base.isUnstyled.value && addClass(container!, 'p-confirmpopup-flipped')
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      if (visible.value && container && !container.contains(event.target as Node | null) && !isTargetClicked(event)) {
        if (confirmation.value!.onHide) {
          confirmation.value!.onHide()
        }

        visible.value = false
      }
      else {
        alignOverlay()
      }
    }

    document.addEventListener('click', outsideClickListener)
  }
}

function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener)
    outsideClickListener = null
  }
}

function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(target, () => {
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

function focus() {
  const focusTarget = container!.querySelector('[autofocus]')

  if (focusTarget) {
    // querySelector yields Element — the autofocus target is an HTML
    // element at runtime (Dialog:285/334 seam form).
    ;(focusTarget as HTMLElement).focus({ preventScroll: true }) // Firefox requires preventScroll
  }
}

function isTargetClicked(event: Event) {
  // click targets are always nodes at runtime (TieredMenu:618 form)
  return target && (target === event.target || target.contains(event.target as Node | null))
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target,
  })
}

function onOverlayKeydown(event: KeyboardEvent) {
  if (event.code === 'Escape') {
    ConfirmationEventBus.emit('close', closeListener)
    focusElement(target!)
  }
}
</script>

<template>
  <Portal>
    <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onEnter" @after-enter="onAfterEnter" @leave="onLeave" @after-leave="onAfterLeave">
      <div v-if="visible" :ref="containerRef" v-focustrap role="alertdialog" :class="base.cx('root')" :aria-modal="visible" v-bind="base.ptmi('root')" @click="onOverlayClick" @keydown="onOverlayKeydown">
        <slot v-if="$slots.container" name="container" :message="confirmation" :acceptCallback="accept" :rejectCallback="reject" />
        <template v-else>
          <template v-if="!$slots.message">
            <div :class="base.cx('content')" v-bind="base.ptm('content')">
              <slot name="icon">
                <component :is="$slots.icon" v-if="$slots.icon" :class="base.cx('icon')" />
                <span v-else-if="(confirmation as ConfirmationOptions).icon" :class="[(confirmation as ConfirmationOptions).icon, base.cx('icon')]" v-bind="base.ptm('icon')" />
              </slot>
              <span :class="base.cx('message')" v-bind="base.ptm('message')">{{ (confirmation as ConfirmationOptions).message }}</span>
            </div>
          </template>
          <component :is="$slots.message" v-else :message="confirmation" />
          <div :class="base.cx('footer')" v-bind="base.ptm('footer')">
            <Button
              :class="[base.cx('pcRejectButton'), (confirmation as ConfirmationOptions).rejectClass]"
              :autofocus="autoFocusReject as boolean"
              :unstyled="unstyled"
              :size="(confirmation as ConfirmationOptions).rejectProps?.size || 'small'"
              :text="(confirmation as ConfirmationOptions).rejectProps?.text || false"
              v-bind="(confirmation as ConfirmationOptions).rejectProps"
              :label="rejectLabel"
              :pt="base.ptm('pcRejectButton')"
              @click="reject()"
              @keydown="onRejectKeydown"
            >
              <template v-if="rejectIcon || $slots.rejecticon" #icon="iconProps">
                <slot name="rejecticon">
                  <span :class="[rejectIcon, iconProps.class]" v-bind="base.ptm('pcRejectButton').icon" data-pc-section="rejectbuttonicon" />
                </slot>
              </template>
            </Button>
            <Button
              :class="[base.cx('pcAcceptButton'), (confirmation as ConfirmationOptions).acceptClass]"
              :autofocus="autoFocusAccept as boolean"
              :unstyled="unstyled"
              :size="(confirmation as ConfirmationOptions).acceptProps?.size || 'small'"
              v-bind="(confirmation as ConfirmationOptions).acceptProps"
              :label="acceptLabel"
              :pt="base.ptm('pcAcceptButton')"
              @click="accept()"
              @keydown="onAcceptKeydown"
            >
              <template v-if="acceptIcon || $slots.accepticon" #icon="iconProps">
                <slot name="accepticon">
                  <span :class="[acceptIcon, iconProps.class]" v-bind="base.ptm('pcAcceptButton').icon" data-pc-section="acceptbuttonicon" />
                </slot>
              </template>
            </Button>
          </div>
        </template>
      </div>
    </transition>
  </Portal>
</template>
