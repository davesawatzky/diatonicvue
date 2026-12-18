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
export * from '@diatonicvue/core/api'
export * from '@diatonicvue/core/base/style'
export * from '@diatonicvue/core/basecomponent'
export * from '@diatonicvue/core/basecomponent/style'
export * from '@diatonicvue/core/basedirective'
export * from '@diatonicvue/core/baseeditableholder'
export * from '@diatonicvue/core/baseinput'
export * from '@diatonicvue/core/config'
export { default as DiatonicVue } from '@diatonicvue/core/config'
export * from '@diatonicvue/core/service'
export * from '@diatonicvue/core/useattrselector'
export * from '@diatonicvue/core/useid'
export * from '@diatonicvue/core/usestyle'
export * from '@diatonicvue/core/utils'
