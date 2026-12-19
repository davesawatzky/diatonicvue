<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref<number | undefined>(undefined)
const docs = ref([
  {
    data: getPTOptions('Rating'),
    key: 'Rating',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Rating v-model="value" />
  </DocPTViewer>
</template>
