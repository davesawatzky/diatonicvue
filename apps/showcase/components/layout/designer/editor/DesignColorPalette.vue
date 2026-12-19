<script setup lang="ts">
import { useDesignerService } from '@/composables/useDesignerService'

defineProps({
  value: {
    type: Object,
    default: null,
  },
})

const designerService = useDesignerService()
</script>

<template>
  <div class="flex flex-1 border border-surface-200 dark:border-surface-700 rounded-l-lg rounded-r-lg overflow-hidden">
    <div v-for="color of value" :key="color" class="flex-1 h-8" :style="{ backgroundColor: designerService.resolveColorPlain(color) }" :title="color" />
  </div>
</template>
