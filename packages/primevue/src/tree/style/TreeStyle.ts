/**
 *
 * Tree is used to display hierarchical data.
 *
 * [Live Demo](https://www.primevue.org/tree/)
 *
 * @module treestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/tree'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TreeClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tree',
  /**
   * Class name of the mask element
   */
  mask = 'p-tree-mask',
  /**
   * Class name of the loading icon element
   */
  loadingIcon = 'p-tree-loading-icon',
  /**
   * Class name of the filter input element
   */
  pcFilterInput = 'p-tree-filter-input',
  /**
   * Class name of the wrapper element
   */
  wrapper = 'p-tree-root',
  /**
   * Class name of the root children element
   */
  rootChildren = 'p-tree-root-children',
  /**
   * Class name of the node element
   */
  node = 'p-tree-node',
  /**
   * Class name of the node content element
   */
  nodeContent = 'p-tree-node-content',
  /**
   * Class name of the node toggle button element
   */
  nodeToggleButton = 'p-tree-node-toggle-button',
  /**
   * Class name of the node toggle icon element
   */
  nodeToggleIcon = 'p-tree-node-toggle-icon',
  /**
   * Class name of the node checkbox element
   */
  nodeCheckbox = 'p-tree-node-checkbox',
  /**
   * Class name of the node icon element
   */
  nodeIcon = 'p-tree-node-icon',
  /**
   * Class name of the node label element
   */
  nodeLabel = 'p-tree-node-label',
  /**
   * Class name of the node children element
   */
  nodeChildren = 'p-tree-node-children',
}

export interface TreeStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TreeStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

interface ClassParams {
  props: Record<string, unknown>
  state: Record<string, unknown>
  instance: {
    leaf: unknown
    selectable: unknown
    checkboxMode: unknown
    checked: unknown
    selected: unknown
    isNodeDropActive: unknown
    node: {
      styleClass: unknown
    }
    $parentInstance: {
      highlightOnSelect: unknown
    }
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props, state }) => [
    'p-tree p-component',
    {
      'p-tree-selectable': props.selectionMode != null,
      'p-tree-loading': props.loading,
      'p-tree-flex-scrollable': props.scrollHeight === 'flex',
      'p-tree-node-dragover': state.dragHover,
    },
  ],
  mask: 'p-tree-mask p-overlay-mask',
  loadingIcon: 'p-tree-loading-icon',
  pcFilterContainer: 'p-tree-filter',
  pcFilterInput: 'p-tree-filter-input',
  wrapper: 'p-tree-root', // TODO: discuss
  rootChildren: 'p-tree-root-children',
  node: ({ instance }) => [
    'p-tree-node',
    { 'p-tree-node-leaf': instance.leaf },
  ],
  nodeContent: ({ instance }) => [
    'p-tree-node-content',
    instance.node.styleClass,
    {
      'p-tree-node-selectable': instance.selectable,
      'p-tree-node-selected': instance.checkboxMode && instance.$parentInstance.highlightOnSelect
        ? instance.checked
        : instance.selected,
      'p-tree-node-dragover': instance.isNodeDropActive,
    },
  ],
  nodeToggleButton: 'p-tree-node-toggle-button',
  nodeToggleIcon: 'p-tree-node-toggle-icon',
  nodeCheckbox: 'p-tree-node-checkbox',
  nodeIcon: 'p-tree-node-icon',
  nodeLabel: 'p-tree-node-label',
  nodeChildren: 'p-tree-node-children',
  emptyMessage: 'p-tree-empty-message',
  dropPoint: 'p-tree-node-drop-point',
}

const treeStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'tree',
  style,
  classes,
})

export default treeStyle
