<script>
export default {
  data() {
    return {
      code: {
        basic: `
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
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
