<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import Tabs from 'diatonicvue/tabs';
import TabList from 'diatonicvue/tablist';
import Tab from 'diatonicvue/tab';
import TabPanels from 'diatonicvue/tabpanels';
import TabPanel from 'diatonicvue/tabpanel';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
