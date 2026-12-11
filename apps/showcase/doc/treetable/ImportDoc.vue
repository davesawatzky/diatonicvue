<script>
export default {
  data() {
    return {
      code: {
        basic: `
import TreeTable from 'primevue/treetable';
import Column from 'primevue/column';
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
