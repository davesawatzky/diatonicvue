<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
prime uninstall
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Uninstall primeclt utility.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
