<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import Accordion from 'diatonicvue/accordion';
import AccordionPanel from 'diatonicvue/accordionpanel';
import AccordionHeader from 'diatonicvue/accordionheader';
import AccordionContent from 'diatonicvue/accordioncontent';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
