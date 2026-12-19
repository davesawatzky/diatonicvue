/**
 * @deprecated since v4. Use Message component instead.
 *
 * InlineMessage component is useful in cases where a single message needs to be displayed related to an element such as forms. It has one property, severity of the message.
 *
 *
 * @module inlinemessage
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type InlineMessagePassThroughOptionType = InlineMessagePassThroughAttributes | ((options: InlineMessagePassThroughMethodOptions) => InlineMessagePassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface InlineMessagePassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: InlineMessageProps
  /**
   * Defines current inline state.
   */
  state: InlineMessageState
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
 * @see {@link InlineMessageProps.pt}
 */
export interface InlineMessagePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: InlineMessagePassThroughOptionType
  /**
   * Used to pass attributes to the icon's DOM element.
   */
  icon?: InlineMessagePassThroughOptionType
  /**
   * Used to pass attributes to the text's DOM element.
   */
  text?: InlineMessagePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface InlineMessagePassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in InlineMessage component.
 */
export interface InlineMessageState {
  /**
   * Current visible state as a boolean.
   * @defaultValue false
   */
  visible: boolean
}
/**
 * Defines valid properties in InlineMessage component.
 */
export interface InlineMessageProps {
  /**
   * Severity level of the message.
   * @defaultValue info
   */
  severity?: HintedString<'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast'> | undefined
  /**
   * Display a custom icon for the message.
   * @defaultValue undefined
   */
  icon?: string | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {InlineMessagePassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<InlineMessagePassThroughOptions>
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
 * Defines valid slots in InlineMessage slots.
 */
export interface InlineMessageSlots {
  /**
   * Default custom slot.
   */
  default: () => VNode[]
  /**
   * Custom message icon template.
   */
  icon: () => VNode[]
}
export interface InlineMessageEmitsOptions {
}
export type InlineMessageEmits = EmitFn<InlineMessageEmitsOptions>

/**
 * @deprecated since v4. Use Message component instead.
 *
 * **DiatonicVue - InlineMessage**
 *
 * _InlineMessage component is useful in cases where a single message needs to be displayed related to an element such as forms. It has one property, severity of the message._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const InlineMessage: DefineComponent<InlineMessageProps, InlineMessageSlots, InlineMessageEmits>

declare module 'vue' {
  export interface GlobalComponents {
    InlineMessage: DefineComponent<InlineMessageProps, InlineMessageSlots, InlineMessageEmits>
  }
}

export default InlineMessage
