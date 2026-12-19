<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const date = ref(null)
const docs = ref([
  {
    data: getPTOptions('DatePicker'),
    key: 'DatePicker',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <DatePicker v-model="date" show-icon fluid icon-display="input" />
  </DocPTViewer>
</template>
