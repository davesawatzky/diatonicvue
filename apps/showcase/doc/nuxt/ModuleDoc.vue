<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
export default defineNuxtConfig({
    modules: [
        '@diatonicvue/nuxt-module'
    ],
    diatonicvue: {
        /* Configuration */
    }
})
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>In <i>nuxt.config</i> file, add the <i>@diatonicvue/nuxt-module</i> to the modules section and define <i>diatonicvue</i> object for the configuration of the module.</p>
    <DocSectionCode :code="code1" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
