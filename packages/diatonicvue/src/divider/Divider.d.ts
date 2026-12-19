/**
 *
 * Divider is used to separate contents.
 *
 *
 * @module divider
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type DividerPassThroughOptionType = DividerPassThroughAttributes | ((options: DividerPassThroughMethodOptions) => DividerPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface DividerPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: DividerProps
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
 * @see {@link DividerProps.pt}
 */
export interface DividerPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: DividerPassThroughOptionType
  /**
   * Used to pass attributes to the content's DOM element.
   */
  content?: DividerPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface DividerPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in Divider component.
 */
export interface DividerProps {
  /**
   * Alignment of the content.
   * @defaultValue null
   */
  align?: HintedString<'left' | 'center' | 'right' | 'top' | 'center' | 'bottom'> | undefined | null
  /**
   * Specifies the orientation, valid values are 'horizontal' and 'vertical'.
   * @defaultValue horizontal
   */
  layout?: HintedString<'horizontal' | 'vertical'> | undefined
  /**
   * Border style type.
   * @defaultValue solid
   */
  type?: HintedString<'solid' | 'dashed' | 'dotted'> | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {DividerPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<DividerPassThroughOptions>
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
 * Defines valid slots in Divider slots.
 */
export interface DividerSlots {
  /**
   * Default content slot.
   */
  default: () => VNode[]
}
export interface DividerEmitsOptions {
}
export type DividerEmits = EmitFn<DividerEmitsOptions>

/**
 * **DiatonicVue - Divider**
 *
 * _Divider is used to separate contents._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Divider: DefineComponent<DividerProps, DividerSlots, DividerEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Divider: DefineComponent<DividerProps, DividerSlots, DividerEmits>
  }
}

export default Divider
