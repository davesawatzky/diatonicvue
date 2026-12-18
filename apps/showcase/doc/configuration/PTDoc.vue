<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
const app = createApp(App);

app.use(DiatonicVue, {
    pt: {
        slider: {
            handle: { class: 'bg-primary text-primary-contrast' }
        }
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Defines the shared pass through properties per component type. Visit the <NuxtLink to="/passthrough">Pass Through Props</NuxtLink> documentation for more information.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
