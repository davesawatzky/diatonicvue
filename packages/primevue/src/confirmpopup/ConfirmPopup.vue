<script setup lang="ts">
import { $dt } from '@primeuix/styled'
import { absolutePosition, addClass, focus as focusElement, getOffset, isTouchDevice } from '@primeuix/utils/dom'
import { ZIndex } from '@primeuix/utils/zindex'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@primevue/core/utils'
import Button from 'primevue/button'
import ConfirmationEventBus from 'primevue/confirmationeventbus'
import ConfirmPopupStyle from 'primevue/confirmpopup/style'
import vFocustrap from 'primevue/focustrap'
import OverlayEventBus from 'primevue/overlayeventbus'
import Portal from 'primevue/portal'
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
const confirmation = ref<any>(null)
const autoFocusAccept = ref<any>(null)
const autoFocusReject = ref<any>(null)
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
let target: any = null
let outsideClickListener: any = null
let scrollHandler: any = null
let resizeListener: any = null
let container: any = null
let confirmListener: any = null
let closeListener: any = null

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- message (kept for API parity; the original's template reads confirmation.message directly)
const message = computed(() => {
  return confirmation.value ? confirmation.value.message : null
})

const acceptLabel = computed(() => {
  if (confirmation.value) {
    // Local renamed from the original's `confirmation` — in `<script setup>`
    // a same-named local TDZ-shadows the outer ref on the right-hand side.
    const confirmationOptions = confirmation.value

    return confirmationOptions.acceptLabel || confirmationOptions.acceptProps?.label || base.hostInstance.$primevue.config.locale.accept
  }

  return base.hostInstance.$primevue.config.locale.accept
})

const rejectLabel = computed(() => {
  if (confirmation.value) {
    const confirmationOptions = confirmation.value

    return confirmationOptions.rejectLabel || confirmationOptions.rejectProps?.label || base.hostInstance.$primevue.config.locale.reject
  }

  return base.hostInstance.$primevue.config.locale.reject
})

// The dead false-branch ternary is preserved verbatim (byte-fidelity bar).
const acceptIcon = computed(() => {
  return confirmation.value
    ? confirmation.value.acceptIcon
    : confirmation.value?.acceptProps ? confirmation.value.acceptProps.icon : null
})

const rejectIcon = computed(() => {
  return confirmation.value
    ? confirmation.value.rejectIcon
    : confirmation.value?.rejectProps ? confirmation.value.rejectProps.icon : null
})

onMounted(() => {
  confirmListener = (options: any) => {
    if (!options) {
      return
    }

    if (options.group === props.group) {
      confirmation.value = options
      target = options.target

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
  ConfirmationEventBus.off('confirm', confirmListener)
  ConfirmationEventBus.off('close', closeListener)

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
  if (confirmation.value.accept) {
    confirmation.value.accept()
  }

  visible.value = false
}

function reject() {
  if (confirmation.value.reject) {
    confirmation.value.reject()
  }

  visible.value = false
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- onHide (kept for API parity; the original's template never binds it either — external callers only)
function onHide() {
  if (confirmation.value.onHide) {
    confirmation.value.onHide()
  }

  visible.value = false
}

function onAcceptKeydown(event: any) {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
    accept()
    focusElement(target)
    event.preventDefault()
  }
}

function onRejectKeydown(event: any) {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
    reject()
    focusElement(target)
    event.preventDefault()
  }
}

function onEnter(el: any) {
  autoFocusAccept.value = !!(confirmation.value.defaultFocus === undefined || confirmation.value.defaultFocus === 'accept')
  autoFocusReject.value = confirmation.value.defaultFocus === 'reject'

  target = target || document.activeElement

  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  ZIndex.set('overlay', el, base.hostInstance.$primevue.config.zIndex.overlay)
}

function onAfterEnter() {
  focus()
}

function onLeave() {
  autoFocusAccept.value = null
  autoFocusReject.value = null

  focusElement(target)
  target = null

  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()
}

function onAfterLeave(el: any) {
  ZIndex.clear(el)
}

function alignOverlay() {
  absolutePosition(container, target, false)

  const containerOffset = getOffset(container)
  const targetOffset = getOffset(target)
  let arrowLeft = 0

  if (containerOffset.left < targetOffset.left) {
    arrowLeft = (targetOffset.left as number) - (containerOffset.left as number)
  }

  container.style.setProperty($dt('confirmpopup.arrow.left').name, `${arrowLeft}px`)

  if (containerOffset.top < targetOffset.top) {
    container.setAttribute('data-p-confirmpopup-flipped', 'true')
    !base.isUnstyled.value && addClass(container, 'p-confirmpopup-flipped')
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: any) => {
      if (visible.value && container && !container.contains(event.target) && !isTargetClicked(event)) {
        if (confirmation.value.onHide) {
          confirmation.value.onHide()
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
  const focusTarget = container.querySelector('[autofocus]')

  if (focusTarget) {
    focusTarget.focus({ preventScroll: true }) // Firefox requires preventScroll
  }
}

function isTargetClicked(event: any) {
  return target && (target === event.target || target.contains(event.target))
}

function containerRef(el: any) {
  container = el
}

function onOverlayClick(event: any) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target,
  })
}

function onOverlayKeydown(event: any) {
  if (event.code === 'Escape') {
    ConfirmationEventBus.emit('close', closeListener)
    focusElement(target)
  }
}
</script>

<template>
  <Portal>
    <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onEnter" @after-enter="onAfterEnter" @leave="onLeave" @after-leave="onAfterLeave">
      <div v-if="visible" :ref="containerRef" v-focustrap role="alertdialog" :class="base.cx('root')" :aria-modal="visible" v-bind="base.ptmi('root')" @click="onOverlayClick" @keydown="onOverlayKeydown">
        <slot v-if="$slots.container" name="container" :message="confirmation" :accept-callback="accept" :reject-callback="reject" />
        <template v-else>
          <template v-if="!$slots.message">
            <div :class="base.cx('content')" v-bind="base.ptm('content')">
              <slot name="icon">
                <component :is="$slots.icon" v-if="$slots.icon" :class="base.cx('icon')" />
                <span v-else-if="confirmation.icon" :class="[confirmation.icon, base.cx('icon')]" v-bind="base.ptm('icon')" />
              </slot>
              <span :class="base.cx('message')" v-bind="base.ptm('message')">{{ confirmation.message }}</span>
            </div>
          </template>
          <component :is="$slots.message" v-else :message="confirmation" />
          <div :class="base.cx('footer')" v-bind="base.ptm('footer')">
            <Button
              :class="[base.cx('pcRejectButton'), confirmation.rejectClass]"
              :autofocus="autoFocusReject"
              :unstyled="unstyled"
              :size="confirmation.rejectProps?.size || 'small'"
              :text="confirmation.rejectProps?.text || false"
              v-bind="confirmation.rejectProps"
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
              :class="[base.cx('pcAcceptButton'), confirmation.acceptClass]"
              :autofocus="autoFocusAccept"
              :unstyled="unstyled"
              :size="confirmation.acceptProps?.size || 'small'"
              v-bind="confirmation.acceptProps"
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
