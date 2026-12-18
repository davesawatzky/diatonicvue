<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
npm i unplugin-vue-components -D
npm i @diatonicvue/auto-import-resolver -D
`,
})
const code2 = ref({
  basic: `
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite';
import {DiatonicVueResolver} from '@diatonicvue/auto-import-resolver';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [
        DiatonicVueResolver()
      ]
    })
  ]
})
`,
})
const code3 = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
import App from './App.vue'
const app = createApp(App);

app.use(DiatonicVue);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      The <a href="https://github.com/unplugin/unplugin-vue-components" target="_blank" rel="noopener noreferrer">unplugin-vue-components</a> library can automatically import and register DiatonicVue components with the help of
      <i>@diatonicvue/auto-import-resolver</i>. Begin with installing the packages as dev dependencies.
    </p>
    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
    <p>Next step would be adding the <i>DiatonicVueResolver</i> at vite.config using the <i>Components</i> plugin.</p>
    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
    <p>
      That's it, now the initialization code can be refactored as the following. For configuration like namespacing, visit the
      <a href="https://github.com/unplugin/unplugin-vue-components?tab=readme-ov-file#configuration" target="_blank" rel="noopener noreferrer">official documentation</a>.
    </p>
    <DocSectionCode :code="code3" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
