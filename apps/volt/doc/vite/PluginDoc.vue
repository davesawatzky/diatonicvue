<script setup lang="ts">
import { ref } from 'vue'

const code = ref(`
import { createApp } from 'vue';
import PrimeVue from 'primevue/config';

const app = createApp(App);
app.use(PrimeVue, {
    unstyled: true
});
`)
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" lang="script" />
</template>
