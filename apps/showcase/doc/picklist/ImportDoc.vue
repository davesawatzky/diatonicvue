<script>
export default {
  data() {
    return {
      code: {
        basic: `
import PickList from 'primevue/picklist';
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
