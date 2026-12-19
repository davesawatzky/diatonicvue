<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const props = defineProps({
  options: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['load'])

const visible = ref(false)
const root = useTemplateRef<HTMLElement>('root')

let observer: IntersectionObserver | null = null
let timeout: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    clearTimeout(timeout)

    if (entry!.isIntersecting) {
      timeout = setTimeout(() => {
        visible.value = true
        observer?.unobserve(root.value!)
        emit('load')
      }, 350)
    }
  }, props.options)

  observer.observe(root.value!)
})

onBeforeUnmount(() => {
  !visible.value && root.value && observer?.unobserve(root.value)
  clearTimeout(timeout)
})
</script>

<template>
  <div v-if="!visible" ref="root">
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
    background: linear-gradient(90deg, rgba(255, 255, 255, 0), var(--p-surface-100), rgba(255, 255, 255, 0));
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
