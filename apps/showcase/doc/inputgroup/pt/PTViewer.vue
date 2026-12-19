<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('InputGroup'),
    key: 'InputGroup',
  },
  {
    data: getPTOptions('InputGroupAddon'),
    key: 'InputGroupAddon',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <InputGroup>
      <InputGroupAddon>$</InputGroupAddon>
      <InputNumber v-model="value" placeholder="Price" />
      <InputGroupAddon>.00</InputGroupAddon>
    </InputGroup>
  </DocPTViewer>
</template>
