<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/panel/AccessibilityDoc.vue'
import BasicDoc from '@/doc/panel/BasicDoc.vue'
import ImportDoc from '@/doc/panel/ImportDoc.vue'
import PTComponent from '@/doc/panel/pt/index.vue'
import TemplateDoc from '@/doc/panel/TemplateDoc.vue'
import ThemingDoc from '@/doc/panel/theming/index.vue'
import ToggleableDoc from '@/doc/panel/ToggleableDoc.vue'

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
    id: 'toggleable',
    label: 'Toggleable',
    component: ToggleableDoc,
  },
  {
    id: 'template',
    label: 'Template',
    component: TemplateDoc,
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
  <DocComponent title="Vue Panel Component" header="Panel" description="Panel is a grouping component providing with content toggle feature." :component-docs="docs" :api-docs="['Panel']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
