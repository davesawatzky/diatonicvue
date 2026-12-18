<script setup lang="ts">
import { ref } from 'vue'

const code = ref(`import Accordion from '@/volt/Accordion.vue';
import AccordionPanel from '@/volt/AccordionPanel.vue';
import AccordionHeader from '@/volt/AccordionHeader.vue';
import AccordionContent from '@/volt/AccordionContent.vue';
`)
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" lang="script" />
</template>
