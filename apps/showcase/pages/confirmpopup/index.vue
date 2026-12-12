<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/confirmpopup/AccessibilityDoc.vue'
import BasicDoc from '@/doc/confirmpopup/BasicDoc.vue'
import ConfirmationServiceDoc from '@/doc/confirmpopup/ConfirmationServiceDoc.vue'
import HeadlessDoc from '@/doc/confirmpopup/HeadlessDoc.vue'
import ImportDoc from '@/doc/confirmpopup/ImportDoc.vue'
import PTComponent from '@/doc/confirmpopup/pt/index.vue'
import TemplateDoc from '@/doc/confirmpopup/TemplateDoc.vue'
import ThemingDoc from '@/doc/confirmpopup/theming/index.vue'

const docs = ref([
  {
    id: 'import',
    label: 'Import',
    component: ImportDoc,
  },
  {
    id: 'confirmation-service',
    label: 'Service',
    component: ConfirmationServiceDoc,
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
    id: 'headless',
    label: 'Headless',
    component: HeadlessDoc,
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
    title="Vue Confirmation Popup Component"
    header="ConfirmPopup"
    description="ConfirmPopup displays a confirmation overlay displayed relatively to its target."
    :component-docs="docs"
    :api-docs="['ConfirmPopup', 'ConfirmationService-UseConfirm', 'ConfirmationOptions']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
