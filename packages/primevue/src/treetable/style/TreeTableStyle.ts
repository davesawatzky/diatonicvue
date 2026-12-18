/**
 *
 * TreeTable is used to display hierarchical data in tabular format.
 *
 * [Live Demo](https://www.primevue.org/treetable/)
 *
 * @module treetablestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/treetable'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TreeTableClasses {
  /**
   * Class name of the root element
   */
  root = 'p-treetable',
  /**
   * Class name of the loading element
   */
  loading = 'p-treetable-loading',
  /**
   * Class name of the mask element
   */
  mask = 'p-treetable-mask',
  /**
   * Class name of the loading icon element
   */
  loadingIcon = 'p-treetable-loading-icon',
  /**
   * Class name of the header element
   */
  header = 'p-treetable-header',
  /**
   * Class name of the paginator element
   */
  paginator = 'p-treetable-paginator-[position]',
  /**
   * Class name of the table container element
   */
  tableContainer = 'p-treetable-table-container',
  /**
   * Class name of the table element
   */
  table = 'p-treetable-table',
  /**
   * Class name of the thead element
   */
  thead = 'p-treetable-thead',
  /**
   * Class name of the column resizer element
   */
  columnResizer = 'p-treetable-column-resizer',
  /**
   * Class name of the column title element
   */
  columnTitle = 'p-treetable-column-title',
  /**
   * Class name of the sort icon element
   */
  sortIcon = 'p-treetable-sort-icon',
  /**
   * Class name of the sort badge element
   */
  pcSortBadge = 'p-treetable-sort-badge',
  /**
   * Class name of the tbody element
   */
  tbody = 'p-treetable-tbody',
  /**
   * Class name of the node toggle button element
   */
  nodeToggleButton = 'p-treetable-node-toggle-button',
  /**
   * Class name of the node toggle icon element
   */
  nodeToggleIcon = 'p-treetable-node-toggle-icon',
  /**
   * Class name of the node checkbox element
   */
  pcNodeCheckbox = 'p-treetable-node-checkbox',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-treetable-empty-message',
  /**
   * Class name of the tfoot element
   */
  tfoot = 'p-treetable-tfoot',
  /**
   * Class name of the footer element
   */
  footer = 'p-treetable-footer',
  /**
   * Class name of the column resize indicator element
   */
  columnResizeIndicator = 'p-treetable-column-resize-indicator',
}

export interface TreeTableStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TreeTableStyle.js.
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
  position: unknown
  instance: {
    rowSelectionMode: unknown
    columnProp: (...args: unknown[]) => unknown
    isColumnSorted: (...args: unknown[]) => unknown
    $parentInstance: {
      rowSelectionMode: unknown
    }
    selected: unknown
    isSelectedWithContextMenu: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-treetable p-component',
    {
      'p-treetable-hoverable': props.rowHover || instance.rowSelectionMode,
      'p-treetable-resizable': props.resizableColumns,
      'p-treetable-resizable-fit': props.resizableColumns && props.columnResizeMode === 'fit',
      'p-treetable-scrollable': props.scrollable,
      'p-treetable-flex-scrollable': props.scrollable && props.scrollHeight === 'flex',
      'p-treetable-gridlines': props.showGridlines,
      'p-treetable-sm': props.size === 'small',
      'p-treetable-lg': props.size === 'large',
    },
  ],
  loading: 'p-treetable-loading', // TODO: required?
  mask: 'p-treetable-mask p-overlay-mask',
  loadingIcon: 'p-treetable-loading-icon',
  header: 'p-treetable-header',
  paginator: ({ position }) => `p-treetable-paginator-${position}`,
  tableContainer: 'p-treetable-table-container',
  table: ({ props }) => [
    'p-treetable-table',
    {
      'p-treetable-scrollable-table': props.scrollable,
      'p-treetable-resizable-table': props.resizableColumns,
      'p-treetable-resizable-table-fit': props.resizableColumns && props.columnResizeMode === 'fit',
    },
  ],
  thead: 'p-treetable-thead',
  headerCell: ({ instance, props }) => [
    'p-treetable-header-cell',
    {
      'p-treetable-sortable-column': instance.columnProp('sortable'),
      'p-treetable-resizable-column': props.resizableColumns,
      'p-treetable-column-sorted': instance.columnProp('sortable')
        ? instance.isColumnSorted()
        : false,
      'p-treetable-frozen-column': instance.columnProp('frozen'),
    },
  ],
  columnResizer: 'p-treetable-column-resizer',
  columnHeaderContent: 'p-treetable-column-header-content',
  columnTitle: 'p-treetable-column-title',
  sortIcon: 'p-treetable-sort-icon',
  pcSortBadge: 'p-treetable-sort-badge',
  tbody: 'p-treetable-tbody',
  row: ({ props, instance }) => [
    {
      'p-treetable-selectable-row': instance.$parentInstance.rowSelectionMode,
      'p-treetable-row-selected': instance.selected,
      'p-treetable-contextmenu-row-selected': props.contextMenuSelection && instance.isSelectedWithContextMenu,
    },
  ],
  bodyCell: ({ instance }) => [
    {
      'p-treetable-frozen-column': instance.columnProp('frozen'),
    },
  ],
  bodyCellContent: ({ instance }) => [
    'p-treetable-body-cell-content',
    {
      'p-treetable-body-cell-content-expander': instance.columnProp('expander'),
    },
  ],
  nodeToggleButton: 'p-treetable-node-toggle-button',
  nodeToggleIcon: 'p-treetable-node-toggle-icon',
  pcNodeCheckbox: 'p-treetable-node-checkbox',
  emptyMessage: 'p-treetable-empty-message',
  tfoot: 'p-treetable-tfoot',
  footerCell: ({ instance }) => [
    {
      'p-treetable-frozen-column': instance.columnProp('frozen'),
    },
  ],
  footer: 'p-treetable-footer',
  columnResizeIndicator: 'p-treetable-column-resize-indicator',
}

const inlineStyles = {
  tableContainer: { overflow: 'auto' },
  thead: { position: 'sticky' },
  tfoot: { position: 'sticky' },
}

const treeTableStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'treetable',
  style,
  classes,
  inlineStyles,
})

export default treeTableStyle
