<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Tag'),
    key: 'Tag',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Tag icon="di di-user" value="Primary" />
  </DocPTViewer>
</template>
