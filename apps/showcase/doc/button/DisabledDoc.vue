<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Button label="Submit" disabled />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Button label="Submit" disabled />
    </div>
</template>

<script>
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Button label="Submit" disabled />
    </div>
</template>

<script setup>
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>disabled</i> is present, the element cannot be used.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button label="Submit" disabled />
  </div>
  <DocSectionCode :code="code" />
</template>
