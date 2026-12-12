<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import PrimeVue from 'primevue/config';
const app = createApp(App);

app.use(PrimeVue, { /* options */ });
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Configuration is managed by the <i>PrimeVue</i> instance imported from <i>primevue/config</i>.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
