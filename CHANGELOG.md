# Changelog

This changelog summarizes changes made to DiatonicVue since the fork's PrimeVue 4.5.5 baseline. The original PrimeVue 4.x changelog is preserved at [changelog_primevue.md](./changelog_primevue.md).

## Unreleased

### Added

- Added a private, vendored `@diatonicvue/diatonicicons` icon-font package with 306 existing glyphs, the `di` / `di-*` CSS prefix, and DiatonicVue naming.
- Added first-class TypeScript support and script setup conversions across the component library, icons, forms, Nuxt module, showcase, and Volt applications.
- Added composables for the former core and icon base layers:
  - `useBaseComponent`
  - `useBaseEditableHolder`
  - `useBaseIcon`
- Added Nuxt auto-import registration, E2E coverage for the Nuxt module, and workspace-package self-resolution support.
- Added strict JSDoc and declaration-generation coverage for published component APIs.

### Changed

- Modernized the monorepo around current dependencies:
  - Vue 3.5
  - Nuxt 4
  - Vite 8
  - pnpm 12
  - Vitest 5
  - TypeScript 6
  - Tailwind 4
  - ESLint 10 with `@antfu/eslint-config`
- Updated Zod from 3 to 4 and Chart.js from 3 to 4, with the affected demos and APIs adjusted.
- Replaced Prettier and the legacy formatting/tooling configuration with ESLint formatting conventions.
- Converted all 279 library component families and 47 icon components to the Vue 3 Composition API. Remaining legacy base hosts were removed after migration.
- Converted showcase and Volt application code to script setup, including the 1,638-file showcase conversion program.
- Converted all 81 DiatonicVue unit specs and the Vitest configuration from JavaScript to TypeScript.
- Removed the remaining deprecated component aliases after repository-wide usage verification.
- Removed Sass and all Sass tooling from the repository. The 51 `.scss` files were converted to plain CSS or native CSS nesting without changing the compiled CSS output.
- Removed unused PostCSS and Autoprefixer dependencies; the Tailwind 4 pipeline remains the supported styling path.
- Migrated showcase Tailwind important modifiers from deprecated prefix syntax (`!utility`) to suffix syntax (`utility!`).
- Removed the hand-written component metadata pipeline that generated web-types and Vetur JSON. API documentation is now maintained through the TypeScript declaration pipeline.
- Removed the legacy `shamefullyHoist` pnpm layout and declared the dependencies that previously relied on it.
- Declared package self-references and workspace dependencies explicitly so builds, tests, and typechecking work without phantom hoist dependencies.
- Rebranded the repository and package namespaces from PrimeVue to DiatonicVue.
  - Package scopes now use `@diatonicvue/*`.
  - The component package is `diatonicvue`.
  - PrimeTek/PrimeVue marketing and sister-product references were removed or replaced where they were presentation or documentation concerns.
  - PrimeTek attribution and the MIT-license history remain in the license and original changelog records.
- Replaced the `PrimeIcons` API and font CSS with `DiatonicIcons` and the `.di` / `.di-*` icon classes.
- Updated generated LLM documentation, MCP component data, declaration files, and package export surfaces.

### Fixed

- Repaired core facade behavior for template refs, exposed members, passthrough resolution, form state, and parent-instance injection.
- Removed build and test breakages caused by modern Vue, Vite, Vitest, Nuxt, TypeScript, pnpm, and Tailwind releases.
- Fixed Vitest 5 discovery issues in the test suite, including a previously nested AutoComplete test that had not been running.
- Fixed legacy test patterns involving storage spies, console fixtures, duplicate test titles, prototype spying, and leaking mocks.
- Fixed declaration-generation failures and expanded JSDoc slot parameter coverage across 57 published declaration modules.
- Added explicit package declarations for previously undeclared runtime and build dependencies.
- Fixed Nuxt module E2E resolution after the hoisted dependency layout was removed.
- Patched Nuxt's Vite builder for Vite 8 CSS sourcemap configuration, eliminating `css.devSourcemap` deprecation warnings.
- Removed `INEFFECTIVE_DYNAMIC_IMPORT` build warnings for Badge and Button by removing unnecessary async global registration.
- Fixed the Nuxt `@docsearch/css` dependency declaration that caused development-server failures.
- Removed stale or broken `lang="scss"` examples and Sass sandbox dependencies.
- Fixed generated declaration and build API issues exposed by TypeScript-only spec files.
- Preserved public component methods and template-ref behavior, including DataTable export APIs and overlay `show()` / `hide()` methods.

### Removed

- Prettier dependencies and formatting scripts.
- Legacy Options API base components under `packages/*/src`.
- Deprecated component aliases: `Dropdown`, `Calendar`, `Chips`, `InputSwitch`, `Sidebar`, and `OverlayPanel`.
- Vue 2-oriented Vetur and hand-written web-types metadata.
- Sass, `sass-loader`, `autoprefixer`, and `postcss` package dependencies.
- PrimeIcons from the icon-font dependency and build pipeline.
- Phantom-dependency reliance on pnpm `shamefullyHoist`.

### Compatibility Notes

- The repository baseline remains at package version 4.5.5 while the fork's modernization is in progress.
- Node.js 22.18 or newer is required.
- String-name global component registration through the Nuxt module is no longer emitted; in-repository consumers use auto-imports or object-based `<component :is>` bindings.
- The private DiatonicIcons package must be published or vendored into sandbox templates before StackBlitz examples can resolve it.
- Some upstream CDN URLs and assets remain intentionally unchanged because replacing or redistributing them would alter their behavior or provenance.

### Verification

- Unit suite: 81 spec files / 449 tests passing.
- Production builds: library, showcase, Volt, and Nuxt module verified.
- Typechecking: package and app typecheck chains completed successfully.
- Declaration drift: regenerated declarations verified against the maintained source and mirror surfaces.
- Dependency and security checks: package installs and production security audits completed successfully.
