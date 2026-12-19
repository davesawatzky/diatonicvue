<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
# Using npm
npm install @diatonicvue/forms

# Using yarn
yarn add @diatonicvue/forms

# Using pnpm
pnpm add @diatonicvue/forms
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Forms add-on is available for download on npm registry.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
