<script setup lang="ts">
import { ref } from 'vue'
import BasicDoc from '@/doc/breadcrumb/BasicDoc.vue'
import DownloadDoc from '@/doc/breadcrumb/DownloadDoc.vue'
import ImportDoc from '@/doc/breadcrumb/ImportDoc.vue'
import RouterDoc from '@/doc/breadcrumb/RouterDoc.vue'
import TemplateDoc from '@/doc/breadcrumb/TemplateDoc.vue'

const docs = ref([
  {
    id: 'download',
    label: 'Download',
    component: DownloadDoc,
  },
  {
    id: 'import',
    label: 'Import',
    component: ImportDoc,
  },
  {
    id: 'basic',
    label: 'Basic',
    component: BasicDoc,
  },
  {
    id: 'template',
    label: 'Template',
    component: TemplateDoc,
  },
  {
    id: 'router',
    label: 'Router',
    component: RouterDoc,
  },
])
</script>

<template>
  <DocComponent title="Vue Breadcrumb Component" header="Breadcrumb" description="Breadcrumb provides contextual information about page hierarchy." :component-docs="docs" />
</template>
