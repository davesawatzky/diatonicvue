<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref<number | undefined>(undefined)
const docs = ref([
  {
    data: getPTOptions('Slider'),
    key: 'Slider',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Slider v-model="value" class="w-56" />
  </DocPTViewer>
</template>
