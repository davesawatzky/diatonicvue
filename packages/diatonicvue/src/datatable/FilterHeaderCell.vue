<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from 'diatonicuix/utils/dom'
import { computed, mergeProps, onMounted, onUpdated, reactive } from 'vue'
import ColumnFilter from './ColumnFilter.vue'
import HeaderCheckbox from './HeaderCheckbox.vue'

defineOptions({
  name: 'FilterHeaderCell',
  // The original declares `hostName: 'DataTable'` — FilterHeaderCell has no own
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
  allRowsSelected: {
    type: Boolean,
    default: false,
  },
  empty: {
    type: Boolean,
    default: false,
  },
  display: {
    type: String,
    default: 'row',
  },
  filters: {
    type: Object,
    default: null,
  },
  filtersStore: {
    type: Object,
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
  'checkbox-change',
  'filter-change',
  'filter-apply',
  'operator-change',
  'matchmode-change',
  'constraint-add',
  'constraint-remove',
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

const getFilterColumnHeaderClass = computed(() => [
  base.cx('headerCell', { column: props.column }),
  columnProp('filterHeaderClass'),
  columnProp('class'),
])

const getFilterColumnHeaderStyle = computed(() => {
  return columnProp('frozen')
    ? [
        columnProp('filterHeaderStyle'),
        columnProp('style'),
        styleObject,
      ]
    : [
        columnProp('filterHeaderStyle'),
        columnProp('style'),
      ]
})

function getColumnPT(key: string) {
  if (!props.column)
    return null

  const columnMetaData = {
    props: props.column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index: props.index,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined // @todo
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
  }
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
  getFilterColumnHeaderClass,
  getFilterColumnHeaderStyle,
  columnProp,
  getColumnPT,
  getColumnProp,
  updateStickyPosition,
})
</script>

<template>
  <th
    v-if="!columnProp('hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp('field'))"
    :style="getFilterColumnHeaderStyle"
    :class="getFilterColumnHeaderClass"
    v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
    :data-p-frozen-column="columnProp('frozen')"
  >
    <HeaderCheckbox v-if="columnProp('selectionMode') === 'multiple'" :checked="allRowsSelected" :disabled="empty" :column="column" :unstyled="unstyled" :pt="pt" @change="$emit('checkbox-change', $event)" />
    <ColumnFilter
      v-if="column.children && column.children.filter"
      :field="columnProp('filterField') || columnProp('field')"
      :type="columnProp('dataType')"
      display="row"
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
  </th>
</template>
