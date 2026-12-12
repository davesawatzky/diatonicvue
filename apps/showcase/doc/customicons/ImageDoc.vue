<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Select>
    <template #dropdownicon>
        <img alt="dropdown icon" src="/assets/icons/arrow_down.png">
    </template>
</Select>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Any type of image can be used as an icon.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
