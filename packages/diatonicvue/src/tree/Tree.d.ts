/**
 *
 * Tree is used to display hierarchical data.
 *
 *
 * @module tree
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { IconFieldPassThroughOptions } from 'diatonicvue/iconfield'
import type { InputIconPassThroughOptions } from 'diatonicvue/inputicon'
import type { InputTextPassThroughOptions } from 'diatonicvue/inputtext'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TreeNode } from 'diatonicvue/treenode'
import type { VNode } from 'vue'

export type TreePassThroughOptionType<T = any> = TreePassThroughAttributes | ((options: TreePassThroughMethodOptions<T>) => TreePassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface TreePassThroughMethodOptions<T = any> {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: TreeProps
  /**
   * Defines current inline state.
   */
  state: TreeState
  /**
   * Defines parent instance.
   */
  parent: T
  /**
   * Defines current options.
   */
  context: TreeContext
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom shared passthrough(pt) option method.
 */
export interface TreeSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: TreeProps
  /**
   * Defines current inline state.
   */
  state: TreeState
}
/**
 * Custom expanded keys metadata.
 */
export interface TreeExpandedKeys {
  /**
   * Optional
   */
  [key: string]: boolean
}
/**
 * Custom selection keys metadata.
 */
export interface TreeSelectionKeys {
  /**
   * Optional
   */
  [key: string]: boolean | {
    checked: boolean
    partialChecked: boolean
  }
}
/**
 * Custom filter event.
 * @see {@link TreeEmitsOptions.filter}
 */
export interface TreeFilterEvent {
  /**
   * Original event
   */
  originalEvent: Event
  /**
   * Filter value
   */
  value: string
  /**
   * Filtered nodes
   */
  filteredNodes: TreeNode[]
}
/**
 * Custom node drop event.
 * @see {@link TreeEmitsOptions.node-drop}
 */
export interface TreeNodeDropEvent {
  /**
   * Original event
   */
  originalEvent: Event
  /**
   * New tree value state
   */
  value: TreeNode[]
  /**
   * Dragged node
   */
  dragNode: TreeNode
  /**
   * Dropped node
   */
  dropNode: TreeNode
  /**
   * Drop position relative to the drop node.
   * -1: before the target node (as sibling)
   *  0: into the target node (as child)
   *  1: after the target node (as sibling)
   */
  dropPosition: -1 | 0 | 1
  /**
   * Index of the dropped node
   */
  index: number
}
/**
 * Custom tree drag enter event.
 * @see {@link TreeEmitsOptions.drag-enter}
 */
export interface TreeDragEnterEvent {
  /**
   * Original event
   */
  originalEvent: Event
  /**
   * Current tree value state
   */
  value: TreeNode[]
  /**
   * Dragged node
   */
  dragNode: TreeNode
  /**
   * Dragged node's scope
   */
  dragNodeScope: string
}
/**
 * Custom tree drag leave event.
 * @see {@link TreeEmitsOptions.drag-leave}
 */
export interface TreeDragLeaveEvent {
  /**
   * Original event
   */
  originalEvent: Event
  /**
   * Current tree value state
   */
  value: TreeNode[]
  /**
   * Dragged node
   */
  dragNode: TreeNode
  /**
   * Dragged node's scope
   */
  dragNodeScope: string
}
/**
 * Custom passthrough(pt) options.
 * @see {@link TreeProps.pt}
 */
export interface TreePassThroughOptions<T = any> {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the IconField component.
   * @see {@link IconFieldPassThroughOptions}
   */
  pcFilterContainer?: IconFieldPassThroughOptions<TreeSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the InputText component.
   * @see {@link InputTextPassThroughOptions}
   */
  pcFilterInput?: InputTextPassThroughOptions<TreeSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the InputIcon component.
   * @see {@link InputIconPassThroughOptions}
   */
  pcFilterIconContainer?: InputIconPassThroughOptions<TreeSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the filter icon's DOM element.
   */
  filterIcon?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the wrapper's DOM element.
   */
  wrapper?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the root children's DOM element.
   */
  rootChildren?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node's DOM element.
   */
  node?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node content's DOM element.
   */
  nodeContent?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node toggle button's DOM element.
   */
  nodeToggleButton?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node toggle icon's DOM element.
   */
  nodeToggleIcon?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the checkbox's DOM element.
   */
  pcNodeCheckbox?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node icon's DOM element.
   */
  nodeIcon?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node label's DOM element.
   */
  nodeLabel?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the node children's DOM element.
   */
  nodeChildren?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the mask's DOM element.
   */
  mask?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the loading icon's DOM element.
   */
  loadingIcon?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the empty message's DOM element.
   */
  emptyMessage?: TreePassThroughOptionType<T>
  /**
   * Used to pass attributes to the drop point's DOM element.
   */
  dropPoint?: TreePassThroughOptionType<T>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface TreePassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in Tree component.
 */
export interface TreeState {
  /**
   * Current expanded keys state.
   */
  d_expandedKeys: TreeExpandedKeys
  /**
   * Current filter value state as a string.
   */
  filterValue: string
}
/**
 * Defines current options in Tree component.
 */
export interface TreeContext {
  /**
   * Current tree node instance
   */
  node: TreeNode
  /**
   * Index of the node.
   */
  index: number
  /**
   * Current expanded state of the node as a boolean.
   * @defaultValue false
   */
  expanded: boolean
  /**
   * Current selected state of the node as a boolean.
   * @defaultValue false
   */
  selected: boolean
  /**
   * Current checked state of the node as a boolean.
   * @defaultValue false
   */
  checked: boolean
  /**
   * Current partial checked state of the node as a boolean.
   * @defaultValue false
   */
  partialChecked: boolean
  /**
   * Current leaf state of the node as a boolean.
   * @defaultValue false
   */
  leaf: boolean
}
/**
 * Defines valid properties in Tree component.
 */
export interface TreeProps {
  /**
   * An array of treenodes.
   * @defaultValue null
   */
  value?: TreeNode[] | undefined | null
  /**
   * A map of keys to represent the expansion state in controlled mode.
   * @defaultValue null
   */
  expandedKeys?: TreeExpandedKeys | null
  /**
   * A map of keys to control the selection state.
   * @defaultValue null
   */
  selectionKeys?: TreeSelectionKeys | null
  /**
   * Defines the selection mode.
   * @defaultValue null
   */
  selectionMode?: HintedString<'single' | 'multiple' | 'checkbox'> | undefined | null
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
   *  Highlights automatically the first item.
   *  @defaultValue false
   */
  highlightOnSelect?: boolean | undefined
  /**
   * Height of the scroll viewport in fixed units or the 'flex' keyword for a dynamic size.
   * @defaultValue null
   */
  scrollHeight?: HintedString<'flex'> | undefined | null
  /**
   * Whether the nodes are draggable.
   * @defaultValue null
   */
  draggableNodes?: boolean | undefined | null
  /**
   * Whether the nodes are droppable.
   * @defaultValue null
   */
  droppableNodes?: boolean | undefined | null
  /**
   * Scope of the draggable nodes to match a droppableScope.
   * @defaultValue null
   */
  draggableScope?: string | string[] | undefined | null
  /**
   * Scope of the droppable nodes to match a draggableScope.
   * @defaultValue null
   */
  droppableScope?: string | string[] | undefined | null
  /**
   * When enabled, drop can be accepted or rejected based on condition defined at node-drop.
   * @defaultValue false
   */
  validateDrop?: boolean | undefined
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
   * @type {TreePassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<TreePassThroughOptions>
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
 * Defines valid slots in Tree component.
 */
export interface TreeSlots {
  /**
   * Default content slot.
   */
  default: (scope: {
    /**
     * Tree node instance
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
   * Custom loading icon template.
   * @param {object} scope - loadingicon slot's params.
   * @param scope.class - Style class of the icon.
   */
  loadingicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'filtericon' slot instead.
   * Custom search icon template.
   * @param {object} scope - searchicon slot's params.
   * @param scope.class - Style class of the icon.
   */
  searchicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom search icon template.
   * @param {object} scope - filtericon slot's params.
   * @param scope.class - Style class of the icon.
   */
  filtericon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'nodetoggleicon' slot instead.
   * Custom toggle icon template.
   * @param {object} scope - toggleicon slot's params.
   * @param scope.node - Tree node instance
   * @param scope.expanded - Expanded state of the node
   * @param scope.class - Style class of the icon.
   */
  togglericon: (scope: {
    /**
     * Tree node instance
     */
    node: TreeNode
    /**
     * Expanded state of the node
     */
    expanded: boolean
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'nodetoggleicon' slot instead.
   * Custom node toggle icon template.
   * @param {object} scope - toggleicon slot's params.
   * @param scope.node - Tree node instance
   * @param scope.expanded - Expanded state of the node
   * @param scope.class - Style class of the icon.
   */
  nodetogglericon: (scope: {
    /**
     * Tree node instance
     */
    node: TreeNode
    /**
     * Expanded state of the node
     */
    expanded: boolean
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom node toggle icon template.
   * @param {object} scope - toggleicon slot's params.
   * @param scope.node - Tree node instance
   * @param scope.expanded - Expanded state of the node
   * @param scope.class - Style class of the icon.
   */
  nodetoggleicon: (scope: {
    /**
     * Tree node instance
     */
    node: TreeNode
    /**
     * Expanded state of the node
     */
    expanded: boolean
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom node icon template.
   * @param {object} scope - nodeicon slot's params.
   * @param scope.node - Tree node instance
   * @param scope.class - Style class of the icon.
   */
  nodeicon: (scope: {
    /**
     * Tree node instance
     */
    node: TreeNode
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom checkbox icon
   * @param {object} scope - checkboxicon slot's params.
   * @param scope.checked - Check state of the node
   * @param scope.partialChecked - Partial check state of the node
   * @param scope.class - Style class of the icon.
   */
  checkboxicon: (scope: {
    /**
     * Check state of the node
     */
    checked: boolean
    /**
     * Partial check state of the node
     */
    partialChecked: boolean
    /**
     * Style class of the icon.
     */
    class: string
  }) => VNode[]
  /**
   * Custom header
   * @param {object} scope - header slot's params.
   * @param scope.value - Current value
   * @param scope.expandedKeys - Current expanded key
   * @param scope.selectionKeys - Current selected keys
   */
  header: (scope: {
    /**
     * Current value
     */
    value: TreeNode[]
    /**
     * Current expanded key
     */
    expandedKeys: TreeExpandedKeys
    /**
     * Current selected keys
     */
    selectionKeys: TreeSelectionKeys
  }) => VNode[]
  /**
   * Custom footer
   * @param {object} scope - footer slot's params.
   * @param scope.value - Current value
   * @param scope.expandedKeys - Current expanded key
   * @param scope.selectionKeys - Current selected keys
   */
  footer: (scope: {
    /**
     * Current value
     */
    value: TreeNode[]
    /**
     * Current expanded key
     */
    expandedKeys: TreeExpandedKeys
    /**
     * Current selected keys
     */
    selectionKeys: TreeSelectionKeys
  }) => VNode[]
  /**
   * Custom empty template.
   */
  empty: () => VNode[]
  /**
   * Optional slots.
   * @todo
   */
  [key: string]: (node: any) => VNode[]
}
/**
 * Defines valid emits in Tree component.
 */
export interface TreeEmitsOptions {
  /**
   * Emitted when the value change.
   * @param {TreeNode} value - New value.
   */
  'update:value': (value: TreeNode[]) => void
  /**
   * Emitted when the expanded keys change.
   * @param {TreeNode} value - New expanded keys.
   */
  'update:expandedKeys': (value: TreeExpandedKeys) => void
  /**
   * Emitted when the selection keys change.
   * @param {TreeSelectionKeys} value - New selection keys.
   */
  'update:selectionKeys': (value: TreeSelectionKeys) => void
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
   * Callback to invoke when a node is collapsed.
   * @param {TreeNode} event
   */
  'node-drop': (event: TreeNodeDropEvent) => void
  /**
   * Callback to invoke when a dragged element enters a node.
   * @param {TreeNode} node - Node instance.
   */
  'node-dragenter': (node: TreeNode) => void
  /**
   * Callback to invoke when a dragged element leaves a node.
   * @param {TreeNode} node - Node instance.
   */
  'node-dragleave': (node: TreeNode) => void
  /**
   * Callback to invoke on filter input.
   * @param {TreeFilterEvent} event - Custom filter event.
   */
  'filter': (event: TreeFilterEvent) => void
  /**
   * Callback to invoke on drag enter.
   * @param {TreeDragEnterEvent} event - Custom drag enter event.
   */
  'drag-enter': (event: TreeDragEnterEvent) => void
  /**
   * Callback to invoke on drag leave.
   * @param {TreeDragLeaveEvent} event - Custom drag leave event.
   */
  'drag-leave': (event: TreeDragLeaveEvent) => void
}
export type TreeEmits = EmitFn<TreeEmitsOptions>

/**
 * **DiatonicVue - Tree**
 *
 * _Tree is used to display hierarchical data._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Tree: DefineComponent<TreeProps, TreeSlots, TreeEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Tree: DefineComponent<TreeProps, TreeSlots, TreeEmits>
  }
}

export default Tree
