<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/blockui/AccessibilityDoc.vue'
import BasicDoc from '@/doc/blockui/BasicDoc.vue'
import DocumentDoc from '@/doc/blockui/DocumentDoc.vue'
import ImportDoc from '@/doc/blockui/ImportDoc.vue'
import PTComponent from '@/doc/blockui/pt/index.vue'
import ThemingDoc from '@/doc/blockui/theming/index.vue'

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
    id: 'document',
    label: 'Document',
    component: DocumentDoc,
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
  <DocComponent title="Vue BlockUI Component" header="BlockUI" description="BlockUI can either block other components or the whole page." :component-docs="docs" :api-docs="['BlockUI']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
