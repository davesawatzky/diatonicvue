<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('Password'),
    key: 'Password',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Password v-model="value" toggle-mask />
  </DocPTViewer>
</template>
