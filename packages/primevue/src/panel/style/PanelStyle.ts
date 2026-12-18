/**
 *
 * Panel is a container with the optional content toggle feature.
 *
 * [Live Demo](https://www.primevue.org/panel/)
 *
 * @module panelstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/panel'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum PanelClasses {
  /**
   * Class name of the root element
   */
  root = 'p-panel',
  /**
   * Class name of the header element
   */
  header = 'p-panel-header',
  /**
   * Class name of the title element
   */
  title = 'p-panel-title',
  /**
   * Class name of the header actions element
   */
  headerActions = 'p-panel-header-actions',
  /**
   * Class name of the toggle button element
   */
  pcToggleButton = 'p-panel-toggle-button',
  /**
   * Class name of the content container element
   */
  contentContainer = 'p-panel-content-container',
  /**
   * Class name of the content element
   */
  content = 'p-panel-content',
  /**
   * Class name of the footer element
   */
  footer = 'p-panel-footer',
}

export interface PanelStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from PanelStyle.js.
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
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-panel p-component',
    {
      'p-panel-toggleable': props.toggleable,
    },
  ],
  header: 'p-panel-header',
  title: 'p-panel-title',
  headerActions: 'p-panel-header-actions',
  pcToggleButton: 'p-panel-toggle-button',
  contentContainer: 'p-panel-content-container',
  contentWrapper: 'p-panel-content-wrapper',
  content: 'p-panel-content',
  footer: 'p-panel-footer',
}

const panelStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'panel',
  style,
  classes,
})

export default panelStyle
