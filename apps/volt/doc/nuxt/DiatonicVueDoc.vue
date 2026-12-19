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

const code2 = ref(`import DiatonicVue from 'diatonicvue/config';

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.use(DiatonicVue, {
        unstyled: true
    });
});
`)

const code3 = ref(`import DiatonicVue from 'diatonicvue/config';
import AnimateOnScroll from 'diatonicvue/animateonscroll';
import ConfirmationService from 'diatonicvue/confirmationservice';
import StyleClass from 'diatonicvue/styleclass';
import ToastService from 'diatonicvue/toastservice';

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.use(DiatonicVue, {
        unstyled: true
    });

    // Optional features
    nuxtApp.vueApp.directive('styleclass', StyleClass);
    nuxtApp.vueApp.directive('animateonscroll', AnimateOnScroll);
    nuxtApp.vueApp.use(ToastService);
    nuxtApp.vueApp.use(ConfirmationService);
});
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue is available for download on <a href="https://www.npmjs.com/package/diatonicvue" target="_blank" rel="noopener noreferrer">npm registry</a>.</p>
    <DocSectionCode :code="code1" lang="bash" />
    <p>Volt does not need the DiatonicVue Nuxt Module, instead create a diatonicvue.js file inside plugins folder. Using the plugin configure DiatonicVue to enable the unstyled mode that disables the default design token based theming globally.</p>
    <DocSectionCode :code="code2" lang="script" />
    <p>The nuxt plugin can also be used to configure additional DiatonicVue features like Toast and Confirmation Services as well as directives.</p>
    <DocSectionCode :code="code3" lang="script" />
  </DocSectionText>
</template>
