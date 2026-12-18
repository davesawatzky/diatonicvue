<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
diatonicvue: {
    importPT: { from: '@/passthrough/mycustompt.js' }
}
`,
})
const code2 = ref({
  basic: `
const MyCustomPT = {
    ...
    button: {
        root: 'my-button',
       ...
    },
    ...
}

export default MyCustomPT;
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Configures the global pass through import path.</p>
    <DocSectionCode :code="code1" import-code hide-toggle-code hide-stack-blitz />
    <p><i>mycustompt.js</i> file defines the configuration and exports it.</p>
    <DocSectionCode :code="code2" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
