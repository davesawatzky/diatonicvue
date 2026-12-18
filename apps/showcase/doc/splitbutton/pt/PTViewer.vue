<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Update',
  },
  {
    label: 'Delete',
  },
  {
    label: 'Vue Website',
  },
  {
    label: 'Upload',
    to: '/fileupload',
  },
])
const docs = ref([
  {
    data: getPTOptions('SplitButton'),
    key: 'SplitButton',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <SplitButton label="Save" icon="di di-check" dropdown-icon="di di-cog" :model="items" />
  </DocPTViewer>
</template>
