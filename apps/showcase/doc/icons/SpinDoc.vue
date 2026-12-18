<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<i class="di di-spin di-spinner" style="font-size: 2rem"></i>
<i class="di di-spin di-cog" style="font-size: 2rem"></i>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Special <i>di-spin</i> class applies infinite rotation to an icon.</p>
  </DocSectionText>
  <div class="card flex justify-center gap-4">
    <i class="di di-spin di-spinner" style="font-size: 2rem" />
    <i class="di di-spin di-cog" style="font-size: 2rem" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
