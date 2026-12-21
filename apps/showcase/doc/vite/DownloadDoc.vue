<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
# Using npm
npm install diatonicvue https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz

# Using yarn
yarn add diatonicvue https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz

# Using pnpm
pnpm add diatonicvue https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue is available for download on <a href="https://www.npmjs.com/package/diatonicvue">npm registry</a>.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
