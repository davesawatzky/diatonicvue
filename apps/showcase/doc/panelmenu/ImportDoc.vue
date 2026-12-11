<script>
export default {
  data() {
    return {
      code: {
        basic: `
import PanelMenu from 'primevue/panelmenu';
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
