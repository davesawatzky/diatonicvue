/**
 *
 * FloatLabel visually integrates a label with its form element.
 *
 *
 * @module floatlabel
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TransitionProps, VNode } from 'vue'

export type FloatLabelPassThroughOptionType = FloatLabelPassThroughAttributes | ((options: FloatLabelPassThroughMethodOptions) => FloatLabelPassThroughAttributes | string) | string | null | undefined
export type FloatLabelPassThroughTransitionType = TransitionProps | ((options: FloatLabelPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface FloatLabelPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: FloatLabelProps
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
 * @see {@link FloatLabelProps.pt}
 */
export interface FloatLabelPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: FloatLabelPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface FloatLabelPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in FloatLabel component.
 */
export interface FloatLabelProps {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {FloatLabelPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<FloatLabelPassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
  /**
   * When enabled, it removes component related styles in the core.
   * @defaultValue false
   */
  unstyled?: boolean
  /**
   * Defines the positioning of the label relative to the input.
   * @defaultValue over
   */
  variant?: HintedString<'over' | 'in' | 'on'> | undefined
}
/**
 * Defines valid slots in FloatLabel component.
 */
export interface FloatLabelSlots {
  /**
   * Default content slot.
   */
  default: () => VNode[]
}
/**
 * Defines valid emits in FloatLabel component.
 */
export interface FloatLabelEmitsOptions {
}
export type FloatLabelEmits = EmitFn<FloatLabelEmitsOptions>

/**
 * **DiatonicVue - FloatLabel**
 *
 * _FloatLabel visually integrates a label with its form element._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const FloatLabel: DefineComponent<FloatLabelProps, FloatLabelSlots, FloatLabelEmits>

declare module 'vue' {
  export interface GlobalComponents {
    FloatLabel: DefineComponent<FloatLabelProps, FloatLabelSlots, FloatLabelEmits>
  }
}

export default FloatLabel
