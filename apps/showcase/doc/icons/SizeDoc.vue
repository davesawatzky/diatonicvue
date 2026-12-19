<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<i class="di di-check" style="font-size: 1rem"></i>
<i class="di di-times" style="font-size: 1.5rem"></i>
<i class="di di-search" style="font-size: 2rem"></i>
<i class="di di-user" style="font-size: 2.5rem"></i>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Size of an icon is controlled with the font-size property of the element.</p>
  </DocSectionText>
  <div class="card flex justify-center items-center gap-4">
    <i class="di di-check" style="font-size: 1rem" />
    <i class="di di-times" style="font-size: 1.5rem" />
    <i class="di di-search" style="font-size: 2rem" />
    <i class="di di-user" style="font-size: 2.5rem" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
