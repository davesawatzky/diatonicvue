<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('ProgressSpinner'),
    key: 'ProgressSpinner',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <ProgressSpinner />
  </DocPTViewer>
</template>
