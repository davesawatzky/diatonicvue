<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref(`
# Using npm
npm install diatonicvue

# Using yarn
yarn add diatonicvue

# Using pnpm
pnpm add diatonicvue
`)

const code2 = ref(`import { createApp } from 'vue';
import DiatonicVue from 'diatonicvue/config';

const app = createApp(App);
app.use(DiatonicVue, {
    unstyled: true
});
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue is available for download on <a href="https://www.npmjs.com/package/diatonicvue" target="_blank" rel="noopener noreferrer">npm registry</a>.</p>
    <DocSectionCode :code="code1" lang="bash" />
    <p>Configure DiatonicVue to enable the unstyled mode that disables the default design token based theming globally.</p>
    <DocSectionCode :code="code2" lang="script" />
  </DocSectionText>
</template>
