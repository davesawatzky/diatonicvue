<script>
export default {
  data() {
    return {
      code: {
        basic: `
prime vue install
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Adds PrimeVue to your existing project.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
