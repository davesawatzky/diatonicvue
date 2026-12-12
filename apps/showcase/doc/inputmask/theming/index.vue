<script setup lang="ts">
import { ref } from 'vue'
import DocApiTable from '@/components/doc/DocApiTable.vue'
import { getStyleOptions } from '@/components/doc/helpers'
import TailwindDoc from './TailwindDoc.vue'

const docs = ref([
  {
    id: 'theming.styled',
    label: 'Styled',
    children: [
      {
        id: 'theming.classes',
        label: 'CSS Classes',
        description: 'List of class names used in the styled mode.',
        component: DocApiTable,
        data: getStyleOptions('InputMask'),
      },
    ],
  },
  {
    id: 'theming.unstyled',
    label: 'Unstyled',
    description: 'Theming is implemented with the pass through properties in unstyled mode.',
    children: [
      {
        id: 'theming.tailwind',
        label: 'Tailwind',
        component: TailwindDoc,
      },
    ],
  },
])
</script>

<template>
  <div class="doc-main">
    <div class="doc-intro">
      <h1>InputMask Theming</h1>
    </div>
    <DocSections :docs="docs" />
  </div>
  <DocSectionNav :docs="docs" />
</template>
