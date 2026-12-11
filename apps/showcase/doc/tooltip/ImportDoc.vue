<script>
export default {
  data() {
    return {
      code: {
        basic: `
import Tooltip from 'primevue/tooltip';

app.directive('tooltip', Tooltip);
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
