<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import { FormField } from '@diatonicvue/forms';
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      The <i>FormField</i> is a helper component that provides validation and tracking for input elements, offering a more flexible structure to bind DiatonicVue, non-DiatonicVue components or native HTML elements to Form API. Additionally, with
      props like <i>validateOn*</i>, <i>initialValue</i>, <i>resolver</i>, and <i>name</i>, behaviors can be controlled directly from this component.
    </p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
