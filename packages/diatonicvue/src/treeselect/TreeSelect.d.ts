/**
 *
 * TreeSelect is a form component to choose from hierarchical data.
 *
 *
 * @module treeselect
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { ChipPassThroughOptions } from 'diatonicvue/chip'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TreeExpandedKeys, TreeFilterEvent, TreePassThroughOptions, TreeSelectionKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import type { HTMLAttributes, InputHTMLAttributes, TransitionProps, VNode } from 'vue'

export type TreeSelectPassThroughOptionType = TreeSelectPassThroughAttributes | ((options: TreeSelectPassThroughMethodOptions) => TreeSelectPassThroughAttributes | string) | string | null | undefined
export type TreeSelectPassThroughTransitionType = TransitionProps | ((options: TreeSelectPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface TreeSelectPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: TreeSelectProps
  /**
   * Defines current inline state.
   */
  state: TreeSelectState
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
export interface TreeSelectSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: TreeSelectProps
  /**
   * Defines current inline state.
   */
  state: TreeSelectState
}
/**
 * Custom passthrough(pt) options.
 * @see {@link TreeSelectProps.pt}
 */
export interface TreeSelectPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the label container's DOM element.
   */
  labelContainer?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the label's DOM element.
   */
  label?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the clear icon's DOM element.
   */
  clearIcon?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the chip's DOM element.
   */
  chipItem?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the Chip.
   * @see {@link ChipPassThroughOptions}
   */
  pcChip?: ChipPassThroughOptions<TreeSelectSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the dropdown's DOM element.
   */
  dropdown?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the dropdown icon's DOM element.
   */
  dropdownIcon?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the panel's DOM element.
   */
  panel?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the tree container's DOM element.
   */
  treeContainer?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to Tree component.
   * @see {@link TreePassThroughOptions}
   */
  pcTree?: TreePassThroughOptions<TreeSelectSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the empty message's DOM element.
   */
  emptyMessage?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the hidden input container's DOM element.
   */
  hiddenInputContainer?: TreeSelectPassThroughOptionType
  /**
   * Used to pass attributes to the hidden input's DOM element.
   */
  hiddenInput?: TreeSelectPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: TreeSelectPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface TreeSelectPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in TreeSelect component.
 */
export interface TreeSelectState {
  /**
   * Current id state as a string.
   * @defaultValue null
   */
  id: string
  /**
   * Current focused state as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current overlay visible state as a boolean.
   * @defaultValue false
   */
  overlayVisible: boolean
  /**
   * Current expanded keys state.
   */
  expandedKeys: TreeExpandedKeys
}
/**
 * Defines valid properties in TreeSelect component.
 */
export interface TreeSelectProps {
  /**
   * Value of the component.
   * @defaultValue undefined
   */
  modelValue?: TreeSelectionKeys | null
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: TreeSelectionKeys | null
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * An array of treenodes.
   * @defaultValue undefined
   */
  options?: TreeNode[] | undefined
  /**
   * A map of keys to represent the expansion state in controlled mode.
   * @defaultValue null
   */
  expandedKeys?: TreeExpandedKeys | null
  /**
   * When enabled, a clear icon is displayed to clear the value.
   * @defaultValue false
   */
  showClear?: boolean | undefined
  /**
   * Icon to display in clear button.
   * @defaultValue undefined
   */
  clearIcon?: string | undefined
  /**
   * Height of the viewport, a scrollbar is defined if height of list exceeds this value.
   * @defaultValue 20rem
   */
  scrollHeight?: string | undefined
  /**
   * Defines the selection mode.
   * @defaultValue single
   */
  selectionMode?: HintedString<'single' | 'multiple' | 'checkbox'> | undefined
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
  /**
   * A valid query selector or an HTMLElement to specify where the overlay gets attached.
   * @defaultValue body
   */
  appendTo?: HintedString<'body' | 'self'> | undefined | HTMLElement
  /**
   * Defines how the selected items are displayed.
   * @defaultValue comma
   */
  display?: HintedString<'comma' | 'chip'> | undefined
  /**
   * Label to display after exceeding max selected labels.
   * @defaultValue null
   */
  selectedItemsLabel?: string | undefined | null
  /**
   * Decides how many selected item labels to show at most.
   * @defaultValue null
   */
  maxSelectedLabels?: number | undefined | null
  /**
   * Defines how multiple items can be selected, when true metaKey needs to be pressed to select or unselect an item and when set to false selection of each item can be toggled individually.
   * On touch enabled devices, metaKeySelection is turned off automatically.
   * @defaultValue false
   */
  metaKeySelection?: boolean | undefined
  /**
   * Whether to display loading indicator.
   * @defaultValue false
   */
  loading?: boolean | undefined
  /**
   * Icon to display when tree is loading.
   * @defaultValue undefined
   */
  loadingIcon?: string | undefined
  /**
   * Loading mode display.
   * @defaultValue mask
   */
  loadingMode?: HintedString<'mask' | 'icon'> | undefined
  /**
   * When specified, displays an input field to filter the items.
   * @defaultValue false
   */
  filter?: boolean | undefined
  /**
   * When filtering is enabled, filterBy decides which field or fields (comma separated) to search against. A callable taking a TreeNode can be provided instead of a list of field names.
   * @defaultValue label
   */
  filterBy?: string | ((node: TreeNode) => string) | undefined
  /**
   * Mode for filtering.
   * @defaultValue lenient
   */
  filterMode?: HintedString<'lenient' | 'strict'> | undefined
  /**
   * Placeholder text to show when filter input is empty.
   * @defaultValue null
   */
  filterPlaceholder?: string | undefined | null
  /**
   * Locale to use in filtering. The default locale is the host environment's current locale.
   * @defaultValue undefined
   */
  filterLocale?: string | undefined
  /**
   * Text to display when there are no options available. Defaults to value from DiatonicVue locale configuration.
   * @defaultValue No available options
   */
  emptyMessage?: string | undefined | null
  /**
   * Label to display when there are no selections.
   * @defaultValue null
   */
  placeholder?: string | undefined | null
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
   * When present, it specifies that the component should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Specifies the input variant of the component.
   * @defaultValue null
   */
  variant?: HintedString<'outlined' | 'filled'> | undefined | null
  /**
   * Index of the element in tabbing order.
   * @defaultValue null
   */
  tabindex?: string | undefined | null
  /**
   * Identifier of the underlying input element.
   * @defaultValue null
   */
  inputId?: string | undefined | null
  /**
   * Style class of the input field.
   * @defaultValue null
   */
  inputClass?: string | object | undefined | null
  /**
   * Inline style of the input field.
   * @defaultValue null
   */
  inputStyle?: object | undefined | null
  /**
   * Used to pass all properties of the HTMLInputElement to the focusable input element inside the component.
   * @defaultValue null
   */
  inputProps?: InputHTMLAttributes | undefined | null
  /**
   * Style class of the overlay panel.
   * @defaultValue null
   */
  panelClass?: string | object | undefined | null
  /**
   * Used to pass all properties of the HTMLDivElement to the overlay panel inside the component.
   * @defaultValue null
   */
  panelProps?: HTMLAttributes | undefined | null
  /**
   * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
   * @defaultValue null
   */
  ariaLabelledby?: string | undefined | null
  /**
   * Establishes a string value that labels the component.
   * @defaultValue null
   */
  ariaLabel?: string | undefined | null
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
   * @type {TreeSelectPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<TreeSelectPassThroughOptions>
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
 * Defines valid slots in TreeSelect component.
 */
export interface TreeSelectSlots {
  /**
   * Custom value template.
   * @param {object} scope - value slot's params.
   * @param scope.value - Selected value
   * @param scope.placeholder - Placeholder
   */
  value: (scope: {
    /**
     * Selected value
     */
    value: TreeNode[]
    /**
     * Placeholder
     */
    placeholder: string
  }) => VNode[]
  /**
   * Custom option template.
   * @param {object} scope - option slot's params.
   * @param scope.node - Current node
   * @param scope.selected - Selection state
   * @param scope.expanded - Expanded state
   */
  option: (scope: {
    /**
     * Current node
     */
    node: TreeNode
    /**
     * Selection state
     */
    selected: boolean
    /**
     * Expanded state
     */
    expanded: boolean
  }) => VNode[]
  /**
   * Custom header template.
   * @param {object} scope - header slot's params.
   * @param scope.value - Selected value
   * @param scope.options - An array of treenodes.
   */
  header: (scope: {
    /**
     * Selected value
     */
    value: TreeSelectionKeys
    /**
     * An array of treenodes.
     */
    options: TreeNode[]
  }) => VNode[]
  /**
   * Custom footer template.
   * @param {object} scope - footer slot's params.
   * @param scope.value - Selected value
   * @param scope.options - An array of treenodes.
   */
  footer: (scope: {
    /**
     * Selected value
     */
    value: TreeSelectionKeys
    /**
     * An array of treenodes.
     */
    options: TreeNode[]
  }) => VNode[]
  /**
   * Custom empty template.
   */
  empty: () => VNode[]
  /**
   * @deprecated since v4.0. use 'dropdownicon' slot instead.
   * Custom indicator template.
   * @param {object} scope - dropdownicon slot's params.
   * @param scope.class - Style class of the icon.
   */
  triggericon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom indicator template.
   * @param {object} scope - dropdownicon slot's params.
   * @param scope.class - Style class of the icon.
   */
  dropdownicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'itemtoggleicon' slot instead.
   * Custom item toggler icon template.
   * @param {object} scope - item toggler icon slot's params.
   * @param scope.node - Node instance
   * @param scope.expanded - Expanded state of the node
   */
  itemtogglericon: (scope: {
    /**
     * Node instance
     */
    node: TreeNode
    /**
     * Expanded state of the node
     */
    expanded: boolean
  }) => VNode[]
  /**
   * Custom item toggle icon template.
   * @param {object} scope - item toggle icon slot's params.
   * @param scope.node - Node instance
   * @param scope.expanded - Expanded state of the node
   */
  itemtoggleicon: (scope: {
    /**
     * Node instance
     */
    node: TreeNode
    /**
     * Expanded state of the node
     */
    expanded: boolean
  }) => VNode[]
  /**
   * Custom item checkbox icon template.
   * @param {object} scope - item checkbox icon slot's params.
   * @param scope.checked - Check state of the node
   * @param scope.partialChecked - Partial check state of the node
   */
  itemcheckboxicon: (scope: {
    /**
     * Check state of the node
     */
    checked: boolean
    /**
     * Partial check state of the node
     */
    partialChecked: boolean
  }) => VNode[]
  /**
   * Custom clear icon template.
   * @param {object} scope - clear icon slot's params.
   * @param scope.clearCallback - Clear icon click function.
   */
  clearicon: (scope: {
    /**
     * Clear icon click function.
     * @param {Event} event - Browser event
     */
    clearCallback: (event: Event) => void
  }) => VNode[]
}
/**
 * Defines valid emits in TreeSelect component.
 */
export interface TreeSelectEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: TreeSelectionKeys | null) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {*} value - New value.
   */
  'value-change': (value: TreeSelectionKeys | null) => void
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
  /**
   * Emitted when the expanded keys change.
   * @param {TreeNode} value - New expanded keys.
   */
  'update:expandedKeys': (value: TreeExpandedKeys) => void
  /**
   * Callback to invoke on value change.
   * @param {*} value - Selected node keys
   */
  'change': (value: TreeSelectionKeys | null) => void
  /**
   * Callback to invoke before the overlay is shown.
   */
  'before-show': () => void
  /**
   * Callback to invoke before the overlay is hidden.
   */
  'before-hide': () => void
  /**
   * Callback to invoke when the overlay is shown.
   */
  'show': () => void
  /**
   * Callback to invoke when the overlay is hidden.
   */
  'hide': () => void
  /**
   * Callback to invoke when a node is selected.
   * @param {TreeNode} node - Node instance.
   */
  'node-select': (node: TreeNode) => void
  /**
   * Callback to invoke when a node is unselected.
   * @param {TreeNode} node - Node instance.
   */
  'node-unselect': (node: TreeNode) => void
  /**
   * Callback to invoke when a node is expanded.
   * @param {TreeNode} node - Node instance.
   */
  'node-expand': (node: TreeNode) => void
  /**
   * Callback to invoke when a node is collapsed.
   * @param {TreeNode} node - Node instance.
   */
  'node-collapse': (node: TreeNode) => void
  /**
   * Callback to invoke on filter input.
   * @param {TreeFilterEvent} event - Custom filter event.
   */
  'filter': (event: TreeFilterEvent) => void
}
export type TreeSelectEmits = EmitFn<TreeSelectEmitsOptions>
export interface TreeSelectMethods {
  /**
   * Shows the overlay.
   *
   * @memberof TreeSelect
   */
  show: () => void
  /**
   * Hides the overlay.
   *
   * @memberof TreeSelect
   */
  hide: () => void
}

/**
 * **DiatonicVue - TreeSelect**
 *
 * _TreeSelect is a form component to choose from hierarchical data._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const TreeSelect: DefineComponent<TreeSelectProps, TreeSelectSlots, TreeSelectEmits, TreeSelectMethods>

declare module 'vue' {
  export interface GlobalComponents {
    TreeSelect: DefineComponent<TreeSelectProps, TreeSelectSlots, TreeSelectEmits, TreeSelectMethods>
  }
}

export default TreeSelect
