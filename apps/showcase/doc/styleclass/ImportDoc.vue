<script>
export default {
  data() {
    return {
      code: {
        basic: `
import StyleClass from 'primevue/styleclass';

app.directive('styleclass', StyleClass);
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
