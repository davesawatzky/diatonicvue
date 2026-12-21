<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TimesIcon from '@diatonicvue/icons/times'
import { cn } from 'diatonicuix/utils'
import MessageStyle from 'diatonicvue/message/style'
import vRipple from 'diatonicvue/ripple'
import { computed, onMounted, provide, ref } from 'vue'

defineOptions({
  name: 'Message',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  severity: {
    type: String,
    default: 'info',
  },
  closable: {
    type: Boolean,
    default: false,
  },
  life: {
    type: Number,
    default: null,
  },
  icon: {
    type: String,
    default: undefined,
  },
  closeIcon: {
    type: String,
    default: undefined,
  },
  closeButtonProps: {
    type: null,
    default: null,
  },
  size: {
    type: String,
    default: null,
  },
  variant: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['close', 'life-end'])

const base = useBaseComponent(props, {
  style: MessageStyle,
})

// Provide $pcMessage and $parentInstance (mirroring BaseMessage's provide topology)
provide('$pcMessage', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// The original's `timeout: null` custom option is dropped (custom component
// options are not declarable in script setup; nothing reads it and it is not
// part of Message.d.ts).
const visible = ref(true)

// Read through the host facade: in production this resolves
// globalProperties.$diatonicvue (app.use(DiatonicVue)); in the test env the VTU
// mocks mixin exposes `$diatonicvue` through the component proxy — the same
// channel Options API `this.$diatonicvue` used.
const closeAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.close : undefined
})

const dataP = computed(() => {
  return cn({
    outlined: props.variant === 'outlined',
    simple: props.variant === 'simple',
    [props.severity]: props.severity,
    [props.size]: props.size,
  })
})

function close(event: Event) {
  visible.value = false
  emit('close', event)
}

onMounted(() => {
  if (props.life) {
    setTimeout(() => {
      visible.value = false
      emit('life-end')
    }, props.life)
  }
})
</script>

<template>
  <transition name="p-message" appear v-bind="base.ptmi('transition')">
    <div v-if="visible" :class="base.cx('root')" role="alert" aria-live="assertive" aria-atomic="true" :data-p="dataP" v-bind="base.ptm('root')">
      <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper')">
        <slot v-if="$slots.container" name="container" :closeCallback="close" />
        <div v-else :class="base.cx('content')" :data-p="dataP" v-bind="base.ptm('content')">
          <slot name="icon" :class="base.cx('icon')">
            <component :is="icon ? 'span' : null" :class="[base.cx('icon'), icon]" :data-p="dataP" v-bind="base.ptm('icon')" />
          </slot>
          <div v-if="$slots.default" :class="base.cx('text')" :data-p="dataP" v-bind="base.ptm('text')">
            <slot />
          </div>
          <button
            v-if="closable" v-ripple :class="base.cx('closeButton')" :aria-label="closeAriaLabel" type="button" :data-p="dataP" v-bind="{ ...closeButtonProps, ...base.ptm('closeButton') }"
            @click="close($event)"
          >
            <slot name="closeicon">
              <i v-if="closeIcon" :class="[base.cx('closeIcon'), closeIcon]" :data-p="dataP" v-bind="base.ptm('closeIcon')" />
              <TimesIcon v-else :class="[base.cx('closeIcon'), closeIcon]" :data-p="dataP" v-bind="base.ptm('closeIcon')" />
            </slot>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>
