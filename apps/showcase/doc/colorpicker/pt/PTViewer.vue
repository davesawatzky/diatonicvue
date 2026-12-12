<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const color = ref(null)
const docs = ref([
  {
    data: getPTOptions('ColorPicker'),
    key: 'ColorPicker',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <ColorPicker v-model="color" inline />
  </DocPTViewer>
</template>
