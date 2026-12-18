<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
# Using npm
npm install diatonicvue @primeuix/themes

# Using yarn
yarn add diatonicvue @primeuix/themes

# Using pnpm
pnpm add diatonicvue @primeuix/themes
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue is available for download on <a href="https://www.npmjs.com/package/diatonicvue">npm registry</a>.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
