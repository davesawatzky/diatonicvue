<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('ImageCompare'),
    key: 'ImageCompare',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <ImageCompare style="width: 728px; height: 410px">
      <template #left>
        <img src="https://primefaces.org/cdn/primevue/images/compare/island1.jpg">
      </template>
      <template #right>
        <img src="https://primefaces.org/cdn/primevue/images/compare/island2.jpg">
      </template>
    </ImageCompare>
  </DocPTViewer>
</template>
