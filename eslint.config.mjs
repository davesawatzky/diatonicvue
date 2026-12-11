import antfu from '@antfu/eslint-config'
import globals from 'globals'

export default antfu(
  {
    vue: true,
    ignores: [
      '**/prism.js', // vendored syntax highlighter
      'pnpm-publish-summary.json', // generated publish artifact
      'apps/showcase/server/assets/llms/**', // generated LLM docs (build:llmdocs)
      'packages/mcp/data/**', // generated MCP component data (prebuild)
      // Build-regenerated entry points: prebuild/build-api/rollup rewrite these in generated style
      // (4-space + semicolons) on every `pnpm build`, byte-identical to the committed state.
      // Linting them would fight the build; they are tracked as generated artifacts.
      'packages/primevue/src/index.js',
      'packages/primevue/src/index.d.ts',
      'packages/primevue/src/umd/**',
      'packages/icons/src/index.js',
      'packages/icons/src/index.d.ts',
    ],
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.vitest,
        // Nuxt auto-imports used in plain JS files
        defineNuxtConfig: 'readonly',
        defineNuxtPlugin: 'readonly',
        defineNuxtLink: 'readonly',
        defineNuxtRouteMiddleware: 'readonly',
        defineEventHandler: 'readonly',
        useRuntimeConfig: 'readonly',
        useNuxtApp: 'readonly',
      },
    },
  },
  {
    // pnpm catalog/settings enforcement is deliberately disabled:
    // - pnpm/json-enforce-catalog rewrites every dependency specifier in all
    //   workspace manifests to `catalog:` refs. Catalog consolidation is a
    //   planned, manual task (Phase 2), never a lint side effect.
    // - pnpm/yaml-enforce-settings injects pnpm >=10 supply-chain settings
    //   (trustPolicy, shellEmulator, minimumReleaseAgeExcludePrune). The repo
    //   now pins pnpm 12.29.0, so the settings are applicable, but the exact
    //   policy is deferred to the audit task (Phase 2, T9). Re-enable there.
    rules: {
      'pnpm/json-enforce-catalog': 'off',
      'pnpm/yaml-enforce-settings': 'off',
    },
  },
  {
    // Public API constraints — these "violations" are the PrimeVue contract:
    // - kebab-case custom events (@row-click, @value-change, ...) are documented
    //   public API; renaming them to camelCase would be a breaking change.
    // - component names (Button, Form, Carousel, InputSwitch, ...) are public
    //   API; the HTML reserved-name concern only applies to in-DOM templates,
    //   not to SFC-compiled components.
    rules: {
      'vue/custom-event-name-casing': 'off',
      'vue/no-reserved-component-names': 'off',
    },
  },
  {
    // Legacy patterns deferred to the Composition API conversion phases —
    // tracked in tasks/todo.md. Downgraded to warnings (instead of fixed)
    // because changing them in library code risks behavior changes that need
    // test coverage first; app-code cleanup gets its own pass.
    rules: {
      // semantics audit needed (loose equality, thrown literals, fallthrough)
      'eqeqeq': 'warn',
      'vue/eqeqeq': 'warn',
      'no-fallthrough': 'warn',
      'no-throw-literal': 'warn',
      'no-use-before-define': 'warn',
      'ts/no-use-before-define': 'warn',
      // dead-code cleanup (conversion phases rewrite these files anyway)
      // options mirror antfu's defaults — severity-only downgrade, do not
      // reset them (a bare 'warn' re-enables the default args:'after-used'
      // and floods the report with function-parameter noise)
      'no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'none',
          ignoreRestSiblings: true,
          caughtErrors: 'none',
        },
      ],
      'unused-imports/no-unused-vars': 'warn',
      'vue/no-unused-vars': 'warn',
      'vue/no-unused-refs': 'warn',
      'no-alert': 'warn',
      // .d.ts style (method-vs-property syntax can shift downstream variance)
      'ts/method-signature-style': 'warn',
      'ts/no-empty-object-type': 'warn',
      'ts/no-unsafe-function-type': 'warn',
      // template-style churn in large components (DataTable templates, etc.)
      'vue/prefer-separate-static-class': 'warn',
      'vue/attributes-order': 'warn',
      // regex hygiene in library validation code — audit together with tests
      'regexp/strict': 'warn',
      'regexp/no-obscure-range': 'warn',
      'prefer-regex-literals': 'warn',
      'regexp/no-empty-character-class': 'warn',
      // tabs live inside demo-code sample strings and JSDoc content, not layout
      'style/no-tabs': 'warn',
    },
  },
  {
    // Type-declaration files describe the published API surface (component
    // props/slots/emits + component style class enums). Two rules produce pure
    // noise here and are turned off. This block MUST stay after the legacy
    // block above, which re-sets no-unused-vars globally for every file.
    // - no-unused-vars: TS enum members (e.g. `root = 'p-datatable'`) are the
    //   public style API; the base rule can't see they're exported/read from
    //   outside and flags every one as "defined but never used" (~712).
    // - jsdoc/check-param-names: slot signatures typed as inline object
    //   `(scope: { props; value; ... })` carry a single `@param scope`; the
    //   rule wants a `@param` per nested property (~532) — not how these
    //   declaration files document the type surface.
    // Remaining .d.ts findings (method-signature-style, no-empty-object-type,
    // no-unsafe-function-type, no-tabs) stay visible as warnings.
    files: ['**/*.d.ts'],
    rules: {
      'no-unused-vars': 'off',
      'jsdoc/check-param-names': 'off',
    },
  },
  {
    // Test files: legacy vitest patterns (prototype spying, console fixtures,
    // duplicate titles across describe blocks) — rewritten in the testing phase.
    files: ['**/*.spec.js', '**/*.spec.ts'],
    rules: {
      'no-console': 'off',
      'no-proto': 'off',
      'no-restricted-properties': 'off',
      'test/no-identical-title': 'warn',
    },
  },
)
