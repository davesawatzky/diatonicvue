<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/dock/AccessibilityDoc.vue'
import AdvancedDoc from '@/doc/dock/AdvancedDoc.vue'
import BasicDoc from '@/doc/dock/BasicDoc.vue'
import ImportDoc from '@/doc/dock/ImportDoc.vue'
import PTComponent from '@/doc/dock/pt/index.vue'
import ThemingDoc from '@/doc/dock/theming/index.vue'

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
    id: 'advance',
    label: 'Advanced',
    component: AdvancedDoc,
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
  <DocComponent title="Vue Dock Component" header="Dock" description="Dock is a navigation component consisting of menuitems." :component-docs="docs" :api-docs="['Dock']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
