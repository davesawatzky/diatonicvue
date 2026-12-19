<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
const app = createApp(App);

app.use(DiatonicVue);`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Locale values are stored in the global configuration that becomes accessible after installing the DiatonicVue.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
