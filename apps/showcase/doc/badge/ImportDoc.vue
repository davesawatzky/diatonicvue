<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
// import as component
import Badge from 'primevue/badge';
import OverlayBadge from 'primevue/overlaybadge';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
