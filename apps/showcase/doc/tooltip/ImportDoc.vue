<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import Tooltip from 'diatonicvue/tooltip';

app.directive('tooltip', Tooltip);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
