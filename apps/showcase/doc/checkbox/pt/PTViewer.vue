<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const checked = ref(false)
const docs = ref([
  {
    data: getPTOptions('Checkbox'),
    key: 'Checkbox',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Checkbox v-model="checked" :binary="true" />
  </DocPTViewer>
</template>
