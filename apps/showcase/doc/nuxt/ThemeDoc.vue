<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import Aura from 'diatonicuix/themes/aura';

export default defineNuxtConfig({
    modules: [
        '@diatonicvue/nuxt-module'
    ],
    diatonicvue: {
        options: {
            theme: {
                preset: Aura
            }
        }
    }
})
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Configure the module to use a theme like Aura.</p>
    <DocSectionCode :code="code" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
