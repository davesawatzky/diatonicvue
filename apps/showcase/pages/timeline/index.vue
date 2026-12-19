<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/timeline/AccessibilityDoc.vue'
import AlignmentDoc from '@/doc/timeline/AlignmentDoc.vue'
import BasicDoc from '@/doc/timeline/BasicDoc.vue'
import HorizontalDoc from '@/doc/timeline/HorizontalDoc.vue'
import ImportDoc from '@/doc/timeline/ImportDoc.vue'
import OppositeDoc from '@/doc/timeline/OppositeDoc.vue'
import PTComponent from '@/doc/timeline/pt/index.vue'
import TemplateDoc from '@/doc/timeline/TemplateDoc.vue'
import ThemingDoc from '@/doc/timeline/theming/index.vue'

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
    id: 'alignment',
    label: 'Alignment',
    component: AlignmentDoc,
  },
  {
    id: 'opposite',
    label: 'Opposite',
    component: OppositeDoc,
  },
  {
    id: 'template',
    label: 'Template',
    component: TemplateDoc,
  },
  {
    id: 'horizontal',
    label: 'Horizontal',
    component: HorizontalDoc,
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
  <DocComponent title="Vue Timeline Component" header="Timeline" description="Timeline visualizes a series of chained events." :component-docs="docs" :api-docs="['Timeline']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
