<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from 'vue';
import DiatonicVue from 'diatonicvue/config';

const app = createApp(App);
app.use(DiatonicVue);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue plugin is required to be installed as an application plugin to set up the default <NuxtLink to="/configuration">configuration</NuxtLink>. The plugin is lightweight, and only utilized for configuration purposes.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
