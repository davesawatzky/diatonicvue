<script>
export default {
  data() {
    return {
      code: {
        basic: `
import Splitter from 'primevue/splitter';
import SplitterPanel from 'primevue/splitterpanel';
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
