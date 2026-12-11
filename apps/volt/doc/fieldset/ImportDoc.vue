<script setup lang="ts">
import { ref } from 'vue'

const code = ref(`import Fieldset from '@/volt/Fieldset.vue';
`)
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" lang="script" />
</template>
