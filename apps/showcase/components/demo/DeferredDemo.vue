<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  options: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['load'])

const instance = getCurrentInstance()

const visible = ref(false)

let observer: IntersectionObserver | null = null
let timeout: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  const el = instance?.proxy?.$el as Element | undefined
  if (!el)
    return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry)
      return
    clearTimeout(timeout)
    if (entry.isIntersecting) {
      timeout = setTimeout(() => {
        visible.value = true
        observer?.unobserve(el)
        emit('load')
      }, 350)
    }
  }, props.options)
  observer.observe(el)
})
onBeforeUnmount(() => {
  // `this.$el` may be `#text`, which `nodeType === 3` and `nodeName === '#text'`.
  // That is not a valid `Element`, the `unobserve` method will throw errors.
  const el = instance?.proxy?.$el
  el instanceof Element && observer?.unobserve(el)
  clearTimeout(timeout)
})
onUnmounted(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <div v-if="!visible">
    <div class="card">
      <div class="deferred-demo-loading" />
    </div>
  </div>
  <slot v-else />
</template>

<style>
.deferred-demo-loading {
    border-radius: 10px;
    height: 350px;
    position: relative;
    overflow: hidden;
}

.deferred-demo-loading::after {
    content: '';
    animation: deferred-demo-loading 1.2s infinite;
    left: 0;
    position: absolute;
    right: 0;
    top: 0;
    height: 100%;
    transform: translateX(-100%);
    z-index: 1;
    border-radius: 10px;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0), var(--hover-background), rgba(255, 255, 255, 0));
}

@keyframes deferred-demo-loading {
    from {
        transform: translateX(-100%);
    }
    to {
        transform: translateX(100%);
    }
}
</style>
