<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import type { TreeTableSelectionKeys } from './TreeTable'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import { find, findSingle, focus, getAttribute, isClickable } from 'diatonicuix/utils/dom'
import { equals, resolveFieldData } from 'diatonicuix/utils/object'
import { computed, nextTick, ref } from 'vue'
import TTBodyCell from './BodyCell.vue'

defineOptions({
  name: 'TreeTableRow',
  // The original declares `hostName: 'TreeTable'` — TreeTableRow has no own
  // style, so the host walk resolves TreeTable's facade (and TreeTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'TreeTable',
})

// Props verbatim from the original TreeTableRow (<script setup> has no props
// inheritance; `baseComponentProps` covers pt/ptOptions/unstyled/dt).
const props = defineProps({
  ...baseComponentProps,
  node: {
    type: null,
    default: null,
  },
  dataKey: {
    type: [String, Function],
    default: 'key',
  },
  parentNode: {
    type: null,
    default: null,
  },
  columns: {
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
  level: {
    type: Number,
    default: 0,
  },
  indentation: {
    type: Number,
    default: 1,
  },
  tabindex: {
    type: Number,
    default: -1,
  },
  ariaSetSize: {
    type: Number,
    default: null,
  },
  ariaPosInset: {
    type: Number,
    default: null,
  },
  loadingMode: {
    type: String,
    default: 'mask',
  },
  templates: {
    type: Object,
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
})

const emit = defineEmits([
  'node-click',
  'node-toggle',
  'checkbox-change',
  'nodeClick',
  'nodeToggle',
  'checkboxChange',
  'row-rightclick',
  'rowRightclick',
])

// NB verbatim quirk: the original declares `nodeTouched: false` as a root-level
// custom option (a sibling of `emits`/`computed`; the original has no `data()`
// block). Vue does not surface unknown options on the instance, so the original's
// `this.nodeTouched` is `undefined` until first assigned — the first row click
// hits `nodeTouched === false ? -1 : 0` with `undefined` and lands on tabIndex 0
// (the host reads a falsy `event.nodeTouched`, so selection is unaffected). Left
// uninitialized to reproduce that exactly — do NOT initialize to `false`.
let nodeTouched: boolean | undefined

// Template ref — renamed from the original `node` (collides with the `node`
// prop; PickList rule).
const nodeRef = ref()

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { exposed })

const containerClass = computed(() => {
  return [
    props.node.styleClass,
    base.cx('row'),
  ]
})

const expanded = computed(() => {
  return props.expandedKeys && props.expandedKeys[nodeKey(props.node)] === true
})

const leaf = computed(() => {
  return props.node.leaf === false
    ? false
    : !(props.node.children && props.node.children.length)
})

const selected = computed(() => {
  return props.selectionMode && props.selectionKeys
    ? props.selectionKeys[nodeKey(props.node)] === true
    : false
})

const isSelectedWithContextMenu = computed(() => {
  if (props.node && props.contextMenuSelection) {
    return equals(props.node, props.contextMenuSelection, props.dataKey as string)
  }

  return false
})

const checked = computed(() => {
  return props.selectionKeys
    ? props.selectionKeys[nodeKey(props.node)] && props.selectionKeys[nodeKey(props.node)].checked
    : false
})

const partialChecked = computed(() => {
  return props.selectionKeys
    ? props.selectionKeys[nodeKey(props.node)] && props.selectionKeys[nodeKey(props.node)].partialChecked
    : false
})

const getAriaSelected = computed(() => {
  return props.selectionMode === 'single' || props.selectionMode === 'multiple'
    ? selected.value
    : null
})

const ptmOptions = computed(() => {
  return {
    context: {
      selectable: base.hostInstance.$parentInstance.rowHover || base.hostInstance.$parentInstance.rowSelectionMode,
      selected: selected.value,
      scrollable: base.hostInstance.$parentInstance.scrollable,
    },
  }
})

function columnProp(col: unknown, prop: string) {
  return getVNodeProp(col, prop)
}

function toggle() {
  emit('node-toggle', props.node)
}

function onClick(event: MouseEvent) {
  const target = event.target as Element

  if (isClickable(target) || getAttribute(target, 'data-pc-section') === 'nodetogglebutton' || getAttribute(target, 'data-pc-section') === 'nodetoggleicon' || target.tagName === 'path') {
    return
  }

  setTabIndexForSelectionMode(event, nodeTouched)

  emit('node-click', {
    originalEvent: event,
    nodeTouched,
    node: props.node,
  })
  nodeTouched = false
}

function onRowRightClick(event: MouseEvent) {
  emit('row-rightclick', {
    originalEvent: event,
    node: props.node,
  })
}

function onTouchEnd() {
  nodeTouched = true
}

function nodeKey(node: TreeNode) {
  return resolveFieldData(node, props.dataKey)
}

// NB: `_item` underscore-prefixed — the Enter-path call dropped its 2nd arg
// (onEnterKey takes 1 param), orphaning it. The template binds bare
// `onKeyDown`, so `item` was always undefined at runtime anyway.
function onKeyDown(event: KeyboardEvent, _item?: unknown) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
      break

    case 'ArrowLeft':
      onArrowLeftKey(event)
      break

    case 'ArrowRight':
      onArrowRightKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      if (!isClickable(event.target as Element)) {
        onEnterKey(event)
      }

      break

    case 'Tab':
      onTabKey()
      break

    default:
      break
  }
}

function onArrowDownKey(event: KeyboardEvent) {
  const currentTarget = event.currentTarget as Element
  const nextElementSibling = currentTarget.nextElementSibling

  nextElementSibling && focusRowChange(currentTarget, nextElementSibling)

  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  const currentTarget = event.currentTarget as Element
  const previousElementSibling = currentTarget.previousElementSibling

  previousElementSibling && focusRowChange(currentTarget, previousElementSibling)

  event.preventDefault()
}

function onArrowRightKey(event: KeyboardEvent) {
  const ishiddenIcon = (findSingle(event.currentTarget as Element, 'button') as HTMLElement).style.visibility === 'hidden'
  const togglerElement = findSingle(nodeRef.value, '[data-pc-section="nodetogglebutton"]') as HTMLElement

  if (ishiddenIcon)
    return

  !expanded.value && togglerElement.click()

  nextTick(() => {
    onArrowDownKey(event)
  })

  event.preventDefault()
}

function onArrowLeftKey(event: KeyboardEvent) {
  if (props.level === 0 && !expanded.value) {
    return
  }

  const currentTarget = event.currentTarget as Element
  const ishiddenIcon = (findSingle(currentTarget, 'button') as HTMLElement).style.visibility === 'hidden'
  const togglerElement = findSingle(currentTarget, '[data-pc-section="nodetogglebutton"]') as HTMLElement

  if (expanded.value && !ishiddenIcon) {
    togglerElement.click()

    return
  }

  const target = findBeforeClickableNode(currentTarget)

  target && focusRowChange(currentTarget, target)
}

function onHomeKey(event: KeyboardEvent) {
  const findFirstElement = findSingle((event.currentTarget as Element).parentElement!, `tr[aria-level="${props.level + 1}"]`)

  findFirstElement && focus(findFirstElement as HTMLElement)

  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  const nodes = find((event.currentTarget as Element).parentElement!, `tr[aria-level="${props.level + 1}"]`)
  const findFirstElement = nodes[nodes.length - 1]

  focus(findFirstElement as HTMLElement)

  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  event.preventDefault()
  setTabIndexForSelectionMode(event, nodeTouched)

  if (props.selectionMode === 'checkbox') {
    toggleCheckbox()

    return
  }

  emit('node-click', {
    originalEvent: event,
    nodeTouched,
    node: props.node,
  })

  nodeTouched = false
}

// NB verbatim quirk: the original declares `onTabKey()` with no parameter but
// is invoked with the event — kept as-is.
function onTabKey() {
  const rows = [
    ...(find(nodeRef.value.parentElement, 'tr') as HTMLElement[]),
  ]
  const hasSelectedRow = rows.some(row => getAttribute(row, 'data-p-selected') || row.getAttribute('aria-checked') === 'true')

  rows.forEach((row) => {
    row.tabIndex = -1
  })

  if (hasSelectedRow) {
    const selectedNodes = rows.filter(node => getAttribute(node, 'data-p-selected') || node.getAttribute('aria-checked') === 'true')

    selectedNodes[0].tabIndex = 0

    return
  }

  rows[0].tabIndex = 0
}

function focusRowChange(firstFocusableRow: Element, currentFocusedRow: Element) {
  ;(firstFocusableRow as HTMLElement).tabIndex = '-1' as unknown as number
  ;(currentFocusedRow as HTMLElement).tabIndex = '0' as unknown as number
  focus(currentFocusedRow as HTMLElement)
}

function findBeforeClickableNode(node: Element): Element | null {
  const prevNode = node.previousElementSibling

  if (prevNode) {
    const prevNodeButton = prevNode.querySelector<HTMLElement>('button')

    if (prevNodeButton && prevNodeButton.style.visibility !== 'hidden') {
      return prevNode
    }

    return findBeforeClickableNode(prevNode)
  }

  return null
}

function toggleCheckbox() {
  const _selectionKeys = props.selectionKeys
    ? { ...props.selectionKeys }
    : {}
  const _check = !checked.value

  propagateDown(props.node, _check, _selectionKeys)

  emit('checkbox-change', {
    node: props.node,
    check: _check,
    selectionKeys: _selectionKeys,
  })
}

function propagateDown(node: TreeNode, check: boolean, selectionKeys: TreeTableSelectionKeys) {
  if (check)
    selectionKeys[nodeKey(node)] = { checked: true, partialChecked: false }
  else delete selectionKeys[nodeKey(node)]

  if (node.children && node.children.length) {
    for (const child of node.children) {
      propagateDown(child, check, selectionKeys)
    }
  }
}

// NB: near-duplicate of onCheckboxChange() in the original — both kept.
function propagateUp(event: { node: TreeNode, check: boolean, selectionKeys: Record<string, { checked: boolean, partialChecked: boolean }> }) {
  const check = event.check
  const _selectionKeys = { ...event.selectionKeys }
  let checkedChildCount = 0
  let childPartialSelected = false

  for (const child of props.node.children) {
    if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].checked)
      checkedChildCount++
    else if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].partialChecked)
      childPartialSelected = true
  }

  if (check && checkedChildCount === props.node.children.length) {
    _selectionKeys[nodeKey(props.node)] = { checked: true, partialChecked: false }
  }
  else {
    if (!check) {
      delete _selectionKeys[nodeKey(props.node)]
    }

    if (childPartialSelected || (checkedChildCount > 0 && checkedChildCount !== props.node.children.length))
      _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: true }
    else _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: false }
  }

  emit('checkbox-change', {
    node: event.node,
    check: event.check,
    selectionKeys: _selectionKeys,
  })
}

function onCheckboxChange(event: { node: TreeNode, check: boolean, selectionKeys: Record<string, { checked: boolean, partialChecked: boolean }> }) {
  const check = event.check
  const _selectionKeys = { ...event.selectionKeys }
  let checkedChildCount = 0
  let childPartialSelected = false

  for (const child of props.node.children) {
    if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].checked)
      checkedChildCount++
    else if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].partialChecked)
      childPartialSelected = true
  }

  if (check && checkedChildCount === props.node.children.length) {
    _selectionKeys[nodeKey(props.node)] = { checked: true, partialChecked: false }
  }
  else {
    if (!check) {
      delete _selectionKeys[nodeKey(props.node)]
    }

    if (childPartialSelected || (checkedChildCount > 0 && checkedChildCount !== props.node.children.length))
      _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: true }
    else _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: false }
  }

  emit('checkbox-change', {
    node: event.node,
    check: event.check,
    selectionKeys: _selectionKeys,
  })
}

function setTabIndexForSelectionMode(event: MouseEvent | KeyboardEvent, nodeTouched: boolean | undefined) {
  if (props.selectionMode !== null) {
    const elements = [
      ...(find(nodeRef.value.parentElement, 'tr') as HTMLElement[]),
    ]

    ;(event.currentTarget as HTMLElement).tabIndex = nodeTouched === false
      ? -1
      : 0

    if (elements.every(element => element.tabIndex === -1)) {
      elements[0].tabIndex = 0
    }
  }
}

// The full original public surface (computed + methods) on the facade
// channel — `selected` is read by BodyCell's getColumnPT through the parent
// instance's exposed surface.
Object.assign(exposed, {
  containerClass,
  expanded,
  leaf,
  selected,
  isSelectedWithContextMenu,
  checked,
  partialChecked,
  getAriaSelected,
  ptmOptions,
  columnProp,
  toggle,
  onClick,
  onRowRightClick,
  onTouchEnd,
  nodeKey,
  onKeyDown,
  onArrowDownKey,
  onArrowUpKey,
  onArrowRightKey,
  onArrowLeftKey,
  onHomeKey,
  onEndKey,
  onEnterKey,
  onTabKey,
  focusRowChange,
  findBeforeClickableNode,
  toggleCheckbox,
  propagateDown,
  propagateUp,
  onCheckboxChange,
  setTabIndexForSelectionMode,
})
</script>

<template>
  <tr
    ref="nodeRef"
    :class="containerClass"
    :style="node.style"
    :tabindex="tabindex"
    role="row"
    :aria-expanded="node.children && node.children.length ? expanded : undefined"
    :aria-level="level + 1"
    :aria-setsize="ariaSetSize"
    :aria-posinset="ariaPosInset"
    :aria-selected="getAriaSelected"
    :aria-checked="checked || undefined"
    v-bind="base.ptm('row', ptmOptions)"
    :data-p-selected="selected"
    :data-p-selected-contextmenu="contextMenuSelection && isSelectedWithContextMenu"
    @click="onClick"
    @keydown="onKeyDown"
    @touchend="onTouchEnd"
    @contextmenu="onRowRightClick"
  >
    <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
      <TTBodyCell
        v-if="!columnProp(col, 'hidden')"
        :column="col"
        :node="node"
        :level="level"
        :leaf="leaf"
        :indentation="indentation"
        :expanded="expanded"
        :selection-mode="selectionMode"
        :checked="checked"
        :partial-checked="partialChecked"
        :templates="templates"
        :index="Number(i)"
        :loading-mode="loadingMode"
        :unstyled="unstyled"
        :pt="pt"
        @node-toggle="$emit('node-toggle', $event)"
        @checkbox-toggle="toggleCheckbox"
      />
    </template>
  </tr>
  <template v-if="expanded && node.children && node.children.length">
    <TreeTableRow
      v-for="childNode of node.children"
      :key="nodeKey(childNode)"
      :data-key="dataKey"
      :columns="columns"
      :node="childNode"
      :parent-node="node"
      :level="level + 1"
      :expanded-keys="expandedKeys"
      :selection-mode="selectionMode"
      :selection-keys="selectionKeys"
      :context-menu="contextMenu"
      :context-menu-selection="contextMenuSelection"
      :indentation="indentation"
      :aria-pos-inset="node.children.indexOf(childNode) + 1"
      :aria-set-size="node.children.length"
      :templates="templates"
      :unstyled="unstyled"
      :pt="pt"
      @node-toggle="$emit('node-toggle', $event)"
      @node-click="$emit('node-click', $event)"
      @row-rightclick="$emit('row-rightclick', $event)"
      @checkbox-change="onCheckboxChange"
    />
  </template>
</template>
