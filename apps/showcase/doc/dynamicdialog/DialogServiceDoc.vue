<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
<DynamicDialog />
`,
})
const code2 = ref({
  basic: `
import {createApp} from 'vue';
import DialogService from 'diatonicvue/dialogservice';

const app = createApp(App);
app.use(DialogService);
`,
})
const code3 = ref({
  basic: `
/* Composition API */
import { useDialog } from 'diatonicvue/usedialog';

const dialog = useDialog();

/* Options API */
const dialog = this.$dialog;
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>A single shared dialog instance is required in the application, ideal location would be defining it once at the main application template.</p>
    <DocSectionCode :code="code1" hide-toggle-code hide-stack-blitz />
    <p>A dynamic dialog is controlled via the <i>DialogService</i> that needs to be installed as an application plugin.</p>
    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
    <p>The service is available with the <i>useDialog</i> function for Composition API or using the <i>$dialog</i> property of the application for Options API.</p>
    <DocSectionCode :code="code3" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
