<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/inputgroup/AccessibilityDoc.vue'
import BasicDoc from '@/doc/inputgroup/BasicDoc.vue'
import ButtonDoc from '@/doc/inputgroup/ButtonDoc.vue'
import CheckboxDoc from '@/doc/inputgroup/CheckboxDoc.vue'
import FloatLabelDoc from '@/doc/inputgroup/FloatLabelDoc.vue'
import IftaLabelDoc from '@/doc/inputgroup/IftaLabelDoc.vue'
import ImportDoc from '@/doc/inputgroup/ImportDoc.vue'
import MultipleDoc from '@/doc/inputgroup/MultipleDoc.vue'
import PTComponent from '@/doc/inputgroup/pt/index.vue'
import ThemingDoc from '@/doc/inputgroup/theming/index.vue'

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
    id: 'multiple',
    label: 'Multiple',
    component: MultipleDoc,
  },
  {
    id: 'button',
    label: 'Button',
    component: ButtonDoc,
  },
  {
    id: 'checkbox',
    label: 'Checkbox & Radio',
    component: CheckboxDoc,
  },
  {
    id: 'floatlabel',
    label: 'Float Label',
    component: FloatLabelDoc,
  },
  {
    id: 'iftalabel',
    label: 'Ifta Label',
    component: IftaLabelDoc,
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
    title="Vue InputGroup Component"
    header="InputGroup"
    description="Text, icon, buttons and other content can be grouped next to an input."
    :component-docs="docs"
    :api-docs="['InputGroup', 'InputGroupAddon']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
