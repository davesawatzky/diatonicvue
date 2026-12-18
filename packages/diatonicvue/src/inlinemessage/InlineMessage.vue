<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import CheckIcon from '@diatonicvue/icons/check'
import ExclamationTriangleIcon from '@diatonicvue/icons/exclamationtriangle'
import InfoCircleIcon from '@diatonicvue/icons/infocircle'
import TimesCircleIcon from '@diatonicvue/icons/timescircle'
import InlineMessageStyle from 'diatonicvue/inlinemessage/style'
import { computed, onMounted, provide, ref } from 'vue'

defineOptions({
  name: 'InlineMessage',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  severity: {
    type: String,
    default: 'error',
  },
  icon: {
    type: String,
    default: undefined,
  },
})

const base = useBaseComponent(props, {
  style: InlineMessageStyle,
})

// Provide $pcInlineMessage and $parentInstance (mirroring BaseInlineMessage's provide topology)
provide('$pcInlineMessage', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Mirrors the Options API original 1:1: `visible` is declared but never read
// by the template (vestigial), and the original's `timeout: null` custom
// option is dropped (custom component options are not declarable in script
// setup; nothing reads it and it is not part of InlineMessage.d.ts).
const visible = ref(true)

const iconComponent = computed(() => {
  return {
    info: InfoCircleIcon,
    success: CheckIcon,
    warn: ExclamationTriangleIcon,
    error: TimesCircleIcon,
  }[props.severity]
})

onMounted(() => {
  // `sticky`/`life` are not props of this component (vestigial in the
  // original — likely copy-paste from Message), so `!sticky` is always true,
  // the timeout schedules with an undefined delay, and the `visible`
  // assignment is a no-op. Kept faithful rather than "fixed".
  if (!(props as { sticky?: unknown }).sticky) {
    setTimeout(() => {
      visible.value = false
    }, (props as { life?: number }).life)
  }
})
</script>

<template>
  <div role="alert" aria-live="assertive" aria-atomic="true" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot name="icon">
      <component :is="icon ? 'span' : iconComponent" :class="base.cx('icon')" v-bind="base.ptm('icon')" />
    </slot>
    <div v-if="$slots.default" :class="base.cx('text')" v-bind="base.ptm('text')">
      <slot />
    </div>
  </div>
</template>
