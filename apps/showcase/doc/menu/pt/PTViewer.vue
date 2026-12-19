<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Documents',
    items: [
      {
        label: 'New',
        icon: 'di di-plus',
      },
      {
        label: 'Search',
        icon: 'di di-search',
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
        icon: 'di di-cog',
      },
      {
        label: 'Logout',
        icon: 'di di-sign-out',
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
