<script setup lang="ts">
import type { PropType } from 'vue'
import type { TreeTableSortMeta } from './TreeTable'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import SortAltIcon from '@diatonicvue/icons/sortalt'
import SortAmountDownIcon from '@diatonicvue/icons/sortamountdown'
import SortAmountUpAltIcon from '@diatonicvue/icons/sortamountupalt'
import { getAttribute, getIndex, getNextElementSibling, getOuterWidth, getPreviousElementSibling } from 'diatonicuix/utils/dom'
import Badge from 'diatonicvue/badge'
import { computed, mergeProps, onMounted, onUpdated, reactive } from 'vue'

defineOptions({
  name: 'HeaderCell',
  // The original declares `hostName: 'TreeTable'` — HeaderCell has no own
  // style, so the host walk resolves TreeTable's facade (and TreeTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'TreeTable',
})

// Props verbatim from the original HeaderCell (<script setup> has no props
// inheritance; `baseComponentProps` covers pt/ptOptions/unstyled/dt).
const props = defineProps({
  ...baseComponentProps,
  column: {
    type: Object,
    default: null,
  },
  resizableColumns: {
    type: Boolean,
    default: false,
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
    type: Array as PropType<TreeTableSortMeta[]>,
    default: null,
  },
  sortMode: {
    type: String,
    default: 'single',
  },
  index: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits(['column-click', 'column-resizestart'])

// Mirrors the original's data() { styleObject } — the $data surface PT
// callbacks read (`parent.state`). Declared before useBaseComponent so the
// facade's `$data` picks it up.
const styleObject = reactive<Record<string, string>>({})
const state = reactive({ styleObject })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const containerClass = computed(() => {
  return [
    columnProp('headerClass'),
    columnProp('class'),
    base.cx('headerCell'),
  ]
})

const containerStyle = computed(() => {
  const headerStyle = columnProp('headerStyle')
  const columnStyle = columnProp('style')

  return columnProp('frozen')
    ? [columnStyle, headerStyle, styleObject]
    : [columnStyle, headerStyle]
})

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

function columnProp(prop: string) {
  return getVNodeProp(props.column, prop)
}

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
      sorted: isColumnSorted(),
      frozen: base.hostInstance.$parentInstance.scrollable && columnProp('frozen'),
      resizable: props.resizableColumns,
      scrollable: base.hostInstance.$parentInstance.scrollable,
      showGridlines: base.hostInstance.$parentInstance.showGridlines,
      size: base.hostInstance.$parentInstance?.size,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined // @todo:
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

      filterRow.children[index].style['inset-inline-start'] = styleObject['inset-inline-start']
      filterRow.children[index].style['inset-inline-end'] = styleObject['inset-inline-end']
    }
  }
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

function onResizeStart(event: MouseEvent) {
  emit('column-resizestart', event)
}

function getMultiSortMetaIndex() {
  let index = -1

  for (let i = 0; i < props.multiSortMeta.length; i++) {
    const meta = props.multiSortMeta[i]

    if (meta.field === columnProp('field') || meta.field === columnProp('sortField')) {
      index = i
      break
    }
  }

  return index
}

function isMultiSorted() {
  return columnProp('sortable') && getMultiSortMetaIndex() > -1
}

function isColumnSorted() {
  return props.sortMode === 'single'
    ? props.sortField && (props.sortField === columnProp('field') || props.sortField === columnProp('sortField'))
    : isMultiSorted()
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

// The full original public surface (data + computed + methods) on the facade
// channel.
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
  updateStickyPosition,
  onClick,
  onKeyDown,
  onResizeStart,
  getMultiSortMetaIndex,
  isMultiSorted,
  isColumnSorted,
})
</script>

<template>
  <th
    :class="containerClass"
    :style="[containerStyle]"
    :tabindex="columnProp('sortable') ? '0' : undefined"
    :aria-sort="ariaSort ?? undefined"
    role="columnheader"
    v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
    :data-p-sortable-column="columnProp('sortable')"
    :data-p-resizable-column="resizableColumns"
    :data-p-sorted="isColumnSorted()"
    :data-p-frozen-column="columnProp('frozen')"
    @click="onClick"
    @keydown="onKeyDown"
  >
    <span v-if="resizableColumns && !columnProp('frozen')" :class="base.cx('columnResizer')" v-bind="getColumnPT('columnResizer')" @mousedown="onResizeStart" />
    <div :class="base.cx('columnHeaderContent')" v-bind="getColumnPT('columnHeaderContent')">
      <component :is="column.children.header" v-if="column.children && column.children.header" :column="column" />
      <span v-if="columnProp('header')" :class="base.cx('columnTitle')" v-bind="getColumnPT('columnTitle')">{{ columnProp('header') }}</span>
      <span v-if="columnProp('sortable')" v-bind="getColumnPT('sort')">
        <component :is="(column.children && column.children.sorticon) || sortableColumnIcon" :sorted="sortState.sorted" :sortOrder="sortState.sortOrder" :class="base.cx('sortIcon')" v-bind="getColumnPT('sortIcon')" />
      </span>
      <Badge v-if="isMultiSorted()" :class="base.cx('pcSortBadge')" v-bind="getColumnPT('pcSortBadge')" :value="getMultiSortMetaIndex() + 1" size="small" />
    </div>
  </th>
</template>
