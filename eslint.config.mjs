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
      // Build-regenerated entry points: prebuild/rollup rewrite these in generated style
      // (4-space + semicolons) on every `pnpm build`, byte-identical to the committed state.
      // Linting them would fight the build; they are tracked as generated artifacts.
      'packages/diatonicvue/src/index.js',
      'packages/diatonicvue/src/index.d.ts',
      'packages/diatonicvue/src/umd/**',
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
    // pnpm catalog policy (re-evaluated at T5, 2026-12-11): catalog
    // consolidation landed for SHARED deps (tsup, @stackblitz/sdk,
    // autoprefixer, postcss + the pre-existing @primeuix/app entries).
    // pnpm/json-enforce-catalog stays OFF: its semantics are all-or-nothing
    // (EVERY plain specifier in every workspace manifest is an error; the
    // fixer invents `conflicts_*` catalogs — Phase 1 incident). Enabling it
    // requires cataloging every dep, which forces version decisions for the
    // intentionally fragmented ones (vitest 0.29/3, tailwind 3/4, typedoc
    // 0.23/0.27, vue-tsc, vite shim, zod 3) that belong to T6-T8. Revisit
    // after T8 alignment — either full on, or on with an `ignores` list.
    // pnpm/yaml-enforce-settings stays off until the audit task (T9) decides
    // the supply-chain policy (trustPolicy, shellEmulator, minimumReleaseAge…).
    rules: {
      'pnpm/json-enforce-catalog': 'off',
      'pnpm/yaml-enforce-settings': 'off',
    },
  },
  {
    // Public API constraints — these "violations" are the DiatonicVue contract:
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
    // DiatonicVue PassThrough (PT) system attributes — pt:component:part syntax
    // (e.g. pt:pcListbox:root in the orderlist docs). The inner segments are
    // DiatonicVue internal names whose camelCase is meaningful; hyphenating them
    // could change PT matching. This also works around an eslint-plugin-vue
    // bug (10.13.0): attribute-hyphenation FLAGS colon-containing camelCase
    // attributes, but its kebab-case fixer refuses them — isKebabCase rejects
    // symbols and ':' is one — so the fix text equals the source and
    // `eslint --fix` emits ESLintCircularFixesWarning and discards ALL fixes
    // for the file. Ignoring the whole pt: class: only the camelCase members
    // (pt:pcListbox:root, pt:pcList:root) were ever reportable anyway.
    rules: {
      'vue/attribute-hyphenation': [
        'warn',
        'always',
        {
          ignore: ['pt:'],
        },
      ],
    },
  },
  {
    // Library templates: camelCase attribute bindings on <component :is> and
    // <slot> tags ARE the DiatonicVue public slot-props API. The values bound
    // there are slot/template FUNCTIONS (filterElement, filterHeaderTemplate,
    // paginator callbacks, ...); when invoked via <component :is> they are
    // functional components WITHOUT declared props, so Vue hands them the raw
    // vnode prop keys verbatim (initProps: `instance.props = attrs`). The
    // attribute-hyphenation fixer silently renames :filterModel ->
    // :filter-model, which made every documented slot contract destructure
    // undefined (#filter="slotProps => slotProps.filterModel",
    // #clearicon="clearCallback", :pageCount, :a11yAttrs, ...) — this was the
    // DataTable filter-row regression (filterModel undefined in #filter
    // slots). Upstream DiatonicVue keeps these camelCase; keep them here too.
    files: ['packages/diatonicvue/src/**/*.vue'],
    rules: {
      'vue/attribute-hyphenation': 'off',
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
      'ts/no-explicit-any': 'warn',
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
    // props/slots/emits + component style class enums). One rule produces
    // pure noise here and is turned off. This block MUST stay after the legacy
    // block above, which re-sets no-unused-vars globally for every file.
    // - no-unused-vars: TS enum members (e.g. `root = 'p-datatable'`) are the
    //   public style API; the base rule can't see they're exported/read from
    //   outside and flags every one as "defined but never used" (~712).
    // (jsdoc/check-param-names used to be exempted here too: the inline-object
    // slot scopes now carry a `@param` per nested property in the .ts types
    // modules, so the generated mirrors pass the rule as well — verified with
    // the rule force-enabled, 0 findings across every .d.ts, hand-maintained
    // icons/core mirrors included. Exemption removed, guard stays armed.)
    // Remaining .d.ts findings (method-signature-style, no-empty-object-type,
    // no-unsafe-function-type, no-tabs) stay visible as warnings.
    files: ['**/*.d.ts'],
    rules: {
      'no-unused-vars': 'off',
    },
  },
  {
    // Style types modules (dts-retirement styles phase): type-only `.ts`
    // companions of the runtime style `.js`, holding the same classes enums as
    // the generated `.d.ts` — the same no-unused-vars exemption as the block
    // above, same rationale (enum members are the public style API the base
    // rule can't see). Only that rule: style JSDoc is plain member docs, so
    // jsdoc/check-param-names has nothing to misfire on and stays active.
    files: ['packages/*/src/**/style/*.ts'],
    rules: {
      'no-unused-vars': 'off',
    },
  },
  {
    // Test files: the legacy vitest patterns this block used to exempt
    // (__proto__ prototype spying, console.log fixtures, duplicate titles)
    // were cleaned up in the testing phase — all specs are TS and
    // pattern-free, so the exemptions are gone and those rules apply at
    // their default severity. The identical-title guard stays explicit
    // (antfu does not enable it by default) so duplicates regress as
    // warnings, not silently.
    files: ['**/*.spec.ts'],
    rules: {
      'test/no-identical-title': 'warn',
    },
  },
)
