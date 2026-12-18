<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<ButtonGroup>
    <Button label="Save" icon="di di-check" />
    <Button label="Delete" icon="di di-trash" />
    <Button label="Cancel" icon="di di-times" />
</ButtonGroup>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <ButtonGroup>
            <Button label="Save" icon="di di-check" />
            <Button label="Delete" icon="di di-trash" />
            <Button label="Cancel" icon="di di-times" />
        </ButtonGroup>
    </div>
</template>

<script>
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <ButtonGroup>
            <Button label="Save" icon="di di-check" />
            <Button label="Delete" icon="di di-trash" />
            <Button label="Cancel" icon="di di-times" />
        </ButtonGroup>
    </div>
</template>

<script setup>
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Multiple buttons are grouped when wrapped inside an element with <i>ButtonGroup</i> component.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <ButtonGroup>
      <Button label="Save" icon="di di-check" />
      <Button label="Delete" icon="di di-trash" />
      <Button label="Cancel" icon="di di-times" />
    </ButtonGroup>
  </div>
  <DocSectionCode :code="code" />
</template>
