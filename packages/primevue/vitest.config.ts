import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    vue(),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    onConsoleLog: (log, type) => {
      if (type === 'stderr' && log.includes('Could not parse CSS stylesheet'))
        return false
    },
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'json', 'html'],
    },
    setupFiles: [
      path.resolve(__dirname, './src/config/Config.spec.ts'),
    ],
  },
})
