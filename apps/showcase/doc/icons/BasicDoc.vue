<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<i class="di di-check"></i>
<i class="di di-times"></i>
<span class="di di-search"></span>
<span class="di di-user"></span>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DiatonicIcons use the <i>di di-&#123;icon&#125;</i> syntax such as <i>di di-check</i>. A standalone icon can be displayed using an element such as <i>i</i> or <i>span</i></p>
  </DocSectionText>
  <div class="card flex justify-center gap-4">
    <i class="di di-check" />
    <i class="di di-times" />
    <span class="di di-search" />
    <span class="di di-user" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
