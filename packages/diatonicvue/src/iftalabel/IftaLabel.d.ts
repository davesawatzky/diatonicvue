/**
 *
 * IftaLabel visually integrates a label within its form element.
 *
 *
 * @module iftalabel
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TransitionProps, VNode } from 'vue'

export type IftaLabelPassThroughOptionType = IftaLabelPassThroughAttributes | ((options: IftaLabelPassThroughMethodOptions) => IftaLabelPassThroughAttributes | string) | string | null | undefined
export type IftaLabelPassThroughTransitionType = TransitionProps | ((options: IftaLabelPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface IftaLabelPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: IftaLabelProps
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
 * @see {@link IftaLabelProps.pt}
 */
export interface IftaLabelPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: IftaLabelPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface IftaLabelPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in IftaLabel component.
 */
export interface IftaLabelProps {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {IftaLabelPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<IftaLabelPassThroughOptions>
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
}
/**
 * Defines valid slots in IftaLabel component.
 */
export interface IftaLabelSlots {
  /**
   * Default content slot.
   */
  default: () => VNode[]
}
/**
 * Defines valid emits in IftaLabel component.
 */
export interface IftaLabelEmitsOptions {
}
export type IftaLabelEmits = EmitFn<IftaLabelEmitsOptions>

/**
 * **DiatonicVue - IftaLabel**
 *
 * _IftaLabel visually integrates a label within its form element._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const IftaLabel: DefineComponent<IftaLabelProps, IftaLabelSlots, IftaLabelEmits>

declare module 'vue' {
  export interface GlobalComponents {
    IftaLabel: DefineComponent<IftaLabelProps, IftaLabelSlots, IftaLabelEmits>
  }
}

export default IftaLabel
