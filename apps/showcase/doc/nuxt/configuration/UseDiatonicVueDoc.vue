<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
diatonicvue: {
    useDiatonicVue: true | false
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The module installs the DiatonicVue plugin by default. Disable this option if you prefer to configure DiatonicVue manually e.g. with a Nuxt plugin.</p>
  </DocSectionText>
  <DocSectionCode :code="code" import-code hide-toggle-code hide-stack-blitz />
</template>
