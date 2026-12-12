<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
npm install -g primeclt
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>PrimeCLT is available for download on <a href="https://www.npmjs.com/package/primeclt">npm registry</a>.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
