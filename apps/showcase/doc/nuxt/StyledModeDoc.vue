<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
# Using npm
npm install @primeuix/themes

# Using yarn
yarn add @primeuix/themes

# Using pnpm
pnpm add @primeuix/themes
`,
})
const code2 = ref({
  basic: `
import Aura from '@primeuix/themes/aura';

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
    <p>Styled mode provides pre-skinned components, default theme is Aura with emerald as the primary color. See the <NuxtLink to="/theming/styled">styled mode</NuxtLink> documentation for details.</p>
    <p>Install the <i>@primeuix/themes</i> add-on package as the themes are not included in DiatonicVue by default.</p>
    <DocSectionCode :code="code1" hide-toggle-code hide-stack-blitz />
    <p>Configure the module to use a theme like Aura.</p>
    <DocSectionCode :code="code2" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
