<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Message size="small" icon="di di-send">Small Message</Message>
<Message icon="di di-user">Normal Message</Message>
<Message size="large" icon="di di-check">Large Message</Message>
`,
  options: `
<template>
    <div class="card flex flex-col items-center gap-4">
        <Message size="small" icon="di di-send">Small Message</Message>
        <Message icon="di di-user">Normal Message</Message>
        <Message size="large" icon="di di-check">Large Message</Message>
    </div>
</template>

<script>
<\/script>
`,
  composition: `
<template>
    <div class="card flex flex-col items-center gap-4">
        <Message size="small" icon="di di-send">Small Message</Message>
        <Message icon="di di-user">Normal Message</Message>
        <Message size="large" icon="di di-check">Large Message</Message>
    </div>
</template>

<script setup>
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Message provides <i>small</i> and <i>large</i> sizes as alternatives to the base.</p>
  </DocSectionText>
  <div class="card flex flex-col items-center gap-4">
    <Message size="small" icon="di di-send">
      Small Message
    </Message>
    <Message icon="di di-user">
      Normal Message
    </Message>
    <Message size="large" icon="di di-check">
      Large Message
    </Message>
  </div>
  <DocSectionCode :code="code" />
</template>
