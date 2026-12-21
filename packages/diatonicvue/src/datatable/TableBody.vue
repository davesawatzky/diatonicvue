<script setup lang="ts">
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { getOuterHeight } from 'diatonicuix/utils/dom'
import { resolveFieldData } from 'diatonicuix/utils/object'
import { computed, onMounted, onUpdated, reactive } from 'vue'
import BodyRow from './BodyRow.vue'

defineOptions({
  name: 'TableBody',
  // The original declares `hostName: 'DataTable'` — TableBody has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Array as PropType<unknown[]>,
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
  rowHover: {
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
  rowClass: {
    type: null,
    default: null,
  },
  rowStyle: {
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
})

defineEmits([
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

// Mirrors the original's data() { rowGroupHeaderStyleObject } — the $data
// surface PT callbacks read (`parent.state`). Declared before useBaseComponent
// so the facade's `$data` picks it up.
const rowGroupHeaderStyleObject = reactive<Record<string, string>>({})
const state = reactive({ rowGroupHeaderStyleObject })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

// Template reads `$id`/`$attrSelector` (BaseComponent computeds in the
// original) — mirrored as setup bindings so the template stays unchanged.
const $id = computed(() => base.hostInstance.$id)
const $attrSelector = base.hostInstance.$attrSelector

const rowGroupHeaderStyle = computed(() => {
  if (props.scrollable) {
    return { top: rowGroupHeaderStyleObject.top }
  }

  return null
})

const bodyContentStyle = computed(() => {
  return getVirtualScrollerProp('contentStyle')
})

const ptmTBodyOptions = computed(() => {
  return {
    context: {
      scrollable: base.hostInstance.$parentInstance?.$parentInstance?.scrollable,
    },
  }
})

const dataP = computed(() => {
  return cn({
    hoverable: props.rowHover || props.selectionMode,
    frozen: props.frozenRow,
  })
})

function getRowKey(rowData: unknown, rowIndex: number) {
  return props.dataKey
    ? resolveFieldData(rowData, props.dataKey)
    : rowIndex
}

function updateFrozenRowStickyPosition() {
  base.hostInstance.$el.style.top = `${getOuterHeight(base.hostInstance.$el.previousElementSibling)}px`
}

function updateFrozenRowGroupHeaderStickyPosition() {
  const tableHeaderHeight = getOuterHeight(base.hostInstance.$el.previousElementSibling)

  rowGroupHeaderStyleObject.top = `${tableHeaderHeight}px`
}

function getVirtualScrollerProp(option: string, options?: Record<string, unknown> | null) {
  options = options || props.virtualScrollerContentProps

  return options ? options[option] : null
}

function bodyRef(el: HTMLElement | null) {
  // For VirtualScroller
  const contentRef = getVirtualScrollerProp('contentRef') as ((el: HTMLElement | null) => void) | null

  contentRef && contentRef(el)
}

onMounted(() => {
  if (props.frozenRow) {
    updateFrozenRowStickyPosition()
  }

  if (props.scrollable && props.rowGroupMode === 'subheader') {
    updateFrozenRowGroupHeaderStickyPosition()
  }
})

onUpdated(() => {
  if (props.frozenRow) {
    updateFrozenRowStickyPosition()
  }

  if (props.scrollable && props.rowGroupMode === 'subheader') {
    updateFrozenRowGroupHeaderStickyPosition()
  }
})

Object.assign(exposed, {
  rowGroupHeaderStyleObject,
  rowGroupHeaderStyle,
  bodyContentStyle,
  ptmTBodyOptions,
  dataP,
  getRowKey,
  updateFrozenRowStickyPosition,
  updateFrozenRowGroupHeaderStickyPosition,
  getVirtualScrollerProp,
  bodyRef,
})
</script>

<template>
  <tbody :ref="bodyRef" :class="base.cx('tbody')" role="rowgroup" :style="bodyContentStyle" :data-p="dataP" v-bind="base.ptm('tbody', ptmTBodyOptions)">
    <template v-if="!empty">
      <template v-for="(rowData, rowIndex) of value" :key="getRowKey(rowData, rowIndex)">
        <BodyRow
          :row-data="rowData"
          :index="rowIndex"
          :value="value"
          :columns="columns"
          :frozen-row="frozenRow"
          :empty="empty"
          :first="first"
          :data-key="dataKey"
          :selection="selection"
          :selection-keys="selectionKeys"
          :selection-mode="selectionMode"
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
          :editing-row-keys="editingRowKeys"
          :templates="templates"
          :edit-button-props="editButtonProps"
          :virtual-scroller-content-props="virtualScrollerContentProps"
          :is-virtual-scroller-disabled="isVirtualScrollerDisabled"
          :editing-meta="editingMeta"
          :row-group-header-style="rowGroupHeaderStyle"
          :expanded-row-id="$id"
          :name-attribute-selector="$attrSelector"
          :unstyled="unstyled"
          :pt="pt"
          @rowgroup-toggle="$emit('rowgroup-toggle', $event)"
          @row-click="$emit('row-click', $event)"
          @row-dblclick="$emit('row-dblclick', $event)"
          @row-rightclick="$emit('row-rightclick', $event)"
          @row-touchend="$emit('row-touchend', $event)"
          @row-keydown="$emit('row-keydown', $event)"
          @row-mousedown="$emit('row-mousedown', $event)"
          @row-dragstart="$emit('row-dragstart', $event)"
          @row-dragover="$emit('row-dragover', $event)"
          @row-dragleave="$emit('row-dragleave', $event)"
          @row-dragend="$emit('row-dragend', $event)"
          @row-drop="$emit('row-drop', $event)"
          @row-toggle="$emit('row-toggle', $event)"
          @radio-change="$emit('radio-change', $event)"
          @checkbox-change="$emit('checkbox-change', $event)"
          @cell-edit-init="$emit('cell-edit-init', $event)"
          @cell-edit-complete="$emit('cell-edit-complete', $event)"
          @cell-edit-cancel="$emit('cell-edit-cancel', $event)"
          @row-edit-init="$emit('row-edit-init', $event)"
          @row-edit-save="$emit('row-edit-save', $event)"
          @row-edit-cancel="$emit('row-edit-cancel', $event)"
          @editing-meta-change="$emit('editing-meta-change', $event)"
        />
      </template>
    </template>
    <BodyRow v-else :empty="empty" :columns="columns" :templates="templates" :unstyled="unstyled" :pt="pt" />
  </tbody>
</template>
