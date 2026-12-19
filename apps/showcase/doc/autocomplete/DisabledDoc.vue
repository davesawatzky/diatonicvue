<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<AutoComplete disabled placeholder="Disabled" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <AutoComplete disabled placeholder="Disabled" />
    </div>
</template>

<script>

<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <AutoComplete disabled placeholder="Disabled" />
    </div>
</template>

<script setup>

<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>disabled</i> is present, the element cannot be edited and focused.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <AutoComplete disabled placeholder="Disabled" />
  </div>
  <DocSectionCode :code="code" />
</template>
