<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref(null)
const docs = ref([
  {
    data: getPTOptions('IftaLabel'),
    key: 'IftaLabel',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <IftaLabel>
      <InputText id="username" v-model="value" autocomplete="off" />
      <label for="username">Username</label>
    </IftaLabel>
  </DocPTViewer>
</template>
