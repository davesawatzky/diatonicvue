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
      <img src="https://picsum.photos/seed/nature-nature4/800/600" alt="Nature">
    </DeferredContent>
  </DocPTViewer>
</template>
