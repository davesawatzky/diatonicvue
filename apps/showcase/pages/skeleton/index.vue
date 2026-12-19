<script setup lang="ts">
import { ref } from 'vue'
import Accessibility from '@/doc/skeleton/AccessibilityDoc.vue'
import CardDoc from '@/doc/skeleton/CardDoc.vue'
import DataTableDoc from '@/doc/skeleton/DataTableDoc.vue'
import ImportDoc from '@/doc/skeleton/ImportDoc.vue'
import ListDoc from '@/doc/skeleton/ListDoc.vue'
import PTComponent from '@/doc/skeleton/pt/index.vue'
import ShapesDoc from '@/doc/skeleton/ShapesDoc.vue'
import ThemingDoc from '@/doc/skeleton/theming/index.vue'

const docs = ref([
  {
    id: 'import',
    label: 'Import',
    component: ImportDoc,
  },
  {
    id: 'shapes',
    label: 'Shapes',
    component: ShapesDoc,
  },
  {
    id: 'card',
    label: 'Card',
    component: CardDoc,
  },
  {
    id: 'list',
    label: 'List',
    component: ListDoc,
  },
  {
    id: 'datatable',
    label: 'DataTable',
    component: DataTableDoc,
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    component: Accessibility,
  },
])
const ptComponent = ref(PTComponent)
const themingDoc = ref(ThemingDoc)
</script>

<template>
  <DocComponent
    title="Vue Skeleton Component"
    header="Skeleton"
    description="Skeleton is a placeholder to display instead of the actual content."
    :component-docs="docs"
    :api-docs="['Skeleton']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
