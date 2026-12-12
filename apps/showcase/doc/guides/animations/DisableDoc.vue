<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
@media (prefers-reduced-motion: reduce) {
    .p-anchored-overlay-enter-active,
    .p-anchored-overlay-leave-active {
        animation-duration: 0s !important;
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Individual animations can be reduced and even disabled completely using the animation duration.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz format="css" />
</template>
