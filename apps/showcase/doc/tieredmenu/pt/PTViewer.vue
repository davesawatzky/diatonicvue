<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'File',
    icon: 'di di-file',
    items: [
      {
        label: 'New',
        icon: 'di di-plus',
        items: [
          {
            label: 'Document',
            icon: 'di di-file',
          },
          {
            label: 'Image',
            icon: 'di di-image',
          },
          {
            label: 'Video',
            icon: 'di di-video',
          },
        ],
      },
      {
        label: 'Open',
        icon: 'di di-folder-open',
      },
      {
        label: 'Print',
        icon: 'di di-print',
      },
    ],
  },
  {
    label: 'Edit',
    icon: 'di di-file-edit',
    items: [
      {
        label: 'Copy',
        icon: 'di di-copy',
      },
      {
        label: 'Delete',
        icon: 'di di-times',
      },
    ],
  },
  {
    label: 'Search',
    icon: 'di di-search',
  },
  {
    separator: true,
  },
  {
    label: 'Share',
    icon: 'di di-share-alt',
    items: [
      {
        label: 'Slack',
        icon: 'di di-slack',
      },
      {
        label: 'Whatsapp',
        icon: 'di di-whatsapp',
      },
    ],
  },
])
const docs = ref([
  {
    data: getPTOptions('TieredMenu'),
    key: 'TieredMenu',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <TieredMenu :model="items" />
  </DocPTViewer>
</template>
