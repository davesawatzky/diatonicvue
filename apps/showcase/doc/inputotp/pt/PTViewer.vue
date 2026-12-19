<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref<string | undefined>(undefined)
const docs = ref([
  {
    data: getPTOptions('InputOtp'),
    key: 'InputOtp',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <InputOtp v-model="value" />
  </DocPTViewer>
</template>
