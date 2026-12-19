<script setup lang="ts">
import type { OrganizationChartNode } from 'diatonicvue/organizationchart'
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const data = ref<OrganizationChartNode>({
  key: '0',
  label: 'Argentina',
  children: [
    {
      key: '0_0',
      label: 'Argentina',
      children: [
        {
          key: '0_0_0',
          label: 'Argentina',
        },
        {
          key: '0_0_1',
          label: 'Croatia',
        },
      ],
    },
    {
      key: '0_1',
      label: 'France',
      children: [
        {
          key: '0_1_0',
          label: 'France',
        },
        {
          key: '0_1_1',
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
