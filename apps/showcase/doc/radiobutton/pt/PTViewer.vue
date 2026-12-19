<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('RadioButton'),
    key: 'RadioButton',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <RadioButton v-model="value" value="1" />
  </DocPTViewer>
</template>
