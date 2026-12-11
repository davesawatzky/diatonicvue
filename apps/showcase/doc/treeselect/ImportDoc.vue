<script>
export default {
  data() {
    return {
      code: {
        basic: `
import TreeSelect from 'primevue/treeselect';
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
