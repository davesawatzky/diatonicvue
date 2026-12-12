<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('DeferredContent'),
    key: 'DeferredContent',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <DeferredContent>
      <img src="https://primefaces.org/cdn/primevue/images/nature/nature4.jpg" alt="Nature">
    </DeferredContent>
  </DocPTViewer>
</template>
