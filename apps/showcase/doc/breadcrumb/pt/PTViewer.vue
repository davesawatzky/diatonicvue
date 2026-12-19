<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const home = ref({
  icon: 'di di-home',
})
const items = ref([
  {
    label: 'Electronics',
  },
  {
    label: 'Computer',
    icon: 'di di-desktop',
  },
  {
    label: 'Accessories',
  },
  {
    label: 'Keyboard',
  },
  {
    label: 'Wireless',
  },
])
const docs = ref([
  {
    data: getPTOptions('Breadcrumb'),
    key: 'Breadcrumb',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Breadcrumb :home="home" :model="items" />
  </DocPTViewer>
</template>
