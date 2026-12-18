<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: '\nimport \'@diatonicvue/diatonicicons/diatonicicons.css\'\n',
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>CSS file of the icon library needs to be imported in <i>styles.scss</i> of your application.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
