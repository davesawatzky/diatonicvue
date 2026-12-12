<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/deferredcontent/AccessibilityDoc.vue'
import BasicDoc from '@/doc/deferredcontent/BasicDoc.vue'
import DataTableDoc from '@/doc/deferredcontent/DataTableDoc.vue'
import ImportDoc from '@/doc/deferredcontent/ImportDoc.vue'
import PTComponent from '@/doc/deferredcontent/pt/index.vue'
import ThemingDoc from '@/doc/deferredcontent/theming/index.vue'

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
    id: 'datatable',
    label: 'DataTable',
    component: DataTableDoc,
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
    title="Vue Deferred Content Component"
    header="DeferredContent"
    description="DeferredContent postpones the loading the content that is initially not in the viewport until it becomes visible on scroll."
    :component-docs="docs"
    :api-docs="['DeferredContent']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
