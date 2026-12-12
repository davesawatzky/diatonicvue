<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Paginator'),
    key: 'Paginator',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="w-full">
      <Paginator :rows="10" :total-records="120" :rows-per-page-options="[10, 20, 30]" />
    </div>
  </DocPTViewer>
</template>
