<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
app.use(DiatonicVue.Config);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue plugin is required to be installed as an application plugin to set up the default <NuxtLink to="/configuration">configuration</NuxtLink>.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
