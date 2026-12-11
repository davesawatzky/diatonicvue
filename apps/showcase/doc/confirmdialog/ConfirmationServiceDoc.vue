<script>
export default {
  data() {
    return {
      code1: {
        basic: `
import {createApp} from 'vue';
import ConfirmationService from 'primevue/confirmationservice';

const app = createApp(App);
app.use(ConfirmationService);
`,
      },
      code2: {
        basic: `
import { useConfirm } from "primevue/useconfirm";

const confirm = useConfirm();
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>ConfirmDialog is controlled via the <i>ConfirmationService</i> that needs to be installed as an application plugin.</p>
  </DocSectionText>
  <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
  <div class="doc-section-description">
    <p>The service is available with the <i>useConfirm</i> function for Composition API or using the <i>$confirm</i> property of the application for Options API.</p>
  </div>
  <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
</template>
