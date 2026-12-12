<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(0)
const docs = ref([
  {
    data: getPTOptions('Knob'),
    key: 'Knob',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Knob v-model="value" />
  </DocPTViewer>
</template>
