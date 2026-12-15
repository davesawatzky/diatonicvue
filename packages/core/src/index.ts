import type { AllowedComponentProps, ComponentCustomProps, ObjectEmitsOptions, VNode, VNodeProps } from 'vue'

declare type PublicProps = VNodeProps & AllowedComponentProps & ComponentCustomProps

declare type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never

export type EmitFn<Options = ObjectEmitsOptions, Event extends keyof Options = keyof Options>
  = Options extends Array<infer V>
    ? (e: V, ...args: any[]) => void
    : {} extends Options
        ? (e: string, ...args: any[]) => void
        : UnionToIntersection<
          {
            [key in Event]: Options[key] extends (...args: infer Args) => any ? (e: key, ...args: Args) => void : (e: key, ...args: any[]) => void;
          }[Event]
        >

export interface DefineComponent<P = {}, S = {}, E = {}, M = {}> {
  new (): {
    $props: P & PublicProps
    $slots: S
    $emit: E
  } & M
}

/**
 * Custom types
 */
export type Booleanish = boolean | 'true' | 'false'

export type Numberish = number | string

export type Nullable<T = void> = T | null | undefined

export type PassThrough<T = void> = T | object | undefined

export type DesignToken<T = void> = T | object | undefined

export type DefaultPassThrough<T = void> = T | ((instance?: VNode) => T | undefined) | undefined

export type HintedString<T extends string> = (string & {}) | T

export type NoInfer<T> = [T][T extends any ? 0 : never]

/**
 * Modules
 */
export * from '@primevue/core/api'
export * from '@primevue/core/base/style'
export * from '@primevue/core/basecomponent'
export * from '@primevue/core/basecomponent/style'
export * from '@primevue/core/basedirective'
export * from '@primevue/core/baseeditableholder'
export * from '@primevue/core/baseinput'
export * from '@primevue/core/config'
export { default as PrimeVue } from '@primevue/core/config'
export * from '@primevue/core/service'
export * from '@primevue/core/useattrselector'
export * from '@primevue/core/useid'
export * from '@primevue/core/usestyle'
export * from '@primevue/core/utils'
