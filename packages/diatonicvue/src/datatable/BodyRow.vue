<script setup lang="ts">
import type { PropType } from 'vue'
import type { DataTableCellEditCancelEvent, DataTableCellEditCompleteEvent, DataTableCellEditInitEvent, DataTableExpandedRows, DataTableRowEditCancelEvent, DataTableRowEditInitEvent, DataTableRowEditSaveEvent } from './DataTable'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import { equals as equalsUtil, isNotEmpty, resolveFieldData } from 'diatonicuix/utils/object'
import { computed, mergeProps, reactive, ref, watch } from 'vue'
import DTBodyCell from './BodyCell.vue'

defineOptions({
  name: 'BodyRow',
  // The original declares `hostName: 'DataTable'` — BodyRow has no own style,
  // so the host walk resolves DataTable's facade (and DataTableStyle) through
  // the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  rowData: {
    type: Object as PropType<unknown>,
  },
  index: {
    type: Number,
    default: 0,
  },
  value: {
    type: Array,
    default: null,
  },
  columns: {
    type: null,
    default: null,
  },
  frozenRow: {
    type: Boolean,
    default: false,
  },
  empty: {
    type: Boolean,
    default: false,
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
  first: {
    type: Number,
    default: 0,
  },
  dataKey: {
    type: [String, Function],
    default: null,
  },
  expandedRowIcon: {
    type: String,
    default: null,
  },
  collapsedRowIcon: {
    type: String,
    default: null,
  },
  expandedRows: {
    type: [Array, Object],
    default: null,
  },
  selection: {
    type: [Array, Object],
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
  contextMenu: {
    type: Boolean,
    default: false,
  },
  contextMenuSelection: {
    type: Object,
    default: null,
  },
  rowClass: {
    type: null,
    default: null,
  },
  rowStyle: {
    type: null,
    default: null,
  },
  rowGroupHeaderStyle: {
    type: null,
    default: null,
  },
  editMode: {
    type: String,
    default: null,
  },
  compareSelectionBy: {
    type: String,
    default: 'deepEquals',
  },
  editingRows: {
    type: Array,
    default: null,
  },
  editingRowKeys: {
    type: null,
    default: null,
  },
  editingMeta: {
    type: Object,
    default: null,
  },
  templates: {
    type: null,
    default: null,
  },
  scrollable: {
    type: Boolean,
    default: false,
  },
  editButtonProps: {
    type: Object,
    default: null,
  },
  virtualScrollerContentProps: {
    type: Object,
    default: null,
  },
  isVirtualScrollerDisabled: {
    type: Boolean,
    default: false,
  },
  expandedRowId: {
    type: String,
    default: null,
  },
  nameAttributeSelector: {
    type: String,
    default: null,
  },
})

const emit = defineEmits([
  'rowgroup-toggle',
  'row-click',
  'row-dblclick',
  'row-rightclick',
  'row-touchend',
  'row-keydown',
  'row-mousedown',
  'row-dragstart',
  'row-dragover',
  'row-dragleave',
  'row-dragend',
  'row-drop',
  'row-toggle',
  'radio-change',
  'checkbox-change',
  'cell-edit-init',
  'cell-edit-complete',
  'cell-edit-cancel',
  'row-edit-init',
  'row-edit-save',
  'row-edit-cancel',
  'editing-meta-change',
])

// Mirrors the original's data() { d_rowExpanded } — a ref so the template's
// `d_rowExpanded` reads stay byte-identical and toggle re-renders track, plus
// the reactive mirror for the facade's `$data` surface PT callbacks read
// (`parent.state`), exactly like the original's reactive data() object.
const d_rowExpanded = ref(false)
const state = reactive({ d_rowExpanded })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const columnProp = (col: unknown, prop: string) => getVNodeProp(col, prop)

// NB: hoisted above the computed block — `rowIndex`'s computed reads it, and
// the immediate `expandedRows` watcher (registered after the methods) calls
// `equals` synchronously at setup time.
function getVirtualScrollerProp(option: string, options?: Record<string, unknown> | null) {
  options = options || props.virtualScrollerContentProps

  return options ? options[option] : null
}

// NB: the original's local `equals` method shadows the imported util of the
// same name — the import is aliased `equalsUtil`; the local keeps the
// original's name for facade fidelity. (The original's call site in
// `isSelectedWithContextMenu` passes a third `dataKey` argument the 2-param
// method ignores — dropped here, zero behavioral difference.)
function equals(data1: unknown, data2: unknown) {
  return props.compareSelectionBy === 'equals'
    ? data1 === data2
    : equalsUtil(data1, data2, props.dataKey as string)
}

function findIndex(data: unknown, collection: unknown[]) {
  let index = -1

  if (collection && collection.length) {
    for (let i = 0; i < collection.length; i++) {
      if (equals(data, collection[i])) {
        index = i
        break
      }
    }
  }

  return index
}

const findIndexInSelection = (data: unknown) => findIndex(data, props.selection as unknown[])

const rowIndex = computed(() => {
  const getItemOptions = getVirtualScrollerProp('getItemOptions') as ((index: number) => { index: number }) | null

  return getItemOptions
    ? getItemOptions(props.index).index
    : props.index
})

const rowStyles = computed(() => {
  return props.rowStyle?.(props.rowData)
})

const rowClasses = computed(() => {
  const rowStyleClass = []
  let columnSelectionMode = null

  if (props.rowClass) {
    const rowClassValue = props.rowClass(props.rowData)

    if (rowClassValue) {
      rowStyleClass.push(rowClassValue)
    }
  }

  if (props.columns) {
    for (const col of props.columns) {
      const _selectionMode = columnProp(col, 'selectionMode')

      if (isNotEmpty(_selectionMode)) {
        columnSelectionMode = _selectionMode
        break
      }
    }
  }

  return [
    base.cx('row', { rowData: props.rowData, index: rowIndex.value, columnSelectionMode }),
    rowStyleClass,
  ]
})

const rowTabindex = computed(() => {
  if ((props.selection === null || (Array.isArray(props.selection) && props.selection.length === 0)) && (props.selectionMode === 'single' || props.selectionMode === 'multiple')) {
    return rowIndex.value === 0
      ? 0
      : -1
  }

  return -1
})

const isRowEditing = computed(() => {
  if (props.rowData && props.editingRows) {
    if (props.dataKey) {
      return props.editingRowKeys
        ? props.editingRowKeys[resolveFieldData(props.rowData, props.dataKey)] !== undefined
        : false
    }
    else {
      return findIndex(props.rowData, props.editingRows) > -1
    }
  }

  return false
})

const isRowGroupExpanded = computed(() => {
  if (props.expandableRowGroups && props.expandedRowGroups) {
    const groupFieldValue = resolveFieldData(props.rowData, props.groupRowsBy)

    return props.expandedRowGroups.includes(groupFieldValue)
  }

  return false
})

const isSelected = computed(() => {
  if (props.rowData && props.selection) {
    if (props.dataKey) {
      return props.selectionKeys
        ? props.selectionKeys[resolveFieldData(props.rowData, props.dataKey)] !== undefined
        : false
    }
    else {
      if (props.selection instanceof Array)
        return findIndexInSelection(props.rowData) > -1
      else return equals(props.rowData, props.selection)
    }
  }

  return false
})

const isSelectedWithContextMenu = computed(() => {
  if (props.rowData && props.contextMenuSelection) {
    return equals(props.rowData, props.contextMenuSelection)
  }

  return false
})

const shouldRenderRowGroupHeader = computed(() => {
  const currentRowFieldData = resolveFieldData(props.rowData, props.groupRowsBy)
  const prevRowData = props.value[rowIndex.value - 1]

  if (prevRowData) {
    const previousRowFieldData = resolveFieldData(prevRowData, props.groupRowsBy)

    return currentRowFieldData !== previousRowFieldData
  }
  else {
    return true
  }
})

const shouldRenderRowGroupFooter = computed(() => {
  if (props.expandableRowGroups && !isRowGroupExpanded.value) {
    return false
  }
  else {
    const currentRowFieldData = resolveFieldData(props.rowData, props.groupRowsBy)
    const nextRowData = props.value[rowIndex.value + 1]

    if (nextRowData) {
      const nextRowFieldData = resolveFieldData(nextRowData, props.groupRowsBy)

      return currentRowFieldData !== nextRowFieldData
    }
    else {
      return true
    }
  }
})

const columnsLength = computed(() => {
  if (props.columns) {
    let hiddenColLength = 0

    props.columns.forEach((column: unknown) => {
      if (columnProp(column, 'hidden'))
        hiddenColLength++
    })

    return props.columns.length - hiddenColLength
  }

  return 0
})

// @todo - update this method
function getColumnPT(key: string) {
  const columnMetaData = {
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(columnProp({}, 'pt'), key, columnMetaData))
}

// @todo - update this method
function getBodyRowPTOptions(key: string) {
  const datatable = base.hostInstance.$parentInstance?.$parentInstance

  return base.ptm(key, {
    context: {
      index: rowIndex.value,
      selectable: datatable?.rowHover || datatable?.selectionMode,
      selected: isSelected.value,
      stripedRows: datatable?.stripedRows || false,
    },
  })
}

function shouldRenderBodyCell(column: unknown) {
  const isHidden = columnProp(column, 'hidden')

  if (props.rowGroupMode && !isHidden) {
    const field = columnProp(column, 'field')

    if (props.rowGroupMode === 'subheader') {
      return props.groupRowsBy !== field
    }
    else if (props.rowGroupMode === 'rowspan') {
      if (isGrouped(column)) {
        const prevRowData = props.value[rowIndex.value - 1]

        if (prevRowData) {
          const currentRowFieldData = resolveFieldData(props.value[rowIndex.value], field)
          const previousRowFieldData = resolveFieldData(prevRowData, field)

          return currentRowFieldData !== previousRowFieldData
        }
        else {
          return true
        }
      }
      else {
        return true
      }
    }
  }
  else {
    return !isHidden
  }
}

function calculateRowGroupSize(column: unknown) {
  if (isGrouped(column)) {
    let index = rowIndex.value
    const field = columnProp(column, 'field')
    const currentRowFieldData = resolveFieldData(props.value[index], field)
    let nextRowFieldData = currentRowFieldData
    let groupRowSpan = 0

    if (d_rowExpanded.value)
      groupRowSpan++

    while (currentRowFieldData === nextRowFieldData) {
      groupRowSpan++
      const nextRowData = props.value[++index]

      if (nextRowData) {
        nextRowFieldData = resolveFieldData(nextRowData, field)
      }
      else {
        break
      }
    }

    return groupRowSpan === 1
      ? null
      : groupRowSpan
  }
  else {
    return null
  }
}

function isGrouped(column: unknown) {
  const field = columnProp(column, 'field')

  if (props.groupRowsBy && field) {
    if (Array.isArray(props.groupRowsBy))
      return props.groupRowsBy.includes(field)
    else return props.groupRowsBy === field
  }
  else {
    return false
  }
}

function onRowGroupToggle(event: MouseEvent) {
  emit('rowgroup-toggle', { originalEvent: event, data: props.rowData })
}

function onRowClick(event: MouseEvent) {
  emit('row-click', { originalEvent: event, data: props.rowData, index: rowIndex.value })
}

function onRowDblClick(event: MouseEvent) {
  emit('row-dblclick', { originalEvent: event, data: props.rowData, index: rowIndex.value })
}

function onRowRightClick(event: MouseEvent) {
  emit('row-rightclick', { originalEvent: event, data: props.rowData, index: rowIndex.value })
}

function onRowTouchEnd(event: TouchEvent) {
  emit('row-touchend', event)
}

function onRowKeyDown(event: KeyboardEvent) {
  emit('row-keydown', { originalEvent: event, data: props.rowData, index: rowIndex.value })
}

function onRowMouseDown(event: MouseEvent) {
  emit('row-mousedown', event)
}

function onRowDragStart(event: DragEvent) {
  emit('row-dragstart', { originalEvent: event, index: rowIndex.value })
}

function onRowDragOver(event: DragEvent) {
  emit('row-dragover', { originalEvent: event, index: rowIndex.value })
}

function onRowDragLeave(event: DragEvent) {
  emit('row-dragleave', event)
}

function onRowDragEnd(event: DragEvent) {
  emit('row-dragend', event)
}

function onRowDrop(event: DragEvent) {
  emit('row-drop', event)
}

function onRowToggle(event: { originalEvent: Event, data: unknown }) {
  d_rowExpanded.value = !d_rowExpanded.value

  emit('row-toggle', { ...event, expanded: d_rowExpanded.value })
}

function onRadioChange(event: { originalEvent: Event, index: number, data: unknown }) {
  emit('radio-change', event)
}

function onCheckboxChange(event: { originalEvent: Event, index: number, data: unknown }) {
  emit('checkbox-change', event)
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
  emit('row-edit-init', event)
}

function onRowEditSave(event: DataTableRowEditSaveEvent) {
  emit('row-edit-save', event)
}

function onRowEditCancel(event: DataTableRowEditCancelEvent) {
  emit('row-edit-cancel', event)
}

function onEditingMetaChange(event: { data: object, field: string, index: number, editing: boolean }) {
  emit('editing-meta-change', event)
}

// NB: registered after the methods — the `expandedRows` watcher is
// `immediate: true` and its handler runs synchronously here, so every member
// it touches (`equals`, `d_rowExpanded`, `resolveFieldData`) must be defined.
watch(() => props.expandedRows, (newValue) => {
  d_rowExpanded.value = props.dataKey
    ? (newValue as DataTableExpandedRows)?.[resolveFieldData(props.rowData, props.dataKey)] !== undefined
    : (newValue as unknown[])?.some((d: unknown) => equals(props.rowData, d))
}, { deep: true, immediate: true })

watch(() => props.rowData, (newValue) => {
  d_rowExpanded.value = props.dataKey
    ? (props.expandedRows as DataTableExpandedRows)?.[resolveFieldData(newValue, props.dataKey)] !== undefined
    : (props.expandedRows as unknown[])?.some((d: unknown) => equals(newValue, d))
})

Object.assign(exposed, {
  d_rowExpanded,
  rowIndex,
  rowStyles,
  rowClasses,
  rowTabindex,
  isRowEditing,
  isRowGroupExpanded,
  isSelected,
  isSelectedWithContextMenu,
  shouldRenderRowGroupHeader,
  shouldRenderRowGroupFooter,
  columnsLength,
  columnProp,
  getColumnPT,
  getBodyRowPTOptions,
  shouldRenderBodyCell,
  calculateRowGroupSize,
  isGrouped,
  findIndexInSelection,
  findIndex,
  equals,
  onRowGroupToggle,
  onRowClick,
  onRowDblClick,
  onRowRightClick,
  onRowTouchEnd,
  onRowKeyDown,
  onRowMouseDown,
  onRowDragStart,
  onRowDragOver,
  onRowDragLeave,
  onRowDragEnd,
  onRowDrop,
  onRowToggle,
  onRadioChange,
  onCheckboxChange,
  onCellEditInit,
  onCellEditComplete,
  onCellEditCancel,
  onRowEditInit,
  onRowEditSave,
  onRowEditCancel,
  onEditingMetaChange,
  getVirtualScrollerProp,
})
</script>

<template>
  <template v-if="!empty">
    <tr v-if="templates.groupheader && rowGroupMode === 'subheader' && shouldRenderRowGroupHeader" :class="base.cx('rowGroupHeader')" :style="rowGroupHeaderStyle" role="row" v-bind="base.ptm('rowGroupHeader')">
      <td :colspan="columnsLength - 1" v-bind="{ ...getColumnPT('bodycell'), ...base.ptm('rowGroupHeaderCell') }">
        <button v-if="expandableRowGroups" :class="base.cx('rowToggleButton')" type="button" v-bind="base.ptm('rowToggleButton')" @click="onRowGroupToggle">
          <component :is="templates.rowtoggleicon || templates.rowgrouptogglericon" v-if="templates.rowtoggleicon || templates.rowgrouptogglericon" :expanded="isRowGroupExpanded" />
          <template v-else>
            <span v-if="isRowGroupExpanded && expandedRowIcon" :class="[base.cx('rowToggleIcon'), expandedRowIcon]" v-bind="base.ptm('rowToggleIcon')" />
            <ChevronDownIcon v-else-if="isRowGroupExpanded && !expandedRowIcon" :class="base.cx('rowToggleIcon')" v-bind="base.ptm('rowToggleIcon')" />
            <span v-else-if="!isRowGroupExpanded && collapsedRowIcon" :class="[base.cx('rowToggleIcon'), collapsedRowIcon]" v-bind="base.ptm('rowToggleIcon')" />
            <ChevronRightIcon v-else-if="!isRowGroupExpanded && !collapsedRowIcon" :class="base.cx('rowToggleIcon')" v-bind="base.ptm('rowToggleIcon')" />
          </template>
        </button>
        <component :is="templates.groupheader" :data="rowData" :index="rowIndex" />
      </td>
    </tr>
    <tr
      v-if="expandableRowGroups ? isRowGroupExpanded : true"
      :class="rowClasses"
      :style="rowStyles"
      :tabindex="rowTabindex"
      role="row"
      :aria-selected="selectionMode ? isSelected : null"
      v-bind="getBodyRowPTOptions('bodyRow')"
      :data-p-index="rowIndex"
      :data-p-selectable-row="selectionMode ? true : false"
      :data-p-selected="selection && isSelected"
      :data-p-selected-contextmenu="contextMenuSelection && isSelectedWithContextMenu"
      @click="onRowClick"
      @dblclick="onRowDblClick"
      @contextmenu="onRowRightClick"
      @touchend="onRowTouchEnd"
      @keydown.self="onRowKeyDown"
      @mousedown="onRowMouseDown"
      @dragstart="onRowDragStart"
      @dragover="onRowDragOver"
      @dragleave="onRowDragLeave"
      @dragend="onRowDragEnd"
      @drop="onRowDrop"
    >
      <template v-for="(col, i) of columns">
        <DTBodyCell
          v-if="shouldRenderBodyCell(col)"
          :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i"
          :row-data="rowData"
          :column="col"
          :row-index="rowIndex"
          :index="Number(i)"
          :selected="isSelected"
          :frozen-row="frozenRow"
          :rowspan="rowGroupMode === 'rowspan' ? calculateRowGroupSize(col) : null"
          :edit-mode="editMode"
          :editing="editMode === 'row' && isRowEditing"
          :editing-meta="editingMeta"
          :virtual-scroller-content-props="virtualScrollerContentProps"
          :aria-controls="`${expandedRowId}_${rowIndex}_expansion`"
          :name="nameAttributeSelector"
          :is-row-expanded="d_rowExpanded"
          :expanded-row-icon="expandedRowIcon"
          :collapsed-row-icon="collapsedRowIcon"
          :edit-button-props="editButtonProps"
          :unstyled="unstyled"
          :pt="pt"
          @radio-change="onRadioChange"
          @checkbox-change="onCheckboxChange"
          @row-toggle="onRowToggle"
          @cell-edit-init="onCellEditInit"
          @cell-edit-complete="onCellEditComplete"
          @cell-edit-cancel="onCellEditCancel"
          @row-edit-init="onRowEditInit"
          @row-edit-save="onRowEditSave"
          @row-edit-cancel="onRowEditCancel"
          @editing-meta-change="onEditingMetaChange"
        />
      </template>
    </tr>
    <tr v-if="templates.expansion && expandedRows && d_rowExpanded" :id="`${expandedRowId}_${rowIndex}_expansion`" :class="base.cx('rowExpansion')" role="row" v-bind="base.ptm('rowExpansion')">
      <td :colspan="columnsLength" v-bind="{ ...getColumnPT('bodycell'), ...base.ptm('rowExpansionCell') }">
        <component :is="templates.expansion" :data="rowData" :index="rowIndex" />
      </td>
    </tr>
    <tr v-if="templates.groupfooter && rowGroupMode === 'subheader' && shouldRenderRowGroupFooter" :class="base.cx('rowGroupFooter')" role="row" v-bind="base.ptm('rowGroupFooter')">
      <td :colspan="columnsLength - 1" v-bind="{ ...getColumnPT('bodycell'), ...base.ptm('rowGroupFooterCell') }">
        <component :is="templates.groupfooter" :data="rowData" :index="rowIndex" />
      </td>
    </tr>
  </template>
  <tr v-else :class="base.cx('emptyMessage')" role="row" v-bind="base.ptm('emptyMessage')">
    <td :colspan="columnsLength" v-bind="{ ...getColumnPT('bodycell'), ...base.ptm('emptyMessageCell') }">
      <component :is="templates.empty" v-if="templates.empty" />
    </td>
  </tr>
</template>
