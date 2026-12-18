/**
 *
 * DataTable displays data in tabular format.
 *
 * [Live Demo](https://www.primevue.org/datatable/)
 *
 * @module datatablestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/datatable'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DataTableClasses {
  /**
   * Class name of the root element
   */
  root = 'p-datatable',
  /**
   * Class name of the mask element
   */
  mask = 'p-datatable-mask',
  /**
   * Class name of the loading icon element
   */
  loadingIcon = 'p-datatable-loading-icon',
  /**
   * Class name of the header element
   */
  header = 'p-datatable-header',
  /**
   * Class name of the paginator element
   */
  pcPaginator = 'p-datatable-paginator-[position]',
  /**
   * Class name of the table container element
   */
  tableContainer = 'p-datatable-table-container',
  /**
   * Class name of the table element
   */
  table = 'p-datatable-table',
  /**
   * Class name of the thead element
   */
  thead = 'p-datatable-thead',
  /**
   * Class name of the column resizer element
   */
  columnResizer = 'p-datatable-column-resizer',
  /**
   * Class name of the column header content element
   */
  columnHeaderContent = 'p-datatable-column-header-content',
  /**
   * Class name of the column title element
   */
  columnTitle = 'p-datatable-column-title',
  /**
   * Class name of the sort icon element
   */
  sortIcon = 'p-datatable-sort-icon',
  /**
   * Class name of the sort badge element
   */
  pcSortBadge = 'p-datatable-sort-badge',
  /**
   * Class name of the filter element
   */
  filter = 'p-datatable-filter',
  /**
   * Class name of the filter element container element
   */
  filterElementContainer = 'p-datatable-filter-element-container',
  /**
   * Class name of the column filter button element
   */
  pcColumnFilterButton = 'p-datatable-column-filter-button',
  /**
   * Class name of the column filter clear button element
   */
  pcColumnFilterClearButton = 'p-datatable-column-filter-clear-button',
  /**
   * Class name of the filter overlay element
   */
  filterOverlay = 'p-datatable-filter-overlay',
  /**
   * Class name of the filter constraint list element
   */
  filterConstraintList = 'p-datatable-filter-constraint-list',
  /**
   * Class name of the filter constraint element
   */
  filterConstraint = 'p-datatable-filter-constraint',
  /**
   * Class name of the filter constraint separator element
   */
  filterConstraintSeparator = 'p-datatable-filter-constraint-separator',
  /**
   * Class name of the filter operator element
   */
  filterOperator = 'p-datatable-filter-operator',
  /**
   * Class name of the filter operator dropdown element
   */
  pcFilterOperatorDropdown = 'p-datatable-filter-operator-dropdown',
  /**
   * Class name of the filter rule list element
   */
  filterRuleList = 'p-datatable-filter-rule-list',
  /**
   * Class name of the filter rule element
   */
  filterRule = 'p-datatable-filter-rule',
  /**
   * Class name of the filter constraint dropdown element
   */
  pcFilterConstraintDropdown = 'p-datatable-filter-constraint-dropdown',
  /**
   * Class name of the filter remove rule button element
   */
  pcFilterRemoveRuleButton = 'p-datatable-filter-remove-rule-button',
  /**
   * Class name of the filter add rule button element
   */
  pcFilterAddRuleButton = 'p-datatable-filter-add-rule-button',
  /**
   * Class name of the filter buttonbar element
   */
  filterButtonbar = 'p-datatable-filter-buttonbar',
  /**
   * Class name of the filter clear button element
   */
  pcFilterClearButton = 'p-datatable-filter-clear-button',
  /**
   * Class name of the filter apply button element
   */
  pcFilterApplyButton = 'p-datatable-filter-apply-button',
  /**
   * Class name of the tbody element
   */
  tbody = 'p-datatable-tbody',
  /**
   * Class name of the row group header element
   */
  rowGroupHeader = 'p-datatable-row-group-header',
  /**
   * Class name of the row toggle button element
   */
  rowToggleButton = 'p-datatable-row-toggle-button',
  /**
   * Class name of the row toggle icon element
   */
  rowToggleIcon = 'p-datatable-row-toggle-icon',
  /**
   * Class name of the row expansion element
   */
  rowExpansion = 'p-datatable-row-expansion',
  /**
   * Class name of the row group footer element
   */
  rowGroupFooter = 'p-datatable-row-group-footer',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-datatable-empty-message',
  /**
   * Class name of the reorderable row handle element
   */
  reorderableRowHandle = 'p-datatable-reorderable-row-handle',
  /**
   * Class name of the row editor init element
   */
  pcRowEditorInit = 'p-datatable-row-editor-init',
  /**
   * Class name of the row editor save element
   */
  pcRowEditorSave = 'p-datatable-row-editor-save',
  /**
   * Class name of the row editor cancel element
   */
  pcRowEditorCancel = 'p-datatable-row-editor-cancel',
  /**
   * Class name of the tfoot element
   */
  tfoot = 'p-datatable-tfoot',
  /**
   * Class name of the virtual scroller spacer element
   */
  virtualScrollerSpacer = 'p-datatable-virtualscroller-spacer',
  /**
   * Class name of the footer element
   */
  footer = 'p-datatable-footer',
  /**
   * Class name of the column resize indicator element
   */
  columnResizeIndicator = 'p-datatable-column-resize-indicator',
  /**
   * Class name of the row reorder indicator up element
   */
  rowReorderIndicatorUp = 'p-datatable-row-reorder-indicator-up',
  /**
   * Class name of the row reorder indicator down element
   */
  rowReorderIndicatorDown = 'p-datatable-row-reorder-indicator-down',
}

export interface DataTableStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from DataTableStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

interface ClassParams {
  props: Record<string, unknown>
  instance: {
    resizableColumns: unknown
    isSelected: unknown
    isSelectedWithContextMenu: unknown
    $parentInstance: { $parentInstance: { highlightOnSelect: unknown } }
    columnProp: (...args: unknown[]) => unknown
    isColumnSorted: (...args: unknown[]) => unknown
    isRowMatchModeSelected: (...args: unknown[]) => unknown
  }
  column: unknown
  index: number
  matchMode: { value: unknown }
  columnSelectionMode: unknown
  position: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-datatable p-component',
    {
      'p-datatable-hoverable': props.rowHover || props.selectionMode,
      'p-datatable-resizable': props.resizableColumns,
      'p-datatable-resizable-fit': props.resizableColumns && props.columnResizeMode === 'fit',
      'p-datatable-scrollable': props.scrollable,
      'p-datatable-flex-scrollable': props.scrollable && props.scrollHeight === 'flex',
      'p-datatable-striped': props.stripedRows,
      'p-datatable-gridlines': props.showGridlines,
      'p-datatable-sm': props.size === 'small',
      'p-datatable-lg': props.size === 'large',
    },
  ],
  mask: 'p-datatable-mask p-overlay-mask',
  loadingIcon: 'p-datatable-loading-icon',
  header: 'p-datatable-header',
  pcPaginator: ({ position }) => `p-datatable-paginator-${position}`,
  tableContainer: 'p-datatable-table-container',
  table: ({ props }) => [
    'p-datatable-table',
    {
      'p-datatable-scrollable-table': props.scrollable,
      'p-datatable-resizable-table': props.resizableColumns,
      'p-datatable-resizable-table-fit': props.resizableColumns && props.columnResizeMode === 'fit',
    },
  ],
  thead: 'p-datatable-thead',
  headerCell: ({ instance, props, column }) =>
    column && !instance.columnProp('hidden') && (props.rowGroupMode !== 'subheader' || props.groupRowsBy !== instance.columnProp(column, 'field'))
      ? [
          'p-datatable-header-cell',
          {
            'p-datatable-frozen-column': instance.columnProp('frozen'),
          },
        ]
      : [
          'p-datatable-header-cell',
          {
            'p-datatable-sortable-column': instance.columnProp('sortable'),
            'p-datatable-resizable-column': instance.resizableColumns,
            'p-datatable-column-sorted': instance.isColumnSorted(),
            'p-datatable-frozen-column': instance.columnProp('frozen'),
            'p-datatable-reorderable-column': props.reorderableColumns,
          },
        ],
  columnResizer: 'p-datatable-column-resizer',
  columnHeaderContent: 'p-datatable-column-header-content',
  columnTitle: 'p-datatable-column-title',
  columnFooter: 'p-datatable-column-footer',
  sortIcon: 'p-datatable-sort-icon',
  pcSortBadge: 'p-datatable-sort-badge',
  filter: ({ props }) => [
    'p-datatable-filter',
    {
      'p-datatable-inline-filter': props.display === 'row',
      'p-datatable-popover-filter': props.display === 'menu',
    },
  ],
  filterElementContainer: 'p-datatable-filter-element-container',
  pcColumnFilterButton: 'p-datatable-column-filter-button',
  pcColumnFilterClearButton: 'p-datatable-column-filter-clear-button',
  filterOverlay: ({ props }) => [
    'p-datatable-filter-overlay p-component',
    {
      'p-datatable-filter-overlay-popover': props.display === 'menu',
    },
  ],
  filterConstraintList: 'p-datatable-filter-constraint-list',
  filterConstraint: ({ instance, matchMode }) => [
    'p-datatable-filter-constraint',
    {
      'p-datatable-filter-constraint-selected': matchMode && instance.isRowMatchModeSelected(matchMode.value),
    },
  ],
  filterConstraintSeparator: 'p-datatable-filter-constraint-separator',
  filterOperator: 'p-datatable-filter-operator',
  pcFilterOperatorDropdown: 'p-datatable-filter-operator-dropdown',
  filterRuleList: 'p-datatable-filter-rule-list',
  filterRule: 'p-datatable-filter-rule',
  pcFilterConstraintDropdown: 'p-datatable-filter-constraint-dropdown',
  pcFilterRemoveRuleButton: 'p-datatable-filter-remove-rule-button',
  pcFilterAddRuleButton: 'p-datatable-filter-add-rule-button',
  filterButtonbar: 'p-datatable-filter-buttonbar',
  pcFilterClearButton: 'p-datatable-filter-clear-button',
  pcFilterApplyButton: 'p-datatable-filter-apply-button',
  tbody: ({ props }) => (props.frozenRow ? 'p-datatable-tbody p-datatable-frozen-tbody' : 'p-datatable-tbody'),
  rowGroupHeader: 'p-datatable-row-group-header',
  rowToggleButton: 'p-datatable-row-toggle-button',
  rowToggleIcon: 'p-datatable-row-toggle-icon',
  row: ({ instance, props, index, columnSelectionMode }) => {
    const rowStyleClass = []

    if (props.selectionMode) {
      rowStyleClass.push('p-datatable-selectable-row')
    }

    if (props.selection) {
      rowStyleClass.push({
        'p-datatable-row-selected': columnSelectionMode
          ? instance.isSelected && instance.$parentInstance.$parentInstance.highlightOnSelect
          : instance.isSelected,
      })
    }

    if (props.contextMenuSelection) {
      rowStyleClass.push({
        'p-datatable-contextmenu-row-selected': instance.isSelectedWithContextMenu,
      })
    }

    rowStyleClass.push(index % 2 === 0
      ? 'p-row-even'
      : 'p-row-odd')

    return rowStyleClass
  },
  rowExpansion: 'p-datatable-row-expansion',
  rowGroupFooter: 'p-datatable-row-group-footer',
  emptyMessage: 'p-datatable-empty-message',
  bodyCell: ({ instance }) => [
    {
      'p-datatable-frozen-column': instance.columnProp('frozen'),
    },
  ],
  reorderableRowHandle: 'p-datatable-reorderable-row-handle',
  pcRowEditorInit: 'p-datatable-row-editor-init',
  pcRowEditorSave: 'p-datatable-row-editor-save',
  pcRowEditorCancel: 'p-datatable-row-editor-cancel',
  tfoot: 'p-datatable-tfoot',
  footerCell: ({ instance }) => [
    {
      'p-datatable-frozen-column': instance.columnProp('frozen'),
    },
  ],
  virtualScrollerSpacer: 'p-datatable-virtualscroller-spacer',
  footer: 'p-datatable-footer',
  columnResizeIndicator: 'p-datatable-column-resize-indicator',
  rowReorderIndicatorUp: 'p-datatable-row-reorder-indicator-up',
  rowReorderIndicatorDown: 'p-datatable-row-reorder-indicator-down',
}

const inlineStyles = {
  tableContainer: { overflow: 'auto' },
  thead: { position: 'sticky' },
  tfoot: { position: 'sticky' },
}

const dataTableStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'datatable',
  style,
  classes,
  inlineStyles,
})

export default dataTableStyle
