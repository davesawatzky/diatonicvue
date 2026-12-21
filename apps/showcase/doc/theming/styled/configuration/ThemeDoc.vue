<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
import Aura from 'diatonicuix/themes/aura';

const app = createApp(App);

app.use(DiatonicVue, {
    // Default theme configuration
    theme: {
        preset: Aura,
        options: {
            prefix: 'p',
            darkModeSelector: 'system',
            cssLayer: false
        }
    }
 });
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>theme</i> property is used to customize the initial theme.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
