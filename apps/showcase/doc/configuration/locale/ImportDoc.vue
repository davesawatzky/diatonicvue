<script>
export default {
  data() {
    return {
      code: {
        basic: `
import PrimeVue from 'primevue/config';
const app = createApp(App);

app.use(PrimeVue);`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Locale values are stored in the global configuration that becomes accessible after installing the PrimeVue.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
