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
    <p>Edit <i>~/.codeium/windsurf/mcp_config.json</i> to add the DiatonicVue MCP server.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle />
  <p class="doc-section-description">
    See <a href="https://docs.windsurf.com/windsurf/cascade/mcp" class="font-medium hover:underline text-primary" target="_blank" rel="noopener noreferrer">Windsurf MCP Documentation</a> for more details.
  </p>
</template>
