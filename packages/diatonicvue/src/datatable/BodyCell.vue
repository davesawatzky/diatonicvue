<script setup lang="ts">
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import BarsIcon from '@diatonicvue/icons/bars'
import CheckIcon from '@diatonicvue/icons/check'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import PencilIcon from '@diatonicvue/icons/pencil'
import TimesIcon from '@diatonicvue/icons/times'
import { getAttribute, getFirstFocusableElement, getNextElementSibling, getOuterWidth, getPreviousElementSibling, invokeElementMethod } from 'diatonicuix/utils/dom'
import { resolveFieldData as resolveFieldDataUtil } from 'diatonicuix/utils/object'
import Button from 'diatonicvue/button'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import vRipple from 'diatonicvue/ripple'
import { computed, inject, mergeProps, nextTick, onBeforeUnmount, onMounted, onUpdated, reactive, ref, watch } from 'vue'
import DTCheckbox from './RowCheckbox.vue'
import DTRadioButton from './RowRadioButton.vue'

// DataTable provides `$pcDataTable` as the hostInstance proxy (target → props
// → exposed); the `loading` computed reads `.loading` (DataTable's loading
// prop).
interface PcDataTableShape {
  loading?: boolean
}

defineOptions({
  name: 'BodyCell',
  // The original declares `hostName: 'DataTable'` — BodyCell has no own style,
  // so the host walk resolves DataTable's facade (and DataTableStyle) through
  // the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  rowData: {
    type: Object as PropType<unknown>,
  },
  column: {
    type: Object,
    default: null,
  },
  frozenRow: {
    type: Boolean,
    default: false,
  },
  rowIndex: {
    type: Number,
    default: null,
  },
  index: {
    type: Number,
    default: null,
  },
  isRowExpanded: {
    type: Boolean,
    default: false,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  editing: {
    type: Boolean,
    default: false,
  },
  editingMeta: {
    type: Object,
    default: null,
  },
  editMode: {
    type: String,
    default: null,
  },
  virtualScrollerContentProps: {
    type: Object,
    default: null,
  },
  ariaControls: {
    type: String,
    default: null,
  },
  name: {
    type: String,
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
  editButtonProps: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'cell-edit-init',
  'cell-edit-complete',
  'cell-edit-cancel',
  'row-edit-init',
  'row-edit-save',
  'row-edit-cancel',
  'row-toggle',
  'radio-change',
  'checkbox-change',
  'editing-meta-change',
])

// Mirrors the original inject option — DataTable provides `$pcDataTable`
// (base.hostInstance); the `loading` computed reads it.
const $pcDataTable = inject<PcDataTableShape | undefined>('$pcDataTable', undefined)

// The original's mutable instance fields (root-level custom options) →
// closure lets with the original initial values.
let documentEditListener: ((event: MouseEvent) => void) | null = null
let selfClick = false
// OverlayEventBus's Handler contract is `(evt: unknown) => void`; the
// 'overlay-click' payload carries the clicked overlay's `target`.
let overlayEventListener: ((e: unknown) => void) | null = null
let editCompleteTimeout: ReturnType<typeof setTimeout> | null = null

// Mirrors the original's data() { d_editing, styleObject } — d_editing is a
// ref (template reads + `'$data.d_editing'` watcher rewritten below) plus the
// reactive mirror for the facade's `$data` surface PT callbacks read
// (`parent.state`), exactly like the original's reactive data() object.
const d_editing = ref(props.editing)
const styleObject = reactive<Record<string, string>>({})
const state = reactive({ d_editing, styleObject })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const columnProp = (prop: string) => getVNodeProp(props.column, prop)

// NB: hoisted above the computed block — `loading`/`loadingOptions` read it.
function getVirtualScrollerProp(option: string) {
  return props.virtualScrollerContentProps ? props.virtualScrollerContentProps[option] : null
}

const field = computed(() => columnProp('field'))

const editingRowData = computed(() => {
  return props.editingMeta[props.rowIndex] ? props.editingMeta[props.rowIndex].data : props.rowData
})

const containerClass = computed(() => [
  columnProp('bodyClass'),
  columnProp('class'),
  base.cx('bodyCell'),
])

const containerStyle = computed(() => {
  const bodyStyle = columnProp('bodyStyle')
  const columnStyle = columnProp('style')

  return columnProp('frozen')
    ? [columnStyle, bodyStyle, styleObject]
    : [columnStyle, bodyStyle]
})

const loading = computed(() => {
  return props.column.children?.loading && (getVirtualScrollerProp('loading') || $pcDataTable?.loading)
})

const loadingOptions = computed(() => {
  const getLoaderOptions = getVirtualScrollerProp('getLoaderOptions')

  return (
    getLoaderOptions
    && getLoaderOptions(props.rowIndex, {
      cellIndex: props.index,
      cellFirst: props.index === 0,
      cellLast: props.index === getVirtualScrollerProp('columns').length - 1,
      cellEven: props.index % 2 === 0,
      cellOdd: props.index % 2 !== 0,
      column: props.column,
      field: field.value,
    })
  )
})

const expandButtonAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? (props.isRowExpanded ? base.hostInstance.$diatonicvue.config.locale.aria.expandRow : base.hostInstance.$diatonicvue.config.locale.aria.collapseRow)
    : undefined
})

const initButtonAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.editRow : undefined
})

const saveButtonAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.saveEdit : undefined
})

const cancelButtonAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.cancelEdit : undefined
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
      size: base.hostInstance.$parentInstance?.$parentInstance?.size,
      showGridlines: base.hostInstance.$parentInstance?.$parentInstance?.showGridlines,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined
}

// NB: the original's local `resolveFieldData` method shadows the imported util
// of the same name — the import is aliased `resolveFieldDataUtil`; the local
// keeps the original's name for facade fidelity (template calls `resolveFieldData()`).
function resolveFieldData() {
  return resolveFieldDataUtil(props.rowData, field.value)
}

function toggleRow(event: Event) {
  emit('row-toggle', {
    originalEvent: event,
    data: props.rowData,
  })
}

function toggleRowWithRadio(event: { originalEvent: Event, data: unknown }, index: number) {
  emit('radio-change', { originalEvent: event.originalEvent, index, data: event.data })
}

function toggleRowWithCheckbox(event: { originalEvent: Event, data: unknown }, index: number) {
  emit('checkbox-change', { originalEvent: event.originalEvent, index, data: event.data })
}

function isEditable() {
  return props.column.children && props.column.children.editor != null
}

function completeEdit(event: Event, type: 'outside' | 'enter' | 'tab') {
  const completeEvent = {
    originalEvent: event,
    data: props.rowData,
    newData: editingRowData.value,
    value: (props.rowData as Record<string, unknown>)[field.value],
    newValue: editingRowData.value[field.value],
    field: field.value,
    index: props.rowIndex,
    type,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true
    },
  }

  emit('cell-edit-complete', completeEvent)

  if (!completeEvent.defaultPrevented) {
    switchCellToViewMode()
  }
}

function bindDocumentEditListener() {
  if (!documentEditListener) {
    documentEditListener = (event: MouseEvent) => {
      const target = event.target as Element

      selfClick = base.hostInstance.$el && (base.hostInstance.$el.contains(target) || target.closest('[data-pc-section="overlay"]') || target.closest('[data-pc-section="panel"]'))

      if (editCompleteTimeout) {
        clearTimeout(editCompleteTimeout)
      }

      if (!selfClick) {
        editCompleteTimeout = setTimeout(() => {
          completeEdit(event, 'outside')
        }, 1)
      }
    }

    document.addEventListener('mousedown', documentEditListener)
  }
}

function unbindDocumentEditListener() {
  if (documentEditListener) {
    document.removeEventListener('mousedown', documentEditListener)
    documentEditListener = null
    selfClick = false

    if (editCompleteTimeout) {
      clearTimeout(editCompleteTimeout)
      editCompleteTimeout = null
    }
  }
}

function switchCellToViewMode() {
  d_editing.value = false
  unbindDocumentEditListener()
  OverlayEventBus.off('overlay-click', overlayEventListener!)
  overlayEventListener = null
}

function onClick(event: MouseEvent) {
  if (props.editMode === 'cell' && isEditable()) {
    if (!d_editing.value) {
      d_editing.value = true
      bindDocumentEditListener()
      emit('cell-edit-init', {
        originalEvent: event,
        data: props.rowData,
        field: field.value,
        index: props.rowIndex,
      })

      overlayEventListener = (e: unknown) => {
        selfClick = base.hostInstance.$el && base.hostInstance.$el.contains((e as { target?: EventTarget | null }).target)
      }

      OverlayEventBus.on('overlay-click', overlayEventListener)
    }
  }
}

function findCell(element: Element | null) {
  if (element) {
    let cell: Element | null = element

    while (cell && !getAttribute(cell, 'data-p-cell-editing')) {
      cell = cell.parentElement
    }

    return cell
  }
  else {
    return null
  }
}

function findPreviousEditableColumn(cell: Element): Element | null {
  let prevCell = cell.previousElementSibling

  if (!prevCell) {
    const previousRow = cell.parentElement!.previousElementSibling

    if (previousRow) {
      prevCell = previousRow.lastElementChild
    }
  }

  if (prevCell) {
    if (getAttribute(prevCell, 'data-p-editable-column'))
      return prevCell
    else return findPreviousEditableColumn(prevCell)
  }
  else {
    return null
  }
}

function findNextEditableColumn(cell: Element): Element | null {
  let nextCell = cell.nextElementSibling

  if (!nextCell) {
    const nextRow = cell.parentElement!.nextElementSibling

    if (nextRow) {
      nextCell = nextRow.firstElementChild
    }
  }

  if (nextCell) {
    if (getAttribute(nextCell, 'data-p-editable-column'))
      return nextCell
    else return findNextEditableColumn(nextCell)
  }
  else {
    return null
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (props.editMode === 'cell') {
    switch (event.code) {
      case 'Enter':
      case 'NumpadEnter':
        completeEdit(event, 'enter')
        break

      case 'Escape':
        switchCellToViewMode()
        emit('cell-edit-cancel', {
          originalEvent: event,
          data: props.rowData,
          field: field.value,
          index: props.rowIndex,
        })
        break

      case 'Tab':
        completeEdit(event, 'tab')

        if (event.shiftKey)
          moveToPreviousCell(event)
        else moveToNextCell(event)
        break

      default:
        break
    }
  }
}

async function moveToPreviousCell(event: KeyboardEvent) {
  const currentCell = findCell(event.target as Element | null)
  const targetCell = findPreviousEditableColumn(currentCell as Element)

  if (targetCell) {
    await nextTick()
    invokeElementMethod(targetCell, 'click' as keyof Element)
    event.preventDefault()
  }
}

async function moveToNextCell(event: KeyboardEvent) {
  const currentCell = findCell(event.target as Element | null)
  const targetCell = findNextEditableColumn(currentCell as Element)

  if (targetCell) {
    await nextTick()
    invokeElementMethod(targetCell, 'click' as keyof Element)
    event.preventDefault()
  }
}

function onRowEditInit(event: MouseEvent) {
  emit('row-edit-init', {
    originalEvent: event,
    data: props.rowData,
    newData: editingRowData.value,
    field: field.value,
    index: props.rowIndex,
  })
}

function onRowEditSave(event: MouseEvent) {
  emit('row-edit-save', {
    originalEvent: event,
    data: props.rowData,
    newData: editingRowData.value,
    field: field.value,
    index: props.rowIndex,
  })
}

function onRowEditCancel(event: MouseEvent) {
  emit('row-edit-cancel', {
    originalEvent: event,
    data: props.rowData,
    newData: editingRowData.value,
    field: field.value,
    index: props.rowIndex,
  })
}

function editorInitCallback(event: Event) {
  emit('row-edit-init', {
    originalEvent: event,
    data: props.rowData,
    newData: editingRowData.value,
    field: field.value,
    index: props.rowIndex,
  })
}

function editorSaveCallback(event: Event) {
  if (props.editMode === 'row') {
    emit('row-edit-save', {
      originalEvent: event,
      data: props.rowData,
      newData: editingRowData.value,
      field: field.value,
      index: props.rowIndex,
    })
  }
  else {
    completeEdit(event, 'enter')
  }
}

function editorCancelCallback(event: Event) {
  if (props.editMode === 'row') {
    emit('row-edit-cancel', {
      originalEvent: event,
      data: props.rowData,
      newData: editingRowData.value,
      field: field.value,
      index: props.rowIndex,
    })
  }
  else {
    switchCellToViewMode()
    emit('cell-edit-cancel', {
      originalEvent: event,
      data: props.rowData,
      field: field.value,
      index: props.rowIndex,
    })
  }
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

  if (d_editing.value && (props.editMode === 'cell' || (props.editMode === 'row' && columnProp('rowEditor')))) {
    setTimeout(() => {
      const focusableEl = getFirstFocusableElement(base.hostInstance.$el) as HTMLElement

      focusableEl && focusableEl.focus()
    }, 1)
  }
})

onBeforeUnmount(() => {
  if (overlayEventListener) {
    OverlayEventBus.off('overlay-click', overlayEventListener)
    overlayEventListener = null
  }
})

// NB: the original's `'$data.d_editing'` path watcher (Vue resolves dot paths
// via a path getter) → a plain `watch(d_editing, ...)`; same fire-on-change
// semantics for every mutation source (editing watcher, onClick,
// switchCellToViewMode).
watch(() => props.editing, (newValue) => {
  d_editing.value = newValue
})

watch(d_editing, (newValue) => {
  emit('editing-meta-change', {
    data: props.rowData,
    field: field.value || `field_${props.index}`,
    index: props.rowIndex,
    editing: newValue,
  })
})

Object.assign(exposed, {
  d_editing,
  styleObject,
  editingRowData,
  field,
  containerClass,
  containerStyle,
  loading,
  loadingOptions,
  expandButtonAriaLabel,
  initButtonAriaLabel,
  saveButtonAriaLabel,
  cancelButtonAriaLabel,
  columnProp,
  getColumnPT,
  getColumnProp,
  resolveFieldData,
  toggleRow,
  toggleRowWithRadio,
  toggleRowWithCheckbox,
  isEditable,
  bindDocumentEditListener,
  unbindDocumentEditListener,
  switchCellToViewMode,
  onClick,
  completeEdit,
  onKeyDown,
  moveToPreviousCell,
  moveToNextCell,
  findCell,
  findPreviousEditableColumn,
  findNextEditableColumn,
  onRowEditInit,
  onRowEditSave,
  onRowEditCancel,
  editorInitCallback,
  editorSaveCallback,
  editorCancelCallback,
  updateStickyPosition,
  getVirtualScrollerProp,
})
</script>

<template>
  <td v-if="loading" :style="containerStyle" :class="containerClass" role="cell" v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }">
    <component :is="column.children.loading" :data="rowData" :column="column" :field="field" :index="rowIndex" :frozenRow="frozenRow" :loadingOptions="loadingOptions" />
  </td>
  <td
    v-else
    :style="containerStyle"
    :class="containerClass"
    :colspan="columnProp('colspan')"
    :rowspan="columnProp('rowspan')"
    role="cell"
    v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }"
    :data-p-selection-column="columnProp('selectionMode') != null"
    :data-p-editable-column="isEditable()"
    :data-p-cell-editing="d_editing"
    :data-p-frozen-column="columnProp('frozen')"
    @click="onClick"
    @keydown="onKeyDown"
  >
    <component
      :is="column.children.body"
      v-if="column.children && column.children.body && !d_editing"
      :data="rowData"
      :column="column"
      :field="field"
      :index="rowIndex"
      :frozenRow="frozenRow"
      :editorInitCallback="editorInitCallback"
      :rowTogglerCallback="toggleRow"
    />
    <component
      :is="column.children.editor"
      v-else-if="column.children && column.children.editor && d_editing"
      :data="editingRowData"
      :column="column"
      :field="field"
      :index="rowIndex"
      :frozenRow="frozenRow"
      :editorSaveCallback="editorSaveCallback"
      :editorCancelCallback="editorCancelCallback"
    />
    <component :is="column.children.body" v-else-if="column.children && column.children.body && !column.children.editor && d_editing" :data="editingRowData" :column="column" :field="field" :index="rowIndex" :frozenRow="frozenRow" />
    <template v-else-if="columnProp('selectionMode')">
      <DTRadioButton v-if="columnProp('selectionMode') === 'single'" :value="rowData" :name="name" :checked="selected" :column="column" :index="index" :unstyled="unstyled" :pt="pt" @change="toggleRowWithRadio($event, rowIndex)" />
      <DTCheckbox
        v-else-if="columnProp('selectionMode') === 'multiple'"
        :value="rowData"
        :checked="selected"
        :row-checkbox-icon-template="column.children && column.children.rowcheckboxicon"
        :aria-selected="selected ? true : undefined"
        :column="column"
        :index="index"
        :unstyled="unstyled"
        :pt="pt"
        @change="toggleRowWithCheckbox($event, rowIndex)"
      />
    </template>
    <template v-else-if="columnProp('rowReorder')">
      <component :is="column.children.rowreordericon" v-if="column.children && column.children.rowreordericon" :class="base.cx('reorderableRowHandle')" v-bind="getColumnPT('reorderableRowHandle')" />
      <i v-else-if="columnProp('rowReorderIcon')" :class="[base.cx('reorderableRowHandle'), columnProp('rowReorderIcon')]" v-bind="getColumnPT('reorderableRowHandle')" />
      <BarsIcon v-else :class="base.cx('reorderableRowHandle')" v-bind="getColumnPT('reorderableRowHandle')" />
    </template>
    <template v-else-if="columnProp('expander')">
      <button
        v-ripple
        :class="base.cx('rowToggleButton')"
        type="button"
        :aria-expanded="isRowExpanded"
        :aria-controls="ariaControls"
        :aria-label="expandButtonAriaLabel"
        data-p-selected="selected"
        v-bind="getColumnPT('rowToggleButton')"
        data-pc-group-section="rowactionbutton"
        @click.stop="toggleRow"
      >
        <component :is="column.children.rowtoggleicon" v-if="column.children && column.children.rowtoggleicon" :class="base.cx('rowToggleIcon')" :rowExpanded="isRowExpanded" />
        <!-- TODO: Deprecated since v4.0 -->
        <component :is="column.children.rowtogglericon" v-else-if="column.children && column.children.rowtogglericon" :class="base.cx('rowToggleIcon')" :rowExpanded="isRowExpanded" />
        <template v-else>
          <span v-if="isRowExpanded && expandedRowIcon" :class="[base.cx('rowToggleIcon'), expandedRowIcon]" />
          <ChevronDownIcon v-else-if="isRowExpanded && !expandedRowIcon" :class="base.cx('rowToggleIcon')" v-bind="getColumnPT('rowToggleIcon')" />
          <span v-else-if="!isRowExpanded && collapsedRowIcon" :class="[base.cx('rowToggleIcon'), collapsedRowIcon]" />
          <ChevronRightIcon v-else-if="!isRowExpanded && !collapsedRowIcon" :class="base.cx('rowToggleIcon')" v-bind="getColumnPT('rowToggleIcon')" />
        </template>
      </button>
    </template>
    <template v-else-if="editMode === 'row' && columnProp('rowEditor')">
      <Button
        v-if="!d_editing"
        :class="base.cx('pcRowEditorInit')"
        :aria-label="initButtonAriaLabel"
        :unstyled="unstyled"
        v-bind="editButtonProps.init"
        :pt="getColumnPT('pcRowEditorInit')"
        data-pc-group-section="rowactionbutton"
        @click="onRowEditInit"
      >
        <template #icon="slotProps">
          <component :is="(column.children && column.children.roweditoriniticon) || PencilIcon" :class="slotProps.class" v-bind="(getColumnPT('pcRowEditorInit').icon as Record<string, unknown>)" />
        </template>
      </Button>
      <Button
        v-if="d_editing"
        :class="base.cx('pcRowEditorSave')"
        :aria-label="saveButtonAriaLabel"
        :unstyled="unstyled"
        v-bind="editButtonProps.save"
        :pt="getColumnPT('pcRowEditorSave')"
        data-pc-group-section="rowactionbutton"
        @click="onRowEditSave"
      >
        <template #icon="slotProps">
          <component :is="(column.children && column.children.roweditorsaveicon) || CheckIcon" :class="slotProps.class" v-bind="(getColumnPT('pcRowEditorSave').icon as Record<string, unknown>)" />
        </template>
      </Button>
      <Button
        v-if="d_editing"
        :class="base.cx('pcRowEditorCancel')"
        :aria-label="cancelButtonAriaLabel"
        :unstyled="unstyled"
        v-bind="editButtonProps.cancel"
        :pt="getColumnPT('pcRowEditorCancel')"
        data-pc-group-section="rowactionbutton"
        @click="onRowEditCancel"
      >
        <template #icon="slotProps">
          <component :is="(column.children && column.children.roweditorcancelicon) || TimesIcon" :class="slotProps.class" v-bind="(getColumnPT('pcRowEditorCancel').icon as Record<string, unknown>)" />
        </template>
      </Button>
    </template>
    <template v-else>
      {{ resolveFieldData() }}
    </template>
  </td>
</template>
