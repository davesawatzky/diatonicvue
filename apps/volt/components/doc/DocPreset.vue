<script setup lang="ts">
import { onMounted, ref } from 'vue'

const props = defineProps({
  presetKey: {
    type: String,
    default: null,
  },
  introText: {
    type: String,
    default: null,
  },
})

const code = ref('')
const loading = ref(false)

onMounted(async () => {
  if (props.presetKey) {
    loading.value = true
    const content = await import(`../../volt/${props.presetKey}.vue?raw`)
    loading.value = false
    code.value = `\n${content.default}`
  }
})
</script>

<template>
  <div class="doc-main">
    <div class="doc-intro">
      <h1>{{ introText }}</h1>
    </div>
    <div class="xl:pe-72 mb-6 relative">
      <DocSectionCode :code="code" :class="{ 'animate-pulse': loading }" />
    </div>
  </div>
</template>
