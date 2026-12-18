<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
@layer bootstrap-reboot, diatonicvue;

@import "bootstrap-reboot.css" layer(bootstrap-rebooot);
`,
})
const code2 = ref({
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
const code3 = ref({
  basic: `
@layer normalize, diatonicvue;

@import "normalize.css" layer(normalize-reset);
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Example layer configuration for the popular CSS libraries.</p>
  </DocSectionText>
  <h4>Bootstrap</h4>
  <p>Bootstrap has a <i>reboot</i> utility to reset the CSS of the standard elements. If you are including this utility, you may give it a layer while importing it.</p>
  <DocSectionCode :code="code1" hide-toggle-code hide-stack-blitz />

  <h4>Tailwind</h4>
  <p>
    Tailwind CSS includes a reset utility in base called <a href="https://tailwindcss.com/docs/preflight" target="_blank" rel="noopener noreferrer" class="doc-link">preflight</a>. If you are using this feature, wrap the base and utilities in
    separate layers and make sure diatonicvue layer comes after the base.
  </p>
  <DocSectionCode :code="code2" hide-toggle-code hide-stack-blitz />

  <h4>Normalize</h4>
  <p>Normalize is another utility to reset CSS of the standard elements. While importing the CSS file, assign it to a layer and define the layer order with diatonicvue coming after the normalized layer.</p>
  <DocSectionCode :code="code3" hide-toggle-code hide-stack-blitz />
</template>
