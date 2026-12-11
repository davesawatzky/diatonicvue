<script>
import AccessibilityDoc from '@/doc/image/AccessibilityDoc.vue'
import BasicDoc from '@/doc/image/BasicDoc.vue'
import ImportDoc from '@/doc/image/ImportDoc.vue'
import PreviewDoc from '@/doc/image/PreviewDoc.vue'
import PTComponent from '@/doc/image/pt/index.vue'
import TemplateDoc from '@/doc/image/TemplateDoc.vue'
import ThemingDoc from '@/doc/image/theming/index.vue'

export default {
  data() {
    return {
      docs: [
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
          id: 'preview',
          label: 'Preview',
          component: PreviewDoc,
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
      ],
      ptComponent: PTComponent,
      themingDoc: ThemingDoc,
    }
  },
}
</script>

<template>
  <DocComponent title="Vue Image Component" header="Image" description="Displays a single image with preview and tranformation options." :component-docs="docs" :api-docs="['Image']" :pt-tab-component="ptComponent" :theming-docs="themingDoc" />
</template>
