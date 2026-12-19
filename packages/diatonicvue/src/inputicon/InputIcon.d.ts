/**
 *
 * InputIcon displays an icon.
 *
 *
 * @module inputicon
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type InputIconPassThroughOptionType<T = any> = InputIconPassThroughAttributes | ((options: InputIconPassThroughMethodOptions<T>) => InputIconPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface InputIconPassThroughMethodOptions<T = any> {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: T
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link InputIconProps.pt}
 */
export interface InputIconPassThroughOptions<T = any> {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: InputIconPassThroughOptionType<T>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface InputIconPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in InputIcon component.
 */
export interface InputIconProps {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {InputIconPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<InputIconPassThroughOptions>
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
   * Style class of the icon.
   * @defaultValue undefined
   */
  class?: any
}
/**
 * Defines valid slots in InputIcon component.
 */
export interface InputIconSlots {
  /**
   * Custom default template.
   */
  default: () => VNode[]
}
/**
 * Defines valid emits in InputIcon component.
 */
export interface InputIconEmitsOptions {
}
export type InputIconEmits = EmitFn<InputIconEmitsOptions>

/**
 * **DiatonicVue - InputIcon**
 *
 * _InputIcon displays an icon._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const InputIcon: DefineComponent<InputIconProps, InputIconSlots, InputIconEmits>

declare module 'vue' {
  export interface GlobalComponents {
    InputIcon: DefineComponent<InputIconProps, InputIconSlots, InputIconEmits>
  }
}

export default InputIcon
