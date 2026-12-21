<script setup lang="ts">
import type { TreeNode as TreeNodeType } from 'diatonicvue/treenode'
import type { TreeSelectionKeys } from './Tree'
import type { useTreeDragDropService } from './TreeDragDropService'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import { find, findSingle, getAttribute, getOuterHeight, getOuterWidth } from 'diatonicuix/utils'
import Checkbox from 'diatonicvue/checkbox'
import vRipple from 'diatonicvue/ripple'
import { computed, inject, nextTick, onMounted, reactive, ref } from 'vue'
import TreeNode from './TreeNode.vue'

defineOptions({
  name: 'TreeNode',
  // hostName: the original declares `hostName: 'Tree'` on itself — the node
  // has no own style, so the host walk resolves Tree's facade (and its
  // TreeStyle) through the `$parentInstance` chain.
  hostName: 'Tree',
})

// NB: the original's `CheckIcon`/`MinusIcon` imports were registered but
// unused (no template reference) → deleted.
// Directive: the original registered `directives: { ripple: Ripple }` →
// `vRipple` import (Tab.vue precedent).
// NB: the template's `:is` fallbacks bind the imported components
// (ChevronDownIcon/ChevronRightIcon) instead of the original's string names —
// string `:is` names do not resolve against <script setup> bindings at runtime
// (resolveDynamicComponent → resolveAsset checks registrations, not setup scope).

// Props verbatim from the original TreeNode (<script setup> has no props
// inheritance; the original extended BaseComponent whose props come from
// baseComponentProps). NB: the `index: null` shorthand is kept verbatim —
// normalizePropsOptions turns it into `{ type: null }` exactly as before.
const props = defineProps({
  ...baseComponentProps,
  node: {
    type: null,
    default: null,
  },
  parentNode: {
    type: null,
    default: null,
  },
  rootNodes: {
    type: Object,
    default: null,
  },
  expandedKeys: {
    type: null,
    default: null,
  },
  loadingMode: {
    type: String,
    default: 'mask',
  },
  selectionKeys: {
    type: null,
    default: null,
  },
  selectionMode: {
    type: String,
    default: null,
  },
  templates: {
    type: null,
    default: null,
  },
  level: {
    type: Number,
    default: null,
  },
  draggableScope: {
    type: [String, Array],
    default: null,
  },
  draggableNodes: {
    type: Boolean,
    default: null,
  },
  droppableNodes: {
    type: Boolean,
    default: null,
  },
  validateDrop: {
    type: Boolean,
    default: false,
  },
  index: null,
})

const emit = defineEmits([
  'node-toggle',
  'node-click',
  'checkbox-change',
  'node-drop',
  'value-change',
  'node-dragenter',
  'node-dragleave',
])

// The shape of Tree's host facade this component reads through `$pcTree`
// (Tree provides `base.hostInstance` — untyped in core — so this
// interface is the read-side contract: unref-on-read drag state through the
// facade, the drag-service closure let behind a live getter (Tree.vue), and
// allowNodeDrop).
interface TreeHostFacade {
  allowNodeDrop: (dropNode: TreeNodeType | null) => boolean
  dragNode: TreeNodeType | null
  dragNodeIndex: number | null
  dragNodeSubNodes: TreeNodeType[] | null
  dragDropService: ReturnType<typeof useTreeDragDropService> | null
}

// NB: the original declares `nodeTouched: false` / `toggleClicked: false` as
// root-level custom options — dead declarations: Vue never proxies unknown
// options, so the first read returned `undefined` and later reads/writes went
// through the public proxy's ctx (verified empirically). Closure lets WITHOUT
// initializers mirror that exactly (the `=== false` check in
// setTabIndexForSelectionMode distinguishes undefined from false); the option
// declarations are deleted.
let nodeTouched: boolean | undefined
let toggleClicked: boolean | undefined

// Mirrors the original's `data()` state; backs the `$params.state`/`$data`
// channel.
const state = reactive({
  isPrevDropPointHovered: false,
  isNextDropPointHovered: false,
  isNodeDropHovered: false,
})

// Template ref for the node's <li> (the original read `this.$refs.currentNode`).
const currentNode = ref<HTMLElement | null>(null)

// Facade-read surface for TreeStyle's node/nodeContent callbacks (`instance.leaf`,
// `instance.selectable`, ...); `node` resolves via the facade's props step and
// `$parentInstance` via the facade target. Filled after the definitions
// (TabView precedent).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { exposed, state })

// The original injects `$pcTree` (provided by Tree). NB: the local const is
// NAMED `$pcTree` to mirror the original's inject option — but the template
// bindings compile setup-scope consts through `__isBinding`, so this must be
// the RAW host (not a facade proxy) for the style callbacks' `instance.leaf`
// reads to work. `$pcTree` is provided by Tree as `base.hostInstance` →
// re-providing it unchanged keeps the chain identical to the original.
const $pcTree = inject<TreeHostFacade | undefined>('$pcTree', undefined)

const hasChildren = computed(() => {
  return props.node.children && props.node.children.length > 0
})

const expanded = computed(() => {
  return props.expandedKeys && props.expandedKeys[props.node.key] === true
})

const leaf = computed(() => {
  return props.node.leaf === false
    ? false
    : !(props.node.children && props.node.children.length)
})

const selectable = computed(() => {
  return props.node.selectable === false
    ? false
    : props.selectionMode != null
})

const selected = computed(() => {
  return props.selectionMode && props.selectionKeys
    ? props.selectionKeys[props.node.key] === true
    : false
})

const checkboxMode = computed(() => {
  return props.selectionMode === 'checkbox' && props.node.selectable !== false
})

const checked = computed(() => {
  return props.selectionKeys
    ? props.selectionKeys[props.node.key] && (props.selectionKeys[props.node.key] as { checked: boolean, partialChecked: boolean }).checked
    : false
})

const partialChecked = computed(() => {
  return props.selectionKeys
    ? props.selectionKeys[props.node.key] && (props.selectionKeys[props.node.key] as { checked: boolean, partialChecked: boolean }).partialChecked
    : false
})

const ariaChecked = computed(() => {
  return props.selectionMode === 'single' || props.selectionMode === 'multiple'
    ? selected.value
    : undefined
})

const ariaSelected = computed(() => {
  return checkboxMode.value ? checked.value : undefined
})

const isPrevDropPointActive = computed(() => {
  return state.isPrevDropPointHovered && isDroppable.value
})

const isNextDropPointActive = computed(() => {
  return state.isNextDropPointHovered && isDroppable.value
})

const dropPosition = computed(() => {
  return isPrevDropPointActive.value
    ? -1
    : isNextDropPointActive.value ? 1 : 0
})

const subNodes = computed(() => {
  return props.parentNode ? props.parentNode.children : props.rootNodes
})

const isDraggable = computed(() => {
  return props.draggableNodes
})

const isDroppable = computed(() => {
  return props.droppableNodes && $pcTree!.allowNodeDrop(props.node)
})

const isNodeDraggable = computed(() => {
  return props.node?.draggable !== false && isDraggable.value
})

const isNodeDroppable = computed(() => {
  return props.node?.droppable !== false && isDroppable.value
})

const isNodeDropActive = computed(() => {
  return state.isNodeDropHovered && isNodeDroppable.value
})

onMounted(() => {
  setAllNodesTabIndexes()
})

function toggle() {
  emit('node-toggle', props.node)
  toggleClicked = true
}

// NB: the public type is `label?: string` only, but the original supported
// function labels — the cast preserves that legacy branch (erasure-identical).
function label(node: TreeNodeType) {
  return typeof node.label === 'function'
    ? (node.label as () => string)()
    : node.label
}

function onChildNodeToggle(node: TreeNodeType) {
  emit('node-toggle', node)
}

function getPTOptions(key: string) {
  return base.ptm(key, {
    context: {
      node: props.node,
      index: props.index,
      expanded: expanded.value,
      selected: selected.value,
      checked: checked.value,
      partialChecked: partialChecked.value,
      leaf: leaf.value,
    },
  })
}

function onClick(event: MouseEvent | KeyboardEvent) {
  if (toggleClicked || getAttribute(event.target as Element, '[data-pc-section="nodetogglebutton"]') || getAttribute((event.target as HTMLElement).parentElement!, '[data-pc-section="nodetogglebutton"]')) {
    toggleClicked = false

    return
  }

  if (isCheckboxSelectionMode()) {
    if (props.node.selectable != false) {
      toggleCheckbox()
    }
  }
  else {
    emit('node-click', {
      originalEvent: event,
      nodeTouched,
      node: props.node,
    })
  }

  nodeTouched = false
}

function onChildNodeClick(event: { originalEvent: MouseEvent | KeyboardEvent, nodeTouched: boolean | undefined, node: TreeNodeType }) {
  emit('node-click', event)
}

function onTouchEnd() {
  nodeTouched = true
}

function onKeyDown(event: KeyboardEvent) {
  if (!isSameNode(event))
    return

  switch (event.code) {
    case 'Tab':
      onTabKey()

      break

    case 'ArrowDown':
      onArrowDown(event)

      break

    case 'ArrowUp':
      onArrowUp(event)

      break

    case 'ArrowRight':
      onArrowRight(event)

      break

    case 'ArrowLeft':
      onArrowLeft(event)

      break

    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      onEnterKey(event)

      break

    default:
      break
  }
}

function onArrowDown(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  const nodeElement = target.getAttribute('data-pc-section') === 'nodetogglebutton'
    ? target.closest('[role="treeitem"]')!
    : target
  const listElement = nodeElement.children[1]

  if (listElement) {
    focusRowChange(nodeElement, listElement.children[0])
  }
  else {
    if (nodeElement.nextElementSibling) {
      focusRowChange(nodeElement, nodeElement.nextElementSibling)
    }
    else {
      const nextSiblingAncestor = findNextSiblingOfAncestor(nodeElement)

      if (nextSiblingAncestor) {
        focusRowChange(nodeElement, nextSiblingAncestor)
      }
    }
  }

  event.preventDefault()
}

function onArrowUp(event: KeyboardEvent) {
  const nodeElement = event.target as HTMLElement

  if (nodeElement.previousElementSibling) {
    focusRowChange(nodeElement, nodeElement.previousElementSibling, findLastVisibleDescendant(nodeElement.previousElementSibling))
  }
  else {
    const parentNodeElement = getParentNodeElement(nodeElement)

    if (parentNodeElement) {
      focusRowChange(nodeElement, parentNodeElement)
    }
  }

  event.preventDefault()
}

function onArrowRight(event: KeyboardEvent) {
  if (leaf.value || expanded.value)
    return

  // NB: no leading `;` — after a bare `return` the parser consumes it as the
  // return's terminator (multi-line ReturnStatement → antfu/curly); the
  // restricted production + ASI already guarantee the split here.
  (event.currentTarget as HTMLElement).tabIndex = -1

  emit('node-toggle', props.node)
  nextTick(() => {
    onArrowDown(event)
  })
}

function onArrowLeft(event: KeyboardEvent) {
  const currentTarget = event.currentTarget as HTMLElement
  const togglerElement = findSingle(currentTarget, '[data-pc-section="nodetogglebutton"]') as HTMLElement

  if (props.level === 0 && !expanded.value) {
    return false
  }

  if (expanded.value && !leaf.value) {
    togglerElement.click()

    return false
  }

  const target = findBeforeClickableNode(currentTarget)

  if (target) {
    focusRowChange(currentTarget, target)
  }
}

function onEnterKey(event: KeyboardEvent) {
  setTabIndexForSelectionMode(event, nodeTouched)
  onClick(event)

  event.preventDefault()
}

function onTabKey() {
  setAllNodesTabIndexes()
}

function removeNodeFromTree(nodes: TreeNodeType[], nodeToRemove: TreeNodeType) {
  return nodes.reduce((acc: TreeNodeType[], node) => {
    if (node.key === nodeToRemove.key) {
      return acc
    }
    if (node.children && node.children.length > 0) {
      const updatedChildren = removeNodeFromTree(node.children, nodeToRemove)
      acc.push({ ...node, children: updatedChildren })
    }
    else {
      acc.push(node)
    }

    return acc
  }, [])
}

function insertNodeInSiblings(nodes: TreeNodeType[], targetKey: string, nodeToInsert: TreeNodeType, offset: number): TreeNodeType[] {
  const targetIndex = nodes.findIndex(n => n.key === targetKey)

  if (targetIndex !== -1) {
    return nodes.toSpliced(targetIndex + offset, 0, nodeToInsert)
  }

  return nodes.map((node) => {
    if (node.children && node.children.length > 0) {
      return {
        ...node,
        children: insertNodeInSiblings(node.children, targetKey, nodeToInsert, offset),
      }
    }

    return node
  })
}

function addNodeAsChild(nodes: TreeNodeType[], parentKey: string, nodeToInsert: TreeNodeType): TreeNodeType[] {
  return nodes.map((node) => {
    if (node.key === parentKey) {
      return {
        ...node,
        children: [
          ...(node.children || []),
          nodeToInsert,
        ],
      }
    }

    if (node.children && node.children.length > 0) {
      return {
        ...node,
        children: addNodeAsChild(node.children, parentKey, nodeToInsert),
      }
    }

    return node
  })
}

function insertNodeOnDrop() {
  const { dragNode, dragNodeIndex, dragNodeSubNodes, dragDropService } = $pcTree!

  if (!props.node || dragNodeIndex == null || !dragNode || !dragNodeSubNodes) {
    return null
  }

  const position = dropPosition.value
  let updatedNodes = removeNodeFromTree(props.rootNodes as TreeNodeType[], dragNode)

  if (position < 0) {
    // insert before a Node
    updatedNodes = insertNodeInSiblings(updatedNodes, props.node.key, dragNode, 0)
  }
  else if (position > 0) {
    // insert after a Node
    updatedNodes = insertNodeInSiblings(updatedNodes, props.node.key, dragNode, 1)
  }
  else {
    // insert as child of a Node
    updatedNodes = addNodeAsChild(updatedNodes, props.node.key, dragNode)
  }

  emit('value-change', { nodes: updatedNodes })

  dragDropService!.stopDrag({
    node: dragNode,
    subNodes: updatedNodes,
    index: dragNodeIndex,
  })

  return updatedNodes
}

function onNodeDrop(event: DragEvent) {
  if (isDroppable.value) {
    event.preventDefault()
    event.stopPropagation()

    const { dragNode } = $pcTree!
    const position = dropPosition.value
    const isValidDrop = position !== 0 || (position === 0 && isNodeDroppable.value)

    if (isValidDrop) {
      if (props.validateDrop) {
        emit('node-drop', {
          originalEvent: event,
          value: props.rootNodes,
          dragNode,
          dropNode: props.node,
          dropPosition: position,
          index: props.index,
          accept: () => {
            const updatedNodes = insertNodeOnDrop()

            emit('node-drop', {
              originalEvent: event,
              value: updatedNodes,
              dragNode,
              dropNode: props.node,
              dropPosition: position,
              index: props.index,
            })
          },
        })
      }
      else {
        const updatedNodes = insertNodeOnDrop()

        emit('node-drop', {
          originalEvent: event,
          value: updatedNodes,
          dragNode,
          dropNode: props.node,
          dropPosition: position,
          index: props.index,
        })
      }
    }

    state.isPrevDropPointHovered = false
    state.isNextDropPointHovered = false
    state.isNodeDropHovered = false
  }
}

function onNodeDragStart(event: DragEvent) {
  if (isNodeDraggable.value) {
    event.dataTransfer!.effectAllowed = 'all'
    event.dataTransfer!.setData('text', 'data')

    const target = event.currentTarget as HTMLElement
    const dragEl = target.cloneNode(true) as HTMLElement
    const toggler = dragEl.querySelector<HTMLElement>('[data-pc-section="nodetogglebutton"]')
    const checkbox = dragEl.querySelector('[data-pc-name="pcnodecheckbox"]')

    target.setAttribute('data-p-dragging', 'true')
    dragEl.style.width = `${getOuterWidth(target)}px`
    dragEl.style.height = `${getOuterHeight(target)}px`
    dragEl.setAttribute('data-pc-section', 'drag-image')
    toggler!.style.visibility = 'hidden'
    checkbox?.remove()
    document.body.appendChild(dragEl)
    event.dataTransfer!.setDragImage(dragEl, 0, 0)

    setTimeout(() => document.body.removeChild(dragEl), 0)

    $pcTree!.dragDropService!.startDrag({
      node: props.node,
      subNodes: subNodes.value,
      index: props.index,
      scope: props.draggableScope,
    })
  }
  else {
    event.preventDefault()
  }
}

function onNodeDragOver(event: DragEvent) {
  if (isDroppable.value) {
    event.dataTransfer!.dropEffect = 'copy'
    const nodeElement = event.currentTarget as HTMLElement
    const rect = nodeElement.getBoundingClientRect()
    const y = event.clientY - rect.top

    state.isPrevDropPointHovered = false
    state.isNextDropPointHovered = false
    state.isNodeDropHovered = false

    if (y < rect.height * 0.25) {
      state.isPrevDropPointHovered = true
    }
    else if (y > rect.height * 0.75) {
      state.isNextDropPointHovered = true
    }
    else if (isNodeDroppable.value) {
      state.isNodeDropHovered = true
    }
  }
  else {
    event.dataTransfer!.dropEffect = 'none'
  }

  if (props.droppableNodes) {
    event.preventDefault()
    event.stopPropagation()
  }
}

function onNodeDragEnter() {
  emit('node-dragenter', {
    node: props.node,
  })
}

function onNodeDragLeave() {
  emit('node-dragleave', {
    node: props.node,
  })

  state.isPrevDropPointHovered = false
  state.isNextDropPointHovered = false
  state.isNodeDropHovered = false
}

function onNodeDragEnd(event: DragEvent) {
  ;(event.currentTarget as HTMLElement | null)?.removeAttribute('data-p-dragging')

  $pcTree!.dragDropService!.stopDrag({
    node: props.node,
    subNodes: subNodes.value,
    index: props.index,
  })
}

function setAllNodesTabIndexes() {
  const nodes = find(currentNode.value!.closest('[data-pc-section="rootchildren"]')!, '[role="treeitem"]') as HTMLElement[]

  // NB: the trailing semicolon is syntactically necessary — without it the
  // next line's `[...nodes]` continues the previous expression (ASI hazard).
  const hasSelectedNode = [...nodes].some(node => node.getAttribute('aria-selected') === 'true' || node.getAttribute('aria-checked') === 'true');

  [...nodes].forEach((node) => {
    node.tabIndex = -1
  })

  if (hasSelectedNode) {
    const selectedNodes = [...nodes].filter(node => node.getAttribute('aria-selected') === 'true' || node.getAttribute('aria-checked') === 'true')

    selectedNodes[0].tabIndex = 0

    return
  }

  [...nodes][0].tabIndex = 0
}

function setTabIndexForSelectionMode(event: KeyboardEvent, nodeTouched: boolean | undefined) {
  if (props.selectionMode !== null) {
    const elements = [
      ...(find(currentNode.value!.parentElement!, '[role="treeitem"]') as HTMLElement[]),
    ]

    ;(event.currentTarget as HTMLElement).tabIndex = nodeTouched === false
      ? -1
      : 0

    if (elements.every(element => element.tabIndex === -1)) {
      elements[0].tabIndex = 0
    }
  }
}

function focusRowChange(firstFocusableRow: Element, currentFocusedRow: Element, lastVisibleDescendant?: Element) {
  ;(firstFocusableRow as HTMLElement).tabIndex = '-1' as unknown as number
  ;(currentFocusedRow as HTMLElement).tabIndex = '0' as unknown as number

  focusNode(lastVisibleDescendant || currentFocusedRow)
}

function findBeforeClickableNode(node: Element) {
  const parentListElement = node.closest('ul')!.closest('li')

  if (parentListElement) {
    const prevNodeButton = findSingle(parentListElement, 'button') as HTMLElement

    if (prevNodeButton && prevNodeButton.style.visibility !== 'hidden') {
      return parentListElement
    }

    return findBeforeClickableNode(node.previousElementSibling!)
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

function propagateDown(node: TreeNodeType, check: boolean, selectionKeys: TreeSelectionKeys) {
  if (check && node.selectable != false)
    selectionKeys[node.key] = { checked: true, partialChecked: false }
  else delete selectionKeys[node.key]

  if (node.children && node.children.length) {
    for (const child of node.children) {
      propagateDown(child, check, selectionKeys)
    }
  }
}

function propagateUp(event: { node: TreeNodeType, check: boolean, selectionKeys: TreeSelectionKeys }) {
  const check = event.check
  const _selectionKeys = { ...event.selectionKeys }
  let checkedChildCount = 0
  let childPartialSelected = false

  for (const child of props.node.children) {
    if (_selectionKeys[child.key] && (_selectionKeys[child.key] as { checked: boolean, partialChecked: boolean }).checked)
      checkedChildCount++
    else if (_selectionKeys[child.key] && (_selectionKeys[child.key] as { checked: boolean, partialChecked: boolean }).partialChecked)
      childPartialSelected = true
  }

  if (check && checkedChildCount === props.node.children.length) {
    _selectionKeys[props.node.key] = { checked: true, partialChecked: false }
  }
  else {
    if (!check) {
      delete _selectionKeys[props.node.key]
    }

    if (childPartialSelected || (checkedChildCount > 0 && checkedChildCount !== props.node.children.length))
      _selectionKeys[props.node.key] = { checked: false, partialChecked: true }
    else delete _selectionKeys[props.node.key]
  }

  emit('checkbox-change', {
    node: event.node,
    check: event.check,
    selectionKeys: _selectionKeys,
  })
}

// NB: dead in the original (the template wires `@checkbox-change` straight to
// `propagateUp`, so this relay never runs); kept for API parity.
function onChildCheckboxChange(event: { node: TreeNodeType, check: boolean, selectionKeys: TreeSelectionKeys }) {
  emit('checkbox-change', event)
}

function findNextSiblingOfAncestor(nodeElement: Element) {
  const parentNodeElement = getParentNodeElement(nodeElement)

  if (parentNodeElement) {
    if (parentNodeElement.nextElementSibling)
      return parentNodeElement.nextElementSibling
    else return findNextSiblingOfAncestor(parentNodeElement)
  }
  else {
    return null
  }
}

function findLastVisibleDescendant(nodeElement: Element) {
  const childrenListElement = nodeElement.children[1]

  if (childrenListElement) {
    const lastChildElement = childrenListElement.children[childrenListElement.children.length - 1]

    return findLastVisibleDescendant(lastChildElement)
  }
  else {
    return nodeElement
  }
}

function getParentNodeElement(nodeElement: Element) {
  const parentNodeElement = nodeElement.parentElement!.parentElement

  return getAttribute(parentNodeElement!, 'role') === 'treeitem'
    ? parentNodeElement
    : null
}

function focusNode(element: Element) {
  ;(element as HTMLElement).focus()
}

function isCheckboxSelectionMode() {
  return props.selectionMode === 'checkbox'
}

function isSameNode(event: KeyboardEvent) {
  return event.currentTarget && ((event.currentTarget as Node).isSameNode(event.target as Node | null) || (event.currentTarget as Node).isSameNode((event.target as Element).closest('[role="treeitem"]')))
}

Object.assign(exposed, {
  leaf,
  selectable,
  checkboxMode,
  checked,
  selected,
  isNodeDropActive,
})
</script>

<template>
  <li
    ref="currentNode"
    :class="base.cx('node')"
    role="treeitem"
    :aria-label="label(node)"
    :aria-selected="ariaSelected"
    :aria-expanded="expanded"
    :aria-setsize="node.children ? node.children.length : 0"
    :aria-posinset="index + 1"
    :aria-level="level"
    :aria-checked="ariaChecked"
    :tabindex="index === 0 ? 0 : -1"
    v-bind="getPTOptions('node')"
    @keydown="onKeyDown"
  >
    <div v-if="isPrevDropPointActive" :class="base.cx('dropPoint')" aria-hidden="true" />
    <div
      :class="base.cx('nodeContent')"
      :style="node.style"
      :draggable="isDraggable"
      v-bind="getPTOptions('nodeContent')"
      :data-p-selected="checkboxMode ? checked : selected"
      :data-p-selectable="selectable"
      @click="onClick"
      @touchend="onTouchEnd"
      @dragstart="onNodeDragStart"
      @dragover="onNodeDragOver"
      @dragenter="onNodeDragEnter"
      @dragleave="onNodeDragLeave"
      @dragend="onNodeDragEnd"
      @drop="onNodeDrop"
    >
      <button v-ripple type="button" :class="base.cx('nodeToggleButton')" tabindex="-1" :data-p-leaf="leaf" v-bind="getPTOptions('nodeToggleButton')" @click="toggle">
        <template v-if="node.loading && loadingMode === 'icon'">
          <!-- TODO: nodetogglericon deprecated since v4.0 -->
          <component :is="templates.nodetoggleicon || templates.nodetogglericon" v-if="templates.nodetoggleicon || templates.nodetogglericon" :node="node" :expanded="expanded" :class="base.cx('nodeToggleIcon')" />
          <SpinnerIcon v-else spin :class="base.cx('nodeToggleIcon')" v-bind="getPTOptions('nodeToggleIcon')" />
        </template>
        <template v-else>
          <!-- TODO: togglericon deprecated since v4.0 -->
          <component :is="templates.nodetoggleicon || templates.togglericon" v-if="templates.nodetoggleicon || templates.togglericon" :node="node" :expanded="expanded" :class="base.cx('nodeToggleIcon')" />
          <component :is="node.expandedIcon ? 'span' : ChevronDownIcon" v-else-if="expanded" :class="base.cx('nodeToggleIcon')" v-bind="getPTOptions('nodeToggleIcon')" />
          <component :is="node.collapsedIcon ? 'span' : ChevronRightIcon" v-else :class="base.cx('nodeToggleIcon')" v-bind="getPTOptions('nodeToggleIcon')" />
        </template>
      </button>
      <Checkbox
        v-if="checkboxMode"
        :default-value="checked"
        :binary="true"
        :indeterminate="partialChecked"
        :class="base.cx('nodeCheckbox')"
        :tabindex="-1"
        :unstyled="unstyled"
        :pt="getPTOptions('pcNodeCheckbox')"
        :data-p-partialchecked="partialChecked"
      >
        <template #icon="slotProps">
          <component :is="templates.checkboxicon" v-if="templates.checkboxicon" :checked="slotProps.checked" :partialChecked="partialChecked" :class="slotProps.class" />
        </template>
      </Checkbox>
      <component :is="templates.nodeicon" v-if="templates.nodeicon" :node="node" :class="[base.cx('nodeIcon')]" v-bind="getPTOptions('nodeIcon')" />
      <span v-else :class="[base.cx('nodeIcon'), node.icon]" v-bind="getPTOptions('nodeIcon')" />
      <span :class="base.cx('nodeLabel')" v-bind="getPTOptions('nodeLabel')" @keydown.stop>
        <component :is="templates[node.type] || templates.default" v-if="templates[node.type] || templates.default" :node="node" :expanded="expanded" :selected="checkboxMode ? checked : selected" />
        <template v-else>{{ label(node) }}</template>
      </span>
    </div>
    <div v-if="isNextDropPointActive" :class="base.cx('dropPoint')" aria-hidden="true" />
    <ul v-if="hasChildren && expanded" :class="base.cx('nodeChildren')" role="group" v-bind="base.ptm('nodeChildren')">
      <TreeNode
        v-for="(childNode, index) of node.children"
        :key="childNode.key"
        :node="childNode"
        :parent-node="node"
        :root-nodes="rootNodes"
        :templates="templates"
        :level="level + 1"
        :index="index"
        :loading-mode="loadingMode"
        :expanded-keys="expandedKeys"
        :selection-mode="selectionMode"
        :selection-keys="selectionKeys"
        :draggable-scope="draggableScope"
        :draggable-nodes="draggableNodes"
        :droppable-nodes="droppableNodes"
        :validate-drop="validateDrop"
        :unstyled="unstyled"
        :pt="pt"
        @node-toggle="onChildNodeToggle"
        @node-click="onChildNodeClick"
        @checkbox-change="propagateUp"
        @node-drop="$emit('node-drop', $event)"
        @node-dragenter="$emit('node-dragenter', $event)"
        @node-dragleave="$emit('node-dragleave', $event)"
        @value-change="$emit('value-change', $event)"
      />
    </ul>
  </li>
</template>
