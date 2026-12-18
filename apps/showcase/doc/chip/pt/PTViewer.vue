<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Chip'),
    key: 'Chip',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="flex flex-wrap gap-8">
      <Chip label="Microsoft" icon="di di-microsoft" removable />
      <Chip label="Xuxue Feng" image="https://primefaces.org/cdn/primevue/images/avatar/xuxuefeng.png" removable />
    </div>
  </DocPTViewer>
</template>
