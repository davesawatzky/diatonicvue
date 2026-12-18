<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import Stepper from 'diatonicvue/stepper';
import StepList from 'diatonicvue/steplist';
import StepPanels from 'diatonicvue/steppanels';
import StepItem from 'diatonicvue/stepitem';
import Step from 'diatonicvue/step';
import StepPanel from 'diatonicvue/steppanel';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
