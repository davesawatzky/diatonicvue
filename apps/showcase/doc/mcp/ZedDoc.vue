<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
{
    "context_servers": {
        "diatonicvue": {
            "command": {
                "path": "npx",
                "args": ["-y", "@diatonicvue/mcp"]
            }
        }
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Add to your Zed settings at <i>~/.config/zed/settings.json</i> (Linux) or <i>~/Library/Application Support/Zed/settings.json</i> (macOS).</p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle />
  <p class="doc-section-description">
    See <a href="https://zed.dev/docs/ai/mcp" class="font-medium hover:underline text-primary" target="_blank" rel="noopener noreferrer">Zed MCP Documentation</a> for more details.
  </p>
</template>
