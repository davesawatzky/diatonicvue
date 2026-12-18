<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Button'),
    key: 'Button',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Button label="Profile" icon="di di-user" severity="secondary" badge="2" badge-severity="contrast" />
  </DocPTViewer>
</template>
