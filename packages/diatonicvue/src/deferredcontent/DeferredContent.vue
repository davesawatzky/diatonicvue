<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import DeferredContentStyle from 'diatonicvue/deferredcontent/style'
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({
  name: 'DeferredContent',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const emit = defineEmits(['load'])

// Template ref for the original's `this.$refs.container` (viewport check).
const container = ref<HTMLElement | null>(null)

// Mirrors the original's `data()`.
const loaded = ref(false)

// The original assigned `this.documentScrollListener` — an UNDECLARED instance
// property (a Vue 2-ism; non-reactive, created/destroyed with the listener).
// A closure-scoped let mirrors that lifecycle exactly (Dock precedent).
let documentScrollListener: (() => void) | null = null

function bindScrollListener() {
  documentScrollListener = () => {
    if (shouldLoad()) {
      load()
      unbindScrollListener()
    }
  }

  window.addEventListener('scroll', documentScrollListener)
}

function unbindScrollListener() {
  if (documentScrollListener) {
    window.removeEventListener('scroll', documentScrollListener)
    documentScrollListener = null
  }
}

function shouldLoad() {
  if (loaded.value) {
    return false
  }
  else {
    const rect = container.value!.getBoundingClientRect()
    const docElement = document.documentElement
    const winHeight = docElement.clientHeight

    return winHeight >= rect.top
  }
}

// The `event` param is never passed by either internal caller (kept for
// verbatim parity — the original emits `$emit('load', undefined)`).
function load(event?: unknown) {
  loaded.value = true
  emit('load', event)
}

onMounted(() => {
  if (!loaded.value) {
    if (shouldLoad())
      load()
    else
      bindScrollListener()
  }
})

onBeforeUnmount(() => {
  unbindScrollListener()
})

const base = useBaseComponent(props, {
  style: DeferredContentStyle,
})

// No provide() — the original extends BaseComponent directly (which provides
// nothing); mirrored.
</script>

<template>
  <div ref="container" v-bind="base.ptmi('root')">
    <slot v-if="loaded" />
  </div>
</template>
