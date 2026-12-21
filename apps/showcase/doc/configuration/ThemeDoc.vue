<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
import Aura from 'diatonicuix/themes/aura';

const app = createApp(App);

app.use(DiatonicVue, {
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
    <p>Style mode offers theming based on a design token based architecture. See the <NuxtLink to="/theming/styled">styled mode</NuxtLink> documentation for details such as building your own theme.</p>

    <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
