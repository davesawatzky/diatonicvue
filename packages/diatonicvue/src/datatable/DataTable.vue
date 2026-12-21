<script setup lang="ts">
import type { PropType } from 'vue'
import type { DataTableCellEditCancelEvent, DataTableCellEditCompleteEvent, DataTableCellEditInitEvent, DataTableExpandedRows, DataTableExportCSVOptions, DataTableFilterMeta, DataTableFilterMetaData, DataTableOperatorFilterMetaData, DataTableRowEditCancelEvent, DataTableRowEditInitEvent, DataTableRowEditSaveEvent, DataTableSortMeta } from './DataTable'
import { FilterMatchMode, FilterOperator, FilterService } from '@diatonicvue/core/api'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp, HelperSet } from '@diatonicvue/core/utils'
import ArrowDownIcon from '@diatonicvue/icons/arrowdown'
import ArrowUpIcon from '@diatonicvue/icons/arrowup'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import { cn } from 'diatonicuix/utils'
import {
  addClass,
  addStyle,
  clearSelection,
  exportCSV as exportCSVUtil,
  find,
  findSingle,
  focus,
  getAttribute,
  getHiddenElementOuterHeight,
  getHiddenElementOuterWidth,
  getIndex,
  getOffset,
  getOuterHeight,
  getOuterWidth,
  isClickable,
  isRTL,
  removeClass,
  setAttribute,
} from 'diatonicuix/utils/dom'
import { equals as equalsUtil, findIndexInList, isEmpty, isNotEmpty, localeComparator, reorderArray, resolveFieldData, sort } from 'diatonicuix/utils/object'
import DataTableStyle from 'diatonicvue/datatable/style'
import DTPaginator from 'diatonicvue/paginator'
import DTVirtualScroller from 'diatonicvue/virtualscroller'
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, watch } from 'vue'
import DTTableBody from './TableBody.vue'
import DTTableFooter from './TableFooter.vue'
import DTTableHeader from './TableHeader.vue'

defineOptions({
  name: 'DataTable',
  inheritAttrs: false,
})

// Props verbatim from BaseDataTable.vue + BaseComponent.vue (`baseComponentProps`
// covers pt/ptOptions/unstyled/dt) — <script setup> has no props inheritance.
const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Array,
    default: null,
  },
  dataKey: {
    type: [String, Function],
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
    type: [Object, String],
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
  nullSortOrder: {
    type: Number,
    default: 1,
  },
  multiSortMeta: {
    type: Array as PropType<DataTableSortMeta[]>,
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
  filterDisplay: {
    type: String,
    default: null,
  },
  globalFilterFields: {
    type: Array,
    default: null,
  },
  filterLocale: {
    type: String,
    default: undefined,
  },
  selection: {
    type: [Array, Object],
    default: null,
  },
  selectionMode: {
    type: String,
    default: null,
  },
  compareSelectionBy: {
    type: String,
    default: 'deepEquals',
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
  selectAll: {
    type: Boolean,
    default: null,
  },
  rowHover: {
    type: Boolean,
    default: false,
  },
  csvSeparator: {
    type: String,
    default: ',',
  },
  exportFilename: {
    type: String,
    default: 'download',
  },
  exportFunction: {
    type: Function,
    default: null,
  },
  resizableColumns: {
    type: Boolean,
    default: false,
  },
  columnResizeMode: {
    type: String,
    default: 'fit',
  },
  reorderableColumns: {
    type: Boolean,
    default: false,
  },
  expandedRows: {
    type: [Array, Object],
    default: null,
  },
  expandedRowIcon: {
    type: String,
    default: undefined,
  },
  collapsedRowIcon: {
    type: String,
    default: undefined,
  },
  rowGroupMode: {
    type: String,
    default: null,
  },
  groupRowsBy: {
    type: [Array, String, Function],
    default: null,
  },
  expandableRowGroups: {
    type: Boolean,
    default: false,
  },
  expandedRowGroups: {
    type: Array,
    default: null,
  },
  stateStorage: {
    type: String,
    default: 'session',
  },
  stateKey: {
    type: String,
    default: null,
  },
  editMode: {
    type: String,
    default: null,
  },
  editingRows: {
    type: Array,
    default: null,
  },
  rowClass: {
    type: Function,
    default: null,
  },
  rowStyle: {
    type: Function,
    default: null,
  },
  scrollable: {
    type: Boolean,
    default: false,
  },
  virtualScrollerOptions: {
    type: Object,
    default: null,
  },
  scrollHeight: {
    type: String,
    default: null,
  },
  frozenValue: {
    type: Array,
    default: null,
  },
  breakpoint: {
    type: String,
    default: '960px',
  },
  showHeaders: {
    type: Boolean,
    default: true,
  },
  showGridlines: {
    type: Boolean,
    default: false,
  },
  stripedRows: {
    type: Boolean,
    default: false,
  },
  highlightOnSelect: {
    type: Boolean,
    default: false,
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
  filterInputProps: {
    type: null,
    default: null,
  },
  filterButtonProps: {
    type: Object,
    default() {
      return {
        filter: { severity: 'secondary', text: true, rounded: true },
        inline: {
          clear: { severity: 'secondary', text: true, rounded: true },
        },
        popover: {
          addRule: { severity: 'info', text: true, size: 'small' },
          removeRule: { severity: 'danger', text: true, size: 'small' },
          apply: { size: 'small' },
          clear: { outlined: true, size: 'small' },
        },
      }
    },
  },
  editButtonProps: {
    type: Object,
    default() {
      return {
        init: { severity: 'secondary', text: true, rounded: true },
        save: { severity: 'secondary', text: true, rounded: true },
        cancel: { severity: 'secondary', text: true, rounded: true },
      }
    },
  },
})

const emit = defineEmits([
  'value-change',
  'update:first',
  'update:rows',
  'page',
  'update:sortField',
  'update:sortOrder',
  'update:multiSortMeta',
  'sort',
  'filter',
  'row-click',
  'row-dblclick',
  'update:selection',
  'row-select',
  'row-unselect',
  'update:contextMenuSelection',
  'row-contextmenu',
  'row-unselect-all',
  'row-select-all',
  'select-all-change',
  'column-resize-end',
  'column-reorder',
  'row-reorder',
  'update:expandedRows',
  'row-collapse',
  'row-expand',
  'update:expandedRowGroups',
  'rowgroup-collapse',
  'rowgroup-expand',
  'update:filters',
  'state-restore',
  'state-save',
  'cell-edit-init',
  'cell-edit-complete',
  'cell-edit-cancel',
  'update:editingRows',
  'row-edit-init',
  'row-edit-save',
  'row-edit-cancel',
  'update:totalRecords',
])

// Mirrors the original's data() — the reactive mirror backs the `$params.state`
// / `$data` channel for PT callbacks (TabView/Paginator precedent).
const d_first = ref(props.first)
const d_rows = ref(props.rows)
const d_sortField = ref<string | ((item: unknown) => string) | null>(props.sortField)
const d_sortOrder = ref<number | null>(props.sortOrder)
const d_nullSortOrder = ref(props.nullSortOrder)
const d_multiSortMeta = ref(props.multiSortMeta
  ? [...props.multiSortMeta]
  : [])
const d_groupRowsSortMeta = ref<DataTableSortMeta | null>(null)
const d_selectionKeys = ref<Record<string, number> | null>(null)
const d_columnOrder = ref<string[] | null>(null)
const d_editingRowKeys = ref<Record<string, number> | null>(null)
const d_editingMeta = ref<Record<string, { data: unknown, fields: unknown[] }>>({})
// cloneFilters is a hoisted function declaration — callable here at init
// (same position as the original's data() calling this.cloneFilters()).
const d_filters = ref(cloneFilters(props.filters))
// The original's data() HelperSets — reactive() so the nested Set is tracked
// (TableHeader/TableFooter precedent). Column/ColumnGroup inject these and
// call .add(this.$)/.delete(this.$); the `columns`/`columnGroups` computeds
// read them back with the host facade as owner (its `$slots` is `instance.slots`).
const d_columns = reactive(new HelperSet({ type: 'Column' }))
const d_columnGroups = reactive(new HelperSet({ type: 'ColumnGroup' }))

const state = reactive({
  d_first,
  d_rows,
  d_sortField,
  d_sortOrder,
  d_nullSortOrder,
  d_multiSortMeta,
  d_groupRowsSortMeta,
  d_selectionKeys,
  d_columnOrder,
  d_editingRowKeys,
  d_editingMeta,
  d_filters,
  d_columns,
  d_columnGroups,
})

// The original's root-level custom options (merged onto the Options instance,
// non-reactive) → closure lets (exact Options semantics; Paginator precedent).
let rowTouched = false
let anchorRowIndex: number | null = null
let rangeRowIndex: number | null = null
let documentColumnResizeListener: ((event: Event) => void) | null = null
let documentColumnResizeEndListener: (() => void) | null = null
let lastResizeHelperX: number | null = null
let resizeColumnElement: HTMLElement | null = null
let columnResizing = false
let colReorderIconWidth: number | null = null
let colReorderIconHeight: number | null = null
let draggedColumn: unknown = null
let draggedColumnElement: HTMLElement | null = null
let draggedRowIndex: number | null = null
let droppedRowIndex: number | null = null
let rowDragging: boolean | null = null
let columnWidthsState: string | null = null
let tableWidthState: string | null = null
const columnWidthsRestored = false

// Template refs (original `this.$refs.*`) — same-named setup bindings.
const virtualScroller = ref()
const table = ref()
const frozenBodyRef = ref()
const bodyRef = ref()
const resizeHelper = ref()
const reorderIndicatorUp = ref()
const reorderIndicatorDown = ref()

// Fields the original never declared (implicitly `undefined` on the Options
// instance until first assignment) — declared for TS fidelity; the undefined
// initializers preserve the original semantics exactly.
let dropPosition: number | null
let styleElement: HTMLStyleElement | null
// saveState() compares the serialized state against `_lastSavedState` — the
// undefined initializer keeps the first-save comparison semantics.
let _lastSavedState: string | undefined
// Verbatim quirk: onColumnResizeEnd() only ever assigns null to `resizeColumn`
// (never read anywhere); the original left it undeclared.
let resizeColumn: null

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: DataTableStyle, exposed, state })

// Provide topology: BaseDataTable provided `$pcDataTable`/`$parentInstance`
// (merged via extends) and the original provided `$columns`/`$columnGroups`.
// The facade stands in for the Options public instance for injected consumers.
provide('$pcDataTable', base.hostInstance)
provide('$parentInstance', base.hostInstance)
provide('$columns', d_columns)
provide('$columnGroups', d_columnGroups)

const columns = computed(() => {
  const cols = d_columns.get(base.hostInstance) ?? []

  if (cols && props.reorderableColumns && d_columnOrder.value) {
    const orderedColumns: unknown[] = []

    for (const columnKey of d_columnOrder.value) {
      const column = findColumnByKey(cols, columnKey)

      if (column && !columnProp(column, 'hidden')) {
        orderedColumns.push(column)
      }
    }

    return [
      ...orderedColumns,
      ...cols.filter(item => !orderedColumns.includes(item)),
    ]
  }

  return cols
})

const columnGroups = computed(() => {
  return d_columnGroups.get(base.hostInstance)
})

const headerColumnGroup = computed(() => {
  return columnGroups.value?.find(group => columnProp(group, 'type') === 'header')
})

const footerColumnGroup = computed(() => {
  return columnGroups.value?.find(group => columnProp(group, 'type') === 'footer')
})

const hasFilters = computed(() => {
  return props.filters && Object.keys(props.filters).length > 0 && props.filters.constructor === Object
})

const processedData = computed(() => {
  let data = props.value || []

  if (!props.lazy && !props.virtualScrollerOptions?.lazy) {
    if (data && data.length) {
      if (hasFilters.value) {
        data = filter(data)!
      }

      if (sorted.value) {
        if (props.sortMode === 'single')
          data = sortSingle(data)
        else if (props.sortMode === 'multiple')
          data = sortMultiple(data)
      }
    }
  }

  return data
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

const empty = computed(() => {
  const data = processedData.value

  return !data || data.length === 0
})

const paginatorTop = computed(() => {
  return props.paginator && props.paginatorPosition !== 'bottom'
})

const paginatorBottom = computed(() => {
  return props.paginator && props.paginatorPosition !== 'top'
})

const sorted = computed(() => {
  return d_sortField.value || (d_multiSortMeta.value && d_multiSortMeta.value.length > 0)
})

const allRowsSelected = computed(() => {
  if (props.selectAll !== null) {
    return props.selectAll
  }
  else {
    const val = props.frozenValue
      ? [
          ...props.frozenValue,
          ...processedData.value,
        ]
      : processedData.value

    return isNotEmpty(val) && props.selection && Array.isArray(props.selection) && val.every(v => props.selection.some((s: unknown) => equals(s, v)))
  }
})

const groupRowSortField = computed(() => {
  return props.sortMode === 'single'
    ? props.sortField
    : d_groupRowsSortMeta.value ? d_groupRowsSortMeta.value.field : null
})

const headerFilterButtonProps = computed(() => {
  return {
    filter: { severity: 'secondary', text: true, rounded: true },
    ...props.filterButtonProps,
    inline: {
      clear: { severity: 'secondary', text: true, rounded: true },
      ...props.filterButtonProps.inline,
    },
    popover: {
      addRule: { severity: 'info', text: true, size: 'small' },
      removeRule: { severity: 'danger', text: true, size: 'small' },
      apply: { size: 'small' },
      clear: { outlined: true, size: 'small' },
      ...props.filterButtonProps.popover,
    },
  }
})

const rowEditButtonProps = computed(() => {
  return {
    ...{
      init: { severity: 'secondary', text: true, rounded: true },
      save: { severity: 'secondary', text: true, rounded: true },
      cancel: { severity: 'secondary', text: true, rounded: true },
    },
    ...props.editButtonProps,
  }
})

const virtualScrollerDisabled = computed(() => {
  return isEmpty(props.virtualScrollerOptions) || !props.scrollable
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

function onPage(event: { page: number, first: number, rows: number, pageCount?: number }) {
  clearEditingMetaData()

  d_first.value = event.first
  d_rows.value = event.rows

  const pageEvent = createLazyLoadEvent(event)

  pageEvent.pageCount = event.pageCount
  pageEvent.page = event.page

  emit('update:first', d_first.value)
  emit('update:rows', d_rows.value)
  emit('page', pageEvent)
  nextTick(() => {
    emit('value-change', processedData.value)
  })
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
      || (targetNode.closest('[data-p-sortable-column="true"]') && !targetNode.closest('[data-pc-section="columnfilterbutton"]') && !isClickable(event.target as Element))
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
      nextTick(() => {
        emit('value-change', processedData.value)
      })
    }
  }
}

function sortSingle(value: unknown[]) {
  clearEditingMetaData()

  if (props.groupRowsBy && props.groupRowsBy === props.sortField) {
    d_multiSortMeta.value = [
      { field: props.sortField, order: props.sortOrder || props.defaultSortOrder },
      { field: d_sortField.value, order: d_sortOrder.value },
    ] as DataTableSortMeta[]

    return sortMultiple(value)
  }

  const data = [...value]
  const resolvedFieldData = new Map()

  for (const item of data) {
    resolvedFieldData.set(item, resolveFieldData(item, d_sortField.value))
  }

  const comparer = localeComparator()

  data.sort((data1, data2) => {
    const value1 = resolvedFieldData.get(data1)
    const value2 = resolvedFieldData.get(data2)

    return sort(value1, value2, d_sortOrder.value!, comparer, d_nullSortOrder.value)
  })

  return data
}

function sortMultiple(value: unknown[]) {
  clearEditingMetaData()

  if (props.groupRowsBy && (d_groupRowsSortMeta.value || (d_multiSortMeta.value.length && props.groupRowsBy === d_multiSortMeta.value[0].field))) {
    const firstSortMeta = d_multiSortMeta.value[0]

    !d_groupRowsSortMeta.value && (d_groupRowsSortMeta.value = firstSortMeta)

    if (firstSortMeta.field !== d_groupRowsSortMeta.value.field) {
      d_multiSortMeta.value = [d_groupRowsSortMeta.value, ...d_multiSortMeta.value]
    }
  }

  const data = [...value]

  data.sort((data1, data2) => {
    return multisortField(data1, data2, 0)
  })

  return data
}

function multisortField(data1: unknown, data2: unknown, index: number): number {
  const value1 = resolveFieldData(data1, d_multiSortMeta.value[index].field)
  const value2 = resolveFieldData(data2, d_multiSortMeta.value[index].field)
  const comparer = localeComparator()

  if (value1 === value2) {
    return d_multiSortMeta.value.length - 1 > index
      ? multisortField(data1, data2, index + 1)
      : 0
  }

  return sort(value1, value2, d_multiSortMeta.value[index].order!, comparer, d_nullSortOrder.value)
}

function addMultiSortField(field: string | ((item: unknown) => string)) {
  const index = d_multiSortMeta.value.findIndex(meta => meta.field === field)

  if (index >= 0) {
    if (props.removableSort && d_multiSortMeta.value[index].order! * -1 === props.defaultSortOrder)
      d_multiSortMeta.value.splice(index, 1)
    else d_multiSortMeta.value[index] = { field, order: d_multiSortMeta.value[index].order! * -1 } as DataTableSortMeta
  }
  else {
    d_multiSortMeta.value.push({ field, order: props.defaultSortOrder } as DataTableSortMeta)
  }

  d_multiSortMeta.value = [...d_multiSortMeta.value]
}

function getActiveFilters(filters: DataTableFilterMeta) {
  const removeEmptyFilters = ([key, value]: [string, DataTableFilterMeta[string]]): [string, DataTableFilterMeta[string]] | undefined => {
    if ((value as DataTableOperatorFilterMetaData).constraints) {
      const filteredConstraints = (value as DataTableOperatorFilterMetaData).constraints.filter((constraint: DataTableFilterMetaData) => constraint.value !== null)

      if (filteredConstraints.length > 0) {
        return [
          key,
          { ...(value as DataTableOperatorFilterMetaData), constraints: filteredConstraints },
        ]
      }
    }
    else if ((value as DataTableFilterMetaData).value !== null) {
      return [key, value]
    }

    return undefined
  }

  const filterValidEntries = (entry: [string, DataTableFilterMeta[string]] | undefined): entry is [string, DataTableFilterMeta[string]] => entry !== undefined
  const entries = Object.entries(filters).map(removeEmptyFilters).filter(filterValidEntries)

  return Object.fromEntries(entries)
}

function filter(data: unknown[]) {
  if (!data) {
    return
  }

  clearEditingMetaData()

  const activeFilters = getActiveFilters(props.filters as DataTableFilterMeta)
  let globalFilterFieldsArray

  if (activeFilters.global) {
    globalFilterFieldsArray = props.globalFilterFields || columns.value.map(col => columnProp(col, 'filterField') || columnProp(col, 'field'))
  }

  let filteredValue = []

  for (let i = 0; i < data.length; i++) {
    let localMatch = true
    let globalMatch = false
    let localFiltered = false

    for (const prop in activeFilters) {
      if (Object.hasOwn(activeFilters, prop) && prop !== 'global') {
        localFiltered = true
        const filterField = prop
        const filterMeta = activeFilters[filterField] as DataTableFilterMetaData | DataTableOperatorFilterMetaData

        if ((filterMeta as DataTableOperatorFilterMetaData).operator) {
          for (const filterConstraint of (filterMeta as DataTableOperatorFilterMetaData).constraints) {
            localMatch = executeLocalFilter(filterField, data[i], filterConstraint)

            if (((filterMeta as DataTableOperatorFilterMetaData).operator === FilterOperator.OR && localMatch) || ((filterMeta as DataTableOperatorFilterMetaData).operator === FilterOperator.AND && !localMatch)) {
              break
            }
          }
        }
        else {
          localMatch = executeLocalFilter(filterField, data[i], filterMeta)
        }

        if (!localMatch) {
          break
        }
      }
    }

    if (localMatch && activeFilters.global && !globalMatch && globalFilterFieldsArray) {
      for (let j = 0; j < globalFilterFieldsArray.length; j++) {
        const globalFilterField = globalFilterFieldsArray[j]

        globalMatch = FilterService.filters[(activeFilters.global as DataTableFilterMetaData).matchMode || FilterMatchMode.CONTAINS](resolveFieldData(data[i], globalFilterField), (activeFilters.global as DataTableFilterMetaData).value as string, props.filterLocale)

        if (globalMatch) {
          break
        }
      }
    }

    let matches

    if (activeFilters.global) {
      matches = localFiltered
        ? localFiltered && localMatch && globalMatch
        : globalMatch
    }
    else {
      matches = localFiltered && localMatch
    }

    if (matches) {
      filteredValue.push(data[i])
    }
  }

  if (filteredValue.length === props.value.length || Object.keys(activeFilters).length == 0) {
    filteredValue = data
  }

  const filterEvent = createLazyLoadEvent()

  filterEvent.filteredValue = filteredValue
  emit('filter', filterEvent)
  emit('value-change', filteredValue)

  return filteredValue
}

function executeLocalFilter(field: string, rowData: unknown, filterMeta: DataTableFilterMetaData | DataTableOperatorFilterMetaData) {
  const filterValue = (filterMeta as DataTableFilterMetaData).value
  const filterMatchMode = (filterMeta as DataTableFilterMetaData).matchMode || FilterMatchMode.STARTS_WITH
  const dataFieldValue = resolveFieldData(rowData, field)
  const filterConstraint = FilterService.filters[filterMatchMode]

  return filterConstraint(dataFieldValue, filterValue as string, props.filterLocale)
}

function onRowClick(e: { originalEvent: MouseEvent | KeyboardEvent, data: unknown, index: number }) {
  const event = e.originalEvent
  const body = bodyRef.value?.$el
  const focusedItem = findSingle(body, 'tr[data-p-selectable-row="true"][tabindex="0"]') as HTMLElement | null

  if (isClickable(event.target as HTMLElement)) {
    return
  }

  emit('row-click', e)

  if (props.selectionMode) {
    const rowData = e.data
    const rowIndex = d_first.value + e.index

    if (isMultipleSelectionMode() && event.shiftKey && anchorRowIndex != null) {
      clearSelection()
      rangeRowIndex = rowIndex
      selectRange(event)
    }
    else {
      const selected = isSelected(rowData)
      const metaSelection = rowTouched ? false : props.metaKeySelection

      anchorRowIndex = rowIndex
      rangeRowIndex = rowIndex

      if (metaSelection) {
        const metaKey = event.metaKey || event.ctrlKey

        if (selected && metaKey) {
          if (isSingleSelectionMode()) {
            emit('update:selection', null)
          }
          else {
            const selectionIndex = findIndexInSelection(rowData)
            const _selection = props.selection.filter((val: unknown, i: number) => i != selectionIndex)

            emit('update:selection', _selection)
          }

          emit('row-unselect', {
            originalEvent: event,
            data: rowData,
            index: rowIndex,
            type: 'row',
          })
        }
        else {
          if (isSingleSelectionMode()) {
            emit('update:selection', rowData)
          }
          else if (isMultipleSelectionMode()) {
            let _selection = metaKey
              ? (props.selection as unknown[]) || []
              : []

            _selection = [..._selection, rowData]
            emit('update:selection', _selection)
          }

          emit('row-select', {
            originalEvent: event,
            data: rowData,
            index: rowIndex,
            type: 'row',
          })
        }
      }
      else {
        if (props.selectionMode === 'single') {
          if (selected) {
            emit('update:selection', null)
            emit('row-unselect', {
              originalEvent: event,
              data: rowData,
              index: rowIndex,
              type: 'row',
            })
          }
          else {
            emit('update:selection', rowData)
            emit('row-select', {
              originalEvent: event,
              data: rowData,
              index: rowIndex,
              type: 'row',
            })
          }
        }
        else if (props.selectionMode === 'multiple') {
          if (selected) {
            const selectionIndex = findIndexInSelection(rowData)
            const _selection = props.selection.filter((val: unknown, i: number) => i != selectionIndex)

            emit('update:selection', _selection)
            emit('row-unselect', {
              originalEvent: event,
              data: rowData,
              index: rowIndex,
              type: 'row',
            })
          }
          else {
            const _selection = props.selection
              ? [...(props.selection as unknown[]), rowData]
              : [rowData]

            emit('update:selection', _selection)
            emit('row-select', {
              originalEvent: event,
              data: rowData,
              index: rowIndex,
              type: 'row',
            })
          }
        }
      }
    }
  }

  rowTouched = false

  if (focusedItem) {
    if ((event.target as HTMLElement)?.getAttribute('data-pc-section') === 'rowtoggleicon')
      return

    const targetRow = (event.currentTarget as HTMLElement)?.closest('tr[data-p-selectable-row="true"]')

    focusedItem.tabIndex = -1
    if (targetRow)
      (targetRow as HTMLElement).tabIndex = '0' as unknown as number
  }
}

function onRowDblClick(e: { originalEvent: MouseEvent | KeyboardEvent, data: unknown, index: number }) {
  const event = e.originalEvent

  if (isClickable(event.target as HTMLElement)) {
    return
  }

  emit('row-dblclick', e)
}

function onRowRightClick(event: { originalEvent: MouseEvent, data: unknown, index: number }) {
  if (props.contextMenu) {
    clearSelection()
    ;(event.originalEvent.target as HTMLElement).focus()
  }

  emit('update:contextMenuSelection', event.data)
  emit('row-contextmenu', event)
}

function onRowTouchEnd() {
  rowTouched = true
}

function onRowKeyDown(e: { originalEvent: KeyboardEvent, data: unknown, index: number }, slotProps: { rows?: unknown[] }) {
  const event = e.originalEvent
  const rowData = e.data
  const rowIndex = e.index
  const metaKey = event.metaKey || event.ctrlKey

  if (props.selectionMode) {
    const row = event.target as Element

    switch (event.code) {
      case 'ArrowDown':
        onArrowDownKey(event, row, rowIndex, slotProps)
        break

      case 'ArrowUp':
        onArrowUpKey(event, row, rowIndex, slotProps)
        break

      case 'Home':
        onHomeKey(event, row, rowIndex, slotProps)
        break

      case 'End':
        onEndKey(event, row, rowIndex, slotProps)
        break

      case 'Enter':
      case 'NumpadEnter':
        onEnterKey(event, rowData, rowIndex)
        break

      case 'Space':
        onSpaceKey(event, rowData, rowIndex, slotProps)
        break

      case 'Tab':
        onTabKey(event, rowIndex)
        break

      default: {
        if (event.code === 'KeyA' && metaKey && isMultipleSelectionMode()) {
          const data = dataToRender(slotProps.rows)

          emit('update:selection', data)
        }

        const isCopyShortcut = event.code === 'KeyC' && metaKey

        if (!isCopyShortcut)
          event.preventDefault()

        break
      }
    }
  }
}

function onArrowDownKey(event: KeyboardEvent, row: Element, rowIndex: number, slotProps: { rows?: unknown[] }) {
  const nextRow = findNextSelectableRow(row)

  nextRow && focusRowChange(row, nextRow)

  if (event.shiftKey) {
    const data = dataToRender(slotProps.rows)
    const nextRowIndex = rowIndex + 1 >= data.length
      ? data.length - 1
      : rowIndex + 1

    onRowClick({ originalEvent: event, data: data[nextRowIndex], index: nextRowIndex })
  }

  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent, row: Element, rowIndex: number, slotProps: { rows?: unknown[] }) {
  const prevRow = findPrevSelectableRow(row)

  prevRow && focusRowChange(row, prevRow)

  if (event.shiftKey) {
    const data = dataToRender(slotProps.rows)
    const prevRowIndex = rowIndex - 1 <= 0
      ? 0
      : rowIndex - 1

    onRowClick({ originalEvent: event, data: data[prevRowIndex], index: prevRowIndex })
  }

  event.preventDefault()
}

function onHomeKey(event: KeyboardEvent, row: Element, rowIndex: number, slotProps: { rows?: unknown[] }) {
  const firstRow = findFirstSelectableRow()

  firstRow && focusRowChange(row, firstRow)

  if (event.ctrlKey && event.shiftKey) {
    const data = dataToRender(slotProps.rows)

    emit('update:selection', data.slice(0, rowIndex + 1))
  }

  event.preventDefault()
}

function onEndKey(event: KeyboardEvent, row: Element, rowIndex: number, slotProps: { rows?: unknown[] }) {
  const lastRow = findLastSelectableRow()

  lastRow && focusRowChange(row, lastRow)

  if (event.ctrlKey && event.shiftKey) {
    const data = dataToRender(slotProps.rows)

    emit('update:selection', data.slice(rowIndex, data.length))
  }

  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent, rowData: unknown, rowIndex: number) {
  onRowClick({ originalEvent: event, data: rowData, index: rowIndex })
  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent, rowData: unknown, rowIndex: number, slotProps: { rows?: unknown[] }) {
  onEnterKey(event, rowData, rowIndex)

  if (event.shiftKey && props.selection !== null) {
    const data = dataToRender(slotProps.rows)
    let index

    if (props.selection.length > 0) {
      const firstSelectedRowIndex = findIndexInList((props.selection as unknown[])[0], data)
      const lastSelectedRowIndex = findIndexInList((props.selection as unknown[])[props.selection.length - 1], data)

      index = rowIndex <= firstSelectedRowIndex
        ? lastSelectedRowIndex
        : firstSelectedRowIndex
    }
    else {
      index = findIndexInList(props.selection, data)
    }

    const _selection = index !== rowIndex
      ? data.slice(Math.min(index, rowIndex), Math.max(index, rowIndex) + 1)
      : rowData

    emit('update:selection', _selection)
  }
}

function onTabKey(event: KeyboardEvent, rowIndex: number) {
  const body = bodyRef.value?.$el
  const rows = find(body, 'tr[data-p-selectable-row="true"]') as HTMLElement[]

  if (event.code === 'Tab' && rows && rows.length > 0) {
    const firstSelectedRow = findSingle(body, 'tr[data-p-selected="true"]') as HTMLElement
    const focusedItem = findSingle(body, 'tr[data-p-selectable-row="true"][tabindex="0"]') as HTMLElement

    if (firstSelectedRow) {
      firstSelectedRow.tabIndex = 0
      focusedItem && focusedItem !== firstSelectedRow && (focusedItem.tabIndex = -1)
    }
    else {
      rows[0].tabIndex = 0
      focusedItem !== rows[0] && rows[rowIndex] && (rows[rowIndex].tabIndex = -1)
    }
  }
}

function findNextSelectableRow(row: Element) {
  const nextRow = row.nextElementSibling

  if (nextRow) {
    if (getAttribute(nextRow, 'data-p-selectable-row') === true)
      return nextRow
    else return findNextSelectableRow(nextRow)
  }
  else {
    return null
  }
}

function findPrevSelectableRow(row: Element) {
  const prevRow = row.previousElementSibling

  if (prevRow) {
    if (getAttribute(prevRow, 'data-p-selectable-row') === true)
      return prevRow
    else return findPrevSelectableRow(prevRow)
  }
  else {
    return null
  }
}

function findFirstSelectableRow() {
  const firstRow = findSingle(table.value, 'tr[data-p-selectable-row="true"]')

  return firstRow
}

function findLastSelectableRow() {
  const rows = find(table.value, 'tr[data-p-selectable-row="true"]')

  return rows
    ? rows[rows.length - 1]
    : null
}

function focusRowChange(firstFocusableRow: Element, currentFocusedRow: Element) {
  ;(firstFocusableRow as HTMLElement).tabIndex = '-1' as unknown as number
  ;(currentFocusedRow as HTMLElement).tabIndex = '0' as unknown as number
  focus(currentFocusedRow as HTMLElement)
}

function toggleRowWithRadio(event: { originalEvent: Event, index: number, data: unknown }) {
  const rowData = event.data

  if (isSelected(rowData)) {
    emit('update:selection', null)
    emit('row-unselect', {
      originalEvent: event.originalEvent,
      data: rowData,
      index: event.index,
      type: 'radiobutton',
    })
  }
  else {
    emit('update:selection', rowData)
    emit('row-select', {
      originalEvent: event.originalEvent,
      data: rowData,
      index: event.index,
      type: 'radiobutton',
    })
  }
}

function toggleRowWithCheckbox(event: { originalEvent: Event, index: number, data: unknown }) {
  const rowData = event.data

  if (isSelected(rowData)) {
    const selectionIndex = findIndexInSelection(rowData)
    const _selection = props.selection.filter((val: unknown, i: number) => i != selectionIndex)

    emit('update:selection', _selection)
    emit('row-unselect', {
      originalEvent: event.originalEvent,
      data: rowData,
      index: event.index,
      type: 'checkbox',
    })
  }
  else {
    let _selection = props.selection
      ? [...(props.selection as unknown[])]
      : []

    _selection = [..._selection, rowData]
    emit('update:selection', _selection)
    emit('row-select', {
      originalEvent: event.originalEvent,
      data: rowData,
      index: event.index,
      type: 'checkbox',
    })
  }
}

function toggleRowsWithCheckbox(event: { originalEvent: Event, checked: boolean }) {
  if (props.selectAll !== null) {
    emit('select-all-change', event)
  }
  else {
    const { originalEvent, checked } = event
    let _selection: unknown[] = []

    if (checked) {
      _selection = props.frozenValue
        ? [
            ...props.frozenValue,
            ...processedData.value,
          ]
        : processedData.value
      emit('row-select-all', { originalEvent, data: _selection })
    }
    else {
      emit('row-unselect-all', { originalEvent })
    }

    emit('update:selection', _selection)
  }
}

function isSingleSelectionMode() {
  return props.selectionMode === 'single'
}

function isMultipleSelectionMode() {
  return props.selectionMode === 'multiple'
}

function isSelected(rowData: unknown) {
  if (rowData && props.selection) {
    if (props.dataKey) {
      return d_selectionKeys.value
        ? d_selectionKeys.value[resolveFieldData(rowData, props.dataKey)] !== undefined
        : false
    }
    else {
      if (props.selection instanceof Array)
        return findIndexInSelection(rowData) > -1
      else return equals(rowData, props.selection)
    }
  }

  return false
}

function findIndexInSelection(rowData: unknown) {
  return findIndex(rowData, props.selection as unknown[])
}

function findIndex(rowData: unknown, collection: unknown[]) {
  let index = -1

  if (collection && collection.length) {
    for (let i = 0; i < collection.length; i++) {
      if (equals(rowData, collection[i])) {
        index = i
        break
      }
    }
  }

  return index
}

function updateSelectionKeys(selection: unknown) {
  d_selectionKeys.value = {}

  if (Array.isArray(selection)) {
    for (const data of selection) {
      d_selectionKeys.value[String(resolveFieldData(data, props.dataKey))] = 1
    }
  }
  else {
    d_selectionKeys.value[String(resolveFieldData(selection, props.dataKey))] = 1
  }
}

function updateEditingRowKeys(editingRows: unknown[]) {
  if (editingRows && editingRows.length) {
    d_editingRowKeys.value = {}

    for (const data of editingRows) {
      d_editingRowKeys.value[String(resolveFieldData(data, props.dataKey))] = 1
    }
  }
  else {
    d_editingRowKeys.value = null
  }
}

function equals(data1: unknown, data2: unknown) {
  return props.compareSelectionBy === 'equals'
    ? data1 === data2
    : equalsUtil(data1, data2, props.dataKey as string)
}

function selectRange(event: Event) {
  let rangeStart: number | null, rangeEnd: number | null

  if (rangeRowIndex! > anchorRowIndex!) {
    rangeStart = anchorRowIndex
    rangeEnd = rangeRowIndex
  }
  else if (rangeRowIndex! < anchorRowIndex!) {
    rangeStart = rangeRowIndex
    rangeEnd = anchorRowIndex
  }
  else {
    rangeStart = rangeRowIndex
    rangeEnd = rangeRowIndex
  }

  if (props.lazy && props.paginator) {
    rangeStart = rangeStart! - d_first.value
    rangeEnd = rangeEnd! - d_first.value
  }

  const value = processedData.value
  const _selection = []

  for (let i = rangeStart!; i <= rangeEnd!; i++) {
    const rangeRowData = value[i]

    _selection.push(rangeRowData)
    emit('row-select', { originalEvent: event, data: rangeRowData, type: 'row' })
  }

  emit('update:selection', _selection)
}

function generateCSV(options?: DataTableExportCSVOptions, data?: unknown[]) {
  let csv = '\ufeff'

  if (!data) {
    data = processedData.value

    if (options && options.selectionOnly) {
      data = (props.selection as unknown[]) || []
    }
    else if (props.frozenValue) {
      data = data
        ? [
            ...props.frozenValue,
            ...data,
          ]
        : props.frozenValue
    }
  }

  // headers
  let headerInitiated = false

  for (let i = 0; i < columns.value.length; i++) {
    const column = columns.value[i]

    if (columnProp(column, 'exportable') !== false && columnProp(column, 'field')) {
      if (headerInitiated)
        csv += props.csvSeparator
      else headerInitiated = true

      csv += `"${columnProp(column, 'exportHeader') || columnProp(column, 'header') || columnProp(column, 'field')}"`
    }
  }

  // body
  if (data) {
    data.forEach((record: unknown) => {
      csv += '\n'
      let rowInitiated = false

      for (let i = 0; i < columns.value.length; i++) {
        const column = columns.value[i]

        if (columnProp(column, 'exportable') !== false && columnProp(column, 'field')) {
          if (rowInitiated)
            csv += props.csvSeparator
          else rowInitiated = true

          let cellData = resolveFieldData(record, columnProp(column, 'field'))

          if (cellData != null) {
            if (props.exportFunction) {
              cellData = props.exportFunction({
                data: cellData,
                field: columnProp(column, 'field'),
              })
            }
            else {
              cellData = String(cellData).replace(/"/g, '""')
            }
          }
          else {
            cellData = ''
          }

          csv += `"${cellData}"`
        }
      }
    })
  }

  // footers
  let footerInitiated = false

  for (let i = 0; i < columns.value.length; i++) {
    const column = columns.value[i]

    if (i === 0)
      csv += '\n'

    if (columnProp(column, 'exportable') !== false && columnProp(column, 'exportFooter')) {
      if (footerInitiated)
        csv += props.csvSeparator
      else footerInitiated = true

      csv += `"${columnProp(column, 'exportFooter') || columnProp(column, 'footer') || columnProp(column, 'field')}"`
    }
  }

  return csv
}

function exportCSV(options?: DataTableExportCSVOptions, data?: unknown[]) {
  const csv = generateCSV(options, data)
  exportCSVUtil(csv, props.exportFilename)
}

function resetPage() {
  d_first.value = 0
  emit('update:first', d_first.value)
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

      if (!virtualScrollerDisabled.value) {
        const body = bodyRef.value?.$el
        const frozenBody = frozenBodyRef.value?.$el

        updateTableWidth(body)
        updateTableWidth(frozenBody)
      }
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

  if (isStateful()) {
    saveState()
  }
}

function resizeTableCells(newColumnWidth: number, nextColumnWidth?: number) {
  const colIndex = getIndex(resizeColumnElement!)
  const widths: number[] = []
  const headers = find(table.value, 'thead[data-pc-section="thead"] > tr > th')

  headers.forEach(header => widths.push(getOuterWidth(header)))

  destroyStyleElement()
  createStyleElement()

  let innerHTML = ''
  const selector = `[data-pc-name="datatable"][${base.$attrSelector}] > [data-pc-section="tablecontainer"] ${virtualScrollerDisabled.value ? '' : '> [data-pc-name="virtualscroller"]'} > table[data-pc-section="table"]`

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
  if (!documentColumnResizeListener) {
    documentColumnResizeListener = (event: Event) => {
      if (columnResizing) {
        onColumnResize(event as MouseEvent)
      }
    }

    document.addEventListener('mousemove', documentColumnResizeListener)
  }

  if (!documentColumnResizeEndListener) {
    documentColumnResizeEndListener = () => {
      if (columnResizing) {
        columnResizing = false
        onColumnResizeEnd()
      }
    }

    document.addEventListener('mouseup', documentColumnResizeEndListener)
  }
}

function unbindColumnResizeEvents() {
  if (documentColumnResizeListener) {
    document.removeEventListener('document', documentColumnResizeListener)
    documentColumnResizeListener = null
  }

  if (documentColumnResizeEndListener) {
    document.removeEventListener('document', documentColumnResizeEndListener)
    documentColumnResizeEndListener = null
  }
}

function onColumnHeaderMouseDown(e: { originalEvent: MouseEvent, column: unknown }) {
  const event = e.originalEvent
  const column = e.column

  if (props.reorderableColumns && columnProp(column, 'reorderableColumn') !== false) {
    const target = event.target as Element

    if (target.nodeName === 'INPUT' || target.nodeName === 'TEXTAREA' || getAttribute(target, '[data-pc-section="columnresizer"]'))
      (event.currentTarget as HTMLElement).draggable = false
    else (event.currentTarget as HTMLElement).draggable = true
  }
}

function onColumnHeaderDragStart(e: { originalEvent: DragEvent, column: unknown }) {
  const { originalEvent: event, column } = e

  if (columnResizing) {
    event.preventDefault()

    return
  }

  colReorderIconWidth = getHiddenElementOuterWidth(reorderIndicatorUp.value)
  colReorderIconHeight = getHiddenElementOuterHeight(reorderIndicatorUp.value)

  draggedColumn = column
  draggedColumnElement = findParentHeader(event.target as Element)
  event.dataTransfer!.setData('text', 'b') // Firefox requires this to make dragging possible
}

function onColumnHeaderDragOver(e: { originalEvent: DragEvent, column: unknown }) {
  const { originalEvent: event, column } = e
  const dropHeader = findParentHeader(event.target as Element)

  if (props.reorderableColumns && draggedColumnElement && dropHeader && !columnProp(column, 'frozen')) {
    event.preventDefault()
    const containerOffset = getOffset(base.hostInstance.$el)
    const dropHeaderOffset = getOffset(dropHeader)

    if (draggedColumnElement !== dropHeader) {
      const targetLeft = (dropHeaderOffset.left as number) - (containerOffset.left as number)
      const columnCenter = (dropHeaderOffset.left as number) + dropHeader.offsetWidth / 2

      reorderIndicatorUp.value.style.top = `${(dropHeaderOffset.top as number) - (containerOffset.top as number) - (colReorderIconHeight! - 1)}px`
      reorderIndicatorDown.value.style.top = `${(dropHeaderOffset.top as number) - (containerOffset.top as number) + dropHeader.offsetHeight}px`

      if (event.pageX > columnCenter) {
        reorderIndicatorUp.value.style.left = `${targetLeft + dropHeader.offsetWidth - Math.ceil(colReorderIconWidth! / 2)}px`
        reorderIndicatorDown.value.style.left = `${targetLeft + dropHeader.offsetWidth - Math.ceil(colReorderIconWidth! / 2)}px`
        dropPosition = 1
      }
      else {
        reorderIndicatorUp.value.style.left = `${targetLeft - Math.ceil(colReorderIconWidth! / 2)}px`
        reorderIndicatorDown.value.style.left = `${targetLeft - Math.ceil(colReorderIconWidth! / 2)}px`
        dropPosition = -1
      }

      reorderIndicatorUp.value.style.display = 'block'
      reorderIndicatorDown.value.style.display = 'block'
    }
  }
}

function onColumnHeaderDragLeave(e: { originalEvent: DragEvent }) {
  const { originalEvent: event } = e

  if (props.reorderableColumns && draggedColumnElement) {
    event.preventDefault()
    reorderIndicatorUp.value.style.display = 'none'
    reorderIndicatorDown.value.style.display = 'none'
  }
}

function onColumnHeaderDrop(e: { originalEvent: DragEvent, column: unknown }) {
  const { originalEvent: event, column } = e

  event.preventDefault()

  if (draggedColumnElement) {
    const dragIndex = getIndex(draggedColumnElement)
    const dropIndex = getIndex(findParentHeader(event.target as Element)!)
    let allowDrop = dragIndex !== dropIndex

    if (allowDrop && ((dropIndex - dragIndex === 1 && dropPosition === -1) || (dropIndex - dragIndex === -1 && dropPosition === 1))) {
      allowDrop = false
    }

    if (allowDrop) {
      const isSameColumn = (col1: unknown, col2: unknown) =>
        columnProp(col1, 'columnKey') || columnProp(col2, 'columnKey')
          ? columnProp(col1, 'columnKey') === columnProp(col2, 'columnKey')
          : columnProp(col1, 'field') === columnProp(col2, 'field')
      const dragColIndex = columns.value.findIndex(child => isSameColumn(child, draggedColumn))
      let dropColIndex = columns.value.findIndex(child => isSameColumn(child, column))
      const widths: number[] = []
      const headers = find(base.hostInstance.$el, 'thead[data-pc-section="thead"] > tr > th')

      headers.forEach(header => widths.push(getOuterWidth(header)))
      const movedItem = widths.find((_, index) => index === dragColIndex)
      const remainingItems = widths.filter((_, index) => index !== dragColIndex)
      const reorderedWidths = [
        ...remainingItems.slice(0, dropColIndex),
        movedItem,
        ...remainingItems.slice(dropColIndex),
      ]

      addColumnWidthStyles(reorderedWidths)

      if (dropColIndex < dragColIndex && dropPosition === 1) {
        dropColIndex++
      }

      if (dropColIndex > dragColIndex && dropPosition === -1) {
        dropColIndex--
      }

      reorderArray(columns.value, dragColIndex, dropColIndex)
      updateReorderableColumns()

      emit('column-reorder', {
        originalEvent: event,
        dragIndex: dragColIndex,
        dropIndex: dropColIndex,
      })
    }

    reorderIndicatorUp.value.style.display = 'none'
    reorderIndicatorDown.value.style.display = 'none'
    draggedColumnElement.draggable = false
    draggedColumnElement = null
    draggedColumn = null
    dropPosition = null
  }
}

function findParentHeader(element: Element): HTMLElement | null {
  if (element.nodeName === 'TH') {
    return element as HTMLElement
  }
  else {
    let parent = element.parentElement

    while (parent!.nodeName !== 'TH') {
      parent = parent!.parentElement
      if (!parent)
        break
    }

    return parent
  }
}

function findColumnByKey(columns: unknown[], key: unknown) {
  if (columns && columns.length) {
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i]

      if (columnProp(column, 'columnKey') === key || columnProp(column, 'field') === key) {
        return column
      }
    }
  }

  return null
}

function onRowMouseDown(event: MouseEvent) {
  const target = event.target as HTMLElement

  if (getAttribute(target, 'data-pc-section') === 'reorderablerowhandle' || getAttribute(target.parentElement!, 'data-pc-section') === 'reorderablerowhandle')
    (event.currentTarget as HTMLElement).draggable = true
  else (event.currentTarget as HTMLElement).draggable = false
}

function onRowDragStart(e: { originalEvent: DragEvent, index: number }) {
  const event = e.originalEvent
  const index = e.index

  rowDragging = true
  draggedRowIndex = index
  event.dataTransfer!.setData('text', 'b') // For firefox
}

function onRowDragOver(e: { originalEvent: DragEvent, index: number }) {
  const event = e.originalEvent
  const index = e.index

  if (rowDragging && draggedRowIndex !== index) {
    const rowElement = event.currentTarget as HTMLElement
    const rowY = getOffset(rowElement).top as number
    const pageY = event.pageY
    const rowMidY = rowY + getOuterHeight(rowElement) / 2
    const prevRowElement = rowElement.previousElementSibling

    if (pageY < rowMidY) {
      rowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false')
      !base.isUnstyled.value && removeClass(rowElement, 'p-datatable-dragpoint-bottom')

      droppedRowIndex = index

      if (prevRowElement) {
        prevRowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'true')
        !base.isUnstyled.value && addClass(prevRowElement, 'p-datatable-dragpoint-bottom')
      }
      else {
        rowElement.setAttribute('data-p-datatable-dragpoint-top', 'true')
        !base.isUnstyled.value && addClass(rowElement, 'p-datatable-dragpoint-top')
      }
    }
    else {
      if (prevRowElement) {
        prevRowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false')
        !base.isUnstyled.value && removeClass(prevRowElement, 'p-datatable-dragpoint-bottom')
      }
      else {
        rowElement.setAttribute('data-p-datatable-dragpoint-top', 'true')
        !base.isUnstyled.value && addClass(rowElement, 'p-datatable-dragpoint-top')
      }

      droppedRowIndex = index + 1
      rowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'true')
      !base.isUnstyled.value && addClass(rowElement, 'p-datatable-dragpoint-bottom')
    }

    event.preventDefault()
  }
}

function onRowDragLeave(event: DragEvent) {
  const rowElement = event.currentTarget as HTMLElement
  const prevRowElement = rowElement.previousElementSibling

  if (prevRowElement) {
    prevRowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false')
    !base.isUnstyled.value && removeClass(prevRowElement, 'p-datatable-dragpoint-bottom')
  }

  rowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false')
  !base.isUnstyled.value && removeClass(rowElement, 'p-datatable-dragpoint-bottom')
  rowElement.setAttribute('data-p-datatable-dragpoint-top', 'false')
  !base.isUnstyled.value && removeClass(rowElement, 'p-datatable-dragpoint-top')
}

function onRowDragEnd(event: DragEvent) {
  rowDragging = false
  draggedRowIndex = null
  droppedRowIndex = null
  ;(event.currentTarget as HTMLElement).draggable = false
}

function onRowDrop(event: DragEvent) {
  if (droppedRowIndex != null) {
    const dropIndex = draggedRowIndex! > droppedRowIndex
      ? droppedRowIndex
      : droppedRowIndex === 0
        ? 0
        : droppedRowIndex - 1
    // Original local const was named `processedData` (shadowing the computed,
    // harmless in Options API) — renamed here: a same-named setup binding in
    // <script setup> would TDZ-ReferenceError in the initializer.
    const reorderedData = [...processedData.value]

    reorderArray(reorderedData, draggedRowIndex! + d_first.value, dropIndex + d_first.value)

    emit('row-reorder', {
      originalEvent: event,
      dragIndex: draggedRowIndex,
      dropIndex,
      value: reorderedData,
    })
  }

  // cleanup
  onRowDragLeave(event)
  onRowDragEnd(event)
  event.preventDefault()
}

function toggleRow(event: { originalEvent: Event, data: unknown, expanded: boolean }) {
  const { expanded, ...rest } = event
  const rowData = event.data
  let expandedRows: DataTableExpandedRows | unknown[]

  if (props.dataKey) {
    const value = resolveFieldData(rowData, props.dataKey)

    expandedRows = props.expandedRows
      ? { ...(props.expandedRows as DataTableExpandedRows) }
      : {}
    expanded
      ? ((expandedRows as DataTableExpandedRows)[value] = true)
      : delete (expandedRows as DataTableExpandedRows)[value]
  }
  else {
    expandedRows = props.expandedRows
      ? [...(props.expandedRows as unknown[])]
      : []
    expanded
      ? (expandedRows as unknown[]).push(rowData)
      : (expandedRows = (expandedRows as unknown[]).filter((d: unknown) => !equals(rowData, d)))
  }

  emit('update:expandedRows', expandedRows)
  expanded
    ? emit('row-expand', rest)
    : emit('row-collapse', rest)
}

function toggleRowGroup(e: { originalEvent: Event, data: unknown }) {
  const event = e.originalEvent
  const data = e.data
  const groupFieldValue = resolveFieldData(data, props.groupRowsBy)
  let _expandedRowGroups = props.expandedRowGroups
    ? [...props.expandedRowGroups]
    : []

  if (isRowGroupExpanded(data)) {
    _expandedRowGroups = _expandedRowGroups.filter(group => group !== groupFieldValue)
    emit('update:expandedRowGroups', _expandedRowGroups)
    emit('rowgroup-collapse', { originalEvent: event, data: groupFieldValue })
  }
  else {
    _expandedRowGroups.push(groupFieldValue)
    emit('update:expandedRowGroups', _expandedRowGroups)
    emit('rowgroup-expand', { originalEvent: event, data: groupFieldValue })
  }
}

function isRowGroupExpanded(rowData: unknown) {
  if (props.expandableRowGroups && props.expandedRowGroups) {
    const groupFieldValue = resolveFieldData(rowData, props.groupRowsBy)

    return props.expandedRowGroups.includes(groupFieldValue)
  }

  return false
}

function isStateful() {
  return props.stateKey != null
}

function getStorage() {
  switch (props.stateStorage) {
    case 'local':
      return window.localStorage

    case 'session':
      return window.sessionStorage

    default:
      throw new Error(`${props.stateStorage} is not a valid value for the state storage, supported values are "local" and "session".`)
  }
}

function saveState() {
  const storage = getStorage()
  const state: Record<string, unknown> = {}

  if (props.paginator) {
    state.first = d_first.value
    state.rows = d_rows.value
  }

  if (d_sortField.value) {
    // Functions can't be serialized, so don't attempt to save them
    if (typeof d_sortField.value !== 'function')
      state.sortField = d_sortField.value
    state.sortOrder = d_sortOrder.value
  }

  if (d_multiSortMeta.value) {
    state.multiSortMeta = d_multiSortMeta.value
  }

  if (hasFilters.value) {
    state.filters = props.filters
  }

  if (props.resizableColumns) {
    saveColumnWidths(state)
  }

  if (props.reorderableColumns) {
    state.columnOrder = d_columnOrder.value
  }

  if (props.expandedRows) {
    state.expandedRows = props.expandedRows
  }

  if (props.expandedRowGroups) {
    state.expandedRowGroups = props.expandedRowGroups
  }

  if (props.selection) {
    state.selection = props.selection
    state.selectionKeys = d_selectionKeys.value
  }

  if (Object.keys(state).length) {
    const serializedState = JSON.stringify(state)

    if (serializedState !== _lastSavedState) {
      storage.setItem(props.stateKey, serializedState)
      _lastSavedState = serializedState
      emit('state-save', state)
    }
  }
}

function restoreState() {
  const storage = getStorage()
  const stateString = storage.getItem(props.stateKey)
  const dateFormat = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z/

  const reviver = function (key: string, value: unknown) {
    if (typeof value === 'string' && dateFormat.test(value)) {
      return new Date(value)
    }

    return value
  }

  let parsedState
  try {
    parsedState = JSON.parse(stateString!, reviver)
  }
  catch (error) {}
  if (!parsedState || typeof parsedState !== 'object') {
    storage.removeItem(props.stateKey)
    return
  }

  const restoredState: Record<string, unknown> = {}

  if (props.paginator) {
    if (typeof parsedState.first === 'number') {
      d_first.value = parsedState.first
      emit('update:first', d_first.value)
      restoredState.first = d_first.value
    }
    if (typeof parsedState.rows === 'number') {
      d_rows.value = parsedState.rows
      emit('update:rows', d_rows.value)
      restoredState.rows = d_rows.value
    }
  }

  if (typeof parsedState.sortField === 'string') {
    d_sortField.value = parsedState.sortField
    emit('update:sortField', d_sortField.value)
    restoredState.sortField = d_sortField.value
  }

  if (typeof parsedState.sortOrder === 'number') {
    d_sortOrder.value = parsedState.sortOrder
    emit('update:sortOrder', d_sortOrder.value)
    restoredState.sortOrder = d_sortOrder.value
  }

  if (Array.isArray(parsedState.multiSortMeta)) {
    d_multiSortMeta.value = parsedState.multiSortMeta
    emit('update:multiSortMeta', d_multiSortMeta.value)
    restoredState.multiSortMeta = d_multiSortMeta.value
  }

  if (hasFilters.value && typeof parsedState.filters === 'object' && parsedState.filters !== null) {
    d_filters.value = cloneFilters(parsedState.filters)
    emit('update:filters', d_filters.value)
    restoredState.filters = d_filters.value
  }

  if (props.resizableColumns) {
    if (typeof parsedState.columnWidths === 'string') {
      columnWidthsState = parsedState.columnWidths
      restoredState.columnWidths = columnWidthsState
    }
    if (typeof parsedState.tableWidth === 'string') {
      tableWidthState = parsedState.tableWidth
      restoredState.tableWidth = tableWidthState
    }
  }

  if (props.reorderableColumns && Array.isArray(parsedState.columnOrder)) {
    d_columnOrder.value = parsedState.columnOrder
    restoredState.columnOrder = d_columnOrder.value
  }

  if (typeof parsedState.expandedRows === 'object' && parsedState.expandedRows !== null) {
    emit('update:expandedRows', parsedState.expandedRows)
    restoredState.expandedRows = parsedState.expandedRows
  }

  if (Array.isArray(parsedState.expandedRowGroups)) {
    emit('update:expandedRowGroups', parsedState.expandedRowGroups)
    restoredState.expandedRowGroups = parsedState.expandedRowGroups
  }

  if (typeof parsedState.selection === 'object' && parsedState.selection !== null) {
    if (typeof parsedState.selectionKeys === 'object' && parsedState.selectionKeys !== null) {
      d_selectionKeys.value = parsedState.selectionKeys
      restoredState.selectionKeys = d_selectionKeys.value
    }
    emit('update:selection', parsedState.selection)
    restoredState.selection = parsedState.selection
  }

  emit('state-restore', restoredState)
}

function saveColumnWidths(state: Record<string, unknown>) {
  const widths: number[] = []
  const headers = find(base.hostInstance.$el, 'thead[data-pc-section="thead"] > tr > th')

  headers.forEach(header => widths.push(getOuterWidth(header)))
  state.columnWidths = widths.join(',')

  if (props.columnResizeMode === 'expand') {
    state.tableWidth = `${getOuterWidth(table.value)}px`
  }
}

function addColumnWidthStyles(widths: unknown[]) {
  createStyleElement()

  let innerHTML = ''
  const selector = `[data-pc-name="datatable"][${base.$attrSelector}] > [data-pc-section="tablecontainer"] ${virtualScrollerDisabled.value ? '' : '> [data-pc-name="virtualscroller"]'} > table[data-pc-section="table"]`

  widths.forEach((width: unknown, index: number) => {
    const style = `width: ${width}px !important; max-width: ${width}px !important`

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

function restoreColumnWidths() {
  if (columnWidthsState) {
    const widths = columnWidthsState.split(',')

    if (props.columnResizeMode === 'expand' && tableWidthState) {
      table.value.style.width = tableWidthState
      table.value.style.minWidth = tableWidthState
    }

    if (isNotEmpty(widths)) {
      addColumnWidthStyles(widths)
    }
  }
}

function onCellEditInit(event: DataTableCellEditInitEvent) {
  emit('cell-edit-init', event)
}

function onCellEditComplete(event: DataTableCellEditCompleteEvent) {
  emit('cell-edit-complete', event)
}

function onCellEditCancel(event: DataTableCellEditCancelEvent) {
  emit('cell-edit-cancel', event)
}

function onRowEditInit(event: DataTableRowEditInitEvent) {
  const _editingRows = props.editingRows
    ? [...props.editingRows]
    : []

  _editingRows.push(event.data)
  emit('update:editingRows', _editingRows)
  emit('row-edit-init', event)
}

function onRowEditSave(event: DataTableRowEditSaveEvent) {
  const _editingRows = [...props.editingRows]

  _editingRows.splice(findIndex(event.data, _editingRows), 1)
  emit('update:editingRows', _editingRows)
  emit('row-edit-save', event)
}

function onRowEditCancel(event: DataTableRowEditCancelEvent) {
  const _editingRows = [...props.editingRows]

  _editingRows.splice(findIndex(event.data, _editingRows), 1)
  emit('update:editingRows', _editingRows)
  emit('row-edit-cancel', event)
}

function onEditingMetaChange(event: { data: object, field: string, index: number, editing: boolean }) {
  const { data, field, index, editing } = event
  const editingMeta = { ...d_editingMeta.value }
  let meta = editingMeta[index]

  if (editing) {
    !meta && (meta = editingMeta[index] = {
      data: { ...data },
      fields: [],
    })
    meta.fields.push(field)
  }
  else if (meta) {
    const fields = meta.fields.filter((f: unknown) => f !== field)

    !fields.length
      ? delete editingMeta[index]
      : (meta.fields = fields)
  }

  d_editingMeta.value = editingMeta
}

function clearEditingMetaData() {
  if (props.editMode) {
    d_editingMeta.value = {}
  }
}

interface DataTableLazyLoadEventShape {
  originalEvent: unknown
  first: number
  rows: number
  sortField: string | ((item: unknown) => string) | null
  sortOrder: number | null
  multiSortMeta: DataTableSortMeta[]
  filters: DataTableFilterMeta
  filteredValue?: unknown[]
  pageCount?: number
  page?: number
}

function createLazyLoadEvent(event?: unknown): DataTableLazyLoadEventShape {
  return {
    originalEvent: event,
    first: d_first.value,
    rows: d_rows.value,
    sortField: d_sortField.value,
    sortOrder: d_sortOrder.value,
    multiSortMeta: d_multiSortMeta.value,
    filters: d_filters.value,
  }
}

function hasGlobalFilter() {
  return props.filters && Object.hasOwn(props.filters, 'global')
}

function onFilterChange(filters: DataTableFilterMeta) {
  d_filters.value = filters
}

function onFilterApply() {
  d_first.value = 0
  emit('update:first', d_first.value)
  emit('update:filters', d_filters.value)

  if (props.lazy) {
    emit('filter', createLazyLoadEvent())
  }
}

function cloneFilters(filters?: DataTableFilterMeta) {
  const cloned: DataTableFilterMeta = {}

  if (filters) {
    Object.entries(filters).forEach(([prop, value]: [string, DataTableFilterMeta[string]]) => {
      cloned[prop] = (value as DataTableOperatorFilterMetaData).operator
        ? {
            operator: (value as DataTableOperatorFilterMetaData).operator,
            constraints: (value as DataTableOperatorFilterMetaData).constraints.map((constraint: DataTableFilterMetaData) => {
              return { ...constraint }
            }),
          }
        : { ...(value as DataTableFilterMetaData) }
    })
  }

  return cloned
}

function updateReorderableColumns() {
  const columnOrder: string[] = []

  columns.value.forEach(col => columnOrder.push(columnProp(col, 'columnKey') || columnProp(col, 'field')))
  d_columnOrder.value = columnOrder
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

function dataToRender(data: unknown[] | undefined) {
  const _data = data || processedData.value

  if (_data && props.paginator) {
    const first = props.lazy ? 0 : d_first.value

    return _data.slice(first, first + d_rows.value)
  }

  return _data
}

function getVirtualScrollerRef() {
  return virtualScroller.value
}

function hasSpacerStyle(style: unknown) {
  return isNotEmpty(style)
}

// Watchers — registered after every ref/computed they touch. The immediate
// selection/editingRows callbacks call hoisted function declarations (exact
// Options API semantics). The multiSortMeta watcher assigns WITHOUT a spread
// (verbatim original quirk — data() spreads, the watcher does not).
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

watch(() => props.nullSortOrder, (newValue) => {
  d_nullSortOrder.value = newValue
})

watch(() => props.multiSortMeta, (newValue) => {
  d_multiSortMeta.value = newValue
})

watch(() => props.selection, (newValue) => {
  if (props.dataKey) {
    updateSelectionKeys(newValue)
  }
}, { immediate: true })

watch(() => props.editingRows, (newValue) => {
  if (props.dataKey) {
    updateEditingRowKeys(newValue)
  }
}, { immediate: true })

watch(() => props.filters, (newValue) => {
  d_filters.value = cloneFilters(newValue)
}, { deep: true })

watch(totalRecordsLength, (newValue) => {
  emit('update:totalRecords', newValue)
})

onMounted(() => {
  if (isStateful()) {
    restoreState()

    props.resizableColumns && restoreColumnWidths()
  }

  if (props.editMode === 'row' && props.dataKey && !d_editingRowKeys.value) {
    updateEditingRowKeys(props.editingRows)
  }
})

onUpdated(() => {
  if (isStateful()) {
    saveState()
  }

  if (props.editMode === 'row' && props.dataKey && !d_editingRowKeys.value) {
    updateEditingRowKeys(props.editingRows)
  }
})

onBeforeUnmount(() => {
  unbindColumnResizeEvents()
  destroyStyleElement()

  d_columns.clear()
  d_columnGroups.clear()
})

// The full original public surface (data + computed + methods) on the facade
// channel — Options API leaked its whole instance through `$pcDataTable`,
// template refs and PT callbacks; the exposed surface is the deliberate subset.
Object.assign(exposed, {
  d_first,
  d_rows,
  d_sortField,
  d_sortOrder,
  d_nullSortOrder,
  d_multiSortMeta,
  d_groupRowsSortMeta,
  d_selectionKeys,
  d_columnOrder,
  d_editingRowKeys,
  d_editingMeta,
  d_filters,
  d_columns,
  d_columnGroups,
  columns,
  columnGroups,
  headerColumnGroup,
  footerColumnGroup,
  hasFilters,
  processedData,
  totalRecordsLength,
  empty,
  paginatorTop,
  paginatorBottom,
  sorted,
  allRowsSelected,
  groupRowSortField,
  headerFilterButtonProps,
  rowEditButtonProps,
  virtualScrollerDisabled,
  dataP,
  columnProp,
  onPage,
  onColumnHeaderClick,
  sortSingle,
  sortMultiple,
  multisortField,
  addMultiSortField,
  getActiveFilters,
  filter,
  executeLocalFilter,
  onRowClick,
  onRowDblClick,
  onRowRightClick,
  onRowTouchEnd,
  onRowKeyDown,
  onArrowDownKey,
  onArrowUpKey,
  onHomeKey,
  onEndKey,
  onEnterKey,
  onSpaceKey,
  onTabKey,
  findNextSelectableRow,
  findPrevSelectableRow,
  findFirstSelectableRow,
  findLastSelectableRow,
  focusRowChange,
  toggleRowWithRadio,
  toggleRowWithCheckbox,
  toggleRowsWithCheckbox,
  isSingleSelectionMode,
  isMultipleSelectionMode,
  isSelected,
  findIndexInSelection,
  findIndex,
  updateSelectionKeys,
  updateEditingRowKeys,
  equals,
  selectRange,
  generateCSV,
  exportCSV,
  resetPage,
  onColumnResizeStart,
  onColumnResize,
  onColumnResizeEnd,
  resizeTableCells,
  bindColumnResizeEvents,
  unbindColumnResizeEvents,
  onColumnHeaderMouseDown,
  onColumnHeaderDragStart,
  onColumnHeaderDragOver,
  onColumnHeaderDragLeave,
  onColumnHeaderDrop,
  findParentHeader,
  findColumnByKey,
  onRowMouseDown,
  onRowDragStart,
  onRowDragOver,
  onRowDragLeave,
  onRowDragEnd,
  onRowDrop,
  toggleRow,
  toggleRowGroup,
  isRowGroupExpanded,
  isStateful,
  getStorage,
  saveState,
  restoreState,
  saveColumnWidths,
  addColumnWidthStyles,
  restoreColumnWidths,
  onCellEditInit,
  onCellEditComplete,
  onCellEditCancel,
  onRowEditInit,
  onRowEditSave,
  onRowEditCancel,
  onEditingMetaChange,
  clearEditingMetaData,
  createLazyLoadEvent,
  hasGlobalFilter,
  onFilterChange,
  onFilterApply,
  cloneFilters,
  updateReorderableColumns,
  createStyleElement,
  destroyStyleElement,
  dataToRender,
  getVirtualScrollerRef,
  hasSpacerStyle,
})
</script>

<template>
  <div :class="base.cx('root')" data-scrollselectors=".p-datatable-wrapper" :data-p="dataP" v-bind="base.ptmi('root')">
    <slot />
    <transition name="p-overlay-mask">
      <div v-if="loading" :class="base.cx('mask')" v-bind="base.ptm('mask')">
        <slot v-if="$slots.loading" name="loading" />
        <template v-else>
          <component :is="$slots.loadingicon" v-if="$slots.loadingicon" :class="base.cx('loadingIcon')" />
          <i v-else-if="loadingIcon" class="di-spin" :class="[base.cx('loadingIcon'), loadingIcon]" v-bind="base.ptm('loadingIcon')" />
          <SpinnerIcon v-else spin :class="base.cx('loadingIcon')" v-bind="base.ptm('loadingIcon')" />
        </template>
      </div>
    </transition>
    <div v-if="$slots.header" :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" />
    </div>
    <DTPaginator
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
      :data-p-top="true"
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
    </DTPaginator>
    <div :class="base.cx('tableContainer')" :style="[base.sx('tableContainer'), { maxHeight: virtualScrollerDisabled ? scrollHeight : '' }]" :data-p="dataP" v-bind="base.ptm('tableContainer')">
      <DTVirtualScroller
        ref="virtualScroller"
        v-bind="virtualScrollerOptions"
        :items="processedData"
        :columns="columns"
        :style="scrollHeight !== 'flex' ? { height: scrollHeight } : undefined"
        :scroll-height="scrollHeight !== 'flex' ? undefined : '100%'"
        :disabled="virtualScrollerDisabled"
        loader-disabled
        inline
        auto-size
        :show-spacer="false"
        :pt="base.ptm('virtualScroller')"
      >
        <template #content="slotProps">
          <table ref="table" role="table" :class="[base.cx('table'), tableClass]" :style="[tableStyle, slotProps.spacerStyle]" v-bind="{ ...tableProps, ...base.ptm('table') }">
            <DTTableHeader
              v-if="showHeaders"
              :column-group="headerColumnGroup"
              :columns="slotProps.columns"
              :row-group-mode="rowGroupMode"
              :group-rows-by="groupRowsBy"
              :group-row-sort-field="groupRowSortField"
              :reorderable-columns="reorderableColumns"
              :resizable-columns="resizableColumns"
              :all-rows-selected="allRowsSelected"
              :empty="empty"
              :sort-mode="sortMode"
              :sort-field="d_sortField"
              :sort-order="d_sortOrder"
              :multi-sort-meta="d_multiSortMeta"
              :filters="d_filters"
              :filters-store="filters"
              :filter-display="filterDisplay"
              :filter-button-props="headerFilterButtonProps"
              :filter-input-props="filterInputProps"
              :first="d_first"
              :unstyled="unstyled"
              :pt="pt"
              @column-click="onColumnHeaderClick($event)"
              @column-mousedown="onColumnHeaderMouseDown($event)"
              @filter-change="onFilterChange"
              @filter-apply="onFilterApply"
              @column-dragstart="onColumnHeaderDragStart($event)"
              @column-dragover="onColumnHeaderDragOver($event)"
              @column-dragleave="onColumnHeaderDragLeave($event)"
              @column-drop="onColumnHeaderDrop($event)"
              @column-resizestart="onColumnResizeStart($event)"
              @checkbox-change="toggleRowsWithCheckbox($event)"
            />
            <DTTableBody
              v-if="frozenValue"
              ref="frozenBodyRef"
              :value="frozenValue"
              :frozen-row="true"
              :columns="slotProps.columns"
              :first="d_first"
              :data-key="dataKey"
              :selection="selection"
              :selection-keys="d_selectionKeys"
              :selection-mode="selectionMode"
              :row-hover="rowHover"
              :context-menu="contextMenu"
              :context-menu-selection="contextMenuSelection"
              :row-group-mode="rowGroupMode"
              :group-rows-by="groupRowsBy"
              :expandable-row-groups="expandableRowGroups"
              :row-class="rowClass"
              :row-style="rowStyle"
              :edit-mode="editMode"
              :compare-selection-by="compareSelectionBy"
              :scrollable="scrollable"
              :expanded-row-icon="expandedRowIcon"
              :collapsed-row-icon="collapsedRowIcon"
              :expanded-rows="expandedRows"
              :expanded-row-groups="expandedRowGroups"
              :editing-rows="editingRows"
              :editing-row-keys="d_editingRowKeys"
              :templates="$slots"
              :edit-button-props="rowEditButtonProps"
              :is-virtual-scroller-disabled="true"
              :editing-meta="d_editingMeta"
              :unstyled="unstyled"
              :pt="pt"
              @rowgroup-toggle="toggleRowGroup"
              @row-click="onRowClick($event)"
              @row-dblclick="onRowDblClick($event)"
              @row-rightclick="onRowRightClick($event)"
              @row-touchend="onRowTouchEnd"
              @row-keydown="onRowKeyDown"
              @row-mousedown="onRowMouseDown"
              @row-dragstart="onRowDragStart($event)"
              @row-dragover="onRowDragOver($event)"
              @row-dragleave="onRowDragLeave($event)"
              @row-dragend="onRowDragEnd($event)"
              @row-drop="onRowDrop($event)"
              @row-toggle="toggleRow($event)"
              @radio-change="toggleRowWithRadio($event)"
              @checkbox-change="toggleRowWithCheckbox($event)"
              @cell-edit-init="onCellEditInit($event)"
              @cell-edit-complete="onCellEditComplete($event)"
              @cell-edit-cancel="onCellEditCancel($event)"
              @row-edit-init="onRowEditInit($event)"
              @row-edit-save="onRowEditSave($event)"
              @row-edit-cancel="onRowEditCancel($event)"
              @editing-meta-change="onEditingMetaChange"
            />
            <DTTableBody
              ref="bodyRef"
              :value="dataToRender(slotProps.rows)"
              :class="slotProps.styleClass"
              :columns="slotProps.columns"
              :empty="empty"
              :first="d_first"
              :data-key="dataKey"
              :selection="selection"
              :selection-keys="d_selectionKeys"
              :selection-mode="selectionMode"
              :row-hover="rowHover"
              :context-menu="contextMenu"
              :context-menu-selection="contextMenuSelection"
              :row-group-mode="rowGroupMode"
              :group-rows-by="groupRowsBy"
              :expandable-row-groups="expandableRowGroups"
              :row-class="rowClass"
              :row-style="rowStyle"
              :edit-mode="editMode"
              :compare-selection-by="compareSelectionBy"
              :scrollable="scrollable"
              :expanded-row-icon="expandedRowIcon"
              :collapsed-row-icon="collapsedRowIcon"
              :expanded-rows="expandedRows"
              :expanded-row-groups="expandedRowGroups"
              :editing-rows="editingRows"
              :editing-row-keys="d_editingRowKeys"
              :templates="$slots"
              :edit-button-props="rowEditButtonProps"
              :virtual-scroller-content-props="slotProps"
              :is-virtual-scroller-disabled="virtualScrollerDisabled"
              :editing-meta="d_editingMeta"
              :unstyled="unstyled"
              :pt="pt"
              @rowgroup-toggle="toggleRowGroup"
              @row-click="onRowClick($event)"
              @row-dblclick="onRowDblClick($event)"
              @row-rightclick="onRowRightClick($event)"
              @row-touchend="onRowTouchEnd"
              @row-keydown="onRowKeyDown($event, slotProps)"
              @row-mousedown="onRowMouseDown"
              @row-dragstart="onRowDragStart($event)"
              @row-dragover="onRowDragOver($event)"
              @row-dragleave="onRowDragLeave($event)"
              @row-dragend="onRowDragEnd($event)"
              @row-drop="onRowDrop($event)"
              @row-toggle="toggleRow($event)"
              @radio-change="toggleRowWithRadio($event)"
              @checkbox-change="toggleRowWithCheckbox($event)"
              @cell-edit-init="onCellEditInit($event)"
              @cell-edit-complete="onCellEditComplete($event)"
              @cell-edit-cancel="onCellEditCancel($event)"
              @row-edit-init="onRowEditInit($event)"
              @row-edit-save="onRowEditSave($event)"
              @row-edit-cancel="onRowEditCancel($event)"
              @editing-meta-change="onEditingMetaChange"
            />
            <tbody
              v-if="hasSpacerStyle(slotProps.spacerStyle)"
              :class="base.cx('virtualScrollerSpacer')"
              :style="{ height: `calc(${slotProps.spacerStyle.height} - ${slotProps.rows.length * slotProps.itemSize}px)` }"
              v-bind="base.ptm('virtualScrollerSpacer')"
            />
            <DTTableFooter :column-group="footerColumnGroup" :columns="slotProps.columns" :pt="pt" />
          </table>
        </template>
      </DTVirtualScroller>
    </div>
    <DTPaginator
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
      :data-p-bottom="true"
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
    </DTPaginator>
    <div v-if="$slots.footer" :class="base.cx('footer')" v-bind="base.ptm('footer')">
      <slot name="footer" />
    </div>
    <div ref="resizeHelper" :class="base.cx('columnResizeIndicator')" style="display: none" v-bind="base.ptm('columnResizeIndicator')" />
    <span v-if="reorderableColumns" ref="reorderIndicatorUp" :class="base.cx('rowReorderIndicatorUp')" style="position: absolute; display: none" v-bind="base.ptm('rowReorderIndicatorUp')">
      <component :is="$slots.rowreorderindicatorupicon || $slots.reorderindicatorupicon || ArrowDownIcon" />
    </span>
    <span v-if="reorderableColumns" ref="reorderIndicatorDown" :class="base.cx('rowReorderIndicatorDown')" style="position: absolute; display: none" v-bind="base.ptm('rowReorderIndicatorDown')">
      <component :is="$slots.rowreorderindicatordownicon || $slots.reorderindicatordownicon || ArrowUpIcon" />
    </span>
  </div>
</template>
