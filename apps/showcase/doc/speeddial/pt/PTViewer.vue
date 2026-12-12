<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Add',
    icon: 'pi pi-pencil',
  },
  {
    label: 'Update',
    icon: 'pi pi-refresh',
  },
  {
    label: 'Delete',
    icon: 'pi pi-trash',
  },
  {
    label: 'Upload',
    icon: 'pi pi-upload',
  },
  {
    label: 'Vue Website',
    icon: 'pi pi-external-link',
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
