<script>
export default {
  data() {
    return {
      code: {
        basic: `
import ImageCompare from 'primevue/imagecompare';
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
