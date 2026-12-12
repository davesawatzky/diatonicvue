<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Fluid'),
    key: 'Fluid',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Fluid>
      <InputText />
    </Fluid>
  </DocPTViewer>
</template>
