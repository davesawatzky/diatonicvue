<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Files',
    icon: 'di di-file',
    items: [
      {
        label: 'Documents',
        icon: 'di di-file',
        items: [
          {
            label: 'Invoices',
            icon: 'di di-file-pdf',
            items: [
              {
                label: 'Pending',
                icon: 'di di-stop',
              },
              {
                label: 'Paid',
                icon: 'di di-check-circle',
              },
            ],
          },
          {
            label: 'Clients',
            icon: 'di di-users',
          },
        ],
      },
      {
        label: 'Images',
        icon: 'di di-image',
        items: [
          {
            label: 'Logos',
            icon: 'di di-image',
          },
        ],
      },
    ],
  },
  {
    label: 'Cloud',
    icon: 'di di-cloud',
    items: [
      {
        label: 'Upload',
        icon: 'di di-cloud-upload',
      },
      {
        label: 'Download',
        icon: 'di di-cloud-download',
      },
      {
        label: 'Sync',
        icon: 'di di-refresh',
      },
    ],
  },
  {
    label: 'Devices',
    icon: 'di di-desktop',
    items: [
      {
        label: 'Phone',
        icon: 'di di-mobile',
      },
      {
        label: 'Desktop',
        icon: 'di di-desktop',
      },
      {
        label: 'Tablet',
        icon: 'di di-tablet',
      },
    ],
  },
])
const docs = ref([
  {
    data: getPTOptions('PanelMenu'),
    key: 'PanelMenu',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <PanelMenu :model="items" class="w-full md:w-80" />
  </DocPTViewer>
</template>
