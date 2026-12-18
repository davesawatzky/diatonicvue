<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
import InputText from 'diatonicvue/inputtext';
import Button from 'diatonicvue/button';
import App from './App.vue'
const app = createApp(App);

app.use(DiatonicVue);
app.component('InputText', InputText);
app.component('Button', Button);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicVue components need to be imported and configured individually. In the next section, we'll cleanup the code using auto imports.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
