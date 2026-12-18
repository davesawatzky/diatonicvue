<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
import { createApp } from 'vue';
import DiatonicVue from 'diatonicvue/config';
const app = createApp(App);

app.use(DiatonicVue, { ripple: true });
`,
})
const code2 = ref({
  basic: `
import Ripple from 'diatonicvue/ripple';

app.directive('ripple', Ripple);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Ripple is an optional animation for the supported components such as buttons. It is disabled by default and needs to be enabled at your app's entry file (e.g. main.js) during the DiatonicVue setup.</p>

    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />

    <p>Ripple describes how to use it with your own components and standard elements that needs to be imported and configured with a name of your choice. Global configuration is done with the <i>app.directive</i> function.</p>

    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
