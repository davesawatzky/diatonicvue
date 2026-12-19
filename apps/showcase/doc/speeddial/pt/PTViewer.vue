<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Add',
    icon: 'di di-pencil',
  },
  {
    label: 'Update',
    icon: 'di di-refresh',
  },
  {
    label: 'Delete',
    icon: 'di di-trash',
  },
  {
    label: 'Upload',
    icon: 'di di-upload',
  },
  {
    label: 'Vue Website',
    icon: 'di di-external-link',
  },
])
const docs = ref([
  {
    data: getPTOptions('SpeedDial'),
    key: 'SpeedDial',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div style="position: relative; height: 300px">
      <SpeedDial :model="items" direction="down" style="position: absolute; left: calc(50% - 2rem); top: 0" />
    </div>
  </DocPTViewer>
</template>
