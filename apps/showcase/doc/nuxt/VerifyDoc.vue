<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Button label="Verify" />
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The nuxt-diatonicvue module registers the components automatically with tree-shaking support so you may start using them instantly.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button label="Verify" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
