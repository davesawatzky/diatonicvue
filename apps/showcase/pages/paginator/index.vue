<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/paginator/AccessibilityDoc.vue'
import BasicDoc from '@/doc/paginator/BasicDoc.vue'
import CurrentPageReportDoc from '@/doc/paginator/CurrentPageReportDoc.vue'
import CustomContentDoc from '@/doc/paginator/CustomContentDoc.vue'
import HeadlessDoc from '@/doc/paginator/HeadlessDoc.vue'
import ImportDoc from '@/doc/paginator/ImportDoc.vue'
import PTComponent from '@/doc/paginator/pt/index.vue'
import ResponsiveDoc from '@/doc/paginator/ResponsiveDoc.vue'
import TemplateDoc from '@/doc/paginator/TemplateDoc.vue'
import ThemingDoc from '@/doc/paginator/theming/index.vue'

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
    id: 'currentpagereport',
    label: 'Current Page Report',
    component: CurrentPageReportDoc,
  },
  {
    id: 'responsive',
    label: 'Responsive',
    component: ResponsiveDoc,
  },
  {
    id: 'customcontent',
    label: 'Custom Content',
    component: CustomContentDoc,
  },
  {
    id: 'headless',
    label: 'Headless',
    component: HeadlessDoc,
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
    title="Vue Paginator Component"
    header="Paginator"
    description="Paginator displays data in paged format and provides navigation between pages."
    :component-docs="docs"
    :api-docs="['Paginator']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
