<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
const app = createApp(App);

app.use(DiatonicVue, { unstyled: true });
`,
})
const code2 = ref({
  basic: `
<Button label="Check" icon="di di-check" unstyled></Button>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Unstyled mode is enabled for the whole suite by enabling <i>unstyled</i> option during DiatonicVue installation.</p>
    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
    <p>Alternatively even in the default styled mode, a particular component can still be used as unstyled by adding the <i>unstyled</i> prop of the component.</p>
    <div class="card flex justify-center">
      <Button label="Check" icon="di di-check" unstyled />
    </div>
    <DocSectionCode :code="code2" hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
