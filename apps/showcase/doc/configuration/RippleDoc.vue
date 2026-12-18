<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
const app = createApp(App);

app.use(DiatonicVue, { ripple: true });
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Ripple is an optional animation for the supported components such as buttons. It is disabled by default and needs to be enabled at your app's entry file (e.g. main.js) during the DiatonicVue setup.</p>

    <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
