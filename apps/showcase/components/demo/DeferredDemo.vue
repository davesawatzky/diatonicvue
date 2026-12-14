<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  options: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['load'])

const instance = getCurrentInstance() as any

const visible = ref(false)

let observer: any = null
let timeout: any = null

onMounted(() => {
  observer = new IntersectionObserver(([entry]: any) => {
    clearTimeout(timeout)
    if (entry.isIntersecting) {
      timeout = setTimeout(() => {
        visible.value = true
        observer.unobserve(instance.proxy.$el)
        emit('load')
      }, 350)
    }
  }, props.options)
  observer.observe(instance.proxy.$el)
})
onBeforeUnmount(() => {
  // `this.$el` may be `#text`, which `nodeType === 3` and `nodeName === '#text'`.
  // That is not a valid `Element`, the `unobserve` method will throw errors.
  instance.proxy.$el instanceof Element && observer?.unobserve(instance.proxy.$el)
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
