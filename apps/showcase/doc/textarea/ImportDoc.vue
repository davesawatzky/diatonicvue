<script>
export default {
  data() {
    return {
      code: {
        basic: `
import Textarea from 'primevue/textarea';
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
