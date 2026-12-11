<script setup lang="ts">
import { ref } from 'vue'
import DownloadDoc from '@/doc/splitter/DownloadDoc.vue'
import HorizontalDoc from '@/doc/splitter/HorizontalDoc.vue'
import ImportDoc from '@/doc/splitter/ImportDoc.vue'
import NestedDoc from '@/doc/splitter/NestedDoc.vue'
import SizeDoc from '@/doc/splitter/SizeDoc.vue'
import VerticalDoc from '@/doc/splitter/VerticalDoc.vue'

const docs = ref([
  {
    id: 'dowload',
    label: 'Download',
    component: DownloadDoc,
  },
  {
    id: 'import',
    label: 'Import',
    component: ImportDoc,
  },
  {
    id: 'horizontal',
    label: 'Horizontal',
    component: HorizontalDoc,
  },
  {
    id: 'size',
    label: 'Size',
    component: SizeDoc,
  },
  {
    id: 'vertical',
    label: 'Vertical',
    component: VerticalDoc,
  },
  {
    id: 'nested',
    label: 'Nested',
    component: NestedDoc,
  },
])
</script>

<template>
  <DocComponent title="Vue Splitter Component" header="Splitter" description="Splitter is utilized to separate and resize panels." :component-docs="docs" />
</template>
