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
            ripple: true,
            inputVariant: 'filled',
            theme: {
                preset: Aura,
                options: {
                    prefix: 'p',
                    darkModeSelector: 'system',
                    cssLayer: false
                }
            }
        }
    }
})
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      Main configuration settings of DiatonicVue, refer to the <DiatonicVueNuxtLink to="/configuration">
        configuration
      </DiatonicVueNuxtLink> documentation for details.
    </p>
  </DocSectionText>
  <DocSectionCode :code="code" import-code hide-toggle-code hide-stack-blitz />
</template>
