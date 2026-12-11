<script>
import AccessibilityDoc from '@/doc/carousel/AccessibilityDoc.vue'
import BasicDoc from '@/doc/carousel/BasicDoc.vue'
import CircularDoc from '@/doc/carousel/CircularDoc.vue'
import ImportDoc from '@/doc/carousel/ImportDoc.vue'
import PTComponent from '@/doc/carousel/pt/index.vue'
import ResponsiveDoc from '@/doc/carousel/ResponsiveDoc.vue'
import ThemingDoc from '@/doc/carousel/theming/index.vue'
import VerticalDoc from '@/doc/carousel/VerticalDoc.vue'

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
          id: 'circular',
          label: 'Circular',
          component: CircularDoc,
        },
        {
          id: 'responsive',
          label: 'Responsive',
          component: ResponsiveDoc,
        },
        {
          id: 'vertical',
          label: 'Vertical',
          component: VerticalDoc,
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
  <DocComponent
    title="Vue Carousel Component"
    header="Carousel"
    description="Carousel is a content slider featuring various customization options."
    :component-docs="docs"
    :api-docs="['Carousel']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
