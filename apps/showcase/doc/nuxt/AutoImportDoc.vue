<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
diatonicvue: {
    autoImport: true|false
}
`,
})
const code2 = ref({
  basic: `
diatonicvue: {
    autoImport: true|false,
    components: {
        prefix: 'org'
    },
    directives: {
        prefix: 'org'
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      The <NuxtLink to="/autoimport">auto import</NuxtLink> feature registers components automatically with tree shaking support. Defaults to <i>true</i>, when disabled use include/exclude options of <i>components</i> and <i>directives</i> for
      manual registration.
    </p>
    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
    <p>Use the <i>prefix</i> in <i>components</i> and <i>directives</i> to add a prefix for registration.</p>
    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
