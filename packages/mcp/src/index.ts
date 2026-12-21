import type { ComponentsData } from 'diatonicuix/mcp'
import process from 'node:process'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createDiatonicMcpServer } from 'diatonicuix/mcp'
import { z } from 'zod'
import ComponentJson from '../data/components.json'
import pkg from '../package.json'

// Vue-specific composables data
const composables = [
  {
    name: 'useToast',
    description: 'Programmatically display toast messages',
    related_component: 'Toast',
    usage: `import { useToast } from 'diatonicvue/usetoast';\nconst toast = useToast();`,
    example: `toast.add({ severity: 'success', summary: 'Success', detail: 'Message', life: 3000 });`,
  },
  {
    name: 'useConfirm',
    description: 'Programmatically display confirmation dialogs',
    related_component: 'ConfirmDialog',
    usage: `import { useConfirm } from 'diatonicvue/useconfirm';\nconst confirm = useConfirm();`,
    example: `confirm.require({ message: 'Are you sure?', header: 'Confirm', accept: () => {} });`,
  },
  {
    name: 'useDialog',
    description: 'Programmatically create dynamic dialogs',
    related_component: 'DynamicDialog',
    usage: `import { useDialog } from 'diatonicvue/usedialog';\nconst dialog = useDialog();`,
    example: `dialog.open(MyComponent, { props: { header: 'Dialog' } });`,
  },
  {
    name: 'useStyle',
    description: 'Inject custom styles',
    related_component: null,
    usage: `import { useStyle } from 'diatonicvue/usestyle';\nuseStyle(css, { name: 'my-styles' });`,
    example: `useStyle('.my-class { color: red; }', { name: 'custom' });`,
  },
  {
    name: 'useDiatonicVue',
    description: 'Access DiatonicVue configuration',
    related_component: null,
    usage: `import { useDiatonicVue } from 'diatonicvue/config';\nconst diatonicvue = useDiatonicVue();`,
    example: `diatonicvue.config.ripple = true;`,
  },
]

async function main() {
  const server = await createDiatonicMcpServer({
    name: '@diatonicvue/mcp',
    version: pkg.version,
    baseUrl: 'https://diatonicvue.org',
    frameworkName: 'DiatonicVue',
    slotKey: 'slots',
    codeLanguage: 'javascript',
    compatibility: 'Vue 3.x',
    loadComponentsData: async () => ComponentJson as ComponentsData,
  })

  server.registerTool(
    'list_composables',
    { description: 'List all available DiatonicVue composables with their descriptions' },
    async () => ({
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            total: composables.length,
            composables: composables.map(({ name, description, related_component }) => ({
              name,
              description,
              related_component,
            })),
          }, null, 2),
        },
      ],
    }),
  )

  const available = composables.map(c => c.name).join(', ')
  server.registerTool(
    'get_composable',
    {
      description: 'Get detailed information about a specific DiatonicVue composable',
      inputSchema: {
        name: z.string().describe('Composable name (e.g., \'useToast\', \'useConfirm\')'),
      },
    },
    async ({ name }) => {
      const composable = composables.find(c => c.name.toLowerCase() === name.toLowerCase())
      const notFound = name
        ? `Composable "${name}" not found.`
        : 'Please provide a composable name.'
      const text = composable
        ? JSON.stringify(composable, null, 2)
        : `${notFound} Available: ${available}`

      return {
        content: [
          { type: 'text', text },
        ],
      }
    },
  )

  await server.connect(new StdioServerTransport())
  console.error('DiatonicVue MCP Server running on stdio')
}

main().catch((error: unknown) => {
  console.error('Failed to start DiatonicVue MCP Server:', error)
  process.exitCode = 1
})
