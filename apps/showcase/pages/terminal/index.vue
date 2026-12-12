<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/terminal/AccessibilityDoc.vue'
import BasicDoc from '@/doc/terminal/BasicDoc.vue'
import ImportDoc from '@/doc/terminal/ImportDoc.vue'
import PTComponent from '@/doc/terminal/pt/index.vue'
import ThemingDoc from '@/doc/terminal/theming/index.vue'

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
    id: 'accessibility',
    label: 'Accessibility',
    component: AccessibilityDoc,
  },
])
const ptComponent = ref(PTComponent)
const themingDoc = ref(ThemingDoc)
</script>

<template>
  <DocComponent title="Vue Terminal Component" header="Terminal" description="Terminal is a text based user interface." :component-docs="docs" :api-docs="['Terminal', 'TerminalService']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
