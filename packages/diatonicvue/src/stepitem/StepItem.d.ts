/**
 *
 * StepItem is a helper component for Stepper component.
 *
 *
 * @module stepitem
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type StepItemPassThroughOptionType = StepItemPassThroughAttributes | ((options: StepItemPassThroughMethodOptions) => StepItemPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface StepItemPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: StepItemProps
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
 * @see {@link StepItemProps.pt}
 */
export interface StepItemPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: StepItemPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
export interface StepItemPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in StepItem component.
 */
export interface StepItemProps {
  /**
   * Value of step.
   * @defaultValue undefined
   */
  value?: string | number | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {StepItemPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<StepItemPassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
}
/**
 * Defines valid slots in StepItem slots.
 */
export interface StepItemSlots {
  /**
   * Custom content template.
   */
  default: () => VNode[]
}
export interface StepItemEmitsOptions {
}
export type StepItemEmits = EmitFn<StepItemEmitsOptions>

/**
 * **DiatonicVue - StepItem**
 *
 * _StepItem is a helper component for Stepper component._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const StepItem: DefineComponent<StepItemProps, StepItemSlots, StepItemEmits>

declare module 'vue' {
  export interface GlobalComponents {
    StepItem: DefineComponent<StepItemProps, StepItemSlots, StepItemEmits>
  }
}

export default StepItem
