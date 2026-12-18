<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref([
  {
    label: 'Apps',
    color: '#34d399',
    value: 16,
    icon: 'di di-table',
  },
  {
    label: 'Messages',
    color: '#fbbf24',
    value: 8,
    icon: 'di di-inbox',
  },
  {
    label: 'Media',
    color: '#60a5fa',
    value: 24,
    icon: 'di di-image',
  },
  {
    label: 'System',
    color: '#c084fc',
    value: 10,
    icon: 'di di-cog',
  },
])
const docs = ref([
  {
    data: getPTOptions('MeterGroup'),
    key: 'MeterGroup',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <MeterGroup :value="value" />
  </DocPTViewer>
</template>
