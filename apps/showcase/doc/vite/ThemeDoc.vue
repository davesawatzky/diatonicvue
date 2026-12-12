<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';

const app = createApp(App);
app.use(PrimeVue, {
    theme: {
        preset: Aura
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Configure PrimeVue to use a theme like Aura.</p>
    <DocSectionCode :code="code" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
