<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<script src="./themes/aura.js"><\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      Download and extract the <a href="https://github.com/davesawatzky/diatonicuix/releases/tag/v1.0.1">DiatonicUIX release tarball</a>.
      Copy <code>package/themes/umd/aura.js</code> (or <code>lara.js</code>, <code>nora.js</code>, or <code>material.js</code>) to a <code>themes/</code> folder next to your HTML and load the script after DiatonicVue.
    </p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz />
</template>
