<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('InputText'),
    key: 'InputText',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <InputText v-model="value" placeholder="Username" />
  </DocPTViewer>
</template>
