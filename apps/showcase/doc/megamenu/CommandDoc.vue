<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
{
    label: 'Log out',
    icon: 'di di-signout',
    command: () => {
        // Callback to run
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>command</i> property of a menuitem defines the callback to run when an item is activated by click or a key event.</p>
  </DocSectionText>
  <DocSectionCode :code="code" import-code hide-toggle-code hide-stack-blitz />
</template>
