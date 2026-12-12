<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/card/AccessibilityDoc.vue'
import AdvancedDoc from '@/doc/card/AdvancedDoc.vue'
import BasicDoc from '@/doc/card/BasicDoc.vue'
import ImportDoc from '@/doc/card/ImportDoc.vue'
import PTComponent from '@/doc/card/pt/index.vue'
import ThemingDoc from '@/doc/card/theming/index.vue'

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
    id: 'advanced',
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
  <DocComponent title="Vue Card Component" header="Card" description="Card is a flexible container component." :component-docs="docs" :api-docs="['Card']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
