<script>
export default {
  data() {
    return {
      code: {
        basic: `
import Toast from 'primevue/toast';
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
