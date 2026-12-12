<script setup lang="ts">
import { ref } from 'vue'
import StyledDoc from './StyledDoc.vue'

const docs = ref([
  {
    id: 'theming.styled',
    label: 'Styled',
    component: StyledDoc,
  },
])
</script>

<template>
  <div class="doc-main">
    <div class="doc-intro">
      <h1>DeferredContent Theming</h1>
    </div>
    <DocSections :docs="docs" />
  </div>
  <DocSectionNav :docs="docs" />
</template>
