<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
<style module>
.myinput {
    border-radius: 2rem;
    padding: 1rem 2rem;
    border-width: 2px;
}
</style>
`,
})
const code2 = ref({
  basic: `
<template>
    <InputText :class="$style.myinput" placeholder="Search" />
</template>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      <a href="https://github.com/css-modules/css-modules">CSS modules</a> are supported by enabling the <i>module</i> property on a style element within your SFC. Use the <i>$style</i> keyword to apply classes to a DiatonicVue component. It is
      recommend to enable <i>cssLayer</i> when using CSS modules so that the DiatonicVue styles have low CSS specificity.
    </p>
    <div class="card flex justify-center">
      <InputText :class="$style.myinput" placeholder="Search" />
    </div>
    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
    <DocSectionCode :code="code2" hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>

<style module>
.myinput {
    border-radius: 2rem;
    padding: 1rem 2rem;
    border-width: 2px;
}
</style>
