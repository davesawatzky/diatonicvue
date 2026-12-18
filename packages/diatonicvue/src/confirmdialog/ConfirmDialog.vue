<script setup lang="ts">
import type { ConfirmationOptions } from 'diatonicvue/confirmationoptions'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import Button from 'diatonicvue/button'
import ConfirmationEventBus from 'diatonicvue/confirmationeventbus'
import ConfirmDialogStyle from 'diatonicvue/confirmdialog/style'
import Dialog from 'diatonicvue/dialog'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref } from 'vue'

defineOptions({
  name: 'ConfirmDialog',
})

const props = defineProps({
  ...baseComponentProps,
  // BaseConfirmDialog.vue props (verbatim — <script setup> has no props inheritance)
  group: String,
  breakpoints: {
    type: Object,
    default: null,
  },
  draggable: {
    type: Boolean,
    default: true,
  },
})

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (ConfirmDialog.d.ts declares ConfirmDialogState
// { visible, confirmation }) — the same channel that exposes `state` to
// user PT functions.
const visible = ref(false)
const confirmation = ref<ConfirmationOptions | null>(null)
const state = reactive({ visible, confirmation })

// ConfirmDialogStyle is a pure class map (no instance reads) — no styleExposed.
const base = useBaseComponent(props, { style: ConfirmDialogStyle, state })

// Provide topology mirrors BaseConfirmDialog's provide() ($pcConfirmDialog/
// $parentInstance: this) via the hostInstance facade.
provide('$pcConfirmDialog', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// The original's `confirmListener`/`closeListener` instance fields → closure lets.
let confirmListener: ((options: unknown) => void) | null = null
let closeListener: (() => void) | null = null

const appendTo = computed(() => {
  return confirmation.value ? confirmation.value.appendTo : 'body'
})

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- target (kept for API parity; the original's template never reads it either)
const target = computed(() => {
  return confirmation.value ? confirmation.value.target : null
})

const modal = computed(() => {
  return confirmation.value
    ? (confirmation.value.modal ?? true)
    : true
})

const header = computed(() => {
  return confirmation.value ? confirmation.value.header : null
})

const message = computed(() => {
  return confirmation.value ? confirmation.value.message : null
})

const blockScroll = computed(() => {
  return confirmation.value ? confirmation.value.blockScroll : true
})

const position = computed(() => {
  return confirmation.value ? confirmation.value.position : null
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

const autoFocusAccept = computed(() => {
  return !!(confirmation.value!.defaultFocus === undefined || confirmation.value!.defaultFocus === 'accept')
})

const autoFocusReject = computed(() => {
  return confirmation.value!.defaultFocus === 'reject'
})

const closeOnEscape = computed(() => {
  return confirmation.value ? confirmation.value.closeOnEscape : true
})

onMounted(() => {
  confirmListener = (options: unknown) => {
    if (!options) {
      return
    }

    if ((options as ConfirmationOptions).group === props.group) {
      confirmation.value = options as ConfirmationOptions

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

function onHide() {
  if (confirmation.value!.onHide) {
    confirmation.value!.onHide()
  }

  visible.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    role="alertdialog"
    :class="base.cx('root')"
    :modal="modal"
    :header="header"
    :block-scroll="blockScroll"
    :append-to="appendTo"
    :position="position as ConfirmationOptions['position']"
    :breakpoints="breakpoints"
    :close-on-escape="closeOnEscape"
    :draggable="draggable"
    :pt="pt"
    :unstyled="unstyled"
    @update:visible="onHide"
  >
    <template v-if="$slots.container" #container="slotProps">
      <slot name="container" :message="confirmation" :closeCallback="slotProps.closeCallback" :acceptCallback="accept" :rejectCallback="reject" :initDragCallback="slotProps.initDragCallback" />
    </template>
    <template v-if="!$slots.container">
      <template v-if="!$slots.message">
        <slot name="icon">
          <component :is="$slots.icon" v-if="$slots.icon" :class="base.cx('icon')" />
          <span v-else-if="(confirmation as ConfirmationOptions).icon" :class="[(confirmation as ConfirmationOptions).icon, base.cx('icon')]" v-bind="base.ptm('icon')" />
        </slot>
        <span :class="base.cx('message')" v-bind="base.ptm('message')">{{ message }}</span>
      </template>
      <component :is="$slots.message" v-else :message="confirmation" />
    </template>
    <template v-if="!$slots.container" #footer>
      <Button
        :class="[base.cx('pcRejectButton'), (confirmation as ConfirmationOptions).rejectClass]"
        :autofocus="autoFocusReject"
        :unstyled="unstyled"
        :text="(confirmation as ConfirmationOptions).rejectProps?.text || false"
        v-bind="(confirmation as ConfirmationOptions).rejectProps"
        :label="rejectLabel"
        :pt="base.ptm('pcRejectButton')"
        @click="reject()"
      >
        <template v-if="rejectIcon || $slots.rejecticon" #icon="iconProps">
          <slot name="rejecticon">
            <span :class="[rejectIcon, iconProps.class]" v-bind="base.ptm('pcRejectButton').icon" data-pc-section="rejectbuttonicon" />
          </slot>
        </template>
      </Button>
      <Button :label="acceptLabel" :class="[base.cx('pcAcceptButton'), (confirmation as ConfirmationOptions).acceptClass]" :autofocus="autoFocusAccept" :unstyled="unstyled" v-bind="(confirmation as ConfirmationOptions).acceptProps" :pt="base.ptm('pcAcceptButton')" @click="accept()">
        <template v-if="acceptIcon || $slots.accepticon" #icon="iconProps">
          <slot name="accepticon">
            <span :class="[acceptIcon, iconProps.class]" v-bind="base.ptm('pcAcceptButton').icon" data-pc-section="acceptbuttonicon" />
          </slot>
        </template>
      </Button>
    </template>
  </Dialog>
</template>
