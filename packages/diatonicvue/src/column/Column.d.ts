/**
 *
 * Column component defines various options to specify corresponding features.
 * It is a helper component for DataTable and TreeTable.
 *
 *
 * @module column
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { BadgePassThroughOptions } from 'diatonicvue/badge'
import type { ButtonPassThroughOptions } from 'diatonicvue/button'
import type { CheckboxPassThroughOptionType } from 'diatonicvue/checkbox'
import type { DataTablePassThroughOptions } from 'diatonicvue/datatable'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { RadioButtonPassThroughOptionType } from 'diatonicvue/radiobutton'
import type { SelectPassThroughOptionType } from 'diatonicvue/select'
import type { VirtualScrollerLoaderOptions } from 'diatonicvue/virtualscroller'
import type { VNode } from 'vue'

export type ColumnPassThroughOptionType = ColumnPassThroughAttributes | ((options: ColumnPassThroughMethodOptions) => ColumnPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ColumnPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ColumnProps
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: any
  /**
   * Defines current options.
   */
  context: ColumnContext
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom shared passthrough(pt) option method.
 */
export interface ColumnSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: ColumnProps
  /**
   * Defines parent instance.
   */
  parent: DataTablePassThroughOptions
}
/**
 * Filter model metadata.
 */
export interface ColumnFilterModelType {
  /**
   * Value of filterModel.
   */
  value: any
  /**
   * Match mode of filterModel.
   */
  matchMode: string
}
/**
 * Filter match modes for specific columns.
 */
export interface ColumnFilterMatchModeOptions {
  [key: string]: string
}
/**
 * Custom column loading metadata.
 */
export interface ColumnLoadingOptions extends VirtualScrollerLoaderOptions {
  /**
   * Cell index
   */
  cellIndex: number
  /**
   * Whether the cell is first.
   */
  cellFirst: boolean
  /**
   * Whether the cell is last.
   */
  cellLast: boolean
  /**
   * Whether the cell is even.
   */
  cellEven: boolean
  /**
   * Whether the item is odd.
   */
  cellOdd: boolean
  /**
   * Column instance
   */
  column: ColumnNode
  /**
   * Column field
   */
  field: string
}
/**
 * Custom passthrough(pt) options.
 * @see {@link ColumnProps.pt}
 */
export interface ColumnPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the header cell's DOM element.
   */
  headerCell?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the column resizer's DOM element.
   */
  columnResizer?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the column header content's DOM element.
   */
  columnHeaderContent?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the header title's DOM element.
   */
  columnTitle?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the sort's DOM element.
   */
  sort?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the sort icon's DOM element.
   */
  sortIcon?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the Badge component.
   */
  pcSortBadge?: BadgePassThroughOptions
  /**
   * Used to pass attributes to the Checkbox component.
   */
  pcHeaderCheckbox?: CheckboxPassThroughOptionType
  /**
   * Used to pass attributes to the column filter's DOM element.
   */
  filter?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter element container's DOM element.
   */
  filterElementContainer?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the column filter button's DOM element.
   */
  pcColumnFilterButton?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter menu icon's DOM element.
   */
  filterMenuIcon?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the column filter clear button's DOM element.
   */
  pcColumnFilterClearButton?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter clear icon's DOM element.
   */
  filterClearIcon?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter overlay's DOM element.
   */
  filterOverlay?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter constraint list's DOM element.
   */
  filterConstraintList?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter constraint's DOM element.
   */
  filterConstraint?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter constraint separator's DOM element.
   */
  filterConstraintSeparator?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter operator's DOM element.
   */
  filterOperator?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the Select component.
   * @see {@link SelectPassThroughOptionType}
   */
  pcFilterOperatorDropdown?: SelectPassThroughOptionType<ColumnSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the filter rule list' DOM element.
   */
  filterRuleList?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the filter rule's DOM element.
   */
  filterRule?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the Select component.
   * @see {@link SelectPassThroughOptionType}
   */
  pcFilterConstraintDropdown?: SelectPassThroughOptionType<ColumnSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the filter remove button container's DOM element.
   */
  filterRemove?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcFilterRemoveRuleButton?: ButtonPassThroughOptions<ColumnSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the filter add button container's DOM element.
   */
  filterAddButtonContainer?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcFilterAddRuleButton?: ButtonPassThroughOptions<ColumnSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the filter buttonbar's DOM element.
   */
  filterButtonbar?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcFilterClearButton?: ButtonPassThroughOptions<ColumnSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the Button component.
   * @see {@link ButtonPassThroughOptions}
   */
  pcFilterApplyButton?: ButtonPassThroughOptions<ColumnSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the row toggler button's DOM element.
   */
  rowToggleButton?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the row toggler icon's DOM element.
   */
  rowToggleIcon?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the node toggle button's DOM element.
   */
  nodeToggleButton?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the node toggle icon's DOM element.
   */
  nodeToggleIcon?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the body cell's DOM element.
   */
  bodyCell?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the reorderable row handle's DOM element.
   */
  reorderableRowHandle?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the radiobutton's DOM element.
   */
  pcRowRadiobutton?: RadioButtonPassThroughOptionType
  /**
   * Used to pass attributes to the checkbox's DOM element.
   */
  pcRowCheckbox?: CheckboxPassThroughOptionType
  /**
   * Used to pass attributes to the node checkbox's DOM element.
   */
  pcNodeCheckbox?: CheckboxPassThroughOptionType
  /**
   * Used to pass attributes to the row editor init button's DOM element.
   */
  pcRowEditorInit?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the row editor save button's DOM element.
   */
  pcRowEditorSave?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the row editor cancel button's DOM element.
   */
  pcRowEditorCancel?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the footer cell's DOM element.
   */
  footerCell?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the footer content DOM element.
   */
  columnFooter?: ColumnPassThroughOptionType
  /**
   * Used to pass attributes to the body cell content's DOM element.
   */
  bodyCellContent?: ColumnPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ColumnPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in Column component.
 */
export interface ColumnState {
  d_editing: boolean
  /**
   * Current style of the body cell.
   */
  styleObject: object
  /**
   * Current filter overlay visible as a boolean.
   */
  overlayVisible: boolean
  /**
   * Current filter match mode.
   */
  defaultMatchMode: string
  /**
   * Current filter operator.
   */
  defaultOperator: string
  /**
   * Current focused state as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current style of the rowgroup header.
   */
  rowGroupHeaderStyleObject: object
}
/**
 * Defines valid properties in Column component.
 */
export interface ColumnProps {
  /**
   * Identifier of a column if field property is not defined.
   * @defaultValue null
   */
  columnKey?: string | undefined | null
  /**
   * Property represented by the column.
   * @defaultValue null
   */
  field?: string | ((item: any) => string) | undefined | null
  /**
   * Property name to use in sorting, defaults to field.
   * @defaultValue null
   */
  sortField?: string | ((item: any) => string) | undefined | null
  /**
   * Property name to use in filtering, defaults to field.
   * @defaultValue null
   */
  filterField?: string | ((item: any) => string) | undefined | null
  /**
   * Type of data. It's value is related to DiatonicVue.filterMatchModeOptions config.
   * @defaultValue text
   */
  dataType?: string | undefined
  /**
   * Defines if a column is sortable.
   * @defaultValue false
   */
  sortable?: boolean | undefined
  /**
   * Header content of the column.
   * @defaultValue null
   */
  header?: string | undefined | null
  /**
   * Footer content of the column.
   * @defaultValue null
   */
  footer?: string | undefined | null
  /**
   * Inline style of header, body and footer cells.
   * @defaultValue null
   */
  style?: any
  /**
   * Style class of header, body and footer cells.
   * @defaultValue null
   */
  class?: any
  /**
   * Inline style of the column header.
   * @defaultValue null
   */
  headerStyle?: any
  /**
   * Style class of the column header.
   * @defaultValue null
   */
  headerClass?: any
  /**
   * Inline style of the column body.
   * @defaultValue null
   */
  bodyStyle?: any
  /**
   * Style class of the column body.
   * @defaultValue null
   */
  bodyClass?: any
  /**
   * Inline style of the column footer.
   * @defaultValue null
   */
  footerStyle?: any
  /**
   * Style class of the column footer.
   * @defaultValue null
   */
  footerClass?: any
  /**
   * Whether to display the filter overlay.
   * @defaultValue true
   */
  showFilterMenu?: boolean | undefined
  /**
   * When enabled, match all and match any operator selector is displayed.
   * @defaultValue true
   */
  showFilterOperator?: boolean | undefined
  /**
   * Displays a button to clear the column filtering.
   * @defaultValue false
   */
  showClearButton?: boolean | undefined
  /**
   * Displays a button to apply the column filtering.
   * @defaultValue true
   */
  showApplyButton?: boolean | undefined
  /**
   * Whether to show the match modes selector.
   * @defaultValue true
   */
  showFilterMatchModes?: boolean | undefined
  /**
   * When enabled, a button is displayed to add more rules.
   * @defaultValue true
   */
  showAddButton?: boolean | undefined
  /**
   * An array of label-value pairs to override the global match mode options.
   * @defaultValue null
   */
  filterMatchModeOptions?: ColumnFilterMatchModeOptions[] | null
  /**
   * Maximum number of constraints for a column filter.
   * @defaultValue 2
   */
  maxConstraints?: number | undefined
  /**
   * Whether to exclude from global filtering or not.
   * @defaultValue false
   */
  excludeGlobalFilter?: boolean | undefined
  /**
   * Inline style of the column filter header in row filter display.
   * @defaultValue null
   */
  filterHeaderStyle?: any
  /**
   * Style class of the column filter header in row filter display.
   * @defaultValue null
   */
  filterHeaderClass?: any
  /**
   * Inline style of the column filter overlay.
   * @defaultValue null
   */
  filterMenuStyle?: any
  /**
   * Style class of the column filter overlay.
   * @defaultValue null
   */
  filterMenuClass?: any
  /**
   * Defines column based selection mode.
   * @defaultValue null
   */
  selectionMode?: HintedString<'single' | 'multiple'> | undefined | null
  /**
   * Displays an icon to toggle row expansion.
   * @defaultValue false
   */
  expander?: boolean | undefined
  /**
   * Number of columns to span for grouping.
   * @defaultValue null
   */
  colspan?: number | undefined | null
  /**
   * Number of rows to span for grouping.
   * @defaultValue null
   */
  rowspan?: number | undefined | null
  /**
   * Whether this column displays an icon to reorder the rows.
   * @defaultValue false
   */
  rowReorder?: boolean | undefined
  /**
   * Icon of the drag handle to reorder rows.
   * @defaultValue undefined
   */
  rowReorderIcon?: string | undefined
  /**
   * Defines if the column itself can be reordered with dragging.
   * @defaultValue true
   */
  reorderableColumn?: boolean | undefined
  /**
   * When enabled, column displays row editor controls.
   * @defaultValue false
   */
  rowEditor?: boolean | undefined
  /**
   * Whether the column is fixed in horizontal scrolling.
   * @defaultValue false
   */
  frozen?: boolean | undefined
  /**
   * Position of a frozen column, valid values are left and right.
   * @defaultValue left
   */
  alignFrozen?: HintedString<'left' | 'right'> | undefined
  /**
   * Whether the column is included in data export.
   * @defaultValue true
   */
  exportable?: boolean | undefined
  /**
   * Custom export header of the column to be exported as CSV.
   * @defaultValue null
   */
  exportHeader?: string | undefined | null
  /**
   * Custom export footer of the column to be exported as CSV.
   * @defaultValue null
   */
  exportFooter?: string | undefined | null
  /**
   * Defines the filtering algorithm to use when searching the options.
   * @defaultValue null
   */
  filterMatchMode?: string | undefined | null
  /**
   * Whether the column is rendered.
   * @defaultValue false
   */
  hidden?: boolean | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ColumnPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ColumnPassThroughOptions>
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
 * Defines current options in Column component.
 */
export interface ColumnContext {
  /**
   * Current index of the column.
   */
  index: number
  /**
   * Current checked state of row as a boolean.
   * @defaultValue false
   */
  checked: boolean
  /**
   * Current focused state of row as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current disabled state of row as a boolean.
   * @defaultValue false
   */
  disabled: boolean
  /**
   * Current sort state of the column as a boolean.
   * @defaultValue false
   */
  sorted: boolean
  /**
   * Current frozen state of the column as a boolean.
   * @defaultValue false
   */
  frozen: boolean
  /**
   * Current resizable state of the column as a boolean.
   * @defaultValue false
   */
  resizable: boolean
  /**
   * Current size state of the table.
   */
  size: string
  /**
   * Current gridlines state of the table as a boolean.
   * @defaultValue false
   */
  showGridlines: boolean
  /**
   * Current highlighted state of the filter row item as a boolean.
   * @defaultValue false
   */
  highlighted: boolean
  /**
   * Current hidden state of the filter clear button of a column as a boolean.
   * @defaultValue false
   */
  hidden: boolean
  /**
   * Current visible state of the filter menu of a column as a boolean.
   * @defaultValue false
   */
  overlayVisible: boolean
  /**
   * Current active state of the filter menu of a column as a boolean.
   * @defaultValue false
   */
  active: boolean
}
/**
 * Defines valid slots in Column component.
 */
export interface ColumnSlots {
  /**
   * Custom body template for DataTable.
   * @param {object} scope - body slot's params.
   * @param scope.data - Row data.
   * @param scope.node - Row node data.
   * @param scope.column - Column node.
   * @param scope.field - Column field.
   * @param scope.index - Row index.
   * @param scope.frozenRow - Whether the row is frozen.
   * @param scope.editorInitCallback - Editor init callback function
   * @param scope.rowTogglerCallback - Row toggler callback function
   */
  body: (scope: {
    /**
     * Row data.
     */
    data: any
    /**
     * Row node data.
     */
    node: any
    /**
     * Column node.
     */
    column: ColumnNode
    /**
     * Column field.
     */
    field: string | ((item: any) => string) | undefined
    /**
     * Row index.
     */
    index: number
    /**
     * Whether the row is frozen.
     */
    frozenRow: boolean
    /**
     * Editor init callback function
     * @param {Event} event - Browser event
     */
    editorInitCallback: (event: Event) => void
    /**
     * Row toggler callback function
     * @param {Event} event - Browser event
     */
    rowTogglerCallback: (event: Event) => void
  }) => VNode[]
  /**
   * Custom body template for TreeTable.
   * @param {object} scope - body slot's params.
   * @param scope.data - Row data.
   * @param scope.node - Row node data.
   * @param scope.column - Column node.
   * @param scope.field - Column field.
   * @param scope.index - Row index.
   * @param scope.frozenRow - Whether the row is frozen.
   * @param scope.editorInitCallback - Editor init callback function
   * @param scope.rowTogglerCallback - Row toggler callback function
   */
  node: (scope: {
    /**
     * Row data.
     */
    data: any
    /**
     * Row node data.
     */
    node: any
    /**
     * Column node.
     */
    column: ColumnNode
    /**
     * Column field.
     */
    field: string
    /**
     * Row index.
     */
    index: number
    /**
     * Whether the row is frozen.
     */
    frozenRow: boolean
    /**
     * Editor init callback function
     * @param {Event} event - Browser event
     */
    editorInitCallback: (event: Event) => void
    /**
     * Row toggler callback function
     * @param {Event} event - Browser event
     */
    rowTogglerCallback: (event: Event) => void
  }) => VNode[]
  /**
   * Custom header template.
   * @param {object} scope - header slot's params.
   * @param scope.column - Column node.
   */
  header: (scope: {
    /**
     * Column node.
     */
    column: ColumnNode
  }) => VNode[]
  /**
   * Custom footer template.
   * @param {object} scope - footer slot's params.
   * @param scope.column - Column node.
   */
  footer: (scope: {
    /**
     * Column node.
     */
    column: ColumnNode
  }) => VNode[]
  /**
   * Custom editor template.
   * @param {object} scope - editor slot's params.
   * @param scope.data - Row data.
   * @param scope.column - Column node.
   * @param scope.field - Column field.
   * @param scope.index - Row index.
   * @param scope.frozenRow - Whether the row is frozen.
   * @param scope.editorSaveCallback - Callback function
   * @param scope.editorCancelCallback - Callback function
   */
  editor: (scope: {
    /**
     * Row data.
     */
    data: any
    /**
     * Column node.
     */
    column: ColumnNode
    /**
     * Column field.
     */
    field: string
    /**
     * Row index.
     */
    index: number
    /**
     * Whether the row is frozen.
     */
    frozenRow: boolean
    /**
     * Callback function
     * @param {Event} event - Browser event
     */
    editorSaveCallback: (event: Event) => void
    /**
     * Callback function
     * @param {Event} event - Browser event
     */
    editorCancelCallback: (event: Event) => void
  }) => VNode[]
  /**
   * Custom filter template.
   * @param {object} scope - filter slot's params.
   * @param scope.field - Column field.
   * @param scope.filterModel - Filter metadata
   * @param scope.filterCallback - Callback function
   * @param scope.applyFilter - Callback function (closes the overlay)
   */
  filter: (scope: {
    /**
     * Column field.
     */
    field: string
    /**
     * Filter metadata
     * @see ColumnFilterModelType
     */
    filterModel: ColumnFilterModelType
    /**
     * Callback function
     */
    filterCallback: () => void
    /**
     * Callback function (closes the overlay)
     */
    applyFilter: () => void
  }) => VNode[]
  /**
   * Custom filter header template.
   * @param {object} scope - filter header slot's params.
   * @param scope.field - Column field.
   * @param scope.filterModel - Filter metadata
   * @param scope.filterCallback - Callback function
   */
  filterheader: (scope: {
    /**
     * Column field.
     */
    field: string
    /**
     * Filter metadata
     * @see ColumnFilterModelType
     */
    filterModel: ColumnFilterModelType
    /**
     * Callback function
     */
    filterCallback: () => void
  }) => VNode[]
  /**
   * Custom filter footer template.
   * @param {object} scope - filter footer slot's params.
   * @param scope.field - Column field.
   * @param scope.filterModel - Filter metadata
   * @param scope.filterCallback - Callback function
   */
  filterfooter: (scope: {
    /**
     * Column field.
     */
    field: string
    /**
     * Filter metadata
     * @see ColumnFilterModelType
     */
    filterModel: ColumnFilterModelType
    /**
     * Callback function
     */
    filterCallback: () => void
  }) => VNode[]
  /**
   * Custom filter clear template.
   * @param {object} scope - filter clear slot's params.
   * @param scope.field - Column field.
   * @param scope.filterModel - Filter metadata
   * @param scope.filterCallback - Callback function
   */
  filterclear: (scope: {
    /**
     * Column field.
     */
    field: string
    /**
     * Filter metadata
     * @see ColumnFilterModelType
     */
    filterModel: ColumnFilterModelType
    /**
     * Callback function
     */
    filterCallback: () => void
  }) => VNode[]
  /**
   * Custom filter apply template.
   * @param {object} scope - filter apply slot's params.
   * @param scope.field - Column field.
   * @param scope.filterModel - Filter metadata
   * @param scope.filterCallback - Callback function
   */
  filterapply: (scope: {
    /**
     * Column field.
     */
    field: string
    /**
     * Filter metadata
     * @see ColumnFilterModelType
     */
    filterModel: ColumnFilterModelType
    /**
     * Callback function
     */
    filterCallback: () => void
  }) => VNode[]
  /**
   * Custom loading template.
   * @param {object} scope - loading slot's params.
   * @param scope.data - Row data.
   * @param scope.column - Column node.
   * @param scope.field - Column field.
   * @param scope.index - Row index.
   * @param scope.frozenRow - Whether the row is frozen.
   * @param scope.loadingOptions - Loading options.
   */
  loading: (scope: {
    /**
     * Row data.
     */
    data: any
    /**
     * Column node.
     */
    column: ColumnNode
    /**
     * Column field.
     */
    field: string
    /**
     * Row index.
     */
    index: number
    /**
     * Whether the row is frozen.
     */
    frozenRow: boolean
    /**
     * Loading options.
     * @see ColumnLoadingOptions
     */
    loadingOptions: ColumnLoadingOptions
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'rowtoggleicon' slot instead.
   * Custom row toggler icon template.
   * @param {object} scope - row toggler icon slot's params.
   * @param scope.class - Style class of the row toggler icon.
   * @param scope.rowExpanded - Current row expanded state.
   */
  rowtogglericon: (scope: {
    /**
     * Style class of the row toggler icon.
     */
    class: string
    /**
     * Current row expanded state.
     */
    rowExpanded: boolean
  }) => VNode[]
  /**
   * Custom row toggler icon template.
   * @param {object} scope - row toggler icon slot's params.
   * @param scope.class - Style class of the row toggler icon.
   * @param scope.rowExpanded - Current row expanded state.
   */
  rowtoggleicon: (scope: {
    /**
     * Style class of the row toggler icon.
     */
    class: string
    /**
     * Current row expanded state.
     */
    rowExpanded: boolean
  }) => VNode[]
  /**
   * Custom row checkbox icon template.
   * @param {object} scope - header row icon slot's params.
   * @param scope.checked - Current check state.
   */
  rowcheckboxicon: (scope: {
    /**
     * Current check state.
     */
    checked: boolean
  }) => VNode[]
  /**
   * Custom row editor init icon template.
   */
  roweditoriniticon: () => VNode[]
  /**
   * Custom row editor save icon template.
   */
  roweditorsaveicon: () => VNode[]
  /**
   * Custom row editor cancel icon template.
   */
  roweditorcancelicon: () => VNode[]
  /**
   * Custom filter icon template.
   */
  filtericon: () => VNode[]
  /**
   * Custom filter clear icon template.
   */
  filterclearicon: () => VNode[]
  /**
   * Custom filter remove icon template.
   */
  filterremoveicon: () => VNode[]
  /**
   * Custom filter add icon template.
   */
  filteraddicon: () => VNode[]
  /**
   * Custom sort icon template.
   * @param {object} scope - sort icon slot's params.
   * @param scope.class - Style class of the sort icon.
   * @param scope.sorted - Current sort state.
   * @param scope.sortOrder - Current sort order state.
   */
  sorticon: (scope: {
    /**
     * Style class of the sort icon.
     */
    class: string
    /**
     * Current sort state.
     */
    sorted: boolean
    /**
     * Current sort order state.
     */
    sortOrder: number
  }) => VNode[]
  /**
   * Custom header checkbox icon template.
   * @param {object} scope - header checkbox icon slot's params.
   * @param scope.checked - Current check state.
   */
  headercheckboxicon: (scope: {
    /**
     * Current check state.
     */
    checked: boolean
  }) => VNode[]
  /**
   * Custom row reorder icon template.
   */
  rowreordericon: () => VNode[]
  /**
   * @deprecated since v4.0. Use 'nodetoggleicon' slot instead.
   * Custom node toggler icon template.
   */
  nodetogglericon: () => VNode[]
  /**
   * Custom node toggler icon template.
   */
  nodetoggleicon: () => VNode[]
}
export interface ColumnEmitsOptions {
}
export type ColumnEmits = EmitFn<ColumnEmitsOptions>
export interface ColumnNode {
  props: ColumnProps
}

/**
 * **DiatonicVue - Column**
 *
 * _Column component defines various options to specify corresponding features.
 * It is a helper component for DataTable and TreeTable._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Column: DefineComponent<ColumnProps, ColumnSlots, ColumnEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Column: DefineComponent<ColumnProps, ColumnSlots, ColumnEmits>
  }
}

export default Column
