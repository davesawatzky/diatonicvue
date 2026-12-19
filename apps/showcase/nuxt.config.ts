import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineNuxtConfig } from 'nuxt/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const baseUrl = '/'

const alias = {
  'diatonicvue': path.resolve(__dirname, '../../packages/diatonicvue/src'),
  '@diatonicvue/core': path.resolve(__dirname, '../../packages/core/src'),
  '@diatonicvue/icons': path.resolve(__dirname, '../../packages/icons/src'),
}

// Nuxt validates auto-import sources with exsolve, which — like Node ESM —
// refuses to resolve directories (ERR_UNSUPPORTED_DIR_IMPORT). The `diatonicvue`
// alias above points at package src dirs whose entry is declared in each
// dir's package.json, so directory-level sources like `diatonicvue/usestyle`
// fail that validation (NUXT_B6005) even though Vite/nitro/TS resolve them
// fine. Expanding composable sources to the concrete entry file — read from
// the dir's package.json, no naming-convention guessing — keeps every
// resolver happy: Vite/nitro hit the file via the alias, Nuxt's validator
// is satisfied, and types/imports.d.ts gets a direct declaration path.
function diatonicVueEntryPath(from: string): string {
  if (!from.startsWith('diatonicvue/'))
    return from
  const sub = from.slice('diatonicvue/'.length)
  if (!sub || sub.includes('/'))
    return from
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(alias.diatonicvue, sub, 'package.json'), 'utf8')) as { module?: string, main?: string }
    const entry = pkg.module || pkg.main
    return entry
      ? `${from}/${entry.replace(/^\.\//, '')}`
      : from
  }
  catch {
    return from
  }
}

let PROCESS_ENV: Record<string, string | undefined> = {}

try {
  PROCESS_ENV = process?.env || {}
}
catch {
  // NOOP
}

// Nested page paths that need redirects (e.g., /theming/styled.md -> /llms/pages/styled.md)
const nestedPagePaths: Record<string, string> = {
  'theming/styled': 'styled',
  'theming/unstyled': 'unstyled',
  'guides/accessibility': 'accessibility',
  'guides/animations': 'animations',
  'guides/dynamicimports': 'dynamicimports',
  'guides/rtl': 'rtl',
  'guides/migration/v4': 'v4',
}

const markdownRedirects = (() => {
  const rules: Record<string, { redirect: { to: string, statusCode: number } }> = {}
  const llmsDir = path.resolve(__dirname, 'server/assets/llms')

  try {
    // Add nested path redirects
    for (const [nestedPath, fileName] of Object.entries(nestedPagePaths)) {
      rules[`/${nestedPath}.md`] = {
        redirect: { to: `/llms/pages/${fileName}.md`, statusCode: 301 },
      }
    }

    // Add direct page redirects
    for (const file of fs.readdirSync(path.join(llmsDir, 'pages'))) {
      rules[`/${file}`] = {
        redirect: { to: `/llms/pages/${file}`, statusCode: 301 },
      }
    }

    // Add component redirects
    for (const file of fs.readdirSync(path.join(llmsDir, 'components'))) {
      if (!rules[`/${file}`]) {
        rules[`/${file}`] = {
          redirect: { to: `/llms/components/${file}`, statusCode: 301 },
        }
      }
    }
  }
  catch {
    // Silently fail if llms directory doesn't exist yet
  }

  return rules
})()

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  // Nuxt 4: force the v3 (root-level) directory structure. app/ exists but
  // holds only AppEventBus.js (imported as @/app/AppEventBus by ~20 files);
  // without this pin, v4 detection treats app/ as srcDir and fails to find
  // app.vue at the root. Official force-v3 recipe (nuxt.com upgrade guide).
  srcDir: '.',
  dir: {
    app: 'app',
  },
  devtools: { enabled: false },
  modules: ['@diatonicvue/nuxt-module'],
  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],
  alias,
  vite: {
    optimizeDeps: {
      noDiscovery: true,
      include: ['quill', 'yup'],
    },
    resolve: {
      dedupe: [
        'vue',
        '@primeuix/styles',
        '@primeuix/themes',
        '@primeuix/utils',
      ],
      alias,
    },
    plugins: [
      tailwindcss(),
    ],
  },
  nitro: {
    alias,
  },
  routeRules: {
    '/accessibility': {
      redirect: { to: '/guides/accessibility', statusCode: 301 },
    },
    '/installation': {
      redirect: { to: '/vite', statusCode: 301 },
    },
    '/uikit/guide': {
      redirect: { to: '/uikit/guide/v3', statusCode: 301 },
    },
    ...markdownRedirects,
  },
  diatonicvue: {
    useDiatonicVue: process.env.DEV_ENV !== 'hot',
    autoImport: true, // When enabled, the module automatically imports DiatonicVue components and directives used throughout the application.
    importTheme: { from: '@/themes/app-theme.js' },
    // Composable auto-import sources are directory-level specifiers
    // (`diatonicvue/usestyle`); point them at their concrete entry file so
    // Nuxt's exsolve-based source validation can resolve them (see
    // diatonicVueEntryPath above).
    resolvePath: ({ from, type }: { from: string, type: string }) => (type === 'composable'
      ? diatonicVueEntryPath(from)
      : from),
  },
  app: {
    baseURL: baseUrl,
    head: {
      title: 'DiatonicVue - Vue UI Component Library',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'The ultimate collection of design-agnostic, flexible and accessible Vue UI Components.' },
        { name: 'robots', content: 'index,follow' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@diatonicvue' },
        { name: 'twitter:title', content: 'DiatonicVue | Vue UI Component Library' },
        { name: 'twitter:description', content: 'The ultimate collection of design-agnostic, flexible and accessible Vue UI Components.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'DiatonicVue | Vue UI Component Library' },
        { property: 'og:url', content: 'https://diatonicvue.org/' },
        { property: 'og:description', content: 'The ultimate collection of design-agnostic, flexible and accessible Vue UI Components.' },
        { property: 'og:image', content: 'https://www.primefaces.org/static/social/primevue-preview.jpg' },
        { property: 'og:ttl', content: '604800' },
      ],
      link: [
        { rel: 'icon', href: `${baseUrl}favicon.ico` },
        { rel: 'stylesheet', href: 'https://rsms.me/inter/inter.css' },
      ],
      script: [
        {
          'src': `${baseUrl}scripts/prism.js`,
          'data-manual': true,
        },
      ],
    },
  },
  runtimeConfig: {
    public: {
      contextPath: baseUrl,
      DEV_ENV: PROCESS_ENV.DEV_ENV,
      designerApiUrl: '',
    },
  },
  css: [
    '@diatonicvue/diatonicicons/diatonicicons.css',
    '@/assets/styles/flags.css',
    '@docsearch/css/dist/style.css',
    '@/assets/styles/tailwind/main.css',
    '@/assets/styles/layout/layout.css',
  ],
})
