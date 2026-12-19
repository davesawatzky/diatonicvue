<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
npm install quill
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Editor uses <a href="https://quilljs.com/">Quill</a> editor underneath so it needs to be installed as a dependency.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
