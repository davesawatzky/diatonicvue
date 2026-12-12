<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const home = ref({
  icon: 'pi pi-home',
})
const items = ref([
  {
    label: 'Electronics',
  },
  {
    label: 'Computer',
    icon: 'pi pi-desktop',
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
