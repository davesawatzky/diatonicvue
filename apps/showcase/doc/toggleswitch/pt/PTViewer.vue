<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const checked = ref(false)
const docs = ref([
  {
    data: getPTOptions('ToggleSwitch'),
    key: 'ToggleSwitch',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <ToggleSwitch v-model="checked" />
  </DocPTViewer>
</template>
