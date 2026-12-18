<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
diatonicvue: {
    composables: {
        include: ['useStyle']
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Determines the composables to use, when default value is ignored or set as <i>*</i> all composables are imported.</p>
    <DocSectionCode :code="code1" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
