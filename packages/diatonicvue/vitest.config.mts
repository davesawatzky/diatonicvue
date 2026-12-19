import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    // Self-reference aliases: Vite's resolver does not implement Node's
    // package self-referencing, and the shamefullyHoist removal dropped the
    // root workspace symlinks that used to paper over it. Needed for in-spec
    // `diatonicvue/...` imports and for core's / icons' own `@diatonicvue/...`
    // self-imports (pulled in through the workspace dep). Same mapping the
    // rollup ALIAS_ENTRIES and tsconfig paths use in every package.
    alias: [
      {
        find: /^diatonicvue\/(.*)$/,
        replacement: path.resolve(__dirname, './src/$1'),
      },
      {
        find: /^@diatonicvue\/core\/(.*)$/,
        replacement: path.resolve(__dirname, '../core/src/$1'),
      },
      {
        find: /^@diatonicvue\/icons\/(.*)$/,
        replacement: path.resolve(__dirname, '../icons/src/$1'),
      },
    ],
  },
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
