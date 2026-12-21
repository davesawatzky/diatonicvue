<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import type { PropType } from 'vue'
import type { TreeTableExpandedKeys, TreeTableFilterMeta, TreeTableRowContextMenuEvent, TreeTableSelectionKeys, TreeTableSortMeta } from './TreeTable'
import { FilterService } from '@diatonicvue/core/api'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp, HelperSet } from '@diatonicvue/core/utils'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import { cn } from 'diatonicuix/utils'
import { addStyle, clearSelection, find, getAttribute, getIndex, getOffset, getOuterWidth, isRTL, setAttribute } from 'diatonicuix/utils/dom'
import { localeComparator, resolveFieldData, sort } from 'diatonicuix/utils/object'
import TTPaginator from 'diatonicvue/paginator'
import TreeTableStyle from 'diatonicvue/treetable/style'
import { computed, onBeforeUnmount, provide, reactive, ref, watch } from 'vue'
import TTFooterCell from './FooterCell.vue'
import TTHeaderCell from './HeaderCell.vue'
import TTRow from './TreeTableRow.vue'

defineOptions({
  name: 'TreeTable',
  inheritAttrs: false,
})

// Props verbatim from BaseTreeTable.vue + BaseComponent.vue (`baseComponentProps`
// covers pt/ptOptions/unstyled/dt) — <script setup> has no props inheritance.
const props = defineProps({
  ...baseComponentProps,
  value: {
    type: null,
    default: null,
  },
  dataKey: {
    type: [String, Function],
    default: 'key',
  },
  expandedKeys: {
    type: null,
    default: null,
  },
  selectionKeys: {
    type: null,
    default: null,
  },
  selectionMode: {
    type: String,
    default: null,
  },
  metaKeySelection: {
    type: Boolean,
    default: false,
  },
  contextMenu: {
    type: Boolean,
    default: false,
  },
  contextMenuSelection: {
    type: Object,
    default: null,
  },
  rows: {
    type: Number,
    default: 0,
  },
  first: {
    type: Number,
    default: 0,
  },
  totalRecords: {
    type: Number,
    default: 0,
  },
  paginator: {
    type: Boolean,
    default: false,
  },
  paginatorPosition: {
    type: String,
    default: 'bottom',
  },
  alwaysShowPaginator: {
    type: Boolean,
    default: true,
  },
  paginatorTemplate: {
    type: String,
    default: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
  },
  pageLinkSize: {
    type: Number,
    default: 5,
  },
  rowsPerPageOptions: {
    type: Array as PropType<number[]>,
    default: null,
  },
  currentPageReportTemplate: {
    type: String,
    default: '({currentPage} of {totalPages})',
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingIcon: {
    type: String,
    default: undefined,
  },
  loadingMode: {
    type: String,
    default: 'mask',
  },
  rowHover: {
    type: Boolean,
    default: false,
  },
  autoLayout: {
    type: Boolean,
    default: false,
  },
  sortField: {
    type: [String, Function] as PropType<string | ((item: unknown) => string) | null>,
    default: null,
  },
  sortOrder: {
    type: Number,
    default: null,
  },
  defaultSortOrder: {
    type: Number,
    default: 1,
  },
  multiSortMeta: {
    type: Array as PropType<TreeTableSortMeta[]>,
    default: null,
  },
  sortMode: {
    type: String,
    default: 'single',
  },
  removableSort: {
    type: Boolean,
    default: false,
  },
  filters: {
    type: Object,
    default: null,
  },
  filterMode: {
    type: String,
    default: 'lenient',
  },
  filterLocale: {
    type: String,
    default: undefined,
  },
  resizableColumns: {
    type: Boolean,
    default: false,
  },
  columnResizeMode: {
    type: String,
    default: 'fit',
  },
  indentation: {
    type: Number,
    default: 1,
  },
  showGridlines: {
    type: Boolean,
    default: false,
  },
  scrollable: {
    type: Boolean,
    default: false,
  },
  scrollHeight: {
    type: String,
    default: null,
  },
  size: {
    type: String,
    default: null,
  },
  tableStyle: {
    type: null,
    default: null,
  },
  tableClass: {
    type: [String, Object],
    default: null,
  },
  tableProps: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'node-expand',
  'node-collapse',
  'update:expandedKeys',
  'update:selectionKeys',
  'node-select',
  'node-unselect',
  'update:first',
  'update:rows',
  'page',
  'update:sortField',
  'update:sortOrder',
  'update:multiSortMeta',
  'sort',
  'filter',
  'column-resize-end',
  'update:contextMenuSelection',
  'row-contextmenu',
])

// Mirrors the original's data() — the reactive mirror backs the `$params.state`
// / `$data` channel for PT callbacks.
const d_expandedKeys = ref<TreeTableExpandedKeys>(props.expandedKeys || {})
const d_first = ref(props.first)
const d_rows = ref(props.rows)
const d_sortField = ref<string | ((item: unknown) => string) | null>(props.sortField)
const d_sortOrder = ref<number | null>(props.sortOrder)
const d_multiSortMeta = ref(props.multiSortMeta
  ? [...props.multiSortMeta]
  : [])
const hasASelectedNode = ref(false)
// The original's data() HelperSet — reactive() so the nested Set is tracked
// (DataTable precedent). Column injects `$columns` and calls .add(this.$);
// the `columns` computed reads it back with the host facade as owner (its
// `$slots` is `instance.slots`).
const d_columns = reactive(new HelperSet({ type: 'Column' }))

const state = reactive({
  d_expandedKeys,
  d_first,
  d_rows,
  d_sortField,
  d_sortOrder,
  d_multiSortMeta,
  hasASelectedNode,
  d_columns,
})

// The original's root-level custom options (merged onto the Options instance,
// non-reactive) → closure lets (exact Options semantics; DataTable precedent).
let documentColumnResizeListener: unknown = null
let documentColumnResizeEndListener: unknown = null
let lastResizeHelperX: number | null = null
let resizeColumnElement: HTMLElement | null = null

// Fields the original never declared (implicitly `undefined` on the Options
// instance until first assignment) — declared for TS fidelity; the undefined
// initializers preserve the original semantics exactly.
let styleElement: HTMLStyleElement | null
let columnResizing: boolean | undefined
// Verbatim quirk: onColumnResizeEnd() only ever assigns null to `resizeColumn`
// (never read anywhere); the original left it undeclared.
let resizeColumn: null

// Template refs (original `this.$refs.*`) — same-named setup bindings.
const table = ref()
const resizeHelper = ref()

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: TreeTableStyle, exposed, state })

// Provide topology: BaseTreeTable provided `$pcTreeTable`/`$parentInstance`
// (merged via extends) and the original provided `$columns`. The facade stands
// in for the Options public instance for injected consumers.
provide('$pcTreeTable', base.hostInstance)
provide('$parentInstance', base.hostInstance)
provide('$columns', d_columns)

const columns = computed(() => {
  return d_columns.get(base.hostInstance) ?? []
})

const processedData = computed(() => {
  if (props.lazy) {
    return props.value
  }
  else {
    if (props.value && props.value.length) {
      let data = props.value

      if (sorted.value) {
        if (props.sortMode === 'single')
          data = sortSingle(data)
        else if (props.sortMode === 'multiple')
          data = sortMultiple(data)
      }

      if (hasFilters()) {
        data = filter(data)
      }

      return data
    }
    else {
      return null
    }
  }
})

const dataToRender = computed(() => {
  const data = processedData.value

  if (props.paginator) {
    const first = props.lazy ? 0 : d_first.value

    return data.slice(first, first + d_rows.value)
  }
  else {
    return data
  }
})

const empty = computed(() => {
  const data = processedData.value

  return !data || data.length === 0
})

const sorted = computed(() => {
  return d_sortField.value || (d_multiSortMeta.value && d_multiSortMeta.value.length > 0)
})

const hasFooter = computed(() => {
  let hasFooter = false

  for (const col of columns.value) {
    if (columnProp(col, 'footer') || (col.children && col.children.footer)) {
      hasFooter = true
      break
    }
  }

  return hasFooter
})

const paginatorTop = computed(() => {
  return props.paginator && props.paginatorPosition !== 'bottom'
})

const paginatorBottom = computed(() => {
  return props.paginator && props.paginatorPosition !== 'top'
})

const singleSelectionMode = computed(() => {
  return props.selectionMode && props.selectionMode === 'single'
})

const multipleSelectionMode = computed(() => {
  return props.selectionMode && props.selectionMode === 'multiple'
})

const rowSelectionMode = computed(() => {
  return singleSelectionMode.value || multipleSelectionMode.value
})

const totalRecordsLength = computed(() => {
  if (props.lazy) {
    return props.totalRecords
  }
  else {
    const data = processedData.value

    return data ? data.length : 0
  }
})

const dataP = computed(() => {
  return cn({
    'scrollable': props.scrollable,
    'flex-scrollable': props.scrollable && props.scrollHeight === 'flex',
    [props.size]: props.size,
    'loading': props.loading,
    'empty': empty.value,
  })
})

function columnProp(col: unknown, prop: string) {
  return getVNodeProp(col, prop)
}

function ptHeaderCellOptions(column: unknown) {
  return {
    context: {
      frozen: columnProp(column, 'frozen'),
    },
  }
}

function onNodeToggle(node: TreeNode) {
  const key = nodeKey(node)

  if (d_expandedKeys.value[key]) {
    delete d_expandedKeys.value[key]
    emit('node-collapse', node)
  }
  else {
    d_expandedKeys.value[key] = true
    emit('node-expand', node)
  }

  d_expandedKeys.value = { ...d_expandedKeys.value }
  emit('update:expandedKeys', d_expandedKeys.value)
}

function onNodeClick(event: { originalEvent: MouseEvent, nodeTouched: boolean | undefined, node: TreeNode }) {
  if (rowSelectionMode.value && event.node.selectable !== false) {
    const metaSelection = event.nodeTouched ? false : props.metaKeySelection
    const _selectionKeys = metaSelection
      ? handleSelectionWithMetaKey(event)
      : handleSelectionWithoutMetaKey(event)

    emit('update:selectionKeys', _selectionKeys)
  }
}

function nodeKey(node: TreeNode) {
  return resolveFieldData(node, props.dataKey)
}

function handleSelectionWithMetaKey(event: { originalEvent: MouseEvent, node: TreeNode }) {
  const originalEvent = event.originalEvent
  const node = event.node
  // Original local const was named `nodeKey` (shadowing the method, harmless
  // in Options API via `this.nodeKey`) — renamed here: a same-named setup
  // binding would TDZ-ReferenceError in the initializer (DataTable precedent).
  const nodeKeyValue = nodeKey(node)
  const metaKey = originalEvent.metaKey || originalEvent.ctrlKey
  const selected = isNodeSelected(node)
  let _selectionKeys

  if (selected && metaKey) {
    if (isSingleSelectionMode()) {
      _selectionKeys = {}
    }
    else {
      _selectionKeys = { ...props.selectionKeys }
      delete _selectionKeys[nodeKeyValue]
    }

    emit('node-unselect', node)
  }
  else {
    if (isSingleSelectionMode()) {
      _selectionKeys = {}
    }
    else if (isMultipleSelectionMode()) {
      _selectionKeys = !metaKey
        ? {}
        : props.selectionKeys
          ? { ...props.selectionKeys }
          : {}
    }

    _selectionKeys[nodeKeyValue] = true
    emit('node-select', node)
  }

  return _selectionKeys
}

function handleSelectionWithoutMetaKey(event: { originalEvent: MouseEvent, node: TreeNode }) {
  const node = event.node
  // Renamed local — see handleSelectionWithMetaKey (TDZ; DataTable precedent).
  const nodeKeyValue = nodeKey(node)
  const selected = isNodeSelected(node)
  let _selectionKeys: TreeTableSelectionKeys

  if (isSingleSelectionMode()) {
    if (selected) {
      _selectionKeys = {}
      emit('node-unselect', node)
    }
    else {
      _selectionKeys = {}
      _selectionKeys[nodeKeyValue] = true
      emit('node-select', node)
    }
  }
  else {
    if (selected) {
      _selectionKeys = { ...props.selectionKeys }
      delete _selectionKeys[nodeKeyValue]

      emit('node-unselect', node)
    }
    else {
      _selectionKeys = props.selectionKeys
        ? { ...props.selectionKeys }
        : {}
      _selectionKeys[nodeKeyValue] = true

      emit('node-select', node)
    }
  }

  return _selectionKeys
}

function onCheckboxChange(event: { node: TreeNode, check: boolean, selectionKeys: Record<string, { checked: boolean, partialChecked: boolean }> }) {
  emit('update:selectionKeys', event.selectionKeys)

  if (event.check)
    emit('node-select', event.node)
  else emit('node-unselect', event.node)
}

function onRowRightClick(event: TreeTableRowContextMenuEvent) {
  if (props.contextMenu) {
    clearSelection()
    ;(event.originalEvent.target as HTMLElement).focus()
  }

  emit('update:contextMenuSelection', event.node)
  emit('row-contextmenu', event)
}

function isSingleSelectionMode() {
  return props.selectionMode === 'single'
}

function isMultipleSelectionMode() {
  return props.selectionMode === 'multiple'
}

function onPage(event: { page: number, first: number, rows: number, pageCount?: number }) {
  d_first.value = event.first
  d_rows.value = event.rows

  const pageEvent = createLazyLoadEvent(event)

  pageEvent.pageCount = event.pageCount
  pageEvent.page = event.page

  // Verbatim quirk: a plain `{}` assign (no spread) — onNodeToggle spreads.
  d_expandedKeys.value = {}
  emit('update:expandedKeys', d_expandedKeys.value)
  emit('update:first', d_first.value)
  emit('update:rows', d_rows.value)
  emit('page', pageEvent)
}

function resetPage() {
  d_first.value = 0
  emit('update:first', d_first.value)
}

function getFilterColumnHeaderClass(column: unknown) {
  return [
    base.cx('headerCell', { column }),
    columnProp(column, 'filterHeaderClass'),
  ]
}

function onColumnHeaderClick(e: { originalEvent: MouseEvent | KeyboardEvent, column: unknown }) {
  const event = e.originalEvent
  const column = e.column

  if (columnProp(column, 'sortable')) {
    const targetNode = event.target as Element
    const columnField = columnProp(column, 'sortField') || columnProp(column, 'field')

    if (
      getAttribute(targetNode, 'data-p-sortable-column') === true
      || getAttribute(targetNode, 'data-pc-section') === 'columntitle'
      || getAttribute(targetNode, 'data-pc-section') === 'columnheadercontent'
      || getAttribute(targetNode, 'data-pc-section') === 'sorticon'
      || getAttribute(targetNode.parentElement!, 'data-pc-section') === 'sorticon'
      || getAttribute(targetNode.parentElement!.parentElement!, 'data-pc-section') === 'sorticon'
      || targetNode.closest('[data-p-sortable-column="true"]')
    ) {
      clearSelection()

      if (props.sortMode === 'single') {
        if (d_sortField.value === columnField) {
          if (props.removableSort && d_sortOrder.value! * -1 === props.defaultSortOrder) {
            d_sortOrder.value = null
            d_sortField.value = null
          }
          else {
            d_sortOrder.value = d_sortOrder.value! * -1
          }
        }
        else {
          d_sortOrder.value = props.defaultSortOrder
          d_sortField.value = columnField
        }

        emit('update:sortField', d_sortField.value)
        emit('update:sortOrder', d_sortOrder.value)
        resetPage()
      }
      else if (props.sortMode === 'multiple') {
        const metaKey = event.metaKey || event.ctrlKey

        if (!metaKey) {
          d_multiSortMeta.value = d_multiSortMeta.value.filter(meta => meta.field === columnField)
        }

        addMultiSortField(columnField)
        emit('update:multiSortMeta', d_multiSortMeta.value)
      }

      emit('sort', createLazyLoadEvent(event))
    }
  }
}

function addMultiSortField(field: string) {
  const index = d_multiSortMeta.value.findIndex(meta => meta.field === field)

  if (index >= 0) {
    if (props.removableSort && d_multiSortMeta.value[index].order! * -1 === props.defaultSortOrder)
      d_multiSortMeta.value.splice(index, 1)
    else d_multiSortMeta.value[index] = { field, order: d_multiSortMeta.value[index].order! * -1 } as TreeTableSortMeta
  }
  else {
    d_multiSortMeta.value.push({ field, order: props.defaultSortOrder } as TreeTableSortMeta)
  }

  d_multiSortMeta.value = [...d_multiSortMeta.value]
}

function sortSingle(nodes: TreeNode[]) {
  return sortNodesSingle(nodes)
}

function sortNodesSingle(nodes: TreeNode[]): TreeNode[] {
  const comparer = localeComparator()

  return [...nodes]
    .sort((node1, node2) => {
      const value1 = resolveFieldData(node1.data, d_sortField.value)
      const value2 = resolveFieldData(node2.data, d_sortField.value)

      return sort(value1, value2, d_sortOrder.value!, comparer)
    })
    .map(node => (node.children && node.children.length
      ? {
          ...node,
          children: sortNodesSingle(node.children),
        }
      : node))
}

function sortMultiple(nodes: TreeNode[]) {
  return sortNodesMultiple(nodes)
}

function sortNodesMultiple(nodes: TreeNode[]): TreeNode[] {
  return [...nodes]
    .sort((node1, node2) => {
      return multisortField(node1, node2, 0)
    })
    .map(node => (node.children && node.children.length
      ? {
          ...node,
          children: sortNodesMultiple(node.children),
        }
      : node))
}

function multisortField(node1: TreeNode, node2: TreeNode, index: number): number {
  const value1 = resolveFieldData(node1.data, d_multiSortMeta.value[index].field)
  const value2 = resolveFieldData(node2.data, d_multiSortMeta.value[index].field)
  const comparer = localeComparator()

  if (value1 === value2) {
    return d_multiSortMeta.value.length - 1 > index
      ? multisortField(node1, node2, index + 1)
      : 0
  }

  return sort(value1, value2, d_multiSortMeta.value[index].order!, comparer)
}

interface TreeTableFilterParams {
  filterField: string
  filterValue: unknown
  filterConstraint: (value: unknown, filter: string, filterLocale?: string) => boolean
  strict: boolean
}

// NB verbatim quirk: `filter()` reads the bare global `event` (window.event)
// for the filter event's `originalEvent` — never a parameter of this function.
function filter(value: TreeNode[]) {
  const filteredNodes: TreeNode[] = []
  const strict = props.filterMode === 'strict'

  for (const node of value) {
    let copyNode = { ...node }
    let localMatch = true
    let globalMatch = false

    for (let j = 0; j < columns.value.length; j++) {
      const col = columns.value[j]
      const filterField = columnProp(col, 'filterField') || columnProp(col, 'field')

      // local
      if (Object.hasOwn(props.filters, filterField)) {
        const filterMatchMode = columnProp(col, 'filterMatchMode') || 'startsWith'
        const filterValue = props.filters[filterField]
        const filterConstraint = FilterService.filters[filterMatchMode]
        const paramsWithoutNode = {
          filterField,
          filterValue,
          filterConstraint,
          strict,
        }

        if (
          (strict && !(findFilteredNodes(copyNode, paramsWithoutNode) || isFilterMatched(copyNode, paramsWithoutNode)))
          || (!strict && !(isFilterMatched(copyNode, paramsWithoutNode) || findFilteredNodes(copyNode, paramsWithoutNode)))
        ) {
          localMatch = false
        }

        if (!localMatch) {
          break
        }
      }

      // global
      if (hasGlobalFilter() && !globalMatch) {
        const copyNodeForGlobal = { ...copyNode }
        const filterValue = props.filters.global
        const filterConstraint = FilterService.filters.contains
        const globalFilterParamsWithoutNode = {
          filterField,
          filterValue,
          filterConstraint,
          strict,
        }

        if (
          (strict && (findFilteredNodes(copyNodeForGlobal, globalFilterParamsWithoutNode) || isFilterMatched(copyNodeForGlobal, globalFilterParamsWithoutNode)))
          || (!strict && (isFilterMatched(copyNodeForGlobal, globalFilterParamsWithoutNode) || findFilteredNodes(copyNodeForGlobal, globalFilterParamsWithoutNode)))
        ) {
          globalMatch = true
          copyNode = copyNodeForGlobal
        }
      }
    }

    let matches = localMatch

    if (hasGlobalFilter()) {
      matches = localMatch && globalMatch
    }

    if (matches) {
      filteredNodes.push(copyNode)
    }
  }

  const filterEvent = createLazyLoadEvent(event)

  filterEvent.filteredValue = filteredNodes
  emit('filter', filterEvent)

  return filteredNodes
}

function findFilteredNodes(node: TreeNode, paramsWithoutNode: TreeTableFilterParams): boolean | undefined {
  if (node) {
    let matched = false

    if (node.children) {
      const childNodes = [...node.children]

      node.children = []

      for (const childNode of childNodes) {
        const copyChildNode = { ...childNode }

        if (isFilterMatched(copyChildNode, paramsWithoutNode)) {
          matched = true
          node.children.push(copyChildNode)
        }
      }
    }

    if (matched) {
      return true
    }
  }
}

function isFilterMatched(node: TreeNode, { filterField, filterValue, filterConstraint, strict }: TreeTableFilterParams): boolean {
  let matched = false
  const dataFieldValue = resolveFieldData(node.data, filterField)

  if (filterConstraint(dataFieldValue, filterValue as string, props.filterLocale)) {
    matched = true
  }

  if (!matched || (strict && !isNodeLeaf(node))) {
    matched = findFilteredNodes(node, {
      filterField,
      filterValue,
      filterConstraint,
      strict,
    }) || matched
  }

  return matched
}

function isNodeSelected(node: TreeNode) {
  return props.selectionMode && props.selectionKeys
    ? props.selectionKeys[nodeKey(node)] === true
    : false
}

function isNodeLeaf(node: TreeNode) {
  return node.leaf === false
    ? false
    : !(node.children && node.children.length)
}

interface TreeTableLazyLoadEventShape {
  originalEvent: unknown
  first: number
  rows: number
  sortField: string | ((item: unknown) => string) | null
  sortOrder: number | null
  multiSortMeta: TreeTableSortMeta[]
  filters: TreeTableFilterMeta
  filterMatchModes?: Record<string, unknown>
  filteredValue?: TreeNode[]
  pageCount?: number
  page?: number
}

function createLazyLoadEvent(event?: unknown): TreeTableLazyLoadEventShape {
  let filterMatchModes: Record<string, unknown> | undefined

  if (hasFilters()) {
    filterMatchModes = {}
    columns.value.forEach((col) => {
      if (columnProp(col, 'field')) {
        filterMatchModes![col.props.field] = columnProp(col, 'filterMatchMode')
      }
    })
  }

  return {
    originalEvent: event,
    first: d_first.value,
    rows: d_rows.value,
    sortField: d_sortField.value,
    sortOrder: d_sortOrder.value,
    multiSortMeta: d_multiSortMeta.value,
    filters: props.filters,
    filterMatchModes,
  }
}

function onColumnResizeStart(event: MouseEvent) {
  const containerLeft = getOffset(base.hostInstance.$el).left as number

  resizeColumnElement = (event.target as HTMLElement).parentElement
  columnResizing = true
  lastResizeHelperX = event.pageX - containerLeft + base.hostInstance.$el.scrollLeft

  bindColumnResizeEvents()
}

function onColumnResize(event: MouseEvent) {
  const containerLeft = getOffset(base.hostInstance.$el).left as number

  base.hostInstance.$el.setAttribute('data-p-unselectable-text', 'true')
  !base.isUnstyled.value && addStyle(base.hostInstance.$el, { 'user-select': 'none' })
  resizeHelper.value.style.height = `${base.hostInstance.$el.offsetHeight}px`
  resizeHelper.value.style.top = `${0}px`
  resizeHelper.value.style.left = `${event.pageX - containerLeft + base.hostInstance.$el.scrollLeft}px`

  resizeHelper.value.style.display = 'block'
}

function onColumnResizeEnd() {
  const delta = isRTL(base.hostInstance.$el)
    ? lastResizeHelperX! - resizeHelper.value.offsetLeft
    : resizeHelper.value.offsetLeft - lastResizeHelperX!
  const columnWidth = resizeColumnElement!.offsetWidth
  const newColumnWidth = columnWidth + delta
  const minWidth = resizeColumnElement!.style.minWidth || 15

  if (columnWidth + delta > parseInt(minWidth as string, 10)) {
    if (props.columnResizeMode === 'fit') {
      const nextColumn = resizeColumnElement!.nextElementSibling as HTMLElement
      const nextColumnWidth = nextColumn.offsetWidth - delta

      if (newColumnWidth > 15 && nextColumnWidth > 15) {
        resizeTableCells(newColumnWidth, nextColumnWidth)
      }
    }
    else if (props.columnResizeMode === 'expand') {
      const tableWidth = `${table.value.offsetWidth + delta}px`

      const updateTableWidth = (el: HTMLElement | null) => {
        !!el && (el.style.width = el.style.minWidth = tableWidth)
      }

      // Reasoning: resize table cells before updating the table width so that it can use existing computed cell widths and adjust only the one column.
      resizeTableCells(newColumnWidth)
      updateTableWidth(table.value)
    }

    emit('column-resize-end', {
      element: resizeColumnElement,
      delta,
    })
  }

  resizeHelper.value.style.display = 'none'
  resizeColumn = null
  base.hostInstance.$el.removeAttribute('data-p-unselectable-text')
  !base.isUnstyled.value && (base.hostInstance.$el.style['user-select'] = '')

  unbindColumnResizeEvents()
}

function resizeTableCells(newColumnWidth: number, nextColumnWidth?: number) {
  const colIndex = getIndex(resizeColumnElement!)
  const widths: number[] = []
  const headers = find(table.value, 'thead[data-pc-section="thead"] > tr > th')

  headers.forEach(header => widths.push(getOuterWidth(header)))

  destroyStyleElement()
  createStyleElement()

  let innerHTML = ''
  const selector = `[data-pc-name="treetable"][${base.$attrSelector}] > [data-pc-section="tablecontainer"] > table[data-pc-section="table"]`

  widths.forEach((width, index) => {
    const colWidth = index === colIndex
      ? newColumnWidth
      : nextColumnWidth && index === colIndex + 1
        ? nextColumnWidth
        : width
    const style = `width: ${colWidth}px !important; max-width: ${colWidth}px !important`

    innerHTML += `
                ${selector} > thead[data-pc-section="thead"] > tr > th:nth-child(${index + 1}),
                ${selector} > tbody[data-pc-section="tbody"] > tr > td:nth-child(${index + 1}),
                ${selector} > tfoot[data-pc-section="tfoot"] > tr > td:nth-child(${index + 1}) {
                    ${style}
                }
            `
  })

  styleElement!.innerHTML = innerHTML
}

function bindColumnResizeEvents() {
  // NB verbatim quirk: `addEventListener` returns undefined — the "listener"
  // fields never hold a removable reference (unbind matches the original).
  if (!documentColumnResizeListener) {
    documentColumnResizeListener = document.addEventListener('mousemove', (event: MouseEvent) => {
      if (columnResizing) {
        onColumnResize(event)
      }
    })
  }

  if (!documentColumnResizeEndListener) {
    documentColumnResizeEndListener = document.addEventListener('mouseup', () => {
      if (columnResizing) {
        columnResizing = false
        onColumnResizeEnd()
      }
    })
  }
}

function unbindColumnResizeEvents() {
  // NB verbatim quirk: `removeEventListener('document', ...)` — the event name
  // never matches the 'mousemove'/'mouseup' bindings above.
  if (documentColumnResizeListener) {
    document.removeEventListener('document', documentColumnResizeListener as EventListener)
    documentColumnResizeListener = null
  }

  if (documentColumnResizeEndListener) {
    document.removeEventListener('document', documentColumnResizeEndListener as EventListener)
    documentColumnResizeEndListener = null
  }
}

// NB verbatim quirk: wrong-arg keyboard path — `onColumnHeaderClick(e)` reads
// `e.originalEvent`/`e.column`, but this passes the raw KeyboardEvent. Never
// wired up in the template; kept for facade fidelity. (`_col` underscore-
// prefixed: the dropped 2nd call arg orphaned it; lint-sanctioned pattern.)
function onColumnKeyDown(event: KeyboardEvent, _col: unknown) {
  if ((event.code === 'Enter' || event.code === 'NumpadEnter') && (event.currentTarget as Element).nodeName === 'TH' && getAttribute(event.currentTarget as Element, 'data-p-sortable-column')) {
    onColumnHeaderClick(event as unknown as { originalEvent: MouseEvent | KeyboardEvent, column: unknown })
  }
}

function hasColumnFilter() {
  if (columns.value) {
    for (const col of columns.value) {
      if (col.children && col.children.filter) {
        return true
      }
    }
  }

  return false
}

function hasFilters() {
  return props.filters && Object.keys(props.filters).length > 0 && props.filters.constructor === Object
}

function hasGlobalFilter() {
  return props.filters && Object.hasOwn(props.filters, 'global')
}

function getItemLabel(node: TreeNode) {
  return node.data.name
}

function createStyleElement() {
  styleElement = document.createElement('style')
  styleElement.type = 'text/css'
  setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
  document.head.appendChild(styleElement)
}

function destroyStyleElement() {
  if (styleElement) {
    document.head.removeChild(styleElement)
    styleElement = null
  }
}

function setTabindex(node: TreeNode, index: number | string) {
  if (isNodeSelected(node)) {
    hasASelectedNode.value = true

    return 0
  }

  if (props.selectionMode) {
    if (!isNodeSelected(node) && index === 0 && !hasASelectedNode.value)
      return 0
  }
  else if (!props.selectionMode && index === 0) {
    return 0
  }

  return -1
}

// Watchers — registered after every ref they touch. The multiSortMeta watcher
// assigns WITHOUT a spread (verbatim original quirk — data() spreads, the
// watcher does not).
watch(() => props.expandedKeys, (newValue) => {
  d_expandedKeys.value = newValue
})

watch(() => props.first, (newValue) => {
  d_first.value = newValue
})

watch(() => props.rows, (newValue) => {
  d_rows.value = newValue
})

watch(() => props.sortField, (newValue) => {
  d_sortField.value = newValue
})

watch(() => props.sortOrder, (newValue) => {
  d_sortOrder.value = newValue
})

watch(() => props.multiSortMeta, (newValue) => {
  d_multiSortMeta.value = newValue
})

onBeforeUnmount(() => {
  destroyStyleElement()
  d_columns.clear()
})

// The full original public surface (data + computed + methods) on the facade
// channel — Options API leaked its whole instance through `$pcTreeTable`,
// template refs and PT callbacks; the exposed surface is the deliberate subset.
Object.assign(exposed, {
  d_expandedKeys,
  d_first,
  d_rows,
  d_sortField,
  d_sortOrder,
  d_multiSortMeta,
  hasASelectedNode,
  d_columns,
  columns,
  processedData,
  dataToRender,
  empty,
  sorted,
  hasFooter,
  paginatorTop,
  paginatorBottom,
  singleSelectionMode,
  multipleSelectionMode,
  rowSelectionMode,
  totalRecordsLength,
  dataP,
  columnProp,
  ptHeaderCellOptions,
  onNodeToggle,
  onNodeClick,
  nodeKey,
  handleSelectionWithMetaKey,
  handleSelectionWithoutMetaKey,
  onCheckboxChange,
  onRowRightClick,
  isSingleSelectionMode,
  isMultipleSelectionMode,
  onPage,
  resetPage,
  getFilterColumnHeaderClass,
  onColumnHeaderClick,
  addMultiSortField,
  sortSingle,
  sortNodesSingle,
  sortMultiple,
  sortNodesMultiple,
  multisortField,
  filter,
  findFilteredNodes,
  isFilterMatched,
  isNodeSelected,
  isNodeLeaf,
  createLazyLoadEvent,
  onColumnResizeStart,
  onColumnResize,
  onColumnResizeEnd,
  resizeTableCells,
  bindColumnResizeEvents,
  unbindColumnResizeEvents,
  onColumnKeyDown,
  hasColumnFilter,
  hasFilters,
  hasGlobalFilter,
  getItemLabel,
  createStyleElement,
  destroyStyleElement,
  setTabindex,
})
</script>

<template>
  <div :class="base.cx('root')" data-scrollselectors=".p-treetable-scrollable-body" :data-p="dataP" v-bind="base.ptmi('root')">
    <slot />
    <transition name="p-overlay-mask">
      <div v-if="loading && loadingMode === 'mask'" :class="base.cx('loading')" v-bind="base.ptm('loading')">
        <div :class="base.cx('mask')" v-bind="base.ptm('mask')">
          <slot name="loadingicon" :class="base.cx('loadingIcon')">
            <component :is="loadingIcon ? 'span' : SpinnerIcon" spin :class="[base.cx('loadingIcon'), loadingIcon]" v-bind="base.ptm('loadingIcon')" />
          </slot>
        </div>
      </div>
    </transition>
    <div v-if="$slots.header" :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" />
    </div>
    <TTPaginator
      v-if="paginatorTop"
      :rows="d_rows"
      :first="d_first"
      :total-records="totalRecordsLength"
      :page-link-size="pageLinkSize"
      :template="paginatorTemplate"
      :rows-per-page-options="rowsPerPageOptions"
      :current-page-report-template="currentPageReportTemplate"
      :class="base.cx('pcPaginator', { position: 'top' })"
      :always-show="alwaysShowPaginator"
      :unstyled="unstyled"
      :pt="base.ptm('pcPaginator')"
      @page="onPage($event)"
    >
      <template v-if="$slots.paginatorcontainer" #container="slotProps">
        <slot
          name="paginatorcontainer"
          :first="slotProps.first"
          :last="slotProps.last"
          :rows="slotProps.rows"
          :page="slotProps.page"
          :pageCount="slotProps.pageCount"
          :totalRecords="slotProps.totalRecords"
          :firstPageCallback="slotProps.firstPageCallback"
          :lastPageCallback="slotProps.lastPageCallback"
          :prevPageCallback="slotProps.prevPageCallback"
          :nextPageCallback="slotProps.nextPageCallback"
          :rowChangeCallback="slotProps.rowChangeCallback"
          :pageLinks="slotProps.pageLinks"
          :changePageCallback="slotProps.changePageCallback"
        />
      </template>
      <template v-if="$slots.paginatorstart" #start>
        <slot name="paginatorstart" />
      </template>
      <template v-if="$slots.paginatorend" #end>
        <slot name="paginatorend" />
      </template>
      <template v-if="$slots.paginatorfirstpagelinkicon" #firstpagelinkicon="slotProps">
        <slot name="paginatorfirstpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorprevpagelinkicon" #prevpagelinkicon="slotProps">
        <slot name="paginatorprevpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatornextpagelinkicon" #nextpagelinkicon="slotProps">
        <slot name="paginatornextpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorlastpagelinkicon" #lastpagelinkicon="slotProps">
        <slot name="paginatorlastpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorjumptopagedropdownicon" #jumptopagedropdownicon="slotProps">
        <slot name="paginatorjumptopagedropdownicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorrowsperpagedropdownicon" #rowsperpagedropdownicon="slotProps">
        <slot name="paginatorrowsperpagedropdownicon" :class="slotProps.class" />
      </template>
    </TTPaginator>
    <div :class="base.cx('tableContainer')" :style="[base.sx('tableContainer'), { maxHeight: scrollHeight }]" v-bind="base.ptm('tableContainer')">
      <table ref="table" role="treegrid" :class="[base.cx('table'), tableClass]" :style="tableStyle" v-bind="{ ...tableProps, ...base.ptm('table') }">
        <thead :class="base.cx('thead')" :style="base.sx('thead')" role="rowgroup" v-bind="base.ptm('thead')">
          <tr role="row" v-bind="base.ptm('headerRow')">
            <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
              <TTHeaderCell
                v-if="!columnProp(col, 'hidden')"
                :column="col"
                :resizable-columns="resizableColumns"
                :sort-field="d_sortField"
                :sort-order="d_sortOrder"
                :multi-sort-meta="d_multiSortMeta"
                :sort-mode="sortMode"
                :index="i"
                :unstyled="unstyled"
                :pt="pt"
                @column-click="onColumnHeaderClick($event)"
                @column-resizestart="onColumnResizeStart($event)"
              />
            </template>
          </tr>
          <tr v-if="hasColumnFilter()" v-bind="base.ptm('headerRow')">
            <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
              <th v-if="!columnProp(col, 'hidden')" :class="getFilterColumnHeaderClass(col)" :style="[columnProp(col, 'style'), columnProp(col, 'filterHeaderStyle')]" v-bind="base.ptm('headerCell', ptHeaderCellOptions(col))">
                <component :is="col.children.filter" v-if="col.children && col.children.filter" :column="col" :index="i" />
              </th>
            </template>
          </tr>
        </thead>
        <tbody :class="base.cx('tbody')" role="rowgroup" v-bind="base.ptm('tbody')">
          <template v-if="!empty">
            <TTRow
              v-for="(node, index) of dataToRender"
              :key="nodeKey(node)"
              :data-key="dataKey"
              :columns="columns"
              :node="node"
              :level="0"
              :expanded-keys="d_expandedKeys"
              :indentation="indentation"
              :selection-mode="selectionMode"
              :selection-keys="selectionKeys"
              :aria-set-size="dataToRender.length"
              :aria-pos-inset="Number(index) + 1"
              :tabindex="setTabindex(node, index)"
              :loading-mode="loadingMode"
              :context-menu="contextMenu"
              :context-menu-selection="contextMenuSelection"
              :templates="$slots"
              :unstyled="unstyled"
              :pt="pt"
              @node-toggle="onNodeToggle"
              @node-click="onNodeClick"
              @checkbox-change="onCheckboxChange"
              @row-rightclick="onRowRightClick($event)"
            />
          </template>
          <tr v-else :class="base.cx('emptyMessage')" v-bind="base.ptm('emptyMessage')">
            <td :colspan="columns.length" v-bind="base.ptm('emptyMessageCell')">
              <slot name="empty" />
            </td>
          </tr>
        </tbody>
        <tfoot v-if="hasFooter" :class="base.cx('tfoot')" :style="base.sx('tfoot')" role="rowgroup" v-bind="base.ptm('tfoot')">
          <tr role="row" v-bind="base.ptm('footerRow')">
            <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
              <TTFooterCell v-if="!columnProp(col, 'hidden')" :column="col" :index="i" :unstyled="unstyled" :pt="pt" />
            </template>
          </tr>
        </tfoot>
      </table>
    </div>
    <TTPaginator
      v-if="paginatorBottom"
      :rows="d_rows"
      :first="d_first"
      :total-records="totalRecordsLength"
      :page-link-size="pageLinkSize"
      :template="paginatorTemplate"
      :rows-per-page-options="rowsPerPageOptions"
      :current-page-report-template="currentPageReportTemplate"
      :class="base.cx('pcPaginator', { position: 'bottom' })"
      :always-show="alwaysShowPaginator"
      :unstyled="unstyled"
      :pt="base.ptm('pcPaginator')"
      @page="onPage($event)"
    >
      <template v-if="$slots.paginatorcontainer" #container="slotProps">
        <slot
          name="paginatorcontainer"
          :first="slotProps.first"
          :last="slotProps.last"
          :rows="slotProps.rows"
          :page="slotProps.page"
          :pageCount="slotProps.pageCount"
          :pageLinks="slotProps.pageLinks"
          :totalRecords="slotProps.totalRecords"
          :firstPageCallback="slotProps.firstPageCallback"
          :lastPageCallback="slotProps.lastPageCallback"
          :prevPageCallback="slotProps.prevPageCallback"
          :nextPageCallback="slotProps.nextPageCallback"
          :rowChangeCallback="slotProps.rowChangeCallback"
          :changePageCallback="slotProps.changePageCallback"
        />
      </template>
      <template v-if="$slots.paginatorstart" #start>
        <slot name="paginatorstart" />
      </template>
      <template v-if="$slots.paginatorend" #end>
        <slot name="paginatorend" />
      </template>
      <template v-if="$slots.paginatorfirstpagelinkicon" #firstpagelinkicon="slotProps">
        <slot name="paginatorfirstpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorprevpagelinkicon" #prevpagelinkicon="slotProps">
        <slot name="paginatorprevpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatornextpagelinkicon" #nextpagelinkicon="slotProps">
        <slot name="paginatornextpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorlastpagelinkicon" #lastpagelinkicon="slotProps">
        <slot name="paginatorlastpagelinkicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorjumptopagedropdownicon" #jumptopagedropdownicon="slotProps">
        <slot name="paginatorjumptopagedropdownicon" :class="slotProps.class" />
      </template>
      <template v-if="$slots.paginatorrowsperpagedropdownicon" #rowsperpagedropdownicon="slotProps">
        <slot name="paginatorrowsperpagedropdownicon" :class="slotProps.class" />
      </template>
    </TTPaginator>
    <div v-if="$slots.footer" :class="base.cx('footer')" v-bind="base.ptm('footer')">
      <slot name="footer" />
    </div>
    <div ref="resizeHelper" :class="base.cx('columnResizeIndicator')" style="display: none" v-bind="base.ptm('columnResizeIndicator')" />
  </div>
</template>
