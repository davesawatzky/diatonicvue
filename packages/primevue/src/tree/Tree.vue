<script>
import { cn } from '@primeuix/utils'
import { isFunction, resolveFieldData } from '@primeuix/utils/object'
import SearchIcon from '@primevue/icons/search'
import SpinnerIcon from '@primevue/icons/spinner'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import BaseTree from './BaseTree.vue'
import { useTreeDragDropService } from './TreeDragDropService'
import TreeNode from './TreeNode.vue'

export default {
  name: 'Tree',
  components: {
    TreeNode,
    InputText,
    InputIcon,
    IconField,
    SearchIcon,
    SpinnerIcon,
  },
  extends: BaseTree,
  inject: {
    $pcTreeSelect: { default: null },
  },
  inheritAttrs: false,
  emits: [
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
  ],
  data() {
    return {
      d_expandedKeys: this.expandedKeys || {},
      filterValue: null,
      dragNode: null,
      dragNodeSubNodes: null,
      dragNodeIndex: null,
      dragNodeScope: null,
      dragHover: null,
    }
  },
  dragDropService: null,
  dragStartCleanup: null,
  dragStopCleanup: null,
  computed: {
    filteredValue() {
      const filteredNodes = []
      const searchFields = isFunction(this.filterBy)
        ? [this.filterBy]
        : this.filterBy.split(',')
      const filterText = this.filterValue.trim().toLocaleLowerCase(this.filterLocale)
      const strict = this.filterMode === 'strict'

      for (const node of this.value) {
        const _node = { ...node }
        const paramsWithoutNode = { searchFields, filterText, strict }

        if (
          (strict && (this.findFilteredNodes(_node, paramsWithoutNode) || this.isFilterMatched(_node, paramsWithoutNode)))
          || (!strict && (this.isFilterMatched(_node, paramsWithoutNode) || this.findFilteredNodes(_node, paramsWithoutNode)))
        ) {
          filteredNodes.push(_node)
        }
      }

      return filteredNodes
    },
    valueToRender() {
      if (this.filterValue && this.filterValue.trim().length > 0)
        return this.filteredValue
      else return this.value
    },
    empty() {
      return !this.valueToRender || this.valueToRender.length === 0
    },
    emptyMessageText() {
      return this.$primevue.config?.locale?.emptyMessage || ''
    },
    containerDataP() {
      return cn({
        loading: this.loading,
        scrollable: this.scrollHeight === 'flex',
      })
    },
    wrapperDataP() {
      return cn({
        scrollable: this.scrollHeight === 'flex',
      })
    },
  },
  watch: {
    expandedKeys(newValue) {
      this.d_expandedKeys = newValue
    },
    droppableNodes(newValue) {
      if (newValue) {
        this.initDragDropService()
      }
      else {
        this.cleanupDragDropService()
      }
    },
  },
  mounted() {
    if (this.droppableNodes) {
      this.initDragDropService()
    }
  },
  beforeUnmount() {
    this.cleanupDragDropService()
  },
  methods: {
    initDragDropService() {
      if (this.dragDropService)
        return

      this.dragDropService = useTreeDragDropService()

      this.dragStartCleanup = this.dragDropService.onDragStart((event) => {
        this.dragNode = event.node
        this.dragNodeSubNodes = event.subNodes
        this.dragNodeIndex = event.index
        this.dragNodeScope = event.scope
      })

      this.dragStopCleanup = this.dragDropService.onDragStop(() => {
        this.dragNode = null
        this.dragNodeSubNodes = null
        this.dragNodeIndex = null
        this.dragNodeScope = null
        this.dragHover = false
      })
    },
    cleanupDragDropService() {
      if (this.dragStartCleanup) {
        this.dragStartCleanup()
        this.dragStartCleanup = null
      }

      if (this.dragStopCleanup) {
        this.dragStopCleanup()
        this.dragStopCleanup = null
      }

      this.dragDropService = null
    },
    onNodeToggle(node) {
      const key = node.key

      if (this.d_expandedKeys[key]) {
        delete this.d_expandedKeys[key]
        this.$emit('node-collapse', node)
      }
      else {
        this.d_expandedKeys[key] = true
        this.$emit('node-expand', node)
      }

      this.d_expandedKeys = { ...this.d_expandedKeys }
      this.$emit('update:expandedKeys', this.d_expandedKeys)
    },
    onNodeClick(event) {
      if (this.selectionMode != null && event.node.selectable !== false) {
        const metaSelection = event.nodeTouched ? false : this.metaKeySelection
        const _selectionKeys = metaSelection
          ? this.handleSelectionWithMetaKey(event)
          : this.handleSelectionWithoutMetaKey(event)

        this.$emit('update:selectionKeys', _selectionKeys)
      }
    },
    onCheckboxChange(event) {
      this.$emit('update:selectionKeys', event.selectionKeys)

      if (event.check)
        this.$emit('node-select', event.node)
      else this.$emit('node-unselect', event.node)
    },
    handleSelectionWithMetaKey(event) {
      const originalEvent = event.originalEvent
      const node = event.node
      const metaKey = originalEvent.metaKey || originalEvent.ctrlKey
      const selected = this.isNodeSelected(node)
      let _selectionKeys

      if (selected && metaKey) {
        if (this.isSingleSelectionMode()) {
          _selectionKeys = {}
        }
        else {
          _selectionKeys = { ...this.selectionKeys }
          delete _selectionKeys[node.key]
        }

        this.$emit('node-unselect', node)
      }
      else {
        if (this.isSingleSelectionMode()) {
          _selectionKeys = {}
        }
        else if (this.isMultipleSelectionMode()) {
          _selectionKeys = !metaKey
            ? {}
            : this.selectionKeys
              ? { ...this.selectionKeys }
              : {}
        }

        _selectionKeys[node.key] = true
        this.$emit('node-select', node)
      }

      return _selectionKeys
    },
    handleSelectionWithoutMetaKey(event) {
      const node = event.node
      const selected = this.isNodeSelected(node)
      let _selectionKeys

      if (this.isSingleSelectionMode()) {
        if (selected) {
          _selectionKeys = {}
          this.$emit('node-unselect', node)
        }
        else {
          _selectionKeys = {}
          _selectionKeys[node.key] = true
          this.$emit('node-select', node)
        }
      }
      else {
        if (selected) {
          _selectionKeys = { ...this.selectionKeys }
          delete _selectionKeys[node.key]

          this.$emit('node-unselect', node)
        }
        else {
          _selectionKeys = this.selectionKeys
            ? { ...this.selectionKeys }
            : {}
          _selectionKeys[node.key] = true

          this.$emit('node-select', node)
        }
      }

      return _selectionKeys
    },
    isSingleSelectionMode() {
      return this.selectionMode === 'single'
    },
    isMultipleSelectionMode() {
      return this.selectionMode === 'multiple'
    },
    isNodeSelected(node) {
      return this.selectionMode && this.selectionKeys
        ? this.selectionKeys[node.key] === true
        : false
    },
    isChecked(node) {
      return this.selectionKeys
        ? this.selectionKeys[node.key] && this.selectionKeys[node.key].checked
        : false
    },
    isNodeLeaf(node) {
      return node.leaf === false
        ? false
        : !(node.children && node.children.length)
    },
    onFilterKeyup(event) {
      if (event.code === 'Enter' || event.code === 'NumpadEnter') {
        event.preventDefault()
      }

      this.$emit('filter', { originalEvent: event, value: event.target.value, filteredNodes: this.valueToRender })
    },
    findFilteredNodes(node, paramsWithoutNode) {
      if (node) {
        let matched = false

        if (node.children) {
          const childNodes = [...node.children]

          node.children = []

          for (const childNode of childNodes) {
            const copyChildNode = { ...childNode }

            if (this.isFilterMatched(copyChildNode, paramsWithoutNode)) {
              matched = true
              node.children.push(copyChildNode)
            }
          }
        }

        if (matched) {
          return true
        }
      }
    },
    isFilterMatched(node, { searchFields, filterText, strict }) {
      let matched = false

      for (const field of searchFields) {
        const fieldValue = String(resolveFieldData(node, field)).toLocaleLowerCase(this.filterLocale)

        if (fieldValue.includes(filterText)) {
          matched = true
        }
      }

      if (!matched || (strict && !this.isNodeLeaf(node))) {
        matched = this.findFilteredNodes(node, { searchFields, filterText, strict }) || matched
      }

      return matched
    },
    onNodeDrop(event) {
      this.$emit('node-drop', event)
    },
    onNodeDragEnter(event) {
      this.$emit('node-dragenter', event)
    },
    onNodeDragLeave(event) {
      this.$emit('node-dragleave', event)
    },
    onValueChanged(event) {
      this.dragNodeSubNodes.splice(this.dragNodeIndex, 1)
      this.$emit('update:value', event.nodes)
    },
    isDescendantOf(node, target) {
      if (!node || !node.children) {
        return false
      }

      for (const child of node.children) {
        if (child === target || this.isDescendantOf(child, target)) {
          return true
        }
      }

      return false
    },
    allowDrop(dragNode, dropNode, dragNodeScope) {
      if (!dragNode) {
        return false
      }

      if (!this.isValidDragScope(dragNodeScope)) {
        return false
      }

      if (dropNode && (dragNode === dropNode || this.isDescendantOf(dragNode, dropNode))) {
        return false
      }

      return true
    },
    allowNodeDrop(dropNode) {
      return this.allowDrop(this.dragNode, dropNode, this.dragNodeScope)
    },
    hasCommonScope(dragScope, dropScope) {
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
    },
    isValidDragScope(dragScope) {
      if (this.droppableScope === null) {
        return true
      }

      return this.hasCommonScope(dragScope, this.droppableScope)
    },
    isSameTreeScope(dragScope) {
      return this.hasCommonScope(dragScope, this.draggableScope)
    },
    onDragOver(event) {
      if (this.droppableNodes && this.allowDrop(this.dragNode, null, this.dragNodeScope)) {
        event.dataTransfer.dropEffect = 'copy'
      }
      else {
        event.dataTransfer.dropEffect = 'none'
      }

      event.preventDefault()
    },
    onDragEnter(event) {
      if (this.droppableNodes && this.allowDrop(this.dragNode, null, this.dragNodeScope)) {
        this.dragHover = true

        this.$emit('drag-enter', {
          originalEvent: event,
          value: this.value,
          dragNode: this.dragNode,
          dragNodeScope: this.dragNodeScope,
        })
      }
    },
    onDragLeave(event) {
      if (this.droppableNodes) {
        const rect = event.currentTarget.getBoundingClientRect()

        if (event.x >= parseInt(rect.right) || event.x <= parseInt(rect.left) || event.y >= parseInt(rect.bottom) || event.y <= parseInt(rect.top)) {
          this.dragHover = false
        }

        this.$emit('drag-leave', {
          originalEvent: event,
          value: this.value,
          dragNode: this.dragNode,
          dragNodeScope: this.dragNodeScope,
        })
      }
    },
    processTreeDrop(dragNode, dragNodeIndex) {
      this.dragNodeSubNodes.splice(dragNodeIndex, 1)
      const newValue = [
        ...(this.value || []),
        dragNode,
      ]
      this.$emit('update:value', newValue)

      this.dragDropService.stopDrag({
        node: dragNode,
      })
    },
    onDrop(event) {
      if (this.droppableNodes) {
        event.preventDefault()
        const dragNode = this.dragNode

        if (this.allowDrop(dragNode, null, this.dragNodeScope)) {
          const dragNodeIndex = this.dragNodeIndex

          if (this.isSameTreeScope(this.dragNodeScope)) {
            this.dragDropService.stopDrag({
              node: dragNode,
            })

            return
          }

          if (this.validateDrop) {
            this.$emit('node-drop', {
              originalEvent: event,
              value: this.value,
              dragNode,
              dropNode: null,
              index: dragNodeIndex,
              accept: () => {
                this.processTreeDrop(dragNode, dragNodeIndex)
              },
            })
          }
          else {
            this.$emit('node-drop', {
              originalEvent: event,
              value: this.value,
              dragNode,
              dropNode: null,
              index: dragNodeIndex,
            })

            this.processTreeDrop(dragNode, dragNodeIndex)
          }
        }
      }
    },
  },
}
</script>

<template>
  <div :class="cx('root')" :data-p="containerDataP" v-bind="ptmi('root')" @dragover="onDragOver" @dragenter="onDragEnter" @dragleave="onDragLeave" @drop="onDrop">
    <transition name="p-overlay-mask">
      <div v-if="loading && loadingMode === 'mask'" :class="cx('mask')" v-bind="ptm('mask')">
        <slot name="loadingicon" :class="cx('loadingIcon')">
          <i v-if="loadingIcon" class="pi-spin" :class="[cx('loadingIcon'), loadingIcon]" v-bind="ptm('loadingIcon')" />
          <SpinnerIcon v-else spin :class="cx('loadingIcon')" v-bind="ptm('loadingIcon')" />
        </slot>
      </div>
    </transition>
    <IconField v-if="filter" :unstyled="unstyled" :pt="{ ...ptm('pcFilter'), ...ptm('pcFilterContainer') }" :class="cx('pcFilterContainer')">
      <InputText v-model="filterValue" autocomplete="off" :class="cx('pcFilterInput')" :placeholder="filterPlaceholder" :unstyled="unstyled" :pt="ptm('pcFilterInput')" @keyup="onFilterKeyup" />
      <InputIcon :unstyled="unstyled" :pt="ptm('pcFilterIconContainer')">
        <!-- TODO: searchicon deprecated since v4.0 -->
        <slot :name="$slots.filtericon ? 'filtericon' : 'searchicon'" :class="cx('filterIcon')">
          <SearchIcon :class="cx('filterIcon')" v-bind="ptm('filterIcon')" />
        </slot>
      </InputIcon>
    </IconField>
    <div :class="cx('wrapper')" :style="{ maxHeight: scrollHeight }" :data-p="wrapperDataP" v-bind="ptm('wrapper')">
      <slot name="header" :value="value" :expanded-keys="expandedKeys" :selection-keys="selectionKeys" />
      <ul v-if="!empty" :class="cx('rootChildren')" role="tree" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="ptm('rootChildren')">
        <TreeNode
          v-for="(node, index) of valueToRender"
          :key="node.key"
          :node="node"
          :root-nodes="valueToRender"
          :templates="$slots"
          :level="level + 1"
          :index="index"
          :expanded-keys="d_expandedKeys"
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
      <div v-else-if="empty && !$pcTreeSelect" :class="cx('emptyMessage')" v-bind="ptm('emptyMessage')">
        <slot name="empty">
          {{ emptyMessageText }}
        </slot>
      </div>
      <slot name="footer" :value="value" :expanded-keys="expandedKeys" :selection-keys="selectionKeys" />
    </div>
  </div>
</template>
