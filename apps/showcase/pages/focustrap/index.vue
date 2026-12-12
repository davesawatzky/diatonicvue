<script setup lang="ts">
import { ref } from 'vue'
import BasicDoc from '@/doc/focustrap/BasicDoc.vue'
import ImportDoc from '@/doc/focustrap/ImportDoc.vue'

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
])
</script>

<template>
  <DocComponent title="Vue FocusTrap Directive" header="Focus Trap" description="Focus Trap keeps focus within a certain DOM element while tabbing." :component-docs="docs" :api-docs="['FocusTrap']" />
</template>
