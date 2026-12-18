<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
{
    "mcpServers": {
        "diatonicvue": {
            "command": "npx",
            "args": ["-y", "@diatonicvue/mcp"]
        }
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Create <i>.cursor/mcp.json</i> in your project or <i>~/.cursor/mcp.json</i> for global configuration.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle />
  <p class="doc-section-description">
    See <a href="https://docs.cursor.com/context/model-context-protocol" class="font-medium hover:underline text-primary" target="_blank" rel="noopener noreferrer">Cursor MCP Documentation</a> for more details.
  </p>
</template>
