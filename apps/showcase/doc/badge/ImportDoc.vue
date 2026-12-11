<script>
export default {
  data() {
    return {
      code: {
        basic: `
// import as component
import Badge from 'primevue/badge';
import OverlayBadge from 'primevue/overlaybadge';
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
