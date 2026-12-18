<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Furniture',
    icon: 'di di-box',
    items: [
      [
        {
          label: 'Living Room',
          items: [
            {
              label: 'Accessories',
            },
            {
              label: 'Armchair',
            },
            {
              label: 'Coffee Table',
            },
            {
              label: 'Couch',
            },
            {
              label: 'TV Stand',
            },
          ],
        },
      ],
      [
        {
          label: 'Kitchen',
          items: [
            {
              label: 'Bar stool',
            },
            {
              label: 'Chair',
            },
            {
              label: 'Table',
            },
          ],
        },
        {
          label: 'Bathroom',
          items: [
            {
              label: 'Accessories',
            },
          ],
        },
      ],
    ],
  },
  {
    label: 'Electronics',
    icon: 'di di-mobile',
    items: [
      [
        {
          label: 'Computer',
          items: [
            {
              label: 'Monitor',
            },
            {
              label: 'Mouse',
            },
            {
              label: 'Notebook',
            },
            {
              label: 'Keyboard',
            },
            {
              label: 'Printer',
            },
            {
              label: 'Storage',
            },
          ],
        },
      ],
      [
        {
          label: 'Home Theater',
          items: [
            {
              label: 'Projector',
            },
            {
              label: 'Speakers',
            },
            {
              label: 'TVs',
            },
          ],
        },
      ],
    ],
  },
  {
    label: 'Sports',
    icon: 'di di-clock',
    items: [
      [
        {
          label: 'Football',
          items: [
            {
              label: 'Kits',
            },
            {
              label: 'Shoes',
            },
            {
              label: 'Shorts',
            },
            {
              label: 'Training',
            },
          ],
        },
      ],
      [
        {
          label: 'Running',
          items: [
            {
              label: 'Accessories',
            },
            {
              label: 'Shoes',
            },
            {
              label: 'T-Shirts',
            },
            {
              label: 'Shorts',
            },
          ],
        },
      ],
    ],
  },
])
const docs = ref([
  {
    data: getPTOptions('MegaMenu'),
    key: 'MegaMenu',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <MegaMenu :model="items" />
  </DocPTViewer>
</template>
