<script setup lang="ts">
import type { PropType } from 'vue'
import type { DataTableSortMeta } from './DataTable'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import SortAltIcon from '@diatonicvue/icons/sortalt'
import SortAmountDownIcon from '@diatonicvue/icons/sortamountdown'
import SortAmountUpAltIcon from '@diatonicvue/icons/sortamountupalt'
import { getAttribute, getIndex, getNextElementSibling, getOuterWidth, getPreviousElementSibling } from 'diatonicuix/utils/dom'
import Badge from 'diatonicvue/badge'
import { computed, mergeProps, onMounted, onUpdated, reactive } from 'vue'
import DTColumnFilter from './ColumnFilter.vue'
import DTHeaderCheckbox from './HeaderCheckbox.vue'

defineOptions({
  name: 'HeaderCell',
  // The original declares `hostName: 'DataTable'` — HeaderCell has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  column: {
    type: Object,
    default: null,
  },
  index: {
    type: Number,
    default: null,
  },
  resizableColumns: {
    type: Boolean,
    default: false,
  },
  groupRowsBy: {
    type: [Array, String, Function],
    default: null,
  },
  sortMode: {
    type: String,
    default: 'single',
  },
  groupRowSortField: {
    type: [String, Function] as PropType<string | ((item: unknown) => string) | null>,
    default: null,
  },
  sortField: {
    type: [String, Function] as PropType<string | ((item: unknown) => string) | null>,
    default: null,
  },
  sortOrder: {
    type: Number as PropType<number | null>,
    default: null,
  },
  multiSortMeta: {
    type: Array as PropType<DataTableSortMeta[]>,
    default: null,
  },
  allRowsSelected: {
    type: Boolean,
    default: false,
  },
  empty: {
    type: Boolean,
    default: false,
  },
  filterDisplay: {
    type: String,
    default: null,
  },
  filters: {
    type: Object,
    default: null,
  },
  filtersStore: {
    type: Object,
    default: null,
  },
  filterColumn: {
    type: Boolean,
    default: false,
  },
  reorderableColumns: {
    type: Boolean,
    default: false,
  },
  filterInputProps: {
    type: null,
    default: null,
  },
  filterButtonProps: {
    type: null,
    default: null,
  },
})

const emit = defineEmits([
  'column-click',
  'column-mousedown',
  'column-dragstart',
  'column-dragover',
  'column-dragleave',
  'column-drop',
  'column-resizestart',
  'checkbox-change',
  'filter-change',
  'filter-apply',
  'operator-change',
  'matchmode-change',
  'constraint-add',
  'constraint-remove',
  'filter-clear',
  'apply-click',
])

// Mirrors the original's data() { styleObject } — the $data surface PT
// callbacks read (`parent.state`). Declared before useBaseComponent so the
// facade's `$data` picks it up.
const styleObject = reactive<Record<string, string>>({})
const state = reactive({ styleObject })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const columnProp = (prop: string) => getVNodeProp(props.column, prop)

const containerClass = computed(() => [
  base.cx('headerCell'),
  props.filterColumn
    ? columnProp('filterHeaderClass')
    : columnProp('headerClass'),
  columnProp('class'),
])

const containerStyle = computed(() => {
  const headerStyle = props.filterColumn
    ? columnProp('filterHeaderStyle')
    : columnProp('headerStyle')
  const columnStyle = columnProp('style')

  return columnProp('frozen')
    ? [columnStyle, headerStyle, styleObject]
    : [columnStyle, headerStyle]
})

function getMultiSortMetaIndex() {
  return props.multiSortMeta.findIndex((meta: DataTableSortMeta) => meta.field === columnProp('field') || meta.field === columnProp('sortField'))
}

function isMultiSorted() {
  return props.sortMode === 'multiple' && columnProp('sortable') && getMultiSortMetaIndex() > -1
}

function isColumnSorted() {
  return props.sortMode === 'single'
    ? props.sortField && (props.sortField === columnProp('field') || props.sortField === columnProp('sortField'))
    : isMultiSorted()
}

const sortState = computed(() => {
  let sorted = false
  let sortOrder: number | null = null

  if (props.sortMode === 'single') {
    sorted = !!props.sortField && (props.sortField === columnProp('field') || props.sortField === columnProp('sortField'))
    sortOrder = sorted ? props.sortOrder : 0
  }
  else if (props.sortMode === 'multiple') {
    const metaIndex = getMultiSortMetaIndex()

    if (metaIndex > -1) {
      sorted = true
      sortOrder = props.multiSortMeta[metaIndex].order!
    }
  }

  return {
    sorted,
    sortOrder,
  }
})

const sortableColumnIcon = computed(() => {
  const { sorted, sortOrder } = sortState.value

  if (!sorted)
    return SortAltIcon
  else if (sorted && sortOrder! > 0)
    return SortAmountUpAltIcon
  else if (sorted && sortOrder! < 0)
    return SortAmountDownIcon

  return null
})

const ariaSort = computed(() => {
  if (columnProp('sortable')) {
    const { sorted, sortOrder } = sortState.value

    if (sorted && sortOrder! < 0)
      return 'descending'
    else if (sorted && sortOrder! > 0)
      return 'ascending'
    else return 'none'
  }
  else {
    return null
  }
})

function getColumnPT(key: string) {
  const columnMetaData = {
    props: props.column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index: props.index,
      sortable: columnProp('sortable') === '' || columnProp('sortable'),
      sorted: isColumnSorted(),
      resizable: props.resizableColumns,
      size: base.hostInstance.$parentInstance?.$parentInstance?.size,
      showGridlines: base.hostInstance.$parentInstance?.$parentInstance?.showGridlines || false,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined // @todo:
}

function onClick(event: MouseEvent) {
  emit('column-click', { originalEvent: event, column: props.column })
}

function onKeyDown(event: KeyboardEvent) {
  if ((event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && (event.currentTarget as Element).nodeName === 'TH' && getAttribute(event.currentTarget as Element, 'data-p-sortable-column')) {
    emit('column-click', { originalEvent: event, column: props.column })
    event.preventDefault()
  }
}

function onMouseDown(event: MouseEvent) {
  emit('column-mousedown', { originalEvent: event, column: props.column })
}

function onDragStart(event: DragEvent) {
  emit('column-dragstart', { originalEvent: event, column: props.column })
}

function onDragOver(event: DragEvent) {
  emit('column-dragover', { originalEvent: event, column: props.column })
}

function onDragLeave(event: DragEvent) {
  emit('column-dragleave', { originalEvent: event, column: props.column })
}

function onDrop(event: DragEvent) {
  emit('column-drop', { originalEvent: event, column: props.column })
}

function onResizeStart(event: MouseEvent) {
  emit('column-resizestart', event)
}

function getBadgeValue() {
  const index = getMultiSortMetaIndex()

  return props.groupRowsBy && props.groupRowsBy === props.groupRowSortField && index > -1
    ? index
    : index + 1
}

function updateStickyPosition() {
  if (columnProp('frozen')) {
    const align = columnProp('alignFrozen')

    if (align === 'right') {
      let pos = 0
      const next = getNextElementSibling(base.hostInstance.$el, '[data-p-frozen-column="true"]') as HTMLElement

      if (next) {
        pos = getOuterWidth(next) + parseFloat(next.style.insetInlineEnd || '0')
      }

      styleObject.insetInlineEnd = `${pos}px`
    }
    else {
      let pos = 0
      const prev = getPreviousElementSibling(base.hostInstance.$el, '[data-p-frozen-column="true"]') as HTMLElement

      if (prev) {
        pos = getOuterWidth(prev) + parseFloat(prev.style.insetInlineStart || '0')
      }

      styleObject.insetInlineStart = `${pos}px`
    }

    const filterRow = base.hostInstance.$el.parentElement.nextElementSibling

    if (filterRow) {
      const index = getIndex(base.hostInstance.$el)

      if (filterRow.children[index]) {
        filterRow.children[index].style['inset-inline-start'] = styleObject['inset-inline-start']
        filterRow.children[index].style['inset-inline-end'] = styleObject['inset-inline-end']
      }
    }
  }
}

function onHeaderCheckboxChange(event: { originalEvent: Event, checked: boolean }) {
  emit('checkbox-change', event)
}

onMounted(() => {
  if (columnProp('frozen')) {
    updateStickyPosition()
  }
})

onUpdated(() => {
  if (columnProp('frozen')) {
    updateStickyPosition()
  }
})

Object.assign(exposed, {
  styleObject,
  containerClass,
  containerStyle,
  sortState,
  sortableColumnIcon,
  ariaSort,
  columnProp,
  getColumnPT,
  getColumnProp,
  onClick,
  onKeyDown,
  onMouseDown,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onResizeStart,
  getMultiSortMetaIndex,
  getBadgeValue,
  isMultiSorted,
  isColumnSorted,
  updateStickyPosition,
  onHeaderCheckboxChange,
})
</script>

<template>
  <th
    :style="containerStyle"
    :class="containerClass"
    :tabindex="columnProp('sortable') ? '0' : undefined"
    role="columnheader"
    :colspan="columnProp('colspan')"
    :rowspan="columnProp('rowspan')"
    :aria-sort="ariaSort ?? undefined"
    v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
    :data-p-sortable-column="columnProp('sortable')"
    :data-p-resizable-column="resizableColumns"
    :data-p-sorted="isColumnSorted()"
    :data-p-filter-column="filterColumn"
    :data-p-frozen-column="columnProp('frozen')"
    :data-p-reorderable-column="reorderableColumns"
    @click="onClick"
    @keydown="onKeyDown"
    @mousedown="onMouseDown"
    @dragstart="onDragStart"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <span v-if="resizableColumns && !columnProp('frozen')" :class="base.cx('columnResizer')" v-bind="getColumnPT('columnResizer')" @mousedown="onResizeStart" />
    <div :class="base.cx('columnHeaderContent')" v-bind="getColumnPT('columnHeaderContent')">
      <component :is="column.children.header" v-if="column.children && column.children.header" :column="column" />
      <span v-if="columnProp('header')" :class="base.cx('columnTitle')" v-bind="getColumnPT('columnTitle')">{{ columnProp('header') }}</span>
      <span v-if="columnProp('sortable')" v-bind="getColumnPT('sort')">
        <component :is="(column.children && column.children.sorticon) || sortableColumnIcon" :sorted="sortState.sorted" :sortOrder="sortState.sortOrder" :class="base.cx('sortIcon')" v-bind="getColumnPT('sorticon')" />
      </span>
      <Badge v-if="isMultiSorted()" :class="base.cx('pcSortBadge')" :pt="getColumnPT('pcSortBadge')" :value="getBadgeValue()" size="small" />
      <DTHeaderCheckbox
        v-if="columnProp('selectionMode') === 'multiple' && filterDisplay !== 'row'"
        :checked="allRowsSelected"
        :disabled="empty"
        :header-checkbox-icon-template="column.children && column.children.headercheckboxicon"
        :column="column"
        :unstyled="unstyled"
        :pt="pt"
        @change="onHeaderCheckboxChange"
      />
      <DTColumnFilter
        v-if="filterDisplay === 'menu' && column.children && column.children.filter"
        :field="columnProp('filterField') || columnProp('field')"
        :type="columnProp('dataType')"
        display="menu"
        :show-menu="columnProp('showFilterMenu')"
        :filter-element="column.children && column.children.filter"
        :filter-header-template="column.children && column.children.filterheader"
        :filter-footer-template="column.children && column.children.filterfooter"
        :filter-clear-template="column.children && column.children.filterclear"
        :filter-apply-template="column.children && column.children.filterapply"
        :filter-icon-template="column.children && column.children.filtericon"
        :filter-add-icon-template="column.children && column.children.filteraddicon"
        :filter-remove-icon-template="column.children && column.children.filterremoveicon"
        :filter-clear-icon-template="column.children && column.children.filterclearicon"
        :filters="filters"
        :filters-store="filtersStore"
        :filter-input-props="filterInputProps"
        :filter-button-props="filterButtonProps"
        :filter-menu-style="columnProp('filterMenuStyle')"
        :filter-menu-class="columnProp('filterMenuClass')"
        :show-operator="columnProp('showFilterOperator')"
        :show-clear-button="columnProp('showClearButton')"
        :show-apply-button="columnProp('showApplyButton')"
        :show-match-modes="columnProp('showFilterMatchModes')"
        :show-add-button="columnProp('showAddButton')"
        :match-mode-options="columnProp('filterMatchModeOptions')"
        :max-constraints="columnProp('maxConstraints')"
        :column="column"
        :unstyled="unstyled"
        :pt="pt"
        @filter-change="$emit('filter-change', $event)"
        @filter-apply="$emit('filter-apply')"
        @operator-change="$emit('operator-change', $event)"
        @matchmode-change="$emit('matchmode-change', $event)"
        @constraint-add="$emit('constraint-add', $event)"
        @constraint-remove="$emit('constraint-remove', $event)"
        @apply-click="$emit('apply-click', $event)"
      />
    </div>
  </th>
</template>
