<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
const app = createApp(App);

app.use(DiatonicVue, {
    ptOptions: {
        mergeSections: true,
        mergeProps: false
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      Used to configure the <i>ptOptions</i> properties of components and the <i>usePassThrough</i> method. The <i>mergeSections</i> defines whether the sections from the main configuration gets added and the <i>mergeProps</i> controls whether
      to override or merge the defined props. Defaults are <i>true</i> for <i>mergeSections</i> and <i>false</i> for <i>mergeProps</i>.
    </p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
