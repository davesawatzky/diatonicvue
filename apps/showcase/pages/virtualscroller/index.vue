<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/virtualscroller/AccessibilityDoc.vue'
import BasicDoc from '@/doc/virtualscroller/BasicDoc.vue'
import DelayDoc from '@/doc/virtualscroller/DelayDoc.vue'
import GridDoc from '@/doc/virtualscroller/GridDoc.vue'
import HorizontalDoc from '@/doc/virtualscroller/HorizontalDoc.vue'
import ImportDoc from '@/doc/virtualscroller/ImportDoc.vue'
import LazyDoc from '@/doc/virtualscroller/LazyDoc.vue'
import LoadingDoc from '@/doc/virtualscroller/LoadingDoc.vue'
import PTComponent from '@/doc/virtualscroller/pt/index.vue'
import ThemingDoc from '@/doc/virtualscroller/theming/index.vue'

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
    id: 'horizontal',
    label: 'Horizontal',
    component: HorizontalDoc,
  },
  {
    id: 'grid',
    label: 'Grid',
    component: GridDoc,
  },
  {
    id: 'delay',
    label: 'Delay',
    component: DelayDoc,
  },
  {
    id: 'loading',
    label: 'Loading',
    component: LoadingDoc,
  },
  {
    id: 'lazy',
    label: 'Lazy',
    component: LazyDoc,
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
    title="Vue Virtual Scroller Component"
    header="VirtualScroller"
    description="VirtualScroller is a performant approach to render large amounts of data efficiently."
    :component-docs="docs"
    :api-docs="['VirtualScroller']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
