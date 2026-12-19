/**
 *
 * Button is an extension to standard button element with icons and theming.
 *
 *
 * @module button
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { ButtonHTMLAttributes, Component, VNode } from 'vue'

export type ButtonPassThroughOptionType<T = any> = ButtonPassThroughAttributes | ((options: ButtonPassThroughMethodOptions<T>) => ButtonPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ButtonPassThroughMethodOptions<T> {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ButtonProps
  /**
   * Defines current options.
   */
  context: ButtonContext
  /**
   * Defines parent instance.
   */
  parent: T
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link ButtonProps.pt}
 */
export interface ButtonPassThroughOptions<T = any> {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the loading icon's DOM element.
   */
  loadingIcon?: ButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the icon's DOM element.
   */
  icon?: ButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the label's DOM element.
   */
  label?: ButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the Badge component.
   */
  pcBadge?: ButtonPassThroughOptionType<T>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ButtonPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in Button component.
 */
export interface ButtonProps extends ButtonHTMLAttributes {
  /**
   * Inline style of the button.
   */
  style?: any
  /**
   * Style class of the button.
   */
  class?: any
  /**
   * Text of the button.
   * @defaultValue null
   */
  label?: string | undefined | null
  /**
   * Name of the icon.
   * @defaultValue null
   */
  icon?: string | undefined | null
  /**
   * Position of the icon.
   * @defaultValue left
   */
  iconPos?: HintedString<'left' | 'right' | 'top' | 'bottom'> | undefined
  /**
   * Style class of the icon.
   * @defaultValue null
   */
  iconClass?: string | object | undefined | null
  /**
   * Value of the badge.
   * @defaultValue null
   */
  badge?: string | undefined | null
  /**
   * Style class of the badge.
   * @defaultValue null
   */
  badgeClass?: string | object | undefined | null
  /**
   * Severity type of the badge.
   * @defaultValue secondary
   */
  badgeSeverity?: HintedString<'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'> | null | undefined
  /**
   * Whether the button is in loading state.
   * @defaultValue false
   */
  loading?: boolean | undefined
  /**
   * Icon to display in loading state.
   * @defaultValue undefined
   */
  loadingIcon?: string | undefined
  /**
   * Use to change the HTML tag of root element.
   * @defaultValue BUTTON
   */
  as?: string | Component | undefined
  /**
   * When enabled, it changes the default rendered element for the one passed as a child element.
   * @defaultValue false
   */
  asChild?: boolean | undefined
  /**
   *  Add a link style to the button.
   * @defaultValue false
   */
  link?: boolean | undefined
  /**
   * Defines the style of the button.
   * @defaultValue null
   */
  severity?: HintedString<'secondary' | 'success' | 'info' | 'warn' | 'help' | 'danger' | 'contrast'> | undefined | null
  /**
   * Add a shadow to indicate elevation.
   * @defaultValue false
   */
  raised?: boolean | undefined
  /**
   * Add a circular border radius to the button.
   * @defaultValue false
   */
  rounded?: boolean | undefined
  /**
   * Add a textual class to the button without a background initially.
   * @defaultValue false
   */
  text?: boolean | undefined
  /**
   * Add a border class without a background initially.
   * @defaultValue false
   */
  outlined?: boolean | undefined
  /**
   * Defines the size of the button.
   * @defaultValue null
   */
  size?: HintedString<'small' | 'large'> | undefined | null
  /**
   * Specifies the variant of the component.
   * @defaultValue null
   */
  variant?: HintedString<'outlined' | 'text' | 'link'> | undefined | null
  /**
   * Add a plain textual class to the button without a background initially.
   * @defaultValue false
   * @deprecated since v4.2.0. Use a contrast severity instead.
   */
  plain?: boolean | undefined
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ButtonPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ButtonPassThroughOptions<any>>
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
 * Defines current options in Button component.
 */
export interface ButtonContext {
  /**
   * Current disabled state of the element as a boolean.
   * @defaultValue false
   */
  disabled: boolean
}
/**
 * Defines valid slots in Button component.
 */
export interface ButtonSlots {
  /**
   * Custom content such as icons, images and text can be placed inside the button via the default slot. Note that when slot is used, label, icon and badge properties are not included.
   */
  default: (scope: {
    /**
     * Style class of the button.
     */
    class: string
    /**
     * Object containing the accessibility attributes.
     * @remarks Only available when {@link ButtonProps.asChild} is set to true.
     */
    a11yAttrs?: Record<string, unknown>
  }) => VNode[]
  /**
   * Custom icon template.
   * @param {object} scope - icon slot's params.
   * @param scope.class - Style class of the icon.
   */
  icon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom loading icon template.
   * @param {object} scope - loading icon slot's params.
   * @param scope.class - Style class of the loading icon.
   */
  loadingicon: (scope: {
    /**
     * Style class of the loading icon.
     */
    class: string
  }) => VNode[]
}
/**
 * Defines valid emits in Button component.
 */
export interface ButtonEmitsOptions {
}
export type ButtonEmits = EmitFn<ButtonEmitsOptions>

/**
 * **DiatonicVue - Button**
 *
 * _Button is an extension to standard button element with icons and theming._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Button: DefineComponent<ButtonProps, ButtonSlots, ButtonEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Button: DefineComponent<ButtonProps, ButtonSlots, ButtonEmits>
  }
}

export default Button
