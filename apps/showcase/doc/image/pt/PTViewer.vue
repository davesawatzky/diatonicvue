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
    <Image src="https://picsum.photos/seed/galleria-galleria10/800/600" alt="Image" width="250" preview />
  </DocPTViewer>
</template>
