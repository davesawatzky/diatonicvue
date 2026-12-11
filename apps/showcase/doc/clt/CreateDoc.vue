<script>
export default {
  data() {
    return {
      code: {
        basic: `
prime vue create
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Creates a new project from scratch with PrimeVue.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
