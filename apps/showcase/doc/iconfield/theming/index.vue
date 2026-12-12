<script setup lang="ts">
import { ref } from 'vue'
import DocApiTable from '@/components/doc/DocApiTable.vue'
import DocStyledPreset from '@/components/doc/DocStyledPreset.vue'
import { getStyleOptions, getTokenOptions } from '@/components/doc/helpers'
import TailwindDoc from './TailwindDoc.vue'

const docs = ref([
  {
    id: 'theming.styled',
    label: 'Styled',
    children: [
      {
        id: 'theming.classes.iconfield',
        label: 'IconField CSS Classes',
        description: 'List of class names used in the styled mode.',
        component: DocApiTable,
        data: getStyleOptions('IconField'),
      },
      {
        id: 'theming.classes.inputicon',
        label: 'InputIcon CSS Classes',
        description: 'List of class names used in the styled mode.',
        component: DocApiTable,
        data: getStyleOptions('InputIcon'),
      },
      {
        id: 'theming.tokens',
        label: 'Design Tokens',
        description: 'List of design tokens.',
        component: DocApiTable,
        data: getTokenOptions('IconField'),
      },
      {
        id: 'theming.preset',
        label: 'Built-in Presets',
        component: DocStyledPreset,
        data: 'iconfield',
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
      <h1>IconField Theming</h1>
    </div>
    <DocSections :docs="docs" />
  </div>
  <DocSectionNav :docs="docs" />
</template>
