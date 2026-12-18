<script setup lang="ts">
import { ref } from 'vue'
import Button from '@/volt/Button.vue'

const code = ref(`
<template>
    <div class="card flex flex-col items-center gap-4">
        <div class="flex flex-wrap gap-4 justify-center">
            <Button icon="di di-home" aria-label="Save" />
            <Button label="Profile" icon="di di-user" />
            <Button label="Save" icon="di di-check" iconPos="right" />
        </div>
        <div class="flex flex-wrap gap-4 justify-center">
            <Button label="Search" icon="di di-search" iconPos="top" />
            <Button label="Update" icon="di di-refresh" iconPos="bottom" />
        </div>
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Icon of a button is specified with <i>icon</i> property and position is configured using <i>iconPos</i> attribute.</p>
  </DocSectionText>
  <div class="card flex flex-col items-center gap-4">
    <div class="flex flex-wrap gap-4 justify-center">
      <Button icon="di di-home" aria-label="Save" />
      <Button label="Profile" icon="di di-user" />
      <Button label="Save" icon="di di-check" icon-pos="right" />
    </div>
    <div class="flex flex-wrap gap-4 justify-center">
      <Button label="Search" icon="di di-search" icon-pos="top" />
      <Button label="Update" icon="di di-refresh" icon-pos="bottom" />
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
