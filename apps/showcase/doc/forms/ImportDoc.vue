<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { Form } from '@diatonicvue/forms';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The form component is responsible for managing the form state and must encapsulate the form fields.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
