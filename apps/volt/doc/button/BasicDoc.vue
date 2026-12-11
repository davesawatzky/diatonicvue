<script setup lang="ts">
import { ref } from 'vue'
import Button from '@/volt/Button.vue'

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Button label="Submit" />
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Text to display on a button is defined with the <i>label</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button label="Submit" />
  </div>
  <DocSectionCode :code="code" />
</template>
