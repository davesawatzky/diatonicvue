<script setup lang="ts">
import { cn } from '@primeuix/utils'
import { addClass, focus as focusElement } from '@primeuix/utils/dom'
import { ZIndex } from '@primeuix/utils/zindex'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'
import DrawerStyle from 'primevue/drawer/style'
import vFocustrap from 'primevue/focustrap'
import Portal from 'primevue/portal'
import { blockBodyScroll, unblockBodyScroll } from 'primevue/utils'
import { computed, onBeforeUnmount, onUpdated, provide, reactive, ref, useSlots, watch } from 'vue'

// NB: `container` is the original's options-object field (always null — it was
// never assigned through `this`); Drawer.spec asserts `Drawer.container`.
defineOptions({
  name: 'Drawer',
  inheritAttrs: false,
  container: null,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseDrawer.vue props (verbatim — <script setup> has no props inheritance)
  visible: {
    type: Boolean,
    default: false,
  },
  position: {
    type: String,
    default: 'left',
  },
  header: {
    type: null,
    default: null,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  dismissable: {
    type: Boolean,
    default: true,
  },
  showCloseIcon: {
    type: Boolean,
    default: true,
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
  closeIcon: {
    type: String,
    default: undefined,
  },
  modal: {
    type: Boolean,
    default: true,
  },
  blockScroll: {
    type: Boolean,
    default: false,
  },
  closeOnEscape: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits([
  'update:visible',
  'show',
  'after-show',
  'hide',
  'after-hide',
  'before-hide',
])

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (Drawer.d.ts declares DrawerState { containerVisible }) —
// the same channel that exposes `state` to user PT functions.
const containerVisible = ref(props.visible)
const state = reactive({ containerVisible })

// DrawerStyle reads `instance.containerVisible` and `instance.fullScreen`
// (class maps) — exposed members are unref'd through the facade.
const fullScreen = computed(() => props.position === 'full')
const styleExposed = { containerVisible, fullScreen }

const base = useBaseComponent(props, { style: DrawerStyle, state, exposed: styleExposed })

// Provide $pcDrawer and $parentInstance (mirroring BaseDrawer's provide topology)
provide('$pcDrawer', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const slots = useSlots()

// The original's mutable custom options (non-reactive, per-instance) → closure
// lets. NB: the `focus` util import is renamed `focusElement` so the public
// `focus()` method does not shadow it (the original resolved the bare `focus`
// call to the import, the method to `this`).
let container: any = null
let mask: any = null
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only in the original too (content stored via contentRef, never read); kept for structural parity
let content: any = null
let headerContainer: any = null
let footerContainer: any = null
let closeButton: any = null
let outsideClickListener: any = null
let documentKeydownListener: any = null

// String `:is` names do not resolve script-setup bindings (resolveDynamicComponent
// checks the `components` option / global registry only), so the close icon
// returns the component object instead — identical DOM output.
const closeAriaLabel = computed(() => {
  return base.hostInstance.$primevue.config.locale.aria ? base.hostInstance.$primevue.config.locale.aria.close : undefined
})
const dataP = computed(() => {
  return cn({
    'full-screen': props.position === 'full',
    [props.position]: props.position,
    'open': containerVisible.value,
    'modal': props.modal,
  })
})

// NB: NON-immediate — mirrors the original's `watch: { dismissable }`. The
// initial outside-click binding happens via enableDocumentSettings (onAfterEnter).
watch(() => props.dismissable, (newValue) => {
  if (newValue && !props.modal) {
    bindOutsideClickListener()
  }
  else {
    unbindOutsideClickListener()
  }
})

onUpdated(() => {
  if (props.visible) {
    containerVisible.value = props.visible
  }
})

onBeforeUnmount(() => {
  disableDocumentSettings()

  if (mask && props.autoZIndex) {
    ZIndex.clear(mask)
  }

  container = null
  mask = null
})

function hide() {
  emit('update:visible', false)
}
function onEnter() {
  emit('show')
  focus()
  bindDocumentKeyDownListener()

  if (props.autoZIndex) {
    ZIndex.set('modal', mask, props.baseZIndex || base.hostInstance.$primevue.config.zIndex.modal)
  }
}
function onAfterEnter() {
  enableDocumentSettings()
  emit('after-show')
}
function onBeforeLeave() {
  if (props.modal) {
    !base.isUnstyled.value && addClass(mask, 'p-overlay-mask-leave-active')
  }

  emit('before-hide')
}
function onLeave() {
  emit('hide')
}
function onAfterLeave() {
  if (props.autoZIndex) {
    ZIndex.clear(mask)
  }

  unbindDocumentKeyDownListener()
  containerVisible.value = false
  disableDocumentSettings()
  emit('after-hide')
}
function onMaskClick(event: any) {
  if (props.dismissable && props.modal && mask === event.target) {
    hide()
  }
}
function focus() {
  const findFocusableElement = (el: any) => {
    return el && el.querySelector('[autofocus]')
  }

  let focusTarget = slots.header && findFocusableElement(headerContainer)

  if (!focusTarget) {
    focusTarget = slots.default && findFocusableElement(container)

    if (!focusTarget) {
      focusTarget = slots.footer && findFocusableElement(footerContainer)

      if (!focusTarget) {
        focusTarget = closeButton
      }
    }
  }

  focusTarget && focusElement(focusTarget)
}
function enableDocumentSettings() {
  if (props.dismissable && !props.modal) {
    bindOutsideClickListener()
  }

  if (props.blockScroll) {
    blockBodyScroll()
  }
}
function disableDocumentSettings() {
  unbindOutsideClickListener()

  if (props.blockScroll) {
    unblockBodyScroll()
  }
}
function onKeydown(event: any) {
  if (event.code === 'Escape' && props.closeOnEscape) {
    hide()
  }
}
function containerRef(el: any) {
  container = el
}
function maskRef(el: any) {
  mask = el
}
function contentRef(el: any) {
  content = el
}
function headerContainerRef(el: any) {
  headerContainer = el
}
function footerContainerRef(el: any) {
  footerContainer = el
}
function closeButtonRef(el: any) {
  closeButton = el ? el.$el : undefined
}
function bindDocumentKeyDownListener() {
  if (!documentKeydownListener) {
    documentKeydownListener = onKeydown
    document.addEventListener('keydown', documentKeydownListener)
  }
}
function unbindDocumentKeyDownListener() {
  if (documentKeydownListener) {
    document.removeEventListener('keydown', documentKeydownListener)
    documentKeydownListener = null
  }
}
function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: any) => {
      if (isOutsideClicked(event)) {
        hide()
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
function isOutsideClicked(event: any) {
  return container && !container.contains(event.target)
}
</script>

<template>
  <Portal>
    <div v-if="containerVisible" :ref="maskRef" :class="base.cx('mask')" :style="base.sx('mask', true, { position, modal })" :data-p="dataP" v-bind="base.ptm('mask')" @mousedown="onMaskClick">
      <transition name="p-drawer" appear v-bind="base.ptm('transition')" @enter="onEnter" @after-enter="onAfterEnter" @before-leave="onBeforeLeave" @leave="onLeave" @after-leave="onAfterLeave">
        <div
          v-if="visible" :ref="containerRef" v-focustrap :class="base.cx('root')" :style="base.sx('root')" :role="modal ? 'dialog' : 'complementary'" :aria-modal="modal ? true : undefined"
          :data-p="dataP" v-bind="base.ptmi('root')"
        >
          <slot v-if="$slots.container" name="container" :close-callback="hide" />
          <template v-else>
            <div :ref="headerContainerRef" :class="base.cx('header')" v-bind="base.ptm('header')">
              <slot name="header" :class="base.cx('title')">
                <div v-if="header" :class="base.cx('title')" v-bind="base.ptm('title')">
                  {{ header }}
                </div>
              </slot>
              <slot v-if="showCloseIcon" name="closebutton" :close-callback="hide">
                <Button
                  :ref="closeButtonRef" type="button" :class="base.cx('pcCloseButton')" :aria-label="closeAriaLabel" :unstyled="unstyled" v-bind="closeButtonProps" :pt="base.ptm('pcCloseButton')"
                  data-pc-group-section="iconcontainer" @click="hide"
                >
                  <template #icon="slotProps">
                    <slot name="closeicon">
                      <component :is="closeIcon ? 'span' : TimesIcon" :class="[closeIcon, slotProps.class]" v-bind="base.ptm('pcCloseButton').icon" />
                    </slot>
                  </template>
                </Button>
              </slot>
            </div>
            <div :ref="contentRef" :class="base.cx('content')" v-bind="base.ptm('content')">
              <slot />
            </div>
            <div v-if="$slots.footer" :ref="footerContainerRef" :class="base.cx('footer')" v-bind="base.ptm('footer')">
              <slot name="footer" />
            </div>
          </template>
        </div>
      </transition>
    </div>
  </Portal>
</template>
