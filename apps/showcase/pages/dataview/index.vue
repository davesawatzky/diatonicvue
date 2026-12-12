<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/dataview/AccessibilityDoc.vue'
import BasicDoc from '@/doc/dataview/BasicDoc.vue'
import ImportDoc from '@/doc/dataview/ImportDoc.vue'
import LayoutDoc from '@/doc/dataview/LayoutDoc.vue'
import LoadingDoc from '@/doc/dataview/LoadingDoc.vue'
import PaginationDoc from '@/doc/dataview/PaginationDoc.vue'
import PTComponent from '@/doc/dataview/pt/index.vue'
import SortingDoc from '@/doc/dataview/SortingDoc.vue'
import ThemingDoc from '@/doc/dataview/theming/index.vue'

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
    id: 'pagination',
    label: 'Pagination',
    component: PaginationDoc,
  },
  {
    id: 'sorting',
    label: 'Sorting',
    component: SortingDoc,
  },
  {
    id: 'layout',
    label: 'Layout',
    component: LayoutDoc,
  },
  {
    id: 'loading',
    label: 'Loading',
    component: LoadingDoc,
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
    title="Vue DataView Component"
    header="DataView"
    description="DataView displays data in grid or list layout with pagination and sorting features."
    :component-docs="docs"
    :api-docs="['DataView']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
