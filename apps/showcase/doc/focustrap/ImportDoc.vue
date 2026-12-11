<script>
export default {
  data() {
    return {
      code: {
        basic: `
import FocusTrap from 'primevue/focustrap';

app.directive('focustrap', FocusTrap);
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
