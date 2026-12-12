<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('ProgressBar'),
    key: 'ProgressBar',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="w-full">
      <ProgressBar :value="50" />
    </div>
  </DocPTViewer>
</template>
