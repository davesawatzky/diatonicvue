<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
export default defineNuxtConfig({
    modules: [
        '@diatonicvue/nuxt-module'
    ],
    diatonicvue: {
        options: {
            unstyled: true
        }
    }
})
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      In unstyled mode, the components do not include any CSS so you'd need to style the components on your end, this is especially useful when building your own UI library on top of DiatonicVue. Visit the
      <NuxtLink to="/theming/unstyled">Unstyled mode</NuxtLink> documentation for more information and examples.
    </p>
    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
