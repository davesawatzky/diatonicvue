<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
import {createApp} from 'vue';
import ToastService from 'diatonicvue/toastservice';

const app = createApp(App);
app.use(ToastService);
`,
})
const code2 = ref({
  basic: `
import { useToast } from 'diatonicvue/usetoast';

const toast = useToast();
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Toast component is controlled via the <i>ToastService</i> that needs to be installed as an application plugin.</p>
  </DocSectionText>
  <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
  <div class="doc-section-description">
    <p>The service is available with the <i>useToast</i> function for Composition API or using the <i>$toast</i> property of the application for Options API.</p>
  </div>
  <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
</template>
