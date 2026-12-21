<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from 'vue';
import DiatonicVue from 'diatonicvue/config';
import Aura from 'diatonicuix/themes/aura';

const app = createApp(App);
app.use(DiatonicVue, {
    theme: {
        preset: Aura
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Configure DiatonicVue to use a theme like Aura.</p>
    <DocSectionCode :code="code" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
