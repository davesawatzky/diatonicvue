<script setup lang="ts">
import { ref } from 'vue'
import DocApiTable from '@/components/doc/DocApiTable.vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    id: 'pt.doc.ripple',
    label: 'Ripple PT Options',
    component: DocApiTable,
    data: getPTOptions('Ripple'),
  },
])
</script>

<template>
  <div class="doc-main">
    <div class="doc-intro">
      <h1>Ripple Pass Through</h1>
    </div>
    <DocSections :docs="docs" />
  </div>
  <DocSectionNav :docs="docs" />
</template>
