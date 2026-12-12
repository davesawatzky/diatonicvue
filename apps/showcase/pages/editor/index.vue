<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/editor/AccessibilityDoc.vue'
import BasicDoc from '@/doc/editor/BasicDoc.vue'
import FormsDoc from '@/doc/editor/FormsDoc.vue'
import ImportDoc from '@/doc/editor/ImportDoc.vue'
import PTComponent from '@/doc/editor/pt/index.vue'
import QuillDoc from '@/doc/editor/QuillDoc.vue'
import ReadOnlyDoc from '@/doc/editor/ReadOnlyDoc.vue'
import TemplateDoc from '@/doc/editor/TemplateDoc.vue'
import ThemingDoc from '@/doc/editor/theming/index.vue'

const docs = ref([
  {
    id: 'import',
    label: 'Import',
    component: ImportDoc,
  },
  {
    id: 'quill',
    label: 'Quill',
    component: QuillDoc,
  },
  {
    id: 'basic',
    label: 'Basic',
    component: BasicDoc,
  },
  {
    id: 'forms',
    label: 'Forms',
    component: FormsDoc,
  },
  {
    id: 'readonly',
    label: 'ReadOnly',
    component: ReadOnlyDoc,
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
  <DocComponent title="Vue Editor Component" header="Editor" description="Editor is rich text editor component based on Quill." :component-docs="docs" :api-docs="['Editor']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
