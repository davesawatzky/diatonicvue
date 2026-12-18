<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
https://unpkg.com/vue@3/dist/vue.global.js
https://unpkg.com/diatonicvue/umd/diatonicvue.min.js
https://unpkg.com/@primeuix/themes/umd/aura.js  // see theming for alternatives
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      You can use DiatonicVue and Vue.js from a CDN with a script tag. This approach does not involve any build step, and is suitable for enhancing static HTML. This guide uses
      <a href="https://www.unpkg.com/" rel="noopener noreferrer">unpkg</a> however other providers such as <a href="https://www.jsdelivr.com" target="_blank" rel="noopener noreferrer">jsdeliver</a> and
      <a href="https://cdnjs.com" target="_blank" rel="noopener noreferrer">cdnjs</a> can also be used.
    </p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
