// @ts-expect-error `#imports` is a Nuxt virtual module - typed in the consuming
// app's generated context, not in this package's program (cf. plugin.server.ts).
import { defineNuxtPlugin } from '#imports'

export default defineNuxtPlugin(({ vueApp }: { vueApp: unknown }) => {})
