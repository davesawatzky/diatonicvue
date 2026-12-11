<script>
export default {
  data() {
    return {
      code: {
        basic: `
npm install primeicons
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>PrimeIcons is available at npm, run the following command to download it to your project.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
