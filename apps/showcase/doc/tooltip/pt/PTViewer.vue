<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Tooltip'),
    key: 'Tooltip',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Button v-tooltip="{ value: 'Confirm to proceed', hideDelay: 300000 }" severity="secondary" label="Tooltip" />
  </DocPTViewer>
</template>
