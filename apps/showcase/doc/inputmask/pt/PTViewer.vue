<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('InputMask'),
    key: 'InputMask',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <InputMask id="basic" v-model="value" mask="99-999999" placeholder="99-999999" />
  </DocPTViewer>
</template>
