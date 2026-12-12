<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref('One-Way')
const options = ref(['One-Way', 'Return'])
const docs = ref([
  {
    data: getPTOptions('SelectButton'),
    key: 'SelectButton',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <SelectButton v-model="value" :options="options" />
  </DocPTViewer>
</template>
