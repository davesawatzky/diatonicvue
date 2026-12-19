<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
app.use(DiatonicVue, {
    csp: {
        nonce: '...'
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP">nonce</a> value to use on dynamically generated style elements in core.</p>

    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
