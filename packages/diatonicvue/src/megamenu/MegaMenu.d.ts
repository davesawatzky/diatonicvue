/**
 *
 * MegaMenu is navigation component that displays submenus together.
 *
 *
 * @module megamenu
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type MegaMenuPassThroughOptionType = MegaMenuPassThroughAttributes | ((options: MegaMenuPassThroughMethodOptions) => MegaMenuPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface MegaMenuPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: MegaMenuProps
  /**
   * Defines current inline state.
   */
  state: MegaMenuState
  /**
   * Defines current options.
   */
  context: MegaMenuContext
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
 * @see {@link MegaMenuProps.pt}
 */
export interface MegaMenuPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the root list's DOM element.
   */
  rootList?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the  item's DOM element.
   */
  item?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the item content's DOM element.
   */
  itemContent?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the item link's DOM element.
   */
  itemLink?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the item icon's DOM element.
   */
  itemIcon?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the item label's DOM element.
   */
  itemLabel?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the submenu icon's DOM element.
   */
  submenuIcon?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the overlay DOM element.
   */
  overlay?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the grid's DOM element.
   */
  grid?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the column's DOM element.
   */
  column?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the submenu item's DOM element.
   */
  submenuLabel?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the submenu's DOM element.
   */
  submenu?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the separator's DOM element.
   */
  separator?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the mobile popup menu button's DOM element.
   */
  button?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the mobile popup menu button icon's DOM element.
   */
  buttonIcon?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the start of the component.
   */
  start?: MegaMenuPassThroughOptionType
  /**
   * Used to pass attributes to the end of the component.
   */
  end?: MegaMenuPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface MegaMenuPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines focused item info
 */
export interface MegaMenuFocusedItemInfo {
  /**
   * Active item index
   */
  index: number
  /**
   * Active item level
   */
  level: number
  /**
   * Parent key info
   */
  parentKey: string
}
/**
 * Defines current inline state in MegaMenu component.
 */
export interface MegaMenuState {
  /**
   * Current id state as a string.
   */
  id: string
  /**
   * Current focus state as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current focused item info.
   * @type {MegaMenuFocusedItemInfo}
   */
  focusedItemInfo: MegaMenuFocusedItemInfo
  /**
   * Active item path.
   * @type {MenuItem}
   */
  activeItem: MenuItem
}
/**
 * Defines current options in MegaMenu component.
 */
export interface MegaMenuContext {
  /**
   * Current menuitem
   */
  item: MenuItem
  /**
   * Current index of the menuitem.
   */
  index: number
  /**
   * Current active state of menuitem as a boolean.
   * @defaultValue false
   */
  active: boolean
  /**
   * Current focused state of menuitem as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current disabled state of menuitem as a boolean.
   * @defaultValue false
   */
  disabled: boolean
}
/**
 * Defines valid router binding props in MegaMenu component.
 */
export interface MegaMenuRouterBindProps {
  /**
   * Action element binding
   */
  action: object
  /**
   * Icon element binding
   */
  icon: object
  /**
   * Label element binding
   */
  label: object
  /**
   * Submenuicon elemnt binding
   */
  submenuicon: object
}
/**
 * Defines valid properties in MegaMenu component.
 */
export interface MegaMenuProps {
  /**
   * An array of menuitems.
   * @defaultValue null
   */
  model?: MenuItem[] | undefined | null
  /**
   * Defines the orientation.
   * @defaultValue horizontal
   */
  orientation?: HintedString<'horizontal' | 'vertical'> | undefined
  /**
   * The breakpoint to define the maximum width boundary.
   * @defaultValue 960px
   */
  breakpoint?: string | undefined
  /**
   * When present, it specifies that the component should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Index of the element in tabbing order.
   * @defaultValue 0
   */
  tabindex?: number | string | undefined
  /**
   * Height of the viewport, a scrollbar is defined if height of list exceeds this value.
   * @defaultValue 20rem
   */
  scrollHeight?: string | undefined
  /**
   * Defines a string value that labels an interactive element.
   * @defaultValue null
   */
  ariaLabel?: string | undefined | null
  /**
   * Identifier of the underlying menu element.
   * @defaultValue null
   */
  ariaLabelledby?: string | undefined | null
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {MegaMenuPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<MegaMenuPassThroughOptions>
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
 * Defines valid slots in MegaMenu component.
 */
export interface MegaMenuSlots {
  /**
   * Custom start template.
   */
  start: () => VNode[]
  /**
   * Custom end template.
   */
  end: () => VNode[]
  /**
   * Custom item template.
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
    props: MegaMenuRouterBindProps
    /**
     * Whether or not there is a submenu
     */
    hasSubmenu: boolean
  }) => VNode[]
  /**
   * Custom menu button template on responsive mode.
   * @param {object} scope - menu button slot's params.
   * @param scope.id - Current id state as a string
   * @param scope.class - Style class of component
   * @param scope.toggleCallback - Toggle event
   */
  menubutton: (scope: {
    /**
     * Current id state as a string
     */
    id: string
    /**
     * Style class of component
     */
    class: string
    /**
     * Toggle event
     */
    toggleCallback: () => void
  }) => VNode[]
  /**
   * Custom menu button icon template on responsive mode.
   */
  menubuttonicon: () => VNode[]
  /**
   * Custom submenu icon template.
   * @param {object} scope - submenuicon slot's params.
   * @param scope.active - Whether item is active
   */
  submenuicon: (scope: {
    /**
     * Whether item is active
     */
    active: boolean
  }) => VNode[]
  /**
   * Custom item icon template.
   * @param {object} scope - item icon slot's params.
   * @param scope.item - Menuitem instance
   * @param scope.class - Style class of the item icon element.
   */
  itemicon: (scope: {
    /**
     * Menuitem instance
     */
    item: MenuItem
    /**
     * Style class of the item icon element.
     */
    class: string
  }) => VNode[]
}
/**
 * Defines valid emits in MegaMenu component.
 */
export interface MegaMenuEmitsOptions {
  /**
   * Callback to invoke when the component receives focus.
   * @param {Event} event - Browser event.
   */
  focus: (event: Event) => void
  /**
   * Callback to invoke when the component loses focus.
   * @param {Event} event - Browser event.
   */
  blur: (event: Event) => void
}
export type MegaMenuEmits = EmitFn<MegaMenuEmitsOptions>

/**
 * **DiatonicVue - MegaMenu**
 *
 * _MegaMenu is navigation component that displays submenus together._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const MegaMenu: DefineComponent<MegaMenuProps, MegaMenuSlots, MegaMenuEmits>

declare module 'vue' {
  export interface GlobalComponents {
    MegaMenu: DefineComponent<MegaMenuProps, MegaMenuSlots, MegaMenuEmits>
  }
}

export default MegaMenu
