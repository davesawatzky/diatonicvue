<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
