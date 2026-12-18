<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
const app = createApp(App);

app.use(DiatonicVue, { /* options */ });
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Configuration is managed by the <i>DiatonicVue</i> instance imported from <i>diatonicvue/config</i>.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
