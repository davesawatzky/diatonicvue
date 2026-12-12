<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import InplaceStyle from 'primevue/inplace/style'
import { provide, ref, watch } from 'vue'

defineOptions({
  name: 'Inplace',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  active: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  displayProps: {
    type: null,
    default: null,
  },
})

const emit = defineEmits(['open', 'close', 'update:active'])

// Template ref for the original's `this.$refs.display` (close() focus restore).
const display = ref<HTMLElement | null>(null)

// Mirrors the original's `data() { d_active }`.
const d_active = ref(props.active)

watch(() => props.active, (newValue) => {
  d_active.value = newValue
})

function open(event: any) {
  if (props.disabled) {
    return
  }

  d_active.value = true

  emit('open', event)
  emit('update:active', true)
}

function close(event: any) {
  d_active.value = false

  emit('close', event)
  emit('update:active', false)

  // Original derefs `$refs.display` WITHOUT a guard inside the timeout —
  // kept verbatim (`!` is compile-time only; runtime behavior identical).
  setTimeout(() => {
    display.value!.focus()
  }, 0)
}

const base = useBaseComponent(props, {
  style: InplaceStyle,
})

// Provide $pcInplace and $parentInstance (mirroring BaseInplace's provide
// topology)
provide('$pcInplace', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" aria-live="polite" v-bind="base.ptmi('root')">
    <div v-if="!d_active" ref="display" :class="base.cx('display')" :tabindex="$attrs.tabindex || '0'" role="button" :data-p-disabled="disabled" v-bind="{ ...displayProps, ...base.ptm('display') }" @click="open" @keydown.enter="open">
      <slot name="display" />
    </div>
    <div v-else :class="base.cx('content')" v-bind="base.ptm('content')">
      <slot name="content" :close-callback="close" />
    </div>
  </div>
</template>
