<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Documents',
    items: [
      {
        label: 'New',
        icon: 'pi pi-plus',
      },
      {
        label: 'Search',
        icon: 'pi pi-search',
      },
    ],
  },
  {
    separator: true,
  },
  {
    label: 'Profile',
    items: [
      {
        label: 'Settings',
        icon: 'pi pi-cog',
      },
      {
        label: 'Logout',
        icon: 'pi pi-sign-out',
      },
    ],
  },
])
const docs = ref([
  {
    data: getPTOptions('Menu'),
    key: 'Menu',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Menu :model="items" />
  </DocPTViewer>
</template>
