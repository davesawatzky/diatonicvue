<script setup lang="ts">
import type { TreeNode as TreeNodeType } from 'diatonicvue/treenode'
import type { TreeExpandedKeys, TreeNodeDropEvent, TreeSelectionKeys } from './Tree'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import SearchIcon from '@diatonicvue/icons/search'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import { cn } from 'diatonicuix/utils'
import { isFunction, resolveFieldData } from 'diatonicuix/utils/object'
import IconField from 'diatonicvue/iconfield'
import InputIcon from 'diatonicvue/inputicon'
import InputText from 'diatonicvue/inputtext'
import TreeStyle from 'diatonicvue/tree/style'
import { computed, inject, onBeforeUnmount, onMounted, provide, reactive, watch } from 'vue'
import { useTreeDragDropService } from './TreeDragDropService'
import TreeNode from './TreeNode.vue'

defineOptions({
  name: 'Tree',
  inheritAttrs: false,
})

// Props verbatim from BaseTree.vue (<script setup> has no props inheritance;
// the original Tree extended BaseTree which carried BaseComponent's props and
// `style: TreeStyle` — the style is passed to useBaseComponent below).
const props = defineProps({
  ...baseComponentProps,
  value: {
    type: null,
    default: null,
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
  filter: {
    type: Boolean,
    default: false,
  },
  filterBy: {
    type: [String, Function],
    default: 'label',
  },
  filterMode: {
    type: String,
    default: 'lenient',
  },
  filterPlaceholder: {
    type: String,
    default: null,
  },
  filterLocale: {
    type: String,
    default: undefined,
  },
  highlightOnSelect: {
    type: Boolean,
    default: false,
  },
  scrollHeight: {
    type: String,
    default: null,
  },
  level: {
    type: Number,
    default: 0,
  },
  draggableNodes: {
    type: Boolean,
    default: null,
  },
  droppableNodes: {
    type: Boolean,
    default: null,
  },
  draggableScope: {
    type: [String, Array],
    default: null,
  },
  droppableScope: {
    type: [String, Array],
    default: null,
  },
  validateDrop: {
    type: Boolean,
    default: false,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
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
  'filter',
  'node-drop',
  'node-dragenter',
  'node-dragleave',
  'update:value',
  'drag-enter',
  'drag-leave',
])

// Internal payload types: the drag service's startDrag event (TreeDragEvent),
// the node-click relay shape (TreeClickEvent — TreeNode.vue emits it), and
// the shared filter-params object (TreeFilterParams).

interface TreeDragEvent {
  node: TreeNodeType
  subNodes: TreeNodeType[]
  index: number
  scope: string | unknown[] | null
}

interface TreeClickEvent {
  originalEvent: MouseEvent
  nodeTouched: boolean
  node: TreeNodeType
}

interface TreeFilterParams {
  searchFields: Array<string | ((...args: unknown[]) => unknown)>
  filterText: string
  strict: boolean
}

// The original's mutable non-reactive instance fields (root-level custom
// options `dragDropService`/`dragStartCleanup`/`dragStopCleanup`) → closure
// lets (exact Options semantics: no reactivity, persist across renders). NB:
// the option-level `= null` initializers were dead — Vue never proxies unknown
// options, so the first read was `undefined` (verified empirically) → lets
// carry no initializer.
let dragDropService: ReturnType<typeof useTreeDragDropService> | null
let dragStartCleanup: (() => void) | null
let dragStopCleanup: (() => void) | null

// Mirrors the original's `data()` state; backs the `$params.state`/`$data`
// channel (TreeStyle's root reads `state.dragHover`) and the exposed channel
// TreeNode reads through `$pcTree`.
const state = reactive({
  d_expandedKeys: (props.expandedKeys || {}) as TreeExpandedKeys,
  filterValue: null as string | null,
  dragNode: null as TreeNodeType | null,
  dragNodeSubNodes: null as TreeNodeType[] | null,
  dragNodeIndex: null as number | null,
  dragNodeScope: null as string | unknown[] | null,
  dragHover: null as boolean | null,
})

// Facade-read members for TreeNode's `$pcTree.*` reads and the style
// callbacks; filled after their definitions (TabView precedent).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: TreeStyle, exposed, state })

// Provide $pcTree and $parentInstance (mirroring BaseTree's provide topology)
// so TreeNode and legacy $parentInstance consumers see this instance.
provide('$pcTree', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// BaseTreeSelect provides `$pcTreeSelect` (unchanged Options API component);
// the original Tree injected it to suppress the empty message.
const $pcTreeSelect = inject('$pcTreeSelect', null)

const filteredValue = computed(() => {
  const filteredNodes: TreeNodeType[] = []
  const searchFields = isFunction(props.filterBy)
    ? [props.filterBy]
    : (props.filterBy as string).split(',')
  const filterText = state.filterValue!.trim().toLocaleLowerCase(props.filterLocale)
  const strict = props.filterMode === 'strict'

  for (const node of props.value) {
    const _node = { ...node }
    const paramsWithoutNode = { searchFields, filterText, strict }

    if (
      (strict && (findFilteredNodes(_node, paramsWithoutNode) || isFilterMatched(_node, paramsWithoutNode)))
      || (!strict && (isFilterMatched(_node, paramsWithoutNode) || findFilteredNodes(_node, paramsWithoutNode)))
    ) {
      filteredNodes.push(_node)
    }
  }

  return filteredNodes
})

const valueToRender = computed(() => {
  if (state.filterValue && state.filterValue.trim().length > 0)
    return filteredValue.value
  else return props.value
})

const empty = computed(() => {
  return !valueToRender.value || valueToRender.value.length === 0
})

const emptyMessageText = computed(() => {
  return base.hostInstance.$diatonicvue.config?.locale?.emptyMessage || ''
})

const containerDataP = computed(() => {
  return cn({
    loading: props.loading,
    scrollable: props.scrollHeight === 'flex',
  })
})

const wrapperDataP = computed(() => {
  return cn({
    scrollable: props.scrollHeight === 'flex',
  })
})

watch(() => props.expandedKeys, (newValue) => {
  state.d_expandedKeys = newValue
})

watch(() => props.droppableNodes, (newValue) => {
  if (newValue) {
    initDragDropService()
  }
  else {
    cleanupDragDropService()
  }
})

onMounted(() => {
  if (props.droppableNodes) {
    initDragDropService()
  }
})

onBeforeUnmount(() => {
  cleanupDragDropService()
})

function initDragDropService() {
  if (dragDropService)
    return

  dragDropService = useTreeDragDropService()

  dragStartCleanup = dragDropService.onDragStart((event: TreeDragEvent) => {
    state.dragNode = event.node
    state.dragNodeSubNodes = event.subNodes
    state.dragNodeIndex = event.index
    state.dragNodeScope = event.scope
  })

  dragStopCleanup = dragDropService.onDragStop(() => {
    state.dragNode = null
    state.dragNodeSubNodes = null
    state.dragNodeIndex = null
    state.dragNodeScope = null
    state.dragHover = false
  })
}

function cleanupDragDropService() {
  if (dragStartCleanup) {
    dragStartCleanup()
    dragStartCleanup = null
  }

  if (dragStopCleanup) {
    dragStopCleanup()
    dragStopCleanup = null
  }

  dragDropService = null
}

function onNodeToggle(node: TreeNodeType) {
  const key = node.key

  if (state.d_expandedKeys[key]) {
    delete state.d_expandedKeys[key]
    emit('node-collapse', node)
  }
  else {
    state.d_expandedKeys[key] = true
    emit('node-expand', node)
  }

  state.d_expandedKeys = { ...state.d_expandedKeys }
  emit('update:expandedKeys', state.d_expandedKeys)
}

function onNodeClick(event: TreeClickEvent) {
  if (props.selectionMode != null && event.node.selectable !== false) {
    const metaSelection = event.nodeTouched ? false : props.metaKeySelection
    const _selectionKeys = metaSelection
      ? handleSelectionWithMetaKey(event)
      : handleSelectionWithoutMetaKey(event)

    emit('update:selectionKeys', _selectionKeys)
  }
}

function onCheckboxChange(event: { node: TreeNodeType, check: boolean, selectionKeys: TreeSelectionKeys }) {
  emit('update:selectionKeys', event.selectionKeys)

  if (event.check)
    emit('node-select', event.node)
  else emit('node-unselect', event.node)
}

function handleSelectionWithMetaKey(event: TreeClickEvent) {
  const originalEvent = event.originalEvent
  const node = event.node
  const metaKey = originalEvent.metaKey || originalEvent.ctrlKey
  const selected = isNodeSelected(node)
  let _selectionKeys

  if (selected && metaKey) {
    if (isSingleSelectionMode()) {
      _selectionKeys = {}
    }
    else {
      _selectionKeys = { ...props.selectionKeys }
      delete _selectionKeys[node.key]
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

    _selectionKeys[node.key] = true
    emit('node-select', node)
  }

  return _selectionKeys
}

function handleSelectionWithoutMetaKey(event: TreeClickEvent) {
  const node = event.node
  const selected = isNodeSelected(node)
  let _selectionKeys: TreeSelectionKeys

  if (isSingleSelectionMode()) {
    if (selected) {
      _selectionKeys = {}
      emit('node-unselect', node)
    }
    else {
      _selectionKeys = {}
      _selectionKeys[node.key] = true
      emit('node-select', node)
    }
  }
  else {
    if (selected) {
      _selectionKeys = { ...props.selectionKeys }
      delete _selectionKeys[node.key]

      emit('node-unselect', node)
    }
    else {
      _selectionKeys = props.selectionKeys
        ? { ...props.selectionKeys }
        : {}
      _selectionKeys[node.key] = true

      emit('node-select', node)
    }
  }

  return _selectionKeys
}

function isSingleSelectionMode() {
  return props.selectionMode === 'single'
}

function isMultipleSelectionMode() {
  return props.selectionMode === 'multiple'
}

function isNodeSelected(node: TreeNodeType) {
  return props.selectionMode && props.selectionKeys
    ? props.selectionKeys[node.key] === true
    : false
}

// NB: dead in the original (no caller — the checkbox flow reads TreeNode's own
// `checked`); kept for API parity.
function isChecked(node: TreeNodeType) {
  return props.selectionKeys
    ? props.selectionKeys[node.key] && (props.selectionKeys[node.key] as { checked: boolean, partialChecked: boolean }).checked
    : false
}

function isNodeLeaf(node: TreeNodeType) {
  return node.leaf === false
    ? false
    : !(node.children && node.children.length)
}

function onFilterKeyup(event: KeyboardEvent) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter') {
    event.preventDefault()
  }

  emit('filter', { originalEvent: event, value: (event.target as HTMLInputElement).value, filteredNodes: valueToRender.value })
}

function findFilteredNodes(node: TreeNodeType, paramsWithoutNode: TreeFilterParams) {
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

function isFilterMatched(node: TreeNodeType, { searchFields, filterText, strict }: TreeFilterParams) {
  let matched = false

  for (const field of searchFields) {
    const fieldValue = String(resolveFieldData(node, field)).toLocaleLowerCase(props.filterLocale)

    if (fieldValue.includes(filterText)) {
      matched = true
    }
  }

  if (!matched || (strict && !isNodeLeaf(node))) {
    matched = findFilteredNodes(node, { searchFields, filterText, strict }) || matched
  }

  return matched
}

function onNodeDrop(event: TreeNodeDropEvent) {
  emit('node-drop', event)
}

function onNodeDragEnter(event: { node: TreeNodeType }) {
  emit('node-dragenter', event)
}

function onNodeDragLeave(event: { node: TreeNodeType }) {
  emit('node-dragleave', event)
}

function onValueChanged(event: { nodes: TreeNodeType[] }) {
  state.dragNodeSubNodes!.splice(state.dragNodeIndex!, 1)
  emit('update:value', event.nodes)
}

function isDescendantOf(node: TreeNodeType, target: TreeNodeType) {
  if (!node || !node.children) {
    return false
  }

  for (const child of node.children) {
    if (child === target || isDescendantOf(child, target)) {
      return true
    }
  }

  return false
}

function allowDrop(dragNode: TreeNodeType | null, dropNode: TreeNodeType | null, dragNodeScope: string | unknown[] | null) {
  if (!dragNode) {
    return false
  }

  if (!isValidDragScope(dragNodeScope)) {
    return false
  }

  if (dropNode && (dragNode === dropNode || isDescendantOf(dragNode, dropNode))) {
    return false
  }

  return true
}

function allowNodeDrop(dropNode: TreeNodeType | null) {
  return allowDrop(state.dragNode, dropNode, state.dragNodeScope)
}

function hasCommonScope(dragScope: string | unknown[] | null, dropScope: string | unknown[] | null) {
  if (dragScope === null && dropScope === null) {
    return true
  }
  else if (dragScope === null || dropScope === null) {
    return false
  }

  if (typeof dropScope === 'string') {
    if (typeof dragScope === 'string') {
      return dragScope === dropScope
    }
    else if (Array.isArray(dragScope)) {
      return dragScope.includes(dropScope)
    }
  }
  else if (Array.isArray(dropScope)) {
    if (typeof dragScope === 'string') {
      return dropScope.includes(dragScope)
    }
    else if (Array.isArray(dragScope)) {
      for (const ds of dragScope) {
        if (dropScope.includes(ds)) {
          return true
        }
      }
      return false
    }
  }

  return false
}

function isValidDragScope(dragScope: string | unknown[] | null) {
  if (props.droppableScope === null) {
    return true
  }

  return hasCommonScope(dragScope, props.droppableScope)
}

function isSameTreeScope(dragScope: string | unknown[] | null) {
  return hasCommonScope(dragScope, props.draggableScope)
}

function onDragOver(event: DragEvent) {
  if (props.droppableNodes && allowDrop(state.dragNode, null, state.dragNodeScope)) {
    event.dataTransfer!.dropEffect = 'copy'
  }
  else {
    event.dataTransfer!.dropEffect = 'none'
  }

  event.preventDefault()
}

function onDragEnter(event: DragEvent) {
  if (props.droppableNodes && allowDrop(state.dragNode, null, state.dragNodeScope)) {
    state.dragHover = true

    emit('drag-enter', {
      originalEvent: event,
      value: props.value,
      dragNode: state.dragNode,
      dragNodeScope: state.dragNodeScope,
    })
  }
}

function onDragLeave(event: DragEvent) {
  if (props.droppableNodes) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()

    if (event.x >= parseInt(String(rect.right)) || event.x <= parseInt(String(rect.left)) || event.y >= parseInt(String(rect.bottom)) || event.y <= parseInt(String(rect.top))) {
      state.dragHover = false
    }

    emit('drag-leave', {
      originalEvent: event,
      value: props.value,
      dragNode: state.dragNode,
      dragNodeScope: state.dragNodeScope,
    })
  }
}

function processTreeDrop(dragNode: TreeNodeType, dragNodeIndex: number) {
  state.dragNodeSubNodes!.splice(dragNodeIndex, 1)
  const newValue = [
    ...(props.value || []),
    dragNode,
  ]
  emit('update:value', newValue)

  dragDropService!.stopDrag({
    node: dragNode,
  })
}

function onDrop(event: DragEvent) {
  if (props.droppableNodes) {
    event.preventDefault()
    const dragNode = state.dragNode

    if (allowDrop(dragNode, null, state.dragNodeScope)) {
      const dragNodeIndex = state.dragNodeIndex

      if (isSameTreeScope(state.dragNodeScope)) {
        dragDropService!.stopDrag({
          node: dragNode,
        })

        return
      }

      if (props.validateDrop) {
        emit('node-drop', {
          originalEvent: event,
          value: props.value,
          dragNode,
          dropNode: null,
          index: dragNodeIndex,
          accept: () => {
            processTreeDrop(dragNode!, dragNodeIndex!)
          },
        })
      }
      else {
        emit('node-drop', {
          originalEvent: event,
          value: props.value,
          dragNode,
          dropNode: null,
          index: dragNodeIndex,
        })

        processTreeDrop(dragNode!, dragNodeIndex!)
      }
    }
  }
}

// Facade-read surface for TreeNode (its `$pcTree` inject resolves to this
// component's host facade): drag state refs stay live through the facade's
// unref-on-read; `dragDropService` is a closure let reassigned by
// init/cleanup — a computed would cache its first (empty) value forever, so
// it gets a live getter instead (Object.assign would copy the null value at
// fill time).
Object.defineProperties(exposed, {
  dragDropService: {
    get: () => dragDropService,
    enumerable: true,
    configurable: true,
  },
})

Object.assign(exposed, {
  allowNodeDrop,
  dragNode: computed(() => state.dragNode),
  dragNodeIndex: computed(() => state.dragNodeIndex),
  dragNodeSubNodes: computed(() => state.dragNodeSubNodes),
  dragNodeScope: computed(() => state.dragNodeScope),
})
</script>

<template>
  <div :class="base.cx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')" @dragover="onDragOver" @dragenter="onDragEnter" @dragleave="onDragLeave" @drop="onDrop">
    <transition name="p-overlay-mask">
      <div v-if="loading && loadingMode === 'mask'" :class="base.cx('mask')" v-bind="base.ptm('mask')">
        <slot name="loadingicon" :class="base.cx('loadingIcon')">
          <i v-if="loadingIcon" class="di-spin" :class="[base.cx('loadingIcon'), loadingIcon]" v-bind="base.ptm('loadingIcon')" />
          <SpinnerIcon v-else spin :class="base.cx('loadingIcon')" v-bind="base.ptm('loadingIcon')" />
        </slot>
      </div>
    </transition>
    <IconField v-if="filter" :unstyled="unstyled" :pt="{ ...base.ptm('pcFilter'), ...base.ptm('pcFilterContainer') }" :class="base.cx('pcFilterContainer')">
      <InputText v-model="state.filterValue" autocomplete="off" :class="base.cx('pcFilterInput')" :placeholder="filterPlaceholder" :unstyled="unstyled" :pt="base.ptm('pcFilterInput')" @keyup="onFilterKeyup" />
      <InputIcon :unstyled="unstyled" :pt="base.ptm('pcFilterIconContainer')">
        <!-- TODO: searchicon deprecated since v4.0 -->
        <slot :name="$slots.filtericon ? 'filtericon' : 'searchicon'" :class="base.cx('filterIcon')">
          <SearchIcon :class="base.cx('filterIcon')" v-bind="base.ptm('filterIcon')" />
        </slot>
      </InputIcon>
    </IconField>
    <div :class="base.cx('wrapper')" :style="{ maxHeight: scrollHeight }" :data-p="wrapperDataP" v-bind="base.ptm('wrapper')">
      <slot name="header" :value="value" :expandedKeys="expandedKeys" :selectionKeys="selectionKeys" />
      <ul v-if="!empty" :class="base.cx('rootChildren')" role="tree" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="base.ptm('rootChildren')">
        <TreeNode
          v-for="(node, index) of valueToRender"
          :key="node.key"
          :node="node"
          :root-nodes="valueToRender"
          :templates="$slots"
          :level="level + 1"
          :index="index"
          :expanded-keys="state.d_expandedKeys"
          :selection-mode="selectionMode"
          :selection-keys="selectionKeys"
          :loading-mode="loadingMode"
          :draggable-nodes="draggableNodes"
          :droppable-nodes="droppableNodes"
          :draggable-scope="draggableScope"
          :validate-drop="validateDrop"
          :unstyled="unstyled"
          :pt="pt"
          @node-toggle="onNodeToggle"
          @node-click="onNodeClick"
          @checkbox-change="onCheckboxChange"
          @node-drop="onNodeDrop"
          @node-dragenter="onNodeDragEnter"
          @node-dragleave="onNodeDragLeave"
          @value-change="onValueChanged"
        />
      </ul>
      <div v-else-if="empty && !$pcTreeSelect" :class="base.cx('emptyMessage')" v-bind="base.ptm('emptyMessage')">
        <slot name="empty">
          {{ emptyMessageText }}
        </slot>
      </div>
      <slot name="footer" :value="value" :expandedKeys="expandedKeys" :selectionKeys="selectionKeys" />
    </div>
  </div>
</template>
