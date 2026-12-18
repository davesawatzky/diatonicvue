<script setup lang="ts">
import { ref } from 'vue'
import Button from '@/volt/Button.vue'
import ButtonGroup from '@/volt/ButtonGroup.vue'

const code = ref(`
<template>
    <div class="card flex flex-col items-center gap-6">
        <ButtonGroup>
            <Button label="Save" icon="di di-check" />
            <Button label="Delete" icon="di di-trash" />
            <Button label="Cancel" icon="di di-times" />
        </ButtonGroup>

        <ButtonGroup>
            <Button label="Save" icon="di di-check" variant="outlined" />
            <Button label="Delete" icon="di di-trash" variant="outlined" />
            <Button label="Cancel" icon="di di-times" variant="outlined" />
        </ButtonGroup>
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
import ButtonGroup from '@/volt/ButtonGroup.vue'
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Multiple buttons are grouped when wrapped inside an element with <i>ButtonGroup</i> component.</p>
  </DocSectionText>
  <div class="card flex flex-col items-center gap-6">
    <ButtonGroup>
      <Button label="Save" icon="di di-check" />
      <Button label="Delete" icon="di di-trash" />
      <Button label="Cancel" icon="di di-times" />
    </ButtonGroup>

    <ButtonGroup>
      <Button label="Save" icon="di di-check" variant="outlined" />
      <Button label="Delete" icon="di di-trash" variant="outlined" />
      <Button label="Cancel" icon="di di-times" variant="outlined" />
    </ButtonGroup>
  </div>
  <DocSectionCode :code="code" />
</template>
