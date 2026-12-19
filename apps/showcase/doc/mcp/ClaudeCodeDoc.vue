<script setup lang="ts">
import { ref } from 'vue'

const cliCode = ref({
  basic: `
# Add to user config (available in all projects)
claude mcp add diatonicvue -s user -- npx -y @diatonicvue/mcp

# Or add to current project only
claude mcp add diatonicvue -- npx -y @diatonicvue/mcp
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Add the DiatonicVue MCP server using the CLI. After adding, start a new session and use <i>/mcp</i> to verify the connection.</p>
  </DocSectionText>
  <DocSectionCode :code="cliCode" hide-toggle />
  <p class="doc-section-description">
    See <a href="https://docs.anthropic.com/en/docs/claude-code/mcp" class="font-medium hover:underline text-primary" target="_blank" rel="noopener noreferrer">Claude Code MCP Documentation</a> for more details.
  </p>
</template>
