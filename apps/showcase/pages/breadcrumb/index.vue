<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/breadcrumb/AccessibilityDoc.vue'
import BasicDoc from '@/doc/breadcrumb/BasicDoc.vue'
import ImportDoc from '@/doc/breadcrumb/ImportDoc.vue'
import PTComponent from '@/doc/breadcrumb/pt/index.vue'
import RouterDoc from '@/doc/breadcrumb/RouterDoc.vue'
import TemplateDoc from '@/doc/breadcrumb/TemplateDoc.vue'
import ThemingDoc from '@/doc/breadcrumb/theming/index.vue'

const docs = ref([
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
  {
    id: 'accessibility',
    label: 'Accessibility',
    component: AccessibilityDoc,
  },
])
const ptComponent = ref(PTComponent)
const themingDoc = ref(ThemingDoc)
</script>

<template>
  <DocComponent
    title="Vue Breadcrumb Component"
    header="Breadcrumb"
    description="Breadcrumb provides contextual information about page hierarchy."
    :component-docs="docs"
    :api-docs="['Breadcrumb', 'MenuItem']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
