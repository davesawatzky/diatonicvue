<script>
export default {
  data() {
    return {
      code: {
        basic: `
import KeyFilter from 'primevue/keyfilter';

app.directive('keyfilter', KeyFilter);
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
