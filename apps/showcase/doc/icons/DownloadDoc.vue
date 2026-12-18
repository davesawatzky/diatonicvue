<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
npm install @diatonicvue/diatonicicons
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicIcons is available at npm, run the following command to download it to your project.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
