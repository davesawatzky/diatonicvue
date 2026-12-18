<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp, HelperSet } from '@diatonicvue/core/utils'
import { computed, inject, mergeProps, onBeforeUnmount, provide, reactive } from 'vue'
import FooterCell from './FooterCell.vue'

// HelperSet Row/Column wrapper reads in the PT builders below: `.props`
// (for the `.pt` passthrough) and `.children` (for HelperSet.get). Core
// HelperSet is untyped JS (phase 3) so these are local evidence shapes.
interface HelperItemShape {
  props?: { pt?: Record<string, unknown> }
  children?: unknown
}

// The only read of the injected `$parentInstance` double-hop is `.scrollable`
// (template data-p-scrollable + ptmTFootOptions context).
interface ParentInstanceShape {
  $parentInstance?: { scrollable?: boolean }
}

defineOptions({
  name: 'TableFooter',
  // The original declares `hostName: 'DataTable'` — TableFooter has no own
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
    type: Object,
    default: null,
  },
})

// Mirrors the original inject option (BaseComponent) — the template and
// `ptmTFootOptions` read `$parentInstance?.$parentInstance?.scrollable`
// (double-hop: TableFooter -> DataTable provider).
const $parentInstance = inject<ParentInstanceShape | undefined>('$parentInstance', undefined)

// Mirrors the original's data() HelperSets — reactive() so the nested Set is
// instrumented and the Row/Column wrappers' `.add()` re-renders are tracked,
// exactly like the original's reactive data() object.
const d_footerRows = reactive(new HelperSet({ type: 'Row' }))
const d_footerColumns = reactive(new HelperSet({ type: 'Column' }))
const state = reactive({ d_footerRows, d_footerColumns })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

provide('$rows', d_footerRows)
provide('$columns', d_footerColumns)

const columnProp = (col: unknown, prop: string) => getVNodeProp(col, prop)

const hasFooter = computed(() => {
  let hasFooter = false

  if (props.columnGroup) {
    hasFooter = true
  }
  else if (props.columns) {
    for (const col of Object.values(props.columns)) {
      if (columnProp(col, 'footer') || (col.children && col.children.footer)) {
        hasFooter = true
        break
      }
    }
  }

  return hasFooter
})

const ptmTFootOptions = computed(() => {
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
      type: 'footer',
      scrollable: ptmTFootOptions.value.context.scrollable,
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

function getFooterRows() {
  return d_footerRows?.get(props.columnGroup, props.columnGroup.children)
}

function getFooterColumns(row: HelperItemShape) {
  return d_footerColumns?.get(row, row.children)
}

onBeforeUnmount(() => {
  d_footerRows.clear()
  d_footerColumns.clear()
})

Object.assign(exposed, {
  hasFooter,
  ptmTFootOptions,
  columnProp,
  getColumnGroupPT,
  getColumnGroupProps,
  getRowPT,
  getRowProp,
  getFooterRows,
  getFooterColumns,
})
</script>

<template>
  <tfoot
    v-if="hasFooter"
    :class="base.cx('tfoot')"
    :style="base.sx('tfoot')"
    role="rowgroup"
    v-bind="columnGroup ? { ...base.ptm('tfoot', ptmTFootOptions), ...getColumnGroupPT('root') } : base.ptm('tfoot', ptmTFootOptions)"
    :data-p-scrollable="$parentInstance?.$parentInstance?.scrollable"
    data-pc-section="tfoot"
  >
    <tr v-if="!columnGroup" role="row" v-bind="base.ptm('footerRow')">
      <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
        <FooterCell v-if="!columnProp(col, 'hidden')" :column="col" :pt="pt" />
      </template>
    </tr>
    <template v-else>
      <tr v-for="(row, i) of getFooterRows()" :key="i" role="row" v-bind="{ ...base.ptm('footerRow'), ...getRowPT(row, 'root', i) }">
        <template v-for="(col, j) of getFooterColumns(row)" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || j">
          <FooterCell v-if="!columnProp(col, 'hidden')" :column="col" :index="i" :pt="pt" />
        </template>
      </tr>
    </template>
  </tfoot>
</template>
