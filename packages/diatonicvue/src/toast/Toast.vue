<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { ToastMessageOptions } from './Toast'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { setAttribute } from 'diatonicuix/utils/dom'
import { isEmpty } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Portal from 'diatonicvue/portal'
import ToastStyle from 'diatonicvue/toast/style'
import ToastEventBus from 'diatonicvue/toasteventbus'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref } from 'vue'
import ToastMessage from './ToastMessage.vue'

defineOptions({
  name: 'Toast',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseToast.vue props (verbatim — <script setup> has no props inheritance)
  group: {
    type: String,
    default: null,
  },
  position: {
    type: String,
    default: 'top-right',
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  breakpoints: {
    type: Object,
    default: null,
  },
  closeIcon: {
    type: String,
    default: undefined,
  },
  infoIcon: {
    type: String,
    default: undefined,
  },
  warnIcon: {
    type: String,
    default: undefined,
  },
  errorIcon: {
    type: String,
    default: undefined,
  },
  successIcon: {
    type: String,
    default: undefined,
  },
  closeButtonProps: {
    type: null,
    default: null,
  },
  onMouseEnter: {
    type: Function,
    default: undefined,
  },
  onMouseLeave: {
    type: Function,
    default: undefined,
  },
  onClick: {
    type: Function,
    default: undefined,
  },
})

const emit = defineEmits(['close', 'life-end'])

// The original's `add` assigns `message.id ??= messageIdx++` at runtime —
// the public ToastMessageOptions declares no id → local intersection.
type ToastMessageEntry = ToastMessageOptions & { id?: number }

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` / PT `state` context (Toast.d.ts declares ToastState
// { messages }); top-level ref so VTU's mount `data()` option and `setData`
// (which merge into setupState) land on it.
const messages = ref<ToastMessageEntry[]>([])
const state = reactive({
  messages,
})

// The original's mutable instance field (root-level custom option) →
// closure let. `container` is set through the containerRef template ref.
let styleElement: HTMLStyleElement | null = null
let container: HTMLElement | null = null

// ToastStyle reads props only (zero instance reads) → no styleExposed. The
// public methods (add/remove/onRemoveAllGroups/... — Toast.spec calls them
// through wrapper.vm) stay top-level setup bindings and are deliberately NOT
// in `exposed` (VTU reads `exposed` before setupState).
const base = useBaseComponent(props, {
  style: ToastStyle,
  state,
})

// Provide topology mirrors BaseToast's provide() ($pcToast/$parentInstance:
// this) via the hostInstance facade.
provide('$pcToast', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const dataP = computed(() => {
  return cn({
    [props.position]: props.position,
  })
})

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function add(message: ToastMessageEntry) {
  message.id ??= messageIdx++

  messages.value = [...messages.value, message]
}

function remove(params: { message: ToastMessageEntry, type: 'close' | 'life-end' }) {
  const index = messages.value.findIndex(m => m.id === params.message.id)

  if (index !== -1) {
    messages.value.splice(index, 1)
    emit(params.type, { message: params.message })
  }
}

function onAdd(message: unknown) {
  if (props.group == (message as ToastMessageEntry).group) {
    add(message as ToastMessageEntry)
  }
}

function onRemove(message: unknown) {
  remove({ message: message as ToastMessageEntry, type: 'close' })
}

function onRemoveGroup(group: unknown) {
  if (props.group === group) {
    messages.value = []
  }
}

function onRemoveAllGroups() {
  messages.value.forEach(message => emit('close', { message }))
  messages.value = []
}

function onEnter() {
  if (props.autoZIndex) {
    ZIndex.set('modal', container!, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.modal)
  }
}

function onLeave() {
  if (container && props.autoZIndex && isEmpty(messages.value)) {
    setTimeout(() => {
      ZIndex.clear(container!)
    }, 200)
  }
}

function createStyle() {
  if (!styleElement && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.head.appendChild(styleElement)

    let innerHTML = ''

    for (const breakpoint in props.breakpoints) {
      let breakpointStyle = ''

      for (const styleProp in props.breakpoints[breakpoint]) {
        breakpointStyle += `${styleProp}:${props.breakpoints[breakpoint][styleProp]}!important;`
      }

      innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-toast[${base.$attrSelector}] {
                                ${breakpointStyle}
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

onMounted(() => {
  ToastEventBus.on('add', onAdd)
  ToastEventBus.on('remove', onRemove)
  ToastEventBus.on('remove-group', onRemoveGroup)
  ToastEventBus.on('remove-all-groups', onRemoveAllGroups)

  if (props.breakpoints) {
    createStyle()
  }
})

onBeforeUnmount(() => {
  destroyStyle()

  if (container && props.autoZIndex) {
    ZIndex.clear(container)
  }

  ToastEventBus.off('add', onAdd)
  ToastEventBus.off('remove', onRemove)
  ToastEventBus.off('remove-group', onRemoveGroup)
  ToastEventBus.off('remove-all-groups', onRemoveAllGroups)
})
</script>

<script lang="ts">
// Module-scope shared message counter (original: `let messageIdx = 0` at
// module scope, shared across every Toast instance). Kept in a plain
// <script> block because <script setup> contents run per instance — the
// Vue compiler hoists it to module scope regardless of block order.
let messageIdx = 0
</script>

<template>
  <Portal>
    <div :ref="containerRef" :class="base.cx('root')" :style="base.sx('root', true, { position })" :data-p="dataP" v-bind="base.ptmi('root')">
      <transition-group name="p-toast-message" tag="div" v-bind="{ ...base.ptm('transition') }" @enter="onEnter" @leave="onLeave">
        <ToastMessage
          v-for="msg of messages"
          :key="msg.id"
          :message="msg"
          :templates="$slots"
          :close-icon="closeIcon"
          :info-icon="infoIcon"
          :warn-icon="warnIcon"
          :error-icon="errorIcon"
          :success-icon="successIcon"
          :close-button-props="closeButtonProps"
          :on-mouse-enter="onMouseEnter"
          :on-mouse-leave="onMouseLeave"
          :on-click="onClick"
          :unstyled="unstyled"
          :pt="pt"
          @close="remove($event)"
        />
      </transition-group>
    </div>
  </Portal>
</template>
