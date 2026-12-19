/**
 *
 * OrderList is used to sort a collection.
 *
 *
 * @module orderlist
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { ButtonPassThroughOptions } from 'diatonicvue/button'
import type { ListboxPassThroughOptions } from 'diatonicvue/listbox'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TransitionProps, VNode } from 'vue'

export type OrderListPassThroughOptionType = OrderListPassThroughAttributes | ((options: OrderListPassThroughMethodOptions) => OrderListPassThroughAttributes | string) | string | null | undefined
export type OrderListPassThroughTransitionType = TransitionProps | ((options: OrderListPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface OrderListPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: OrderListProps
  /**
   * Defines current inline state.
   */
  state: OrderListState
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
export interface OrderListSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: OrderListProps
  /**
   * Defines current inline state.
   */
  state: OrderListState
}
/**
 * Custom reorder event
 * @see {@link OrderListEmitsOptions.reorder}
 */
export interface OrderListReorderEvent {
  /**
   * Browser event
   */
  originalEvent: Event
  /**
   * Ordered list
   */
  value: unknown[]
  /**
   * Direction of the change; 'up', 'down', 'bottom', 'top'
   */
  direction: string
}
/**
 * Custom selection change event
 * @see {@link OrderListEmitsOptions['selection-change']}
 */
export interface OrderListSelectionChangeEvent {
  /**
   * Browser event
   */
  originalEvent: Event
  /**
   * Ordered list
   */
  value: unknown[]
}
/**
 * Custom passthrough(pt) options.
 * @see {@link OrderListProps.pt}
 */
export interface OrderListPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: OrderListPassThroughOptionType
  /**
   * Used to pass attributes to the controls' DOM element.
   */
  controls?: OrderListPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcMoveUpButton?: ButtonPassThroughOptions<OrderListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcMoveTopButton?: ButtonPassThroughOptions<OrderListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcMoveDownButton?: ButtonPassThroughOptions<OrderListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcMoveBottomButton?: ButtonPassThroughOptions<OrderListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Listbox component.
   * @see {@link ListboxPassThroughOptions}
   */
  pcListbox?: ListboxPassThroughOptions<OrderListSharedPassThroughMethodOptions>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: OrderListPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface OrderListPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in OrderList component.
 */
export interface OrderListState {
  /**
   * Current id state as a string.
   */
  id: string
  /**
   * Current id state as a string.
   */
  d_selection: unknown[]
}
/**
 * Defines valid properties in OrderList component.
 */
export interface OrderListProps {
  /**
   * Value of the component.
   * @defaultValue null
   */
  modelValue?: unknown[] | null
  /**
   * Name of the field that uniquely identifies the a record in the data.
   * @defaultValue null
   */
  dataKey?: string | undefined | null
  /**
   * Selected items in the list.
   * @defaultValue null
   */
  selection?: unknown[] | null
  /**
   * Defines whether metaKey is required or not for the selection.
   * When true metaKey needs to be pressed to select or unselect an item and
   * when set to false selection of each item can be toggled individually. On touch enabled devices, metaKeySelection is turned off automatically.
   * @defaultValue false
   */
  metaKeySelection?: boolean | undefined
  /**
   * Whether to focus on the first visible or selected element.
   * @defaultValue true
   */
  autoOptionFocus?: boolean | undefined
  /**
   * When enabled, the focus is placed on the hovered option.
   * @defaultValue true
   */
  focusOnHover?: boolean | undefined
  /**
   * Inline style of the the list element.
   * @defaultValue null
   */
  listStyle?: string | undefined
  /**
   * Whether the list optimizes layout based on screen size.
   * @defaultValue true
   */
  responsive?: boolean | undefined
  /**
   * The breakpoint to define the maximum width boundary when responsiveness is enabled.
   * @defaultValue 960px
   */
  breakpoint?: string | undefined
  /**
   * Whether to displays rows with alternating colors.
   * @defaultValue false
   */
  striped?: boolean | undefined
  /**
   * Index of the element in tabbing order.
   * @defaultValue 0
   */
  tabindex?: number | string | undefined
  /**
   * When specified, disables the component.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Height of the viewport, a scrollbar is defined if height of list exceeds this value.
   * @defaultValue 14rem
   */
  scrollHeight?: string | undefined
  /**
   * Used to pass all properties of the ButtonProps to the button inside the component.
   * @type {ButtonProps}
   * @defaultValue { severity: 'secondary' }
   */
  buttonProps?: object | undefined
  /**
   * Used to pass all properties of the ButtonProps to the move up button inside the component.
   * @defaultValue null
   */
  moveUpButtonProps?: object | undefined | null
  /**
   * Used to pass all properties of the ButtonProps to the move top button inside the component.
   * @defaultValue null
   */
  moveTopButtonProps?: object | undefined | null
  /**
   * Used to pass all properties of the ButtonProps to the move down button inside the component.
   * @defaultValue null
   */
  moveDownButtonProps?: object | undefined | null
  /**
   * Used to pass all properties of the ButtonProps to the move bottom button inside the component.
   * @defaultValue null
   */
  moveBottomButtonProps?: object | undefined | null
  /**
   * Defines a string value that labels an interactive list element.
   * @defaultValue null
   */
  ariaLabel?: string | undefined | null
  /**
   * Identifier of the underlying list element.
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
   * @type {OrderListPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<OrderListPassThroughOptions>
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
 * Defines valid slots in OrderList component.
 */
export interface OrderListSlots {
  /**
   * Custom header template.
   */
  header: () => VNode[]
  /**
   * @deprecated since v4.0. Use option slot instead.
   * Custom item template.
   * @param {object} scope - item slot's params.
   * @param scope.item - Item of the component
   * @param scope.selected - Selection state
   * @param scope.index - Index of the item.
   */
  item: (scope: {
    /**
     * Item of the component
     */
    item: any
    /**
     * Selection state
     */
    selected: boolean
    /**
     * Index of the item.
     */
    index: number
  }) => VNode[]
  /**
   * Custom option template.
   * @param {object} scope - option slot's params.
   * @param scope.option - Option of the component
   * @param scope.selected - Selection state
   * @param scope.index - Index of the option.
   */
  option: (scope: {
    /**
     * Option of the component
     */
    option: any
    /**
     * Selection state
     */
    selected: boolean
    /**
     * Index of the option.
     */
    index: number
  }) => VNode[]
  /**
   * Custom controls start template.
   */
  controlsstart: () => VNode[]
  /**
   * Custom controls end template.
   */
  controlsend: () => VNode[]
  /**
   * Custom move up icon template.
   */
  moveupicon: () => VNode[]
  /**
   * Custom move top icon template.
   */
  movetopicon: () => VNode[]
  /**
   * Custom move down icon template.
   */
  movedownicon: () => VNode[]
  /**
   * Custom move bottom icon template.
   */
  movebottomicon: () => VNode[]
}
/**
 * Defines valid slots in OrderList component.
 */
export interface OrderListEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: unknown[]) => void
  /**
   * Emitted when the selection changes.
   * @param {*} value - New value.
   */
  'update:selection': (value: unknown[]) => void
  /**
   * Callback to invoke when the list is reordered.
   * @param {OrderListReorderEvent} event - Custom reorder event.
   */
  'reorder': (event: OrderListReorderEvent) => void
  /**
   * Callback to invoke when selection changes.
   * @param {OrderListSelectionChangeEvent} event - Custom selection change event.
   */
  'selection-change': (event: OrderListSelectionChangeEvent) => void
  /**
   * Callback to invoke when the component receives focus.
   * @param {Event} event - Browser event.
   */
  'focus': (event: Event) => void
  /**
   * Callback to invoke when the component loses focus.
   * @param {Event} event - Browser event.
   */
  'blur': (event: Event) => void
}
export type OrderListEmits = EmitFn<OrderListEmitsOptions>

/**
 * **DiatonicVue - OrderList**
 *
 * _OrderList is used to sort a collection._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const OrderList: DefineComponent<OrderListProps, OrderListSlots, OrderListEmits>

declare module 'vue' {
  export interface GlobalComponents {
    OrderList: DefineComponent<OrderListProps, OrderListSlots, OrderListEmits>
  }
}

export default OrderList
