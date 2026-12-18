<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('IconField'),
    key: 'IconField',
  },
  {
    data: getPTOptions('InputIcon'),
    key: 'InputIcon',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <IconField>
      <InputIcon class="di di-search" />
      <InputText v-model="value" placeholder="Search" />
    </IconField>
  </DocPTViewer>
</template>
