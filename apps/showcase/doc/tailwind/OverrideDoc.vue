<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
<InputText placeholder="Overridden" class="p-8!" />
`,
})
const code2 = ref({
  basic: `
<InputText placeholder="Overridden" class="p-8!" />
`,
})
const code3 = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
import Aura from 'diatonicuix/themes/aura';

const app = createApp(App);

app.use(DiatonicVue, {
    theme: {
        preset: Aura,
        options: {
            cssLayer: {
                name: 'diatonicvue',
                order: 'theme, base, diatonicvue'
            }
        }
    }
 });
`,
})
const code4 = ref({
  basic: `
@import "tailwindcss";
@import "tailwindcss-primeui";
`,
})
const code5 = ref({
  basic: `
import DiatonicVue from 'diatonicvue/config';
import Aura from 'diatonicuix/themes/aura';

const app = createApp(App);

app.use(DiatonicVue, {
    theme: {
        preset: Aura,
        options: {
            cssLayer: {
                name: 'diatonicvue',
                order: 'tailwind-base, diatonicvue, tailwind-utilities'
            }
        }
    }
 });
`,
})
const code6 = ref({
  basic: `
@layer tailwind-base, diatonicvue, tailwind-utilities;

@layer tailwind-base {
  @tailwind base;
}

@layer tailwind-utilities {
  @tailwind components;
  @tailwind utilities;
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Tailwind utilities may not be able to override the default styling of components due to css specificity, there are two possible solutions; Important and CSS Layer.</p>
    <h3>Important</h3>
    <p>Use the <i>!</i> as a prefix to enforce the styling. This is not the recommend approach, and should be used as last resort to avoid adding unnecessary style classes to your bundle.</p>

    <h5>Tailwind v4</h5>
    <DocSectionCode :code="code1" hide-toggle-code hide-stack-blitz />

    <h5>Tailwind v3</h5>
    <DocSectionCode :code="code2" hide-toggle-code hide-stack-blitz />

    <h3>CSS Layer</h3>
    <p>CSS Layer provides control over the css specificity so that Tailwind utilities can safely override components.</p>

    <h5>Tailwind v4</h5>
    <p>Ensure <i>diatonicvue</i> layer is after <i>theme</i> and <i>base</i>, but before the other Tailwind layers such as <i>utilities</i>.</p>
    <DocSectionCode :code="code3" import-code hide-toggle-code hide-stack-blitz />
    <p>No change in the CSS configuration is required.</p>
    <DocSectionCode :code="code4" import-code hide-toggle-code hide-stack-blitz />

    <h5>Tailwind v3</h5>
    <p>The <i>diatonicvue</i> layer should be between base and utilities.</p>
    <DocSectionCode :code="code5" import-code hide-toggle-code hide-stack-blitz />
    <p>Tailwind v3 does not use native <i>layer</i> so needs to be defined with CSS.</p>
    <DocSectionCode :code="code6" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
