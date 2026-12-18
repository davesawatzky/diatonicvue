<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
mounted() {
    this.$diatonicvue.config.ripple = true;
}
`,
  options: `
mounted() {
    this.$diatonicvue.config.ripple = true;
}
`,
  composition: `
import { useDiatonicVue } from 'diatonicvue/config';

const DiatonicVue = useDiatonicVue();

DiatonicVue.config.ripple = true;
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>To start with, Ripple needs to be enabled globally. See the <NuxtLink to="/configuration/#ripple">Configuration API</NuxtLink> for details.</p>
  </DocSectionText>
  <DocSectionCode :code="code" import-code hide-stack-blitz />
</template>
