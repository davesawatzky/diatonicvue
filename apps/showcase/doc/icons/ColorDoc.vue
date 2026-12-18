<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<i class="di di-check" style="color: slateblue"></i>
<i class="di di-times" style="color: green"></i>
<i class="di di-search" style="color: 'var(--p-primary-color)'"></i>
<i class="di di-user" style="color: #708090"></i>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Icon color is defined with the <i>color</i> property which is inherited from parent by default.</p>
  </DocSectionText>
  <div class="card flex justify-center items-center gap-4">
    <i class="di di-check" style="color: slateblue" />
    <i class="di di-times" style="color: green" />
    <i class="di di-search" style="color: 'var(--p-primary-color)'" />
    <i class="di di-user" style="color: #708090" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
