<script setup lang="ts">
import type { PropType } from 'vue'
import type { DataTableSortMeta } from './DataTable'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp, HelperSet } from '@diatonicvue/core/utils'
import { computed, inject, mergeProps, onBeforeUnmount, provide, reactive } from 'vue'
import FilterHeaderCell from './FilterHeaderCell.vue'
import HeaderCell from './HeaderCell.vue'

// HelperSet Row/Column wrapper reads in the PT builders below: `.props`
// (for the `.pt` passthrough) and `.children` (for HelperSet.get). Core
// HelperSet is untyped JS (phase 3) so these are local evidence shapes.
interface HelperItemShape {
  props?: { pt?: Record<string, unknown> }
  children?: unknown
}

// The only read of the injected `$parentInstance` double-hop is `.scrollable`
// (template data-p-scrollable + ptmTHeadOptions context).
interface ParentInstanceShape {
  $parentInstance?: { scrollable?: boolean }
}

defineOptions({
  name: 'TableHeader',
  // The original declares `hostName: 'DataTable'` — TableHeader has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  columnGroup: {
    type: null,
    default: null,
  },
  columns: {
    type: null,
    default: null,
  },
  rowGroupMode: {
    type: String,
    default: null,
  },
  groupRowsBy: {
    type: [Array, String, Function],
    default: null,
  },
  resizableColumns: {
    type: Boolean,
    default: false,
  },
  allRowsSelected: {
    type: Boolean,
    default: false,
  },
  empty: {
    type: Boolean,
    default: false,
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
  reorderableColumns: {
    type: Boolean,
    default: false,
  },
  first: {
    type: Number,
    default: 0,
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

defineEmits([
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

// Mirrors the original inject option (BaseComponent) — the template and the
// PT builders read `$parentInstance?.$parentInstance?.scrollable` (double-hop:
// TableHeader -> DataTable provider).
const $parentInstance = inject<ParentInstanceShape | undefined>('$parentInstance', undefined)

// Mirrors the original's data() HelperSets — reactive() so the nested Set is
// instrumented and the Row/Column wrappers' `.add()` re-renders are tracked,
// exactly like the original's reactive data() object.
const d_headerRows = reactive(new HelperSet({ type: 'Row' }))
const d_headerColumns = reactive(new HelperSet({ type: 'Column' }))
const state = reactive({ d_headerRows, d_headerColumns })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

provide('$rows', d_headerRows)
provide('$columns', d_headerColumns)

const columnProp = (col: unknown, prop: string) => getVNodeProp(col, prop)

const ptmTHeadOptions = computed(() => {
  return {
    context: {
      scrollable: $parentInstance?.$parentInstance?.scrollable,
    },
  }
})

function getColumnGroupPT(key: string) {
  const columnGroupMetaData = {
    props: getColumnGroupProps(),
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      type: 'header',
      scrollable: $parentInstance?.$parentInstance?.scrollable,
    },
  }

  return mergeProps(base.ptm(`columnGroup.${key}`, { columnGroup: columnGroupMetaData }), base.ptm(`columnGroup.${key}`, columnGroupMetaData), base.ptmo(getColumnGroupProps(), key, columnGroupMetaData))
}

function getColumnGroupProps() {
  return props.columnGroup && props.columnGroup.props && props.columnGroup.props.pt
    ? props.columnGroup.props.pt
    : undefined // @todo
}

function getRowPT(row: HelperItemShape, key: string, index: number) {
  const rowMetaData = {
    props: row.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index,
    },
  }

  return mergeProps(base.ptm(`row.${key}`, { row: rowMetaData }), base.ptm(`row.${key}`, rowMetaData), base.ptmo(getRowProp(row), key, rowMetaData))
}

function getRowProp(row: HelperItemShape) {
  return row.props && row.props.pt
    ? row.props.pt
    : undefined // @todo
}

function getColumnPT(column: HelperItemShape, key: string, index: number) {
  const columnMetaData = {
    props: column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(column), key, columnMetaData))
}

function getColumnProp(column: HelperItemShape) {
  return column.props && column.props.pt
    ? column.props.pt
    : undefined // @todo
}

function getFilterColumnHeaderClass(column: unknown) {
  return [
    base.cx('headerCell', { column }),
    columnProp(column, 'filterHeaderClass'),
    columnProp(column, 'class'),
  ]
}

function getFilterColumnHeaderStyle(column: unknown) {
  return [
    columnProp(column, 'filterHeaderStyle'),
    columnProp(column, 'style'),
  ]
}

function getHeaderRows() {
  return d_headerRows?.get(props.columnGroup, props.columnGroup.children)
}

function getHeaderColumns(row: HelperItemShape) {
  return d_headerColumns?.get(row, row.children)
}

onBeforeUnmount(() => {
  d_headerRows.clear()
  d_headerColumns.clear()
})

Object.assign(exposed, {
  ptmTHeadOptions,
  columnProp,
  getColumnGroupPT,
  getColumnGroupProps,
  getRowPT,
  getRowProp,
  getColumnPT,
  getColumnProp,
  getFilterColumnHeaderClass,
  getFilterColumnHeaderStyle,
  getHeaderRows,
  getHeaderColumns,
})
</script>

<template>
  <thead
    :class="base.cx('thead')"
    :style="base.sx('thead')"
    role="rowgroup"
    v-bind="columnGroup ? { ...base.ptm('thead', ptmTHeadOptions), ...getColumnGroupPT('root') } : base.ptm('thead', ptmTHeadOptions)"
    :data-p-scrollable="$parentInstance?.$parentInstance?.scrollable"
    data-pc-section="thead"
  >
    <template v-if="!columnGroup">
      <tr role="row" v-bind="base.ptm('headerRow')">
        <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
          <HeaderCell
            v-if="!columnProp(col, 'hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp(col, 'field'))"
            :column="col"
            :index="Number(i)"
            :group-rows-by="groupRowsBy"
            :group-row-sort-field="groupRowSortField"
            :reorderable-columns="reorderableColumns"
            :resizable-columns="resizableColumns"
            :sort-mode="sortMode"
            :sort-field="sortField"
            :sort-order="sortOrder"
            :multi-sort-meta="multiSortMeta"
            :all-rows-selected="allRowsSelected"
            :empty="empty"
            :filters="filters"
            :filter-display="filterDisplay"
            :filters-store="filtersStore"
            :filter-input-props="filterInputProps"
            :filter-button-props="filterButtonProps"
            :first="first"
            :unstyled="unstyled"
            :pt="pt"
            @column-click="$emit('column-click', $event)"
            @column-mousedown="$emit('column-mousedown', $event)"
            @column-dragstart="$emit('column-dragstart', $event)"
            @column-dragover="$emit('column-dragover', $event)"
            @column-dragleave="$emit('column-dragleave', $event)"
            @column-drop="$emit('column-drop', $event)"
            @column-resizestart="$emit('column-resizestart', $event)"
            @checkbox-change="$emit('checkbox-change', $event)"
            @filter-change="$emit('filter-change', $event)"
            @filter-apply="$emit('filter-apply')"
            @operator-change="$emit('operator-change', $event)"
            @matchmode-change="$emit('matchmode-change', $event)"
            @constraint-add="$emit('constraint-add', $event)"
            @constraint-remove="$emit('constraint-remove', $event)"
            @apply-click="$emit('apply-click', $event)"
          />
        </template>
      </tr>
    </template>
    <template v-else>
      <tr v-for="(row, i) of getHeaderRows()" :key="i" role="row" v-bind="{ ...base.ptm('headerRow'), ...getRowPT(row, 'root', i) }">
        <template v-for="(col, j) of getHeaderColumns(row)" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || j">
          <HeaderCell
            v-if="!columnProp(col, 'hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp(col, 'field')) && typeof col.children !== 'string'"
            :column="col"
            :group-rows-by="groupRowsBy"
            :group-row-sort-field="groupRowSortField"
            :sort-mode="sortMode"
            :sort-field="sortField"
            :sort-order="sortOrder"
            :multi-sort-meta="multiSortMeta"
            :all-rows-selected="allRowsSelected"
            :empty="empty"
            :filters="filters"
            :filter-display="filterDisplay"
            :filters-store="filtersStore"
            :filter-input-props="filterInputProps"
            :filter-button-props="filterButtonProps"
            :unstyled="unstyled"
            :pt="pt"
            @column-click="$emit('column-click', $event)"
            @column-mousedown="$emit('column-mousedown', $event)"
            @checkbox-change="$emit('checkbox-change', $event)"
            @filter-change="$emit('filter-change', $event)"
            @filter-apply="$emit('filter-apply')"
            @operator-change="$emit('operator-change', $event)"
            @matchmode-change="$emit('matchmode-change', $event)"
            @constraint-add="$emit('constraint-add', $event)"
            @constraint-remove="$emit('constraint-remove', $event)"
            @apply-click="$emit('apply-click', $event)"
          />
        </template>
      </tr>
    </template>
    <tr v-if="filterDisplay === 'row'" role="row" v-bind="base.ptm('headerRow')">
      <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
        <FilterHeaderCell
          v-if="!columnProp(col, 'hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp(col, 'field'))"
          :column="col"
          :index="Number(i)"
          :all-rows-selected="allRowsSelected"
          :empty="empty"
          display="row"
          :filters="filters"
          :filters-store="filtersStore"
          :filter-input-props="filterInputProps"
          :filter-button-props="filterButtonProps"
          :unstyled="unstyled"
          :pt="pt"
          @filter-change="$emit('filter-change', $event)"
          @filter-apply="$emit('filter-apply')"
          @operator-change="$emit('operator-change', $event)"
          @matchmode-change="$emit('matchmode-change', $event)"
          @constraint-add="$emit('constraint-add', $event)"
          @constraint-remove="$emit('constraint-remove', $event)"
          @apply-click="$emit('apply-click', $event)"
          @checkbox-change="$emit('checkbox-change', $event)"
        />
      </template>
    </tr>
  </thead>
</template>
