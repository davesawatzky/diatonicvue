<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import PanelMenu from 'diatonicvue/panelmenu';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
