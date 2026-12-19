<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref<string | undefined>(undefined)
const docs = ref([
  {
    data: getPTOptions('Editor'),
    key: 'Editor',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Editor v-model="value" editor-style="height: 320px" />
  </DocPTViewer>
</template>
