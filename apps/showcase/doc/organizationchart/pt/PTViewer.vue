<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const data = ref<any>({
  label: 'Argentina',
  children: [
    {
      label: 'Argentina',
      children: [
        {
          label: 'Argentina',
        },
        {
          label: 'Croatia',
        },
      ],
    },
    {
      label: 'France',
      children: [
        {
          label: 'France',
        },
        {
          label: 'Morocco',
        },
      ],
    },
  ],
})
const docs = ref([
  {
    data: getPTOptions('OrganizationChart'),
    key: 'OrganizationChart',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <OrganizationChart :value="data" collapsible>
      <template #default="slotProps">
        <span>{{ slotProps.node.label }}</span>
      </template>
    </OrganizationChart>
  </DocPTViewer>
</template>
