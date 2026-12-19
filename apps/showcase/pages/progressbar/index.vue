<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/progressbar/AccessibilityDoc.vue'
import BasicDoc from '@/doc/progressbar/BasicDoc.vue'
import DynamicDoc from '@/doc/progressbar/DynamicDoc.vue'
import ImportDoc from '@/doc/progressbar/ImportDoc.vue'
import IndeterminateDoc from '@/doc/progressbar/IndeterminateDoc.vue'
import PTComponent from '@/doc/progressbar/pt/index.vue'
import TemplateDoc from '@/doc/progressbar/TemplateDoc.vue'
import ThemingDoc from '@/doc/progressbar/theming/index.vue'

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
    id: 'dynamic',
    label: 'Dynamic',
    component: DynamicDoc,
  },
  {
    id: 'template',
    label: 'Template',
    component: TemplateDoc,
  },
  {
    id: 'indeterminate',
    label: 'Indeterminate',
    component: IndeterminateDoc,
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
  <DocComponent title="Vue ProgressBar Component" header="ProgressBar" description="ProgressBar is a process status indicator." :component-docs="docs" :api-docs="['ProgressBar']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
