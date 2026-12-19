/**
 *
 * StepList is a helper component for Stepper component.
 *
 *
 * @module steplist
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type StepListPassThroughOptionType = StepListPassThroughAttributes | ((options: StepListPassThroughMethodOptions) => StepListPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface StepListPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: StepListProps
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: any
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link StepListProps.pt}
 */
export interface StepListPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: StepListPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
export interface StepListPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in StepList component.
 */
export interface StepListProps {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {StepListPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<StepListPassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
}
/**
 * Defines valid slots in StepList slots.
 */
export interface StepListSlots {
  /**
   * Custom content template.
   */
  default: () => VNode[]
}
export interface StepListEmitsOptions {
}
export type StepListEmits = EmitFn<StepListEmitsOptions>

/**
 * **DiatonicVue - StepList**
 *
 * _StepList is a helper component for Stepper component._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const StepList: DefineComponent<StepListProps, StepListSlots, StepListEmits>

declare module 'vue' {
  export interface GlobalComponents {
    StepList: DefineComponent<StepListProps, StepListSlots, StepListEmits>
  }
}

export default StepList
