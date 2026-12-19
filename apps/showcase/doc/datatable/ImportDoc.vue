<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import DataTable from 'diatonicvue/datatable';
import Column from 'diatonicvue/column';
import ColumnGroup from 'diatonicvue/columngroup';   // optional
import Row from 'diatonicvue/row';                   // optional
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
