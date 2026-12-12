<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
app.use(PrimeVue, {
    locale: {
        accept: 'Aceptar',
        reject: 'Rechazar',
        //...
    }
});
`,
})
const code2 = ref({
  basic: `
import { defineComponent, onMounted } from "vue";
import { usePrimeVue } from "primevue/config";

export default defineComponent({
    setup() {
        const changeToSpanish = () => {
            const primevue = usePrimeVue();
            primevue.config.locale.accept = "Aceptar";
            primevue.config.locale.reject = "Rechazar";
        }

        onMounted(() => {
            changeToSpanish();
        })
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Second parameter of the use function can be used to initiate the locale during PrimeVue installation.</p>

    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />

    <p>The locale configuration is reactive so that any changes are instantly reflected in the UI. Suppose you are doing a multi language application and need to change the language dynamically.</p>

    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
