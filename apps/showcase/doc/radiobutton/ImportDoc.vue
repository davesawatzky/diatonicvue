<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import RadioButton from 'diatonicvue/radiobutton';
import RadioButtonGroup from 'diatonicvue/radiobuttongroup';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
