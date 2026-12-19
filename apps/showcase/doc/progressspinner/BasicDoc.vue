<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<ProgressSpinner />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <ProgressSpinner />
    </div>
</template>

<script>
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <ProgressSpinner />
    </div>
</template>

<script setup>
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>An infinite spin animation is displayed by default.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <ProgressSpinner />
  </div>
  <DocSectionCode :code="code" />
</template>
