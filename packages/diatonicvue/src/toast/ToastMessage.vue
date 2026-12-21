<script setup lang="ts">
import type { ToastMessageOptions } from './Toast'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import CheckIcon from '@diatonicvue/icons/check'
import ExclamationTriangleIcon from '@diatonicvue/icons/exclamationtriangle'
import InfoCircleIcon from '@diatonicvue/icons/infocircle'
import TimesIcon from '@diatonicvue/icons/times'
import TimesCircleIcon from '@diatonicvue/icons/timescircle'
import { cn } from 'diatonicuix/utils'
import vRipple from 'diatonicvue/ripple'
import { computed, onBeforeUnmount, onMounted } from 'vue'

defineOptions({
  name: 'ToastMessage',
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — ToastMessage extends BaseComponent directly, not
  // BaseToast; `type: null` normalizes to `{}`, SelectButton precedent)
  message: {
    type: null,
    default: null,
  },
  templates: {
    type: Object,
    default: null,
  },
  closeIcon: {
    type: String,
    default: null,
  },
  infoIcon: {
    type: String,
    default: null,
  },
  warnIcon: {
    type: String,
    default: null,
  },
  errorIcon: {
    type: String,
    default: null,
  },
  successIcon: {
    type: String,
    default: null,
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

const emit = defineEmits(['close'])

// ToastMessage extends BaseComponent directly (no data()) and declares
// `hostName: 'Toast'` — the host walker resolves Toast's $style through the
// `$parentInstance` chain (MegaMenuSub/ContextMenuSub precedent) → no own
// style, no state, no styleExposed (ToastStyle reads props only).
const base = useBaseComponent(props, { hostName: 'Toast' })

// The original's mutable instance fields (root-level custom options) →
// closure lets. All reads happen after assignment (mounted assigns
// lifeRemaining before startTimeout; handleMouseEnter after startTimeout),
// so the null init is indistinguishable from the original's first-read
// undefined.
let closeTimeout: ReturnType<typeof setTimeout> | null = null
let createdAt: number | null = null
let lifeRemaining: number | null = null

const iconComponent = computed(() => {
  return {
    info: !props.infoIcon && InfoCircleIcon,
    success: !props.successIcon && CheckIcon,
    warn: !props.warnIcon && ExclamationTriangleIcon,
    error: !props.errorIcon && TimesCircleIcon,
  }[props.message.severity as 'info' | 'success' | 'warn' | 'error']
})

const closeAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.close : undefined
})

const dataP = computed(() => {
  return cn({
    [props.message.severity]: props.message.severity,
  })
})

onMounted(() => {
  if (props.message.life) {
    lifeRemaining = props.message.life
    startTimeout()
  }
})

onBeforeUnmount(() => {
  clearCloseTimeout()
})

function startTimeout() {
  createdAt = new Date().valueOf()
  closeTimeout = setTimeout(() => {
    close({ message: props.message, type: 'life-end' })
  }, lifeRemaining!)
}

function close(params: { message: ToastMessageOptions, type: 'close' | 'life-end' }) {
  emit('close', params)
}

function onCloseClick() {
  clearCloseTimeout()
  close({ message: props.message, type: 'close' })
}

function clearCloseTimeout() {
  if (closeTimeout) {
    clearTimeout(closeTimeout)
    closeTimeout = null
  }
}

function onMessageClick(event: MouseEvent) {
  props.onClick?.({ originalEvent: event, message: props.message })
}

function handleMouseEnter(event: MouseEvent) {
  if (props.onMouseEnter) {
    props.onMouseEnter({ originalEvent: event, message: props.message })

    if (event.defaultPrevented) {
      return
    }

    if (props.message.life) {
      lifeRemaining = createdAt! + lifeRemaining! - new Date().valueOf()
      createdAt = null
      clearCloseTimeout()
    }
  }
}

function handleMouseLeave(event: MouseEvent) {
  if (props.onMouseLeave) {
    props.onMouseLeave({ originalEvent: event, message: props.message })

    if (event.defaultPrevented) {
      return
    }

    if (props.message.life) {
      startTimeout()
    }
  }
}
</script>

<template>
  <div :class="[base.cx('message'), message.styleClass]" role="alert" aria-live="assertive" aria-atomic="true" :data-p="dataP" v-bind="base.ptm('message')" @click="onMessageClick" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
    <component :is="templates.container" v-if="templates.container" :message="message" :closeCallback="onCloseClick" />
    <div v-else :class="[base.cx('messageContent'), message.contentStyleClass]" v-bind="base.ptm('messageContent')">
      <template v-if="!templates.message">
        <component :is="templates.messageicon ? templates.messageicon : templates.icon ? templates.icon : iconComponent && iconComponent.name ? iconComponent : 'span'" :class="base.cx('messageIcon')" v-bind="base.ptm('messageIcon')" />
        <div :class="base.cx('messageText')" :data-p="dataP" v-bind="base.ptm('messageText')">
          <span :class="base.cx('summary')" :data-p="dataP" v-bind="base.ptm('summary')">{{ message.summary }}</span>
          <div v-if="message.detail" :class="base.cx('detail')" :data-p="dataP" v-bind="base.ptm('detail')">
            {{ message.detail }}
          </div>
        </div>
      </template>
      <component :is="templates.message" v-else :message="message" />
      <div v-if="message.closable !== false" v-bind="base.ptm('buttonContainer')">
        <button v-ripple :class="base.cx('closeButton')" type="button" :aria-label="closeAriaLabel" autofocus :data-p="dataP" v-bind="{ ...closeButtonProps, ...base.ptm('closeButton') }" @click="onCloseClick">
          <component :is="templates.closeicon || TimesIcon" :class="[base.cx('closeIcon'), closeIcon]" v-bind="base.ptm('closeIcon')" />
        </button>
      </div>
    </div>
  </div>
</template>
