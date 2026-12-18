<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Home',
    icon: 'di di-home',
  },
  {
    label: 'Features',
    icon: 'di di-star',
  },
  {
    label: 'Projects',
    icon: 'di di-search',
    items: [
      {
        label: 'Components',
        icon: 'di di-bolt',
      },
      {
        label: 'Blocks',
        icon: 'di di-server',
      },
      {
        label: 'UI Kit',
        icon: 'di di-pencil',
      },
      {
        label: 'Templates',
        icon: 'di di-palette',
        items: [
          {
            label: 'Apollo',
            icon: 'di di-palette',
          },
          {
            label: 'Ultima',
            icon: 'di di-palette',
          },
        ],
      },
    ],
  },
  {
    label: 'Contact',
    icon: 'di di-envelope',
  },
])
const docs = ref([
  {
    data: getPTOptions('Menubar'),
    key: 'Menubar',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Menubar :model="items" />
  </DocPTViewer>
</template>
