<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const checked = ref(false)
const docs = ref([
  {
    data: getPTOptions('ToggleButton'),
    key: 'ToggleButton',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <ToggleButton v-model="checked" on-icon="di di-check" off-icon="di di-times" class="w-full sm:w-40" />
  </DocPTViewer>
</template>
