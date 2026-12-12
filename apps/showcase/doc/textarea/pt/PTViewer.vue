<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('Textarea'),
    key: 'Textarea',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Textarea v-model="value" rows="5" cols="30" style="resize: none" />
  </DocPTViewer>
</template>
