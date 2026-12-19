/**
 *
 * SplitButton groups a set of commands in an overlay with a default command.
 *
 *
 * @module splitbutton
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { ButtonPassThroughOptions } from 'diatonicvue/button'
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TieredMenuPassThroughOptions, TieredMenuRouterBindProps } from 'diatonicvue/tieredmenu'
import type { ButtonHTMLAttributes, VNode } from 'vue'

export type SplitButtonPassThroughOptionType = SplitButtonPassThroughAttributes | ((options: SplitButtonPassThroughMethodOptions) => SplitButtonPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface SplitButtonPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: SplitButtonProps
  /**
   * Defines current inline state.
   */
  state: SplitButtonState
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
 * Custom shared passthrough(pt) option method.
 */
export interface SplitButtonSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: SplitButtonProps
  /**
   * Defines current inline state.
   */
  state: SplitButtonState
}
/**
 * Custom passthrough(pt) options.
 * @see {@link SplitButtonProps.pt}
 */
export interface SplitButtonPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: SplitButtonPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcButton?: ButtonPassThroughOptions<SplitButtonSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcDropdown?: ButtonPassThroughOptions<SplitButtonSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the TieredMenu component.
   * @see {@link TieredMenuPassThroughOptions}
   */
  pcMenu?: TieredMenuPassThroughOptions<SplitButtonSharedPassThroughMethodOptions>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface SplitButtonPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in SplitButton component.
 */
export interface SplitButtonState {
  /**
   * Current expanded state as a boolean.
   * @defaultValue false
   */
  isExpanded: boolean
}
/**
 * Defines valid properties in SplitButton component.
 */
export interface SplitButtonProps {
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
   * MenuModel instance to define the overlay items.
   * @defaultValue null
   */
  model?: MenuItem[] | undefined | null
  /**
   * Whether to automatically manage layering.
   * @defaultValue true
   */
  autoZIndex?: boolean | undefined
  /**
   * Base zIndex value to use in layering.
   * @defaultValue 0
   */
  baseZIndex?: number | undefined
  /**
   * A valid query selector or an HTMLElement to specify where the overlay gets attached.
   * Special keywords are 'body' for document body and 'self' for the element itself.
   * @defaultValue body
   */
  appendTo?: HintedString<'body' | 'self'> | undefined | HTMLElement
  /**
   * When present, it specifies that the element should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
  /**
   * Style class of the component.
   * @defaultValue null
   */
  class?: any | undefined
  /**
   * Inline style of the component.
   * @defaultValue null
   */
  style?: any | undefined
  /**
   * Used to pass all properties of the HTMLButtonElement to the default button.
   * @defaultValue null
   */
  buttonProps?: ButtonHTMLAttributes | undefined | null
  /**
   * Used to pass all properties of the HTMLButtonElement to the menu button.
   * @defaultValue null
   */
  menuButtonProps?: ButtonHTMLAttributes | undefined | null
  /**
   * Name of the menu button icon.
   * @defaultValue undefined
   */
  menuButtonIcon?: string | undefined
  /**
   * Name of the menu button icon.
   * @defaultValue undefined
   */
  dropdownIcon?: string | undefined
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
   * Add a plain textual class to the button without a background initially.
   * @defaultValue false
   */
  plain?: boolean | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {SplitButtonPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<SplitButtonPassThroughOptions>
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
 * Defines valid slots in SplitButton component.
 */
export interface SplitButtonSlots {
  /**
   * Button part of the content can easily be customized with the default slot instead of using the built-in modes.
   */
  default: () => VNode[]
  /**
   * Command button part of the content can easily be customized with the button content slot.
   */
  buttoncontent: () => VNode[]
  /**
   * Custom button icon template.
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
   * @deprecated since v4.0. Use dropdownicon slot instead.
   * Custom menu button icon template.
   * @param {object} scope - menubuttonicon slot's params.
   * @param scope.class - Style class of the icon.
   */
  menubuttonicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom menu button icon template.
   * @param {object} scope - menubuttonicon slot's params.
   * @param scope.class - Style class of the icon.
   */
  dropdownicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom menu item icon template.
   * @param {object} scope - menuitemicon slot's params.
   * @param scope.item - Menuitem instance
   * @param scope.class - Style class of the item icon element.
   */
  menuitemicon: (scope: {
    /**
     * Menuitem instance
     */
    item: MenuItem
    /**
     * Style class of the item icon element.
     */
    class: string
  }) => VNode[]
  /**
   * Custom content for each menu item.
   * @param {object} scope - item slot's params.
   * @param scope.item - Menuitem instance
   * @param scope.label - Label property of the menuitem
   * @param scope.props - Binding properties of the menuitem
   * @param scope.hasSubmenu - Whether or not there is a submenu
   */
  item: (scope: {
    /**
     * Menuitem instance
     */
    item: MenuItem
    /**
     * Label property of the menuitem
     */
    label: string | ((...args: any) => string) | undefined
    /**
     * Binding properties of the menuitem
     */
    props: TieredMenuRouterBindProps
    /**
     * Whether or not there is a submenu
     */
    hasSubmenu: boolean
  }) => VNode[]
}
/**
 * Defines valid emits in SplitButton component.
 */
export interface SplitButtonEmitsOptions {
  /**
   * Callback to invoke when main button is clicked.
   * @param {Event} event - Browser event.
   */
  click: (event: Event) => void
}
export type SplitButtonEmits = EmitFn<SplitButtonEmitsOptions>

/**
 * **DiatonicVue - SplitButton**
 *
 * _SplitButton groups a set of commands in an overlay with a default command._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const SplitButton: DefineComponent<SplitButtonProps, SplitButtonSlots, SplitButtonEmits>

declare module 'vue' {
  export interface GlobalComponents {
    SplitButton: DefineComponent<SplitButtonProps, SplitButtonSlots, SplitButtonEmits>
  }
}

export default SplitButton
