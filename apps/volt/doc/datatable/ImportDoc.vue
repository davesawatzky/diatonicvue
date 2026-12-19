<script setup lang="ts">
import { ref } from 'vue'

const code = ref(`import DataTable from '@/volt/DataTable.vue';
import Column from 'diatonicvue/column';
import ColumnGroup from 'diatonicvue/columngroup';  // optional
import Row from 'diatonicvue/row';          // optional
`)
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" lang="script" />
</template>
