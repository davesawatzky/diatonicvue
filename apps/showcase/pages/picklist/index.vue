<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/picklist/AccessibilityDoc.vue'
import BasicDoc from '@/doc/picklist/BasicDoc.vue'
import ImportDoc from '@/doc/picklist/ImportDoc.vue'
import PTComponent from '@/doc/picklist/pt/index.vue'
import TemplateDoc from '@/doc/picklist/TemplateDoc.vue'
import ThemingDoc from '@/doc/picklist/theming/index.vue'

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
  <DocComponent title="Vue PickList Component" header="PickList" description="PickList is used to reorder items between different lists." :component-docs="docs" :api-docs="['PickList']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
