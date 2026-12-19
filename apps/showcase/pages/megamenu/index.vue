<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/megamenu/AccessibilityDoc.vue'
import BasicDoc from '@/doc/megamenu/BasicDoc.vue'
import CommandDoc from '@/doc/megamenu/CommandDoc.vue'
import ImportDoc from '@/doc/megamenu/ImportDoc.vue'
import PTComponent from '@/doc/megamenu/pt/index.vue'
import RouterDoc from '@/doc/megamenu/RouterDoc.vue'
import TemplateDoc from '@/doc/megamenu/TemplateDoc.vue'
import ThemingDoc from '@/doc/megamenu/theming/index.vue'
import VerticalDoc from '@/doc/megamenu/VerticalDoc.vue'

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
    id: 'Vertical',
    label: 'Vertical',
    component: VerticalDoc,
  },
  {
    id: 'template',
    label: 'Template',
    component: TemplateDoc,
  },
  {
    id: 'command',
    label: 'Command',
    component: CommandDoc,
  },
  {
    id: 'router',
    label: 'Router',
    component: RouterDoc,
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
    title="Vue MegaMenu Component"
    header="MegaMenu"
    description="MegaMenu is a navigation component that displays submenus and content in columns."
    :component-docs="docs"
    :api-docs="['MegaMenu', 'MenuItem']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
