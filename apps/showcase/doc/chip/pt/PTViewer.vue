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
      <Chip label="Xuxue Feng" image="https://picsum.photos/seed/avatar-xuxuefeng/128/128" removable />
    </div>
  </DocPTViewer>
</template>
