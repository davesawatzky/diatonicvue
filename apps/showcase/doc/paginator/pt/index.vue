<script setup lang="ts">
import { ref } from 'vue'
import DocApiTable from '@/components/doc/DocApiTable.vue'
import { getPTOptions } from '@/components/doc/helpers'
import PTViewer from './PTViewer.vue'

const docs = ref([
  {
    id: 'pt.viewer',
    label: 'Viewer',
    component: PTViewer,
  },
  {
    id: 'pt.doc.paginator',
    label: 'Paginator PT Options',
    component: DocApiTable,
    data: getPTOptions('Paginator'),
  },
])
</script>

<template>
  <div class="doc-main">
    <div class="doc-intro">
      <h1>Paginator Pass Through</h1>
    </div>
    <DocSections :docs="docs" />
  </div>
  <DocSectionNav :docs="docs" />
</template>
