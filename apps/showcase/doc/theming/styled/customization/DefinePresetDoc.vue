<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
import { definePreset } from 'diatonicuix/themes';
import Aura from 'diatonicuix/themes/aura';

const MyPreset = definePreset(Aura, {
    //Your customizations, see the following sections for examples
});

app.use(DiatonicVue, {
    theme: {
        preset: MyPreset
    }
 });
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>definePreset</i> utility is used to customize an existing preset during the DiatonicVue setup. The first parameter is the preset to customize and the second is the design tokens to override.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
