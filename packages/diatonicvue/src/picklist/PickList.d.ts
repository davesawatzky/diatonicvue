/**
 *
 * PickList is used to reorder items between different lists.
 *
 *
 * @module picklist
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { ButtonPassThroughOptions } from 'diatonicvue/button'
import type { ListboxPassThroughOptions } from 'diatonicvue/listbox'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TransitionProps, VNode } from 'vue'

export type PickListPassThroughOptionType = PickListPassThroughAttributes | ((options: PickListPassThroughMethodOptions) => PickListPassThroughAttributes | string) | string | null | undefined
export type PickListPassThroughTransitionType = TransitionProps | ((options: PickListPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface PickListPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: PickListProps
  /**
   * Defines current inline state.
   */
  state: PickListState
  /**
   * Defines current options.
   */
  context: PickListContext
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
export interface PickListSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: PickListProps
  /**
   * Defines current inline state.
   */
  state: PickListState
}
/**
 * Custom reorder event.
 * @see {@link PickListEmitsOptions.reorder}
 */
export interface PickListReorderEvent {
  /**
   * Browser event
   */
  originalEvent: Event
  /**
   * Ordered list
   */
  value: unknown[][]
  /**
   * Direction of the change; 'up', 'down', 'bottom', 'top'
   */
  direction: string
  /**
   * Index of the list that is ordered, 0 represents the source and 1 represents the target list.
   */
  listIndex: number
}
/**
 * Custom selection change event.
 * @see {@link PickListEmitsOptions['selection-change']}
 */
export interface PickListSelectionChangeEvent {
  /**
   * Browser event
   */
  originalEvent: Event
  /**
   * Selected item
   */
  value: unknown[][]
}
/**
 * Custom move-to-target event.
 * @see {@link PickListEmitsOptions['move-to-target']}
 */
export interface PickListMoveToTargetEvent {
  /**
   * Browser event
   */
  originalEvent: Event
  /**
   * Moved items
   */
  items: unknown[]
}
/**
 * Custom move-all-to-target event.
 * @see {@link PickListEmitsOptions['move-all-to-target']}
 * @extends PickListMoveToTargetEvent
 */
export interface PickListMoveAllToTargetEvent extends PickListMoveToTargetEvent {
}
/**
 * Custom move-to-source event.
 * @see {@link PickListEmitsOptions['move-all-to-target']}
 * @extends PickListMoveToTargetEvent
 */
export interface PickListMoveToSourceEvent extends PickListMoveToTargetEvent {
}
/**
 * Custom move-all-to-source event.
 * @see {@link PickListEmitsOptions['move-all-to-target']}
 * @extends PickListMoveToTargetEvent
 */
export interface PickListMoveAllToSourceEvent extends PickListMoveToTargetEvent {
}
/**
 * Custom passthrough(pt) options.
 * @see {@link PickListProps.pt}
 */
export interface PickListPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: PickListPassThroughOptionType
  /**
   * Used to pass attributes to the source controls' DOM element.
   */
  sourceControls?: PickListPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   */
  pcSourceMoveUpButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcSourceMoveTopButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcSourceMoveDownButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcSourceMoveBottomButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Listbox component.
   */
  pcListbox?: ListboxPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the source list containerr's DOM element.
   */
  sourceListContainer?: PickListPassThroughOptionType
  /**
   * Used to pass attributes to the transfer controls' DOM element.
   */
  transferControls?: PickListPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   */
  pcMoveToTargetButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcMoveAllToTargetButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcMoveToSourceButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcMoveAllToSourceButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the target list container's DOM element.
   */
  targetListContainer?: PickListPassThroughOptionType
  /**
   * Used to pass attributes to the target controls' DOM element.
   */
  targetControls?: PickListPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   */
  pcTargetMoveUpButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcTargetMoveTopButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcTargetMoveDownButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   */
  pcTargetMoveBottomButton?: ButtonPassThroughOptions<PickListSharedPassThroughMethodOptions>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: PickListPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface PickListPassThroughAttributes {
  [key: string]: any
}
export interface PickListFocusedState {
  /**
   * Current source list's focused state as a boolean.
   * @defaultValue false
   */
  sourceList: boolean
  /**
   * Current target list's focused state as a boolean.
   * @defaultValue false
   */
  targetList: boolean
}
/**
 * Defines current inline state in PickList component.
 */
export interface PickListState {
  /**
   * Current id state as a string.
   */
  id: string
  /**
   * Current id state as a string.
   */
  d_selection: unknown[][]
  /**
   * Current view change state as a boolean.
   * @defaultValue false
   */
  viewChanged: boolean
}
/**
 * Defines current options in PickList component.
 */
export interface PickListContext {
  /**
   * Current active state of the item as a boolean.
   * @defaultValue false
   */
  active: boolean
  /**
   * Current focus state of the item as a boolean.
   * @defaultValue false
   */
  focused: boolean
}
/**
 * Defines valid properties in PickList component.
 */
export interface PickListProps {
  /**
   * Value of the component as a multidimensional array.
   * @defaultValue [[], []]
   */
  modelValue?: unknown[][] | undefined
  /**
   * Selected items in the list as a multidimensional array.
   * @defaultValue [[], []]
   */
  selection?: unknown[][] | undefined
  /**
   * Name of the field that uniquely identifies the a record in the data.
   * @defaultValue null
   */
  dataKey?: string | undefined | null
  /**
   * Defines whether metaKey is requred or not for the selection.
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
   * Height of the viewport, a scrollbar is defined if height of list exceeds this value.
   * @defaultValue 14rem
   */
  scrollHeight?: string | undefined
  /**
   * Whether to displays rows with alternating colors.
   * @defaultValue false
   */
  striped?: boolean | undefined
  /**
   * Whether to show buttons of source list.
   * @defaultValue true
   */
  showSourceControls?: boolean | undefined
  /**
   * Whether to show buttons of target list.
   * @defaultValue true
   */
  showTargetControls?: boolean | undefined
  /**
   * Used to pass all properties of the ButtonProps to the move up button inside the component.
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
   * Used to pass all properties of the ButtonProps to the move to target button inside the component.
   * @defaultValue null
   */
  moveToTargetProps?: object | undefined | null
  /**
   * Used to pass all properties of the ButtonProps to the move all to target button inside the component.
   * @defaultValue null
   */
  moveAllToTargetProps?: object | undefined | null
  /**
   * Used to pass all properties of the ButtonProps to the move to source button inside the component.
   * @defaultValue null
   */
  moveToSourceProps?: object | undefined | null
  /**
   * Used to pass all properties of the ButtonProps to the move all to source button inside the component.
   * @defaultValue null
   */
  moveAllToSourceProps?: object | undefined | null
  /**
   * Index of the list element in tabbing order.
   * @defaultValue 0
   */
  tabindex?: number | string | undefined
  /**
   * When specified, disables the component.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {PickListPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<PickListPassThroughOptions>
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
 * Defines valid slots in PickList component.
 */
export interface PickListSlots {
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
   * Custom source header template.
   */
  sourceheader: () => VNode[]
  /**
   * Custom target header template.
   */
  targetheader: () => VNode[]
  /**
   * Custom source controls start template.
   */
  sourcecontrolsstart: () => VNode[]
  /**
   * Custom source controls end template.
   */
  sourcecontrolsend: () => VNode[]
  /**
   * Custom move controls start template.
   */
  movecontrolsstart: () => VNode[]
  /**
   * Custom move controls end template.
   */
  movecontrolsend: () => VNode[]
  /**
   * Custom target controls start template.
   */
  targetcontrolsstart: () => VNode[]
  /**
   * Custom target controls end template.
   */
  targetcontrolsend: () => VNode[]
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
  /**
   * Custom move to target icon template.
   * @param {object} scope - movetotargeticon slot's params.
   * @param scope.viewChanged - Whether view change.
   */
  movetotargeticon: (scope: {
    /**
     * Whether view change.
     */
    viewChanged: boolean
  }) => VNode[]
  /**
   * Custom move all to target icon template.
   * @param {object} scope - movealltotargeticon slot's params.
   * @param scope.viewChanged - Whether view change.
   */
  movealltotargeticon: (scope: {
    /**
     * Whether view change.
     */
    viewChanged: boolean
  }) => VNode[]
  /**
   * Custom move to source icon template.
   * @param {object} scope - movetosourceicon slot's params.
   * @param scope.viewChanged - Whether view change.
   */
  movetosourceicon: (scope: {
    /**
     * Whether view change.
     */
    viewChanged: boolean
  }) => VNode[]
  /**
   * Custom move all to source icon template.
   * @param {object} scope - movealltosourceicon slot's params.
   * @param scope.viewChanged - Whether view change.
   */
  movealltosourceicon: (scope: {
    /**
     * Whether view change.
     */
    viewChanged: boolean
  }) => VNode[]
}
/**
 * Defines valid emits in PickList component.
 */
export interface PickListEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: unknown[][]) => void
  /**
   * Emitted when the selection changes.
   * @param {*} value - New value.
   */
  'update:selection': (value: unknown[][]) => void
  /**
   * Callback to invoke when the list is reordered.
   * @param {PickListReorderEvent} event - Custom reorder event.
   */
  'reorder': (event: PickListReorderEvent) => void
  /**
   * Callback to invoke when one or more items are moved to the other list.
   * @param {PickListSelectionChangeEvent} event - Custom selection change event.
   */
  'selection-change': (event: PickListSelectionChangeEvent) => void
  /**
   * Callback to invoke when one or more items are moved to the target list.
   * @param {PickListMoveToTargetEvent} event - Custom move to target event.
   */
  'move-to-target': (event: PickListMoveToTargetEvent) => void
  /**
   * Callback to invoke when all items are moved to the target list.
   * @param {PickListMoveAllToTargetEvent} event - Custom move all to target event.
   */
  'move-all-to-target': (event: PickListMoveAllToTargetEvent) => void
  /**
   * Callback to invoke when one or more items are moved to the source list.
   * @param {PickListMoveToSourceEvent} event - Custom move to source event.
   */
  'move-to-source': (event: PickListMoveToSourceEvent) => void
  /**
   * Callback to invoke when all items are moved to the source list.
   * @param {PickListMoveAllToSourceEvent} event - Custom move all to source event.
   */
  'move-all-to-source': (event: PickListMoveAllToSourceEvent) => void
  /**
   * Callback to invoke when the component receives focus.
   * @param {Event} event - Browser event.
   * @param {string} listType - Type of the list.
   */
  'focus': (event: Event, listType: string) => void
  /**
   * Callback to invoke when the component loses focus.
   * @param {Event} event - Browser event.
   * @param {string} listType - Type of the list.
   */
  'blur': (event: Event, listType: string) => void
}
export type PickListEmits = EmitFn<PickListEmitsOptions>

/**
 * **DiatonicVue - PickList**
 *
 * _PickList is used to reorder items between different lists._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const PickList: DefineComponent<PickListProps, PickListSlots, PickListEmits>

declare module 'vue' {
  export interface GlobalComponents {
    PickList: DefineComponent<PickListProps, PickListSlots, PickListEmits>
  }
}

export default PickList
