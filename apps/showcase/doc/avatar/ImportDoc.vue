<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import Avatar from 'diatonicvue/avatar';
import AvatarGroup from 'diatonicvue/avatargroup';   //Optional for grouping
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs" />
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
