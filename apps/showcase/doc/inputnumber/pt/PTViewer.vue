<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(20)
const docs = ref([
  {
    data: getPTOptions('InputNumber'),
    key: 'InputNumber',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <InputNumber v-model="value" input-id="stacked-buttons" show-buttons mode="currency" currency="USD" />
  </DocPTViewer>
</template>
