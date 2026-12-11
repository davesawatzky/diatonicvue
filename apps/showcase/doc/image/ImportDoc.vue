<script>
export default {
  data() {
    return {
      code: {
        basic: `
import Image from 'primevue/image';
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
