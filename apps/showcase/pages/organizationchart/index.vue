<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/organizationchart/AccessibilityDoc.vue'
import BasicDoc from '@/doc/organizationchart/BasicDoc.vue'
import ColoredDoc from '@/doc/organizationchart/ColoredDoc.vue'
import ImportDoc from '@/doc/organizationchart/ImportDoc.vue'
import PTComponent from '@/doc/organizationchart/pt/index.vue'
import SelectionDoc from '@/doc/organizationchart/SelectionDoc.vue'
import TemplateDoc from '@/doc/organizationchart/TemplateDoc.vue'
import ThemingDoc from '@/doc/organizationchart/theming/index.vue'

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
    id: 'selection',
    label: 'Selection',
    component: SelectionDoc,
  },
  {
    id: 'template',
    label: 'Template',
    component: TemplateDoc,
  },
  {
    id: 'colored',
    label: 'Colored',
    component: ColoredDoc,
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
    title="Vue Organization Chart Component"
    header="OrganizationChart"
    description="OrganizationChart visualizes hierarchical organization data."
    :component-docs="docs"
    :api-docs="['OrganizationChart']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
