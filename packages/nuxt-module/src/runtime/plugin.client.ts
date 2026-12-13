// `#imports` is a Nuxt virtual module - typed in the consuming app's generated
// context, not in this package's program (stubbed in types/nuxt-virtual.d.ts).
import { defineNuxtPlugin } from '#imports'

// The annotation is load-bearing: consuming apps weave
// `InjectionType<typeof import(<this file>)>` into their NuxtApp augmentation,
// so an inferred type here would be self-referential (TS7022). This plugin
// injects nothing, so `unknown` keeps its injection contribution empty.
const plugin: unknown = defineNuxtPlugin(({ vueApp }: { vueApp: unknown }) => {})

export default plugin
