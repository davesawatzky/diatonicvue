<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
npm install chart.js
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Chart component uses <a href="https://chartjs.org/">Chart.JS</a> underneath so it needs to be installed as a dependency.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
