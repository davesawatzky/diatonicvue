/**
 * Stubs for Nuxt virtual modules.
 *
 * `#imports` is generated inside each consuming Nuxt app's `.nuxt` context, so
 * this package's own typecheck has no real types for it. The stub only needs to
 * satisfy the imports used in `src/runtime`. When a consuming app type-checks
 * those files directly, its generated context provides the real types instead
 * (this stub file is not part of such programs).
 */
declare module '#imports' {
  export const defineNuxtPlugin: (plugin: unknown) => unknown
}
