<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
# Using the CLI
codex mcp add diatonicvue -- npx -y @diatonicvue/mcp

# Or edit ~/.codex/config.toml
[mcp_servers.diatonicvue]
command = "npx"
args = ["-y", "@diatonicvue/mcp"]
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Add the DiatonicVue MCP server using the CLI or edit <i>~/.codex/config.toml</i> directly.</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle />
  <p class="doc-section-description">
    See <a href="https://developers.openai.com/codex/mcp/" class="font-medium hover:underline text-primary" target="_blank" rel="noopener noreferrer">OpenAI Codex MCP Documentation</a> for more details.
  </p>
</template>
