<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Button label="Small" icon="di di-check" size="small" />
<Button label="Normal" icon="di di-check" />
<Button label="Large" icon="di di-check" size="large" />
`,
  options: `
<template>
    <div class="card flex flex-wrap items-center justify-center gap-4">
        <Button label="Small" icon="di di-check" size="small" />
        <Button label="Normal" icon="di di-check" />
        <Button label="Large" icon="di di-check" size="large" />
    </div>
</template>

<script>
<\/script>
`,
  composition: `
<template>
    <div class="card flex flex-wrap items-center justify-center gap-4">
        <Button label="Small" icon="di di-check" size="small" />
        <Button label="Normal" icon="di di-check" />
        <Button label="Large" icon="di di-check" size="large" />
    </div>
</template>

<script setup>
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Button provides <i>small</i> and <i>large</i> sizes as alternatives to the base.</p>
  </DocSectionText>
  <div class="card flex flex-wrap items-center justify-center gap-4">
    <Button label="Small" icon="di di-check" size="small" />
    <Button label="Normal" icon="di di-check" />
    <Button label="Large" icon="di di-check" size="large" />
  </div>
  <DocSectionCode :code="code" />
</template>
