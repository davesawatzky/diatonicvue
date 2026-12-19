<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/chip/AccessibilityDoc.vue'
import BasicDoc from '@/doc/chip/BasicDoc.vue'
import IconDoc from '@/doc/chip/IconDoc.vue'
import ImageDoc from '@/doc/chip/ImageDoc.vue'
import ImportDoc from '@/doc/chip/ImportDoc.vue'
import PTComponent from '@/doc/chip/pt/index.vue'
import TemplateDoc from '@/doc/chip/TemplateDoc.vue'
import ThemingDoc from '@/doc/chip/theming/index.vue'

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
    id: 'icon',
    label: 'Icon',
    component: IconDoc,
  },
  {
    id: 'image',
    label: 'Image',
    component: ImageDoc,
  },
  {
    id: 'templatedoc',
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
  <DocComponent title="Vue Chip Component" header="Chip" description="Chip represents entities using icons, labels and images." :component-docs="docs" :api-docs="['Chip']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
