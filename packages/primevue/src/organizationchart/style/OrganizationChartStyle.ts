/**
 *
 * OrganizationChart visualizes hierarchical organization data.
 *
 * [Live Demo](https://primevue.org/organizationchart)
 *
 * @module organizationchartstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/organizationchart'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum OrganizationChartClasses {
  /**
   * Class name of the root element
   */
  root = 'p-organizationchart',
  /**
   * Class name of the table element
   */
  table = 'p-organizationchart-table',
  /**
   * Class name of the node element
   */
  node = 'p-organizationchart-node',
  /**
   * Class name of the node toggle button element
   */
  nodeToggleButton = 'p-organizationchart-node-toggle-button',
  /**
   * Class name of the node toggle button icon element
   */
  nodeToggleButtonIcon = 'p-organizationchart-node-toggle-button-icon',
  /**
   * Class name of the connectors element
   */
  connectors = 'p-organizationchart-connectors',
  /**
   * Class name of the connector down element
   */
  connectorDown = 'p-organizationchart-connector-down',
  /**
   * Class name of the connector left element
   */
  connectorLeft = 'p-organizationchart-connector-left',
  /**
   * Class name of the connector right element
   */
  connectorRight = 'p-organizationchart-connector-right',
  /**
   * Class name of the node children element
   */
  nodeChildren = 'p-organizationchart-node-children',
}

export interface OrganizationChartStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from OrganizationChartStyle.js.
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
  props: {
    node: {
      children: {
        length: number
      }
    }
  }
  instance: {
    selectable: unknown
    selected: unknown
  }
  index: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: 'p-organizationchart p-component',
  table: 'p-organizationchart-table',
  node: ({ instance }) => [
    'p-organizationchart-node',
    { 'p-organizationchart-node-selectable': instance.selectable, 'p-organizationchart-node-selected': instance.selected },
  ],
  nodeToggleButton: ({ instance }) => [
    'p-organizationchart-node-toggle-button',
    { 'p-disabled': !instance.selectable },
  ],
  nodeToggleButtonIcon: 'p-organizationchart-node-toggle-button-icon',
  connectors: 'p-organizationchart-connectors',
  connectorDown: 'p-organizationchart-connector-down',
  connectorLeft: ({ index }) => [
    'p-organizationchart-connector-left',
    { 'p-organizationchart-connector-top': !(index === 0) },
  ],
  connectorRight: ({ props, index }) => [
    'p-organizationchart-connector-right',
    { 'p-organizationchart-connector-top': !(index === props.node.children.length - 1) },
  ],
  nodeChildren: 'p-organizationchart-node-children',
}

const organizationChartStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'organizationchart',
  style,
  classes,
})

export default organizationChartStyle
