/**
 *
 * Textarea is a multi-line text input element.
 *
 *
 * @module textarea
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, Nullable, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TextareaHTMLAttributes } from 'vue'

export type TextareaPassThroughOptionType = TextareaPassThroughAttributes | ((options: TextareaPassThroughMethodOptions) => TextareaPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface TextareaPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: TextareaProps
  /**
   * Defines current options.
   */
  context: TextareaContext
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
 * @see {@link TextareaProps.pt}
 */
export interface TextareaPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: TextareaPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface TextareaPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current options in Textarea component.
 */
export interface TextareaContext {
  /**
   * Current filled state of the component as a boolean.
   * @defaultValue false
   */
  filled: boolean
  /**
   * Current disabled state of the component as a boolean.
   * @defaultValue false
   */
  disabled: boolean
}
/**
 * Defines valid properties in Textarea component. In addition to these, all properties of TextareaHTMLAttributes can be used in this component.
 */
export interface TextareaProps extends TextareaHTMLAttributes {
  /**
   * Value of the component.
   * @defaultValue undefined
   */
  modelValue?: Nullable<string>
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: Nullable<string>
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * When present, height of textarea changes as being typed.
   * @defaultValue false
   */
  autoResize?: boolean | undefined
  /**
   * Defines the size of the component.
   * @defaultValue null
   */
  size?: HintedString<'small' | 'large'> | undefined | null
  /**
   * When present, it specifies that the component should have invalid state style.
   * @defaultValue false
   */
  invalid?: boolean | undefined
  /**
   * Specifies the input variant of the component.
   * @defaultValue null
   */
  variant?: HintedString<'outlined' | 'filled'> | undefined | null
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
  /**
   * Form control object, typically used for handling validation and form state.
   * @defaultValue undefined
   */
  formControl?: Record<string, any> | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {TextareaPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<TextareaPassThroughOptions>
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
 * Defines valid slots in Textarea component.
 */
export interface TextareaSlots {
}
/**
 * Defines valid emits in Textarea component.
 */
export interface TextareaEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {string} value - New value.
   */
  'update:modelValue': (value: string) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {string} value - New value.
   */
  'value-change': (value: string) => void
}
export type TextareaEmits = EmitFn<TextareaEmitsOptions>

/**
 * **DiatonicVue - Textarea**
 *
 * _Textarea is a multi-line text input element._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Textarea: DefineComponent<TextareaProps, TextareaSlots, TextareaEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Textarea: DefineComponent<TextareaProps, TextareaSlots, TextareaEmits>
  }
}

export default Textarea
