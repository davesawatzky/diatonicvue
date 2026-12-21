<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { usePreset } from 'diatonicuix/themes';

const onButtonClick() {
    usePreset(MyPreset);
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Replaces the current presets entirely, common use case is changing the preset dynamically at runtime.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
