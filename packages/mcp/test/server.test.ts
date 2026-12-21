import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { expect, it } from 'vitest'

it('serves component docs and Vue composables over stdio', async () => {
  const client = new Client({ name: 'diatonicvue-mcp-test', version: '1.0.0' })
  const entry = fileURLToPath(new URL('../dist/index.js', import.meta.url))
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [entry],
  })

  try {
    await client.connect(transport)
    expect(client.getServerVersion()?.name).toBe('@diatonicvue/mcp')

    const { tools } = await client.listTools()
    const getComposable = tools.find(tool => tool.name === 'get_composable')
    expect(getComposable?.inputSchema.required).toEqual(['name'])

    const component = await client.callTool({
      name: 'get_component_import',
      arguments: { component: 'Button' },
    })
    expect(component.isError).not.toBe(true)
    expect(component).toHaveProperty('content.0.text', expect.stringContaining('diatonicvue/button'))

    const composable = await client.callTool({
      name: 'get_composable',
      arguments: { name: 'usetoast' },
    })
    expect(composable.isError).not.toBe(true)
    expect(composable).toHaveProperty('content.0.text', expect.stringContaining('diatonicvue/usetoast'))

    const list = await client.callTool({ name: 'list_composables', arguments: {} })
    expect(list.isError).not.toBe(true)
    expect(list).toHaveProperty('content.0.text', expect.stringContaining('useConfirm'))
  }
  finally {
    await client.close()
  }
})
