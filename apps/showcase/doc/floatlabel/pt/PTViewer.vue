<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('FloatLabel'),
    key: 'FloatLabel',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <FloatLabel>
      <InputText id="username" v-model="value" autocomplete="off" />
      <label for="username">Username</label>
    </FloatLabel>
  </DocPTViewer>
</template>
