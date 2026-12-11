<script>
export default {
  data() {
    return {
      code: {
        basic: `
import Panel from 'primevue/panel';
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
