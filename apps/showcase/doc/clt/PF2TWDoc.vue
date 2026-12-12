<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
prime pf2tw
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Migrates files from PrimeFlex to Tailwind CSS, see the <NuxtLink to="/guides/primeflex">primeflex migration</NuxtLink> for further information.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
