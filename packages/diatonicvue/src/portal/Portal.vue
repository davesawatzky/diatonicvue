<script setup lang="ts">
import { isClient } from 'diatonicuix/utils/dom'
import { computed, onMounted, ref } from 'vue'

defineOptions({
  name: 'Portal',
})

const props = defineProps({
  appendTo: {
    type: [String, Object],
    default: 'body',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

// Mirrors the original's `data()` state.
const mounted = ref(false)

const inline = computed(() => {
  return props.disabled || props.appendTo === 'self'
})

onMounted(() => {
  mounted.value = isClient()
})
</script>

<template>
  <template v-if="inline">
    <slot />
  </template>
  <template v-else-if="mounted">
    <Teleport :to="appendTo">
      <slot />
    </Teleport>
  </template>
</template>
