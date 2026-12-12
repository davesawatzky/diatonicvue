<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Image'),
    key: 'Image',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Image src="https://primefaces.org/cdn/primevue/images/galleria/galleria10.jpg" alt="Image" width="250" preview />
  </DocPTViewer>
</template>
